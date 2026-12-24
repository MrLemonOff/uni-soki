"use client";

import { useMemo, useState } from "react";
import { Arrow, Controls, Range, Readouts, fmt, useWord } from "./kit";
import styles from "./Sims.module.css";

function fieldAt(x, y, charges) {
  let ex = 0;
  let ey = 0;
  let v = 0;
  for (const c of charges) {
    const dx = x - c.x;
    const dy = y - c.y;
    const r = Math.hypot(dx, dy) || 1;
    ex += (c.q * dx) / r ** 3;
    ey += (c.q * dy) / r ** 3;
    v += c.q / r;
  }
  return { ex, ey, v };
}

function fieldLines(charges) {
  const positive = charges.filter((c) => c.q > 0);
  const seeds = positive.length ? positive : charges.filter((c) => c.q < 0);
  const sign = positive.length ? 1 : -1;
  return seeds.flatMap((c) =>
    Array.from({ length: Math.round(Math.abs(c.q) * 6) }, (_, i) => {
      const a = (2 * Math.PI * (i + 0.5)) / Math.round(Math.abs(c.q) * 6);
      let x = c.x + 14 * Math.cos(a);
      let y = c.y + 14 * Math.sin(a);
      const points = [`${x.toFixed(1)},${y.toFixed(1)}`];
      for (let n = 0; n < 400; n++) {
        const { ex, ey } = fieldAt(x, y, charges);
        const norm = Math.hypot(ex, ey);
        if (!norm) break;
        x += (sign * 5 * ex) / norm;
        y += (sign * 5 * ey) / norm;
        points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
        if (x < -40 || x > 640 || y < -40 || y > 340) break;
        if (charges.some((o) => o.q * sign < 0 && Math.hypot(x - o.x, y - o.y) < 12)) break;
      }
      return points.join(" ");
    }),
  );
}

export function Field() {
  const w = useWord();
  const [q1, setQ1] = useState(2);
  const [q2, setQ2] = useState(-2);
  const [gap, setGap] = useState(200);
  const [probe, setProbe] = useState({ x: 300, y: 70 });
  const charges = useMemo(() => [{ q: q1, x: 300 - gap / 2, y: 150 }, { q: q2, x: 300 + gap / 2, y: 150 }], [q1, q2, gap]);
  const lines = useMemo(() => fieldLines(charges), [charges]);
  const { ex, ey, v } = fieldAt(probe.x, probe.y, charges);
  const norm = Math.hypot(ex, ey);
  const move = (event) => {
    const box = event.currentTarget.getBoundingClientRect();
    setProbe({ x: ((event.clientX - box.left) / box.width) * 600, y: ((event.clientY - box.top) / box.height) * 300 });
  };
  const k = 9e9 * 1e-9;
  return (
    <>
      <svg className={styles.view} viewBox="0 0 600 300" role="img" aria-label={w("field")} onPointerDown={move} onPointerMove={(e) => e.buttons && move(e)} data-drag="">
        {lines.map((points, i) => (
          <polyline key={i} points={points} className={styles.thin} />
        ))}
        {charges.map(
          (c, i) =>
            c.q !== 0 && (
              <g key={i}>
                <circle cx={c.x} cy={c.y} r="14" className={c.q > 0 ? styles.plus : styles.minus} />
                <text x={c.x} y={c.y + 6} textAnchor="middle" className={styles.sign}>
                  {c.q > 0 ? "+" : "−"}
                </text>
              </g>
            ),
        )}
        {norm > 0 && <Arrow x1={probe.x} y1={probe.y} x2={probe.x + (ex / norm) * 40} y2={probe.y + (ey / norm) * 40} />}
        <circle cx={probe.x} cy={probe.y} r="6" className={styles.dot} />
      </svg>
      <p className={styles.hint}>{w("tapProbe")}</p>
      <Controls>
        <Range label="q1" value={q1} set={setQ1} min={-3} max={3} unit="nC" />
        <Range label="q2" value={q2} set={setQ2} min={-3} max={3} unit="nC" />
        <Range label={w("distance")} value={gap} set={setGap} min={60} max={420} step={10} unit="cm" />
      </Controls>
      <Readouts
        items={[
          [w("field"), `${fmt(k * norm * 1e4, 1)} V/m`],
          [w("potential"), `${fmt(k * v * 1e2, 1)} V`],
        ]}
      />
    </>
  );
}

export function Refraction() {
  const w = useWord();
  const [n1, setN1] = useState(1);
  const [n2, setN2] = useState(1.5);
  const [angle, setAngle] = useState(40);
  const i = (angle * Math.PI) / 180;
  const s = (n1 * Math.sin(i)) / n2;
  const through = s <= 1;
  const r = through ? Math.asin(s) : 0;
  const limit = n1 > n2 ? (Math.asin(n2 / n1) * 180) / Math.PI : null;
  const O = [300, 150];
  const L = 130;
  return (
    <>
      <svg className={styles.view} viewBox="0 0 600 300" role="img" aria-label={w("refraction")}>
        <rect x="0" y="150" width="600" height="150" className={styles.medium} style={{ opacity: Math.min(0.5, (n2 - 1) * 0.5 + 0.08) }} />
        <line x1="0" y1="150" x2="600" y2="150" className={styles.axis} />
        <line x1="300" y1="10" x2="300" y2="290" className={styles.dash} />
        <Arrow x1={O[0] - L * Math.sin(i)} y1={O[1] - L * Math.cos(i)} x2={O[0]} y2={O[1]} color="var(--c)" />
        <g opacity={through ? 0.35 : 1}>
          <Arrow x1={O[0]} y1={O[1]} x2={O[0] + L * Math.sin(i)} y2={O[1] - L * Math.cos(i)} color="var(--c)" />
        </g>
        {through && <Arrow x1={O[0]} y1={O[1]} x2={O[0] + L * Math.sin(r)} y2={O[1] + L * Math.cos(r)} color="var(--c)" />}
        <text x="16" y="28" className={styles.label}>
          n1 = {fmt(n1)}
        </text>
        <text x="16" y="282" className={styles.label}>
          n2 = {fmt(n2)}
        </text>
      </svg>
      <Controls>
        <Range label={w("incidence")} value={angle} set={setAngle} min={0} max={89} unit="°" />
        <Range label="n1" value={n1} set={setN1} min={1} max={2.4} step={0.01} />
        <Range label="n2" value={n2} set={setN2} min={1} max={2.4} step={0.01} />
      </Controls>
      <Readouts
        items={[
          [w("refracted"), through ? `${fmt((r * 180) / Math.PI, 1)}°` : w("totalReflection")],
          [w("reflected"), `${angle}°`],
          [w("critical"), limit === null ? "—" : `${fmt(limit, 1)}°`],
        ]}
      />
    </>
  );
}

export function Lens() {
  const w = useWord();
  const [f, setF] = useState(10);
  const [p, setP] = useState(30);
  const [h, setH] = useState(4);
  const inverse = 1 / f - 1 / p;
  const image = Math.abs(inverse) < 1e-9 ? Infinity : 1 / inverse;
  const gain = -image / p;
  const sx = 5;
  const sy = 10;
  const X = (x) => 300 + x * sx;
  const Y = (y) => 150 - y * sy;
  const tip = [-p, h];
  const through = (x0, y0, slope, to) => [X(to), Y(y0 + slope * (to - x0))];
  const rays = [
    [h, -h / f],
    [0, -h / p],
    [h - (h * p) / (p - f || 1e-6), 0],
  ];
  return (
    <>
      <svg className={styles.view} viewBox="0 0 600 300" role="img" aria-label={w("lens")}>
        <line x1="0" y1="150" x2="600" y2="150" className={styles.axis} />
        <Arrow x1={300} y1={150} x2={300} y2={f > 0 ? 20 : 45} />
        <Arrow x1={300} y1={150} x2={300} y2={f > 0 ? 280 : 255} />
        {[-f, f].map((x, n) => (
          <g key={n}>
            <circle cx={X(x)} cy="150" r="4" className={styles.dot} />
            <text x={X(x)} y="170" textAnchor="middle" className={styles.label}>
              {n ? "F'" : "F"}
            </text>
          </g>
        ))}
        {rays.map(([y0, slope], n) => {
          const end = through(0, y0, slope, 60);
          const back = through(0, y0, slope, -60);
          return (
            <g key={n}>
              <polyline points={`${X(tip[0])},${Y(tip[1])} ${X(0)},${Y(y0)} ${end.join(",")}`} className={styles.thin} />
              {image < 0 && <line x1={X(0)} y1={Y(y0)} x2={back[0]} y2={back[1]} className={styles.dash} />}
            </g>
          );
        })}
        <Arrow x1={X(-p)} y1={150} x2={X(-p)} y2={Y(h)} width={3.5} />
        {Number.isFinite(image) && <Arrow x1={X(image)} y1={150} x2={X(image)} y2={Y(h * gain)} color="var(--c)" width={3.5} />}
      </svg>
      <Controls>
        <Range label="f'" value={f} set={(v) => setF(v || 1)} min={-20} max={20} unit="cm" />
        <Range label={w("objectDistance")} value={p} set={setP} min={2} max={60} unit="cm" />
        <Range label={w("objectSize")} value={h} set={setH} min={1} max={8} unit="cm" />
      </Controls>
      <Readouts
        items={[
          ["OA'", Number.isFinite(image) ? `${fmt(image)} cm` : w("atInfinity")],
          [w("magnification"), fmt(gain)],
          [w("nature"), Number.isFinite(image) ? `${image > 0 ? w("real") : w("virtual")}, ${gain < 0 ? w("inverted") : w("upright")}` : "—"],
        ]}
      />
    </>
  );
}
