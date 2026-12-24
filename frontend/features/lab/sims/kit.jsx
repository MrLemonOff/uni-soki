"use client";

import { useI18n } from "../../../i18n/I18nProvider";
import styles from "./Sims.module.css";

export function useWord() {
  const { t } = useI18n();
  return (key) => t(`sim.words.${key}`);
}

export const fmt = (v, d = 2) => (Number.isFinite(v) ? String(Number(v.toFixed(d))) : "∞");

export function Range({ label, value, set, min, max, step = 1, unit = "" }) {
  return (
    <label className={styles.range}>
      <span>
        {label}
        <strong dir="ltr">
          {fmt(value)} {unit}
        </strong>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))} />
    </label>
  );
}

export function Controls({ children }) {
  return <div className={styles.controls}>{children}</div>;
}

export function Readouts({ items }) {
  return (
    <dl className={styles.readouts}>
      {items.map(([name, value]) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd dir="ltr">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Arrow({ x1, y1, x2, y2, color = "currentColor", width = 2.5 }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const head = (s) => `${x2 - 9 * Math.cos(a + s)},${y2 - 9 * Math.sin(a + s)}`;
  if (Math.hypot(x2 - x1, y2 - y1) < 4) return null;
  return (
    <g stroke={color} strokeWidth={width} fill={color}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      <polygon points={`${x2},${y2} ${head(0.45)} ${head(-0.45)}`} stroke="none" />
    </g>
  );
}
