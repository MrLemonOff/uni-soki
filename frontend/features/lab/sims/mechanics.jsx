"use client";

import { useState } from "react";
import { Arrow, Controls, Range, Readouts, fmt, useWord } from "./kit";
import styles from "./Sims.module.css";

export function Projectile() {
  const w = useWord();
  const [v, setV] = useState(20);
  const [angle, setAngle] = useState(45);
  const [g, setG] = useState(9.8);
  const [part, setPart] = useState(0.4);
  const a = (angle * Math.PI) / 180;
  const flight = (2 * v * Math.sin(a)) / g;
  const reach = v * Math.cos(a) * flight;
  const top = (v * Math.sin(a)) ** 2 / (2 * g);
  const scale = 540 / Math.max(reach, top * 2.2, 1);
  const at = (t) => [30 + v * Math.cos(a) * t * scale, 270 - (v * Math.sin(a) * t - (g * t * t) / 2) * scale];
  const path = Array.from({ length: 61 }, (_, i) => at((flight * i) / 60).join(",")).join(" ");
  const t = flight * part;
  const [x, y] = at(t);
  const vx = v * Math.cos(a);
  const vy = v * Math.sin(a) - g * t;
  return (
    <>
      <svg className={styles.view} viewBox="0 0 600 300" role="img" aria-label={w("trajectory")}>
        <line x1="10" y1="270" x2="590" y2="270" className={styles.axis} />
        <polyline points={path} className={styles.curve} />
        <Arrow x1={x} y1={y} x2={x + vx * 2.4} y2={y - vy * 2.4} />
        <circle cx={x} cy={y} r="7" className={styles.dot} />
      </svg>
      <Controls>
        <Range label={w("speed")} value={v} set={setV} min={5} max={50} unit="m/s" />
        <Range label={w("angle")} value={angle} set={setAngle} min={5} max={85} unit="°" />
        <Range label={w("gravity")} value={g} set={setG} min={1.6} max={24.8} step={0.1} unit="m/s²" />
        <Range label={w("instant")} value={part} set={setPart} min={0} max={1} step={0.01} />
      </Controls>
      <Readouts
        items={[
          [w("range"), `${fmt(reach)} m`],
          [w("height"), `${fmt(top)} m`],
          [w("duration"), `${fmt(flight)} s`],
          [w("speed"), `${fmt(Math.hypot(vx, vy))} m/s`],
        ]}
      />
    </>
  );
}

export function Collision() {
  const w = useWord();
  const [m1, setM1] = useState(2);
  const [m2, setM2] = useState(1);
  const [v1, setV1] = useState(4);
  const [v2, setV2] = useState(-2);
  const [e, setE] = useState(1);
  const [t, setT] = useState(-1);
  const meet = v1 > v2;
  const total = m1 * v1 + m2 * v2;
  const w1 = meet ? (total + m2 * e * (v2 - v1)) / (m1 + m2) : v1;
  const w2 = meet ? (total + m1 * e * (v1 - v2)) / (m1 + m2) : v2;
  const size = (m) => 34 + m * 8;
  const pos = (u, after, side) => 300 + side * (size(side < 0 ? m1 : m2) / 2) + (t < 0 ? u : after) * t * 26;
  const x1 = pos(v1, w1, -1);
  const x2 = pos(v2, w2, 1);
  const energy = (a, b) => (m1 * a * a + m2 * b * b) / 2;
  const cart = (x, m, speed, cls, name) => (
    <g>
      <rect x={x - size(m) / 2} y={110 - size(m)} width={size(m)} height={size(m)} rx="6" className={cls} />
      <text x={x} y={132} textAnchor="middle" className={styles.label}>
        {name}
      </text>
      <Arrow x1={x} y1={150} x2={x + speed * 12} y2={150} />
    </g>
  );
  return (
    <>
      <svg className={styles.view} viewBox="0 0 600 170" role="img" aria-label={w("collision")}>
        <line x1="10" y1="111" x2="590" y2="111" className={styles.axis} />
        {cart(x1, m1, t < 0 ? v1 : w1, styles.blockA, "m1")}
        {cart(x2, m2, t < 0 ? v2 : w2, styles.blockB, "m2")}
      </svg>
      <Controls>
        <Range label="m1" value={m1} set={setM1} min={1} max={6} unit="kg" />
        <Range label="m2" value={m2} set={setM2} min={1} max={6} unit="kg" />
        <Range label="v1" value={v1} set={setV1} min={-6} max={6} unit="m/s" />
        <Range label="v2" value={v2} set={setV2} min={-6} max={6} unit="m/s" />
        <Range label={w("restitution")} value={e} set={setE} min={0} max={1} step={0.05} />
        <Range label={w("instant")} value={t} set={setT} min={-1.5} max={1.5} step={0.05} unit="s" />
      </Controls>
      <Readouts
        items={[
          ["v1'", `${fmt(w1)} m/s`],
          ["v2'", `${fmt(w2)} m/s`],
          [w("momentum"), `${fmt(total)} → ${fmt(m1 * w1 + m2 * w2)} kg·m/s`],
          [w("kinetic"), `${fmt(energy(v1, v2))} → ${fmt(energy(w1, w2))} J`],
        ]}
      />
    </>
  );
}

export function Cooling() {
  const w = useWord();
  const [hot, setHot] = useState(80);
  const [room, setRoom] = useState(20);
  const [k, setK] = useState(4);
  const [minute, setMinute] = useState(5);
  const temp = (m) => room + (hot - room) * Math.exp((-k / 1000) * m * 60);
  const x = (m) => 50 + (m / 30) * 530;
  const y = (v) => 260 - (v / 100) * 240;
  const path = Array.from({ length: 121 }, (_, i) => `${x(i / 4)},${y(temp(i / 4))}`).join(" ");
  return (
    <>
      <svg className={styles.view} viewBox="0 0 600 290" role="img" aria-label={w("temperature")}>
        {[0, 20, 40, 60, 80, 100].map((v) => (
          <g key={v}>
            <line x1="50" y1={y(v)} x2="580" y2={y(v)} className={styles.grid} />
            <text x="44" y={y(v) + 4} textAnchor="end" className={styles.label}>
              {v}
            </text>
          </g>
        ))}
        {[0, 5, 10, 15, 20, 25, 30].map((m) => (
          <text key={m} x={x(m)} y="280" textAnchor="middle" className={styles.label}>
            {m} min
          </text>
        ))}
        <line x1="50" y1={y(room)} x2="580" y2={y(room)} className={styles.dash} />
        <polyline points={path} className={styles.curve} />
        <circle cx={x(minute)} cy={y(temp(minute))} r="7" className={styles.dot} />
      </svg>
      <Controls>
        <Range label={w("startTemp")} value={hot} set={setHot} min={30} max={100} unit="°C" />
        <Range label={w("roomTemp")} value={room} set={setRoom} min={0} max={30} unit="°C" />
        <Range label={w("coolingConstant")} value={k} set={setK} min={0.5} max={15} step={0.5} unit="10⁻³ s⁻¹" />
        <Range label={w("instant")} value={minute} set={setMinute} min={0} max={30} step={0.5} unit="min" />
      </Controls>
      <Readouts
        items={[
          [w("temperature"), `${fmt(temp(minute), 1)} °C`],
          ["τ = 1/k", `${fmt(1000 / k / 60, 1)} min`],
          [w("halfGap"), `${fmt((Math.log(2) * 1000) / k / 60, 1)} min`],
        ]}
      />
    </>
  );
}
