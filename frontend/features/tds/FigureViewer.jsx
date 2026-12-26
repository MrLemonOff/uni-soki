"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "motion/react";
import Icon from "../../components/Icon";
import styles from "./FigureViewer.module.css";

export const FigureContext = createContext(null);

const PEN_COLORS = ["#e53935", "#1e88e5", "#2e9d57", "#f08c00", "#8e44ad", "#1f2328"];
const PEN_SIZES = [2.5, 5, 10];
const MIN = 1;
const MAX = 8;

const toPoints = (p) => {
  const out = [];
  for (let i = 0; i < p.length; i += 2) out.push(`${p[i]},${p[i + 1]}`);
  if (out.length === 1) out.push(out[0]);
  return out.join(" ");
};

export function Strokes({ drawing, className, live }) {
  if (!drawing?.w) return null;
  const list = live ? [...(drawing.s || []), live] : drawing.s || [];
  if (!list.length) return null;
  return (
    <svg className={className} viewBox={`0 0 ${drawing.w} ${drawing.h}`} preserveAspectRatio="none" aria-hidden="true">
      {list.map((s, i) => (
        <polyline key={i} points={toPoints(s.p)} fill="none" stroke={s.c} strokeWidth={s.w} strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </svg>
  );
}

export function ExamFigure({ b, examId }) {
  const ctx = useContext(FigureContext);
  const src = b.fig;
  const drawing = ctx?.drawings?.[b.fig];
  const inner = (
    <span className={styles.frame} style={{ maxWidth: b.w ? `${b.w + 16}px` : undefined }}>
      <img src={src} alt={b.alt || ""} loading="lazy" draggable={false} />
      <Strokes drawing={drawing} className={styles.overlay} />
      {ctx && (
        <span className={styles.badge} aria-hidden="true">
          <Icon name={drawing?.s?.length ? "brush" : "zoomIn"} size={16} />
        </span>
      )}
    </span>
  );
  return (
    <figure className={styles.figure}>
      {ctx ? (
        <button type="button" className={styles.open} onClick={() => ctx.open(b)} aria-label={ctx.openLabel}>
          {inner}
        </button>
      ) : (
        inner
      )}
      {b.caption && <figcaption className="label-medium">{b.caption}</figcaption>}
    </figure>
  );
}

export function FigureViewer({ fig, examId, drawing, onSave, onClose, t }) {
  const stage = useRef(null);
  const img = useRef(null);
  const [nat, setNat] = useState(drawing?.w ? { w: drawing.w, h: drawing.h } : null);
  const [fit, setFit] = useState(null);
  const [view, setView] = useState({ s: 1, x: 0, y: 0 });
  const [tool, setTool] = useState("move");
  const [color, setColor] = useState(PEN_COLORS[0]);
  const [size, setSize] = useState(1);
  const [strokes, setStrokes] = useState(drawing?.s || []);
  const [live, setLive] = useState(null);
  const history = useRef([]);
  const pointers = useRef(new Map());
  const gesture = useRef(null);
  const viewRef = useRef(view);
  viewRef.current = view;

  const layout = useCallback(() => {
    const el = stage.current;
    if (!el || !nat) return;
    const r = el.getBoundingClientRect();
    const ratio = nat.w / nat.h;
    let w = Math.min(r.width - 24, nat.w * 2.2);
    let h = w / ratio;
    if (h > r.height - 24) {
      h = r.height - 24;
      w = h * ratio;
    }
    setFit({ w, h, cw: r.width, ch: r.height });
    setView({ s: 1, x: (r.width - w) / 2, y: (r.height - h) / 2 });
  }, [nat]);

  useLayoutEffect(() => {
    layout();
  }, [layout]);

  useEffect(() => {
    const el = img.current;
    if (!nat && el?.complete && el.naturalWidth) setNat({ w: el.naturalWidth, h: el.naturalHeight });
  }, [nat]);

  useEffect(() => {
    window.addEventListener("resize", layout);
    return () => window.removeEventListener("resize", layout);
  }, [layout]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const zoomAt = useCallback(
    (factor, px, py) => {
      setView((v) => {
        const s = Math.min(MAX, Math.max(MIN, v.s * factor));
        if (!fit) return v;
        const cx = px ?? fit.cw / 2;
        const cy = py ?? fit.ch / 2;
        const k = s / v.s;
        return { s, x: cx - (cx - v.x) * k, y: cy - (cy - v.y) * k };
      });
    },
    [fit],
  );

  const reset = () => {
    if (!fit) return;
    setView({ s: 1, x: (fit.cw - fit.w) / 2, y: (fit.ch - fit.h) / 2 });
  };

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const wheel = (e) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoomAt(Math.exp(-e.deltaY * 0.0018), e.clientX - r.left, e.clientY - r.top);
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [zoomAt]);

  const commit = (next) => {
    history.current.push(strokes);
    if (history.current.length > 60) history.current.shift();
    setStrokes(next);
    if (nat) onSave({ w: nat.w, h: nat.h, s: next });
  };

  const undo = () => {
    const prev = history.current.pop();
    if (!prev) return;
    setStrokes(prev);
    if (nat) onSave({ w: nat.w, h: nat.h, s: prev });
  };

  useEffect(() => {
    const key = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "+" || e.key === "=") zoomAt(1.25);
      else if (e.key === "-") zoomAt(0.8);
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        undo();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  const toImage = (cx, cy) => {
    const r = img.current.getBoundingClientRect();
    return [Math.round(((cx - r.left) / r.width) * nat.w * 10) / 10, Math.round(((cy - r.top) / r.height) * nat.h * 10) / 10];
  };

  const unit = () => (nat && fit ? nat.w / (fit.w * viewRef.current.s) : 1);

  const eraseAt = (cx, cy, list) => {
    const [x, y] = toImage(cx, cy);
    const r = 14 * unit();
    return list.filter((s) => {
      for (let i = 0; i < s.p.length; i += 2) if (Math.hypot(s.p[i] - x, s.p[i + 1] - y) < r + s.w / 2) return false;
      return true;
    });
  };

  const down = (e) => {
    if (!nat || !fit) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const r = stage.current.getBoundingClientRect();
    if (pointers.current.size === 2) {
      setLive(null);
      const [a, b] = [...pointers.current.values()];
      gesture.current = { type: "pinch", d: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2 - r.left, my: (a.y + b.y) / 2 - r.top, v: viewRef.current };
      return;
    }
    if (pointers.current.size > 2) return;
    if (tool === "pen" && e.button === 0) {
      const [x, y] = toImage(e.clientX, e.clientY);
      const stroke = { c: color, w: Math.round(PEN_SIZES[size] * unit() * 10) / 10, p: [x, y] };
      gesture.current = { type: "draw", stroke };
      setLive(stroke);
    } else if (tool === "eraser" && e.button === 0) {
      gesture.current = { type: "erase", before: strokes, list: eraseAt(e.clientX, e.clientY, strokes) };
      setStrokes(gesture.current.list);
    } else {
      gesture.current = { type: "pan", sx: e.clientX, sy: e.clientY, v: viewRef.current };
    }
  };

  const move = (e) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesture.current;
    if (!g) return;
    if (g.type === "pinch" && pointers.current.size >= 2) {
      const r = stage.current.getBoundingClientRect();
      const [a, b] = [...pointers.current.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const mx = (a.x + b.x) / 2 - r.left;
      const my = (a.y + b.y) / 2 - r.top;
      const s = Math.min(MAX, Math.max(MIN, (g.v.s * d) / g.d));
      const k = s / g.v.s;
      setView({ s, x: mx - (g.mx - g.v.x) * k, y: my - (g.my - g.v.y) * k });
    } else if (g.type === "pan") {
      setView({ ...g.v, x: g.v.x + e.clientX - g.sx, y: g.v.y + e.clientY - g.sy });
    } else if (g.type === "draw") {
      const [x, y] = toImage(e.clientX, e.clientY);
      const p = g.stroke.p;
      if (Math.hypot(p[p.length - 2] - x, p[p.length - 1] - y) < 1.2 * unit()) return;
      g.stroke = { ...g.stroke, p: [...p, x, y] };
      setLive(g.stroke);
    } else if (g.type === "erase") {
      g.list = eraseAt(e.clientX, e.clientY, g.list);
      setStrokes(g.list);
    }
  };

  const up = (e) => {
    pointers.current.delete(e.pointerId);
    const g = gesture.current;
    if (!g) return;
    if (g.type === "draw") {
      setLive(null);
      gesture.current = null;
      commit([...strokes, g.stroke]);
    } else if (g.type === "erase") {
      gesture.current = null;
      if (g.list.length !== g.before.length) {
        history.current.push(g.before);
        onSave({ w: nat.w, h: nat.h, s: g.list });
      }
    } else if (g.type === "pinch") {
      if (pointers.current.size < 2) gesture.current = null;
    } else {
      gesture.current = null;
    }
  };

  const src = fig.fig;
  const drawingNow = nat ? { w: nat.w, h: nat.h, s: strokes } : null;

  return createPortal(
    <motion.div className={styles.viewer} role="dialog" aria-modal="true" aria-label={fig.alt || t("exams.viewer.title")} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className={styles.topBar}>
        <button type="button" className={styles.tb} onClick={onClose} aria-label={t("exams.viewer.close")} title={t("exams.viewer.close")}>
          <Icon name="close" size={22} />
        </button>
        <span className={styles.title}>{fig.alt}</span>
        <button type="button" className={styles.tb} onClick={() => zoomAt(0.8)} aria-label={t("exams.viewer.zoomOut")} title={t("exams.viewer.zoomOut")}>
          <Icon name="zoomOut" size={22} />
        </button>
        <button type="button" className={styles.pct} onClick={reset} title={t("exams.viewer.reset")}>
          {Math.round(view.s * 100)}%
        </button>
        <button type="button" className={styles.tb} onClick={() => zoomAt(1.25)} aria-label={t("exams.viewer.zoomIn")} title={t("exams.viewer.zoomIn")}>
          <Icon name="zoomIn" size={22} />
        </button>
      </div>
      <div ref={stage} className={styles.stage} data-tool={tool} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onContextMenu={(e) => e.preventDefault()}>
        <div className={styles.canvas} style={fit ? { width: fit.w, height: fit.h, transform: `translate(${view.x}px, ${view.y}px) scale(${view.s})` } : { visibility: "hidden" }}>
          <img
            ref={img}
            src={src}
            alt={fig.alt || ""}
            draggable={false}
            onLoad={(e) => {
              if (!nat) setNat({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight });
            }}
          />
          {drawingNow && <Strokes drawing={drawingNow} live={live} className={styles.ink} />}
        </div>
      </div>
      <div className={styles.tools} role="toolbar" aria-label={t("exams.viewer.tools")}>
        <div className={styles.group}>
          {[
            { id: "move", icon: "panTool" },
            { id: "pen", icon: "brush" },
            { id: "eraser", icon: "eraser" },
          ].map((x) => (
            <button key={x.id} type="button" className={styles.tool} data-on={tool === x.id || undefined} aria-pressed={tool === x.id} onClick={() => setTool(x.id)} title={t(`exams.viewer.${x.id}`)} aria-label={t(`exams.viewer.${x.id}`)}>
              <Icon name={x.icon} size={20} />
            </button>
          ))}
        </div>
        {tool === "pen" && (
          <div className={styles.group}>
            {PEN_COLORS.map((c, i) => (
              <button key={c} type="button" className={styles.color} style={{ background: c }} data-on={color === c || undefined} aria-pressed={color === c} onClick={() => setColor(c)} aria-label={t(`exams.viewer.colors.${i}`)} title={t(`exams.viewer.colors.${i}`)} />
            ))}
            <span className={styles.sep} />
            {PEN_SIZES.map((w, i) => (
              <button key={w} type="button" className={styles.tool} data-on={size === i || undefined} aria-pressed={size === i} onClick={() => setSize(i)} aria-label={t(`exams.viewer.sizes.${i}`)} title={t(`exams.viewer.sizes.${i}`)}>
                <i className={styles.dot} style={{ width: 4 + i * 5, height: 4 + i * 5, background: color }} />
              </button>
            ))}
          </div>
        )}
        <div className={styles.group}>
          <button type="button" className={styles.tool} onClick={undo} disabled={!history.current.length} aria-label={t("exams.viewer.undo")} title={t("exams.viewer.undo")}>
            <Icon name="undo" size={20} />
          </button>
          <button type="button" className={styles.tool} onClick={() => strokes.length && commit([])} disabled={!strokes.length} aria-label={t("exams.viewer.clear")} title={t("exams.viewer.clear")}>
            <Icon name="delete" size={20} />
          </button>
        </div>
      </div>
    </motion.div>,
    document.body,
  );
}
