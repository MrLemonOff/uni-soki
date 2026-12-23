"use client";

import { useEffect, useRef } from "react";
import Icon from "../../../components/Icon";
import styles from "./Graph.module.css";

function Field({ latex, placeholder, label, live, register, id }) {
  const ref = useRef(null);

  useEffect(() => {
    const mf = ref.current;
    if (!mf) return;
    register(id, mf);
    mf.mathVirtualKeyboardPolicy = "manual";
    mf.menuItems = [];
    mf.popoverPolicy = "off";
    mf.smartFence = true;
    if (mf.value !== latex) mf.value = latex;
    const onInput = () => live.current.input(mf.value);
    const onKey = (e) => {
      if (e.key === "Enter" && !e.isComposing) {
        e.preventDefault();
        e.stopPropagation();
        live.current.enter();
      } else if (e.key === "Backspace" && mf.value === "") {
        e.preventDefault();
        e.stopPropagation();
        live.current.remove();
      }
    };
    const onMoveOut = (e) => {
      const dir = e.detail?.direction;
      const step = dir === "upward" ? -1 : dir === "downward" ? 1 : 0;
      if (step && live.current.move(step)) e.preventDefault();
    };
    const onFocus = () => live.current.focus(mf);
    mf.addEventListener("input", onInput);
    mf.addEventListener("keydown", onKey, true);
    mf.addEventListener("move-out", onMoveOut);
    mf.addEventListener("focus", onFocus);
    return () => {
      mf.removeEventListener("input", onInput);
      mf.removeEventListener("keydown", onKey, true);
      mf.removeEventListener("move-out", onMoveOut);
      mf.removeEventListener("focus", onFocus);
      register(id, null);
    };
  }, [id]);

  useEffect(() => {
    const mf = ref.current;
    if (mf && mf.value !== latex) mf.value = latex;
  }, [latex]);

  return (
    <div className={styles.field}>
      <math-field ref={ref} className={styles.math} aria-label={label} />
      {!latex && (
        <span className={styles.ph} aria-hidden="true">
          {placeholder}
        </span>
      )}
    </div>
  );
}

export default function Row({ row, index, p, value, color, active, range, playing, register, on, t }) {
  const live = useRef(on);
  live.current = on;
  const isVar = p.kind === "var";
  const shown = !row.hidden && p.kind !== "empty" && p.kind !== "error" && p.kind !== "def" && !isVar;
  const canPoints = p.kind === "fn";
  return (
    <li className={styles.row} data-active={active || undefined} style={{ "--c": color }}>
      <div className={styles.rowHead}>
        <button
          type="button"
          className={styles.dot}
          data-off={!shown && !isVar ? "" : undefined}
          data-bad={p.kind === "error" ? "" : undefined}
          onClick={on.hide}
          title={row.hidden ? t("studio.graph.show") : t("studio.graph.hide")}
          aria-label={row.hidden ? t("studio.graph.show") : t("studio.graph.hide")}
        >
          {p.kind === "error" ? "!" : index + 1}
        </button>
        <Field id={row.id} latex={row.latex ?? ""} placeholder={t("studio.graph.placeholder")} label={`${t("studio.graph.expression")} ${index + 1}`} live={live} register={register} />
        <div className={styles.actions}>
          {canPoints && (
            <button type="button" data-on={row.points || undefined} onClick={on.points} title={t("studio.graph.points")} aria-label={t("studio.graph.points")} aria-pressed={!!row.points}>
              <Icon name="target" size={18} />
            </button>
          )}
          <button type="button" className={styles.swatch} onClick={on.color} title={t("studio.graph.color")} aria-label={t("studio.graph.color")} />
          <button type="button" onClick={on.remove} title={t("studio.graph.remove")} aria-label={t("studio.graph.remove")}>
            <Icon name="close" size={18} />
          </button>
        </div>
      </div>
      {p.kind === "error" && <div className={styles.err}>{t("studio.graph.error")}</div>}
      {p.kind === "ineqImplicit" && <div className={styles.err}>{t("studio.graph.unsupported")}</div>}
      {isVar && (
        <div className={styles.slider}>
          <input className={styles.lim} type="number" value={range.min} onChange={(e) => on.range({ ...range, min: Number(e.target.value) })} aria-label={t("studio.graph.min")} />
          <input
            type="range"
            min={range.min}
            max={range.max}
            step={(range.max - range.min) / 400 || 0.01}
            value={Math.min(range.max, Math.max(range.min, value ?? 0))}
            onChange={(e) => on.slider(Number(e.target.value))}
            aria-label={p.name}
          />
          <input className={styles.lim} type="number" value={range.max} onChange={(e) => on.range({ ...range, max: Number(e.target.value) })} aria-label={t("studio.graph.max")} />
          <button type="button" className={styles.play} data-on={playing || undefined} onClick={on.play} title={t("studio.graph.animate")} aria-label={t("studio.graph.animate")}>
            <Icon name={playing ? "pause" : "play"} size={16} />
          </button>
        </div>
      )}
    </li>
  );
}
