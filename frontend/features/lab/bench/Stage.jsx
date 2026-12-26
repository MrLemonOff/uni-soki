"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "../../../i18n/I18nProvider";
import Icon from "../../../components/Icon";
import { createEngine, loadThree } from "./kit3d";
import { H, W, brush, readTheme } from "./paint";
import styles from "./Bench.module.css";

function flat(canvas) {
  const ctx = canvas.getContext("2d");
  let theme = null;
  let themeAt = 0;
  return {
    show() {},
    frame(time, now, s) {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.round(canvas.clientWidth * ratio);
      if (!width) return;
      if (canvas.width !== width) {
        canvas.width = width;
        canvas.height = Math.round((width * H) / W);
      }
      if (!theme || now - themeAt > 1000) {
        theme = readTheme(canvas);
        themeAt = now;
      }
      ctx.setTransform(width / W, 0, 0, width / W, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const pen = brush(ctx, theme, s.rtl);
      s.exp.draw(pen, s.values, s.data, time, s.word);
      if (s.exp.grip) {
        const [x, y] = s.exp.grip(s.values, s.data);
        const beat = s.held ? 1 : (Math.sin(now / 320) + 1) / 2;
        pen.ring(x, y, 11 + beat * 4, "main", 2.5);
      }
    },
    dispose() {},
  };
}

export default function Stage({ mode, label, rtl, exp, values, data, word, playing, slow, restart, onPhase, onTouch, onFail }) {
  const { t } = useI18n();
  const wrap = useRef(null);
  const canvas = useRef(null);
  const tags = useRef(null);
  const engine = useRef(null);
  const clock = useRef(0);
  const live = useRef(null);
  const held = useRef(false);
  const [ready, setReady] = useState(mode === "2d");
  const [big, setBig] = useState(false);
  live.current = { rtl, exp, values, data, word, playing, slow, onPhase, onTouch, onFail, held: held.current };

  useEffect(() => {
    clock.current = held.current ? (live.current.data.end ?? clock.current) : 0;
  }, [restart]);

  useEffect(() => {
    const el = canvas.current;
    if (mode !== "2d" || !el) return undefined;
    const at = (e) => {
      const r = el.getBoundingClientRect();
      return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
    };
    const near = ([x, y]) => {
      const { exp: x0, values: v, data: d } = live.current;
      if (!x0.grip) return false;
      const [gx, gy] = x0.grip(v, d);
      return Math.hypot(gx - x, gy - y) < 34;
    };
    const down = (e) => {
      const p = at(e);
      if (!near(p)) return;
      held.current = true;
      el.setPointerCapture(e.pointerId);
    };
    const move = (e) => {
      const p = at(e);
      el.style.cursor = held.current ? "grabbing" : near(p) ? "grab" : live.current.exp.tap?.(live.current.values, p) ? "pointer" : "";
      if (held.current) live.current.onTouch(live.current.exp.drag(live.current.values, p));
    };
    const up = () => {
      held.current = false;
    };
    const tap = (e) => {
      const patch = live.current.exp.tap?.(live.current.values, at(e));
      if (patch) live.current.onTouch(patch);
    };
    const hold = (e) => near(at(e.touches[0])) && e.preventDefault();
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("click", tap);
    el.addEventListener("touchstart", hold, { passive: false });
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("click", tap);
      el.removeEventListener("touchstart", hold);
    };
  }, [mode]);

  useEffect(() => {
    let alive = true;
    let frame = 0;
    let last = null;
    let said = null;
    let shown = null;
    const tick = (now) => {
      if (!alive) return;
      frame = requestAnimationFrame(tick);
      const s = live.current;
      const step = last === null ? 0 : Math.min((now - last) / 1000, 0.5);
      last = now;
      if (s.playing) clock.current += step * (s.slow ? 0.35 : 1);
      const { end } = s.data;
      if (end && clock.current > end + 3) clock.current = 0;
      const time = end ? Math.min(clock.current, end) : clock.current;
      if (shown !== s.data) {
        shown = s.data;
        engine.current.show(s.exp, s.values, s.data, s.word);
      }
      engine.current.frame(time, now, s);
      const phase = s.exp.phase(s.values, s.data, time);
      const key = `${s.exp.id}:${phase}`;
      if (key !== said) {
        said = key;
        s.onPhase({ id: s.exp.id, phase });
      }
    };
    const start = (made) => {
      engine.current = made;
      setReady(true);
      frame = requestAnimationFrame(tick);
    };
    if (mode === "2d") start(flat(canvas.current));
    else
      loadThree()
        .then((T) => alive && start(createEngine(T, canvas.current, tags.current)))
        .catch(() => alive && live.current.onFail());
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      engine.current?.dispose();
      engine.current = null;
    };
  }, [mode]);

  useEffect(() => {
    const read = () => setBig(document.fullscreenElement === wrap.current && !!wrap.current);
    document.addEventListener("fullscreenchange", read);
    return () => document.removeEventListener("fullscreenchange", read);
  }, []);

  const expand = () => (document.fullscreenElement ? document.exitFullscreen() : wrap.current?.requestFullscreen?.());

  return (
    <div ref={wrap} className={styles.stage} data-mode={mode} data-ready={ready || undefined}>
      <canvas ref={canvas} className={styles.canvas} role="img" aria-label={label} />
      {mode === "3d" && (
        <>
          <div ref={tags} className={styles.tags} aria-hidden="true" dir={rtl ? "rtl" : "ltr"} />
          <div className={styles.stageTools}>
            <button type="button" onClick={() => engine.current?.home()} aria-label={t("labs.ui.home")} title={t("labs.ui.home")}>
              <Icon name="restart" size={18} />
            </button>
            <button type="button" className={styles.expand} onClick={expand} aria-label={t(big ? "labs.ui.shrink" : "labs.ui.expand")} title={t(big ? "labs.ui.shrink" : "labs.ui.expand")}>
              <Icon name={big ? "close" : "zoomIn"} size={18} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
