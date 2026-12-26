import { bounce, clamp, ease, heat, num, rnd, tx } from "../paint";

const R = String.raw;
const GAS = 8.314;

const jar = (s, x, y, w, h) => {
  s.path([[x, y], [x, y + h], [x + w, y + h], [x + w, y]], "ink", 3);
};

function vessel(k, height) {
  k.cyl(3.4, 0.4, "dark", 0, 0.2, 0);
  k.cyl(2.75, height, "glass", 0, 0.4 + height / 2, 0, { o: 0.24, r: 0.1, open: true, two: true });
  k.ring(2.75, 0.07, "metal", 0, 0.4 + height, 0, k.METALLIC).rotation.x = Math.PI / 2;
  const piston = k.group();
  k.cyl(2.66, 0.35, "metal", 0, 0.18, 0, k.METALLIC, piston);
  k.cyl(0.22, 3, "metal", 0, 1.8, 0, k.METALLIC, piston);
  k.cyl(1, 0.25, "orange", 0, 3.35, 0, {}, piston);
  return piston;
}

function molecules(k, count, color) {
  const list = Array.from({ length: count }, (_, i) => k.ball(0.17, color, 0, 0, 0, { own: true, r: 0.35 }));
  return (travel, top, c) =>
    list.forEach((b, i) => {
      const at = (j, v) => bounce(rnd(i * 3 + j) * 2 + travel * (0.35 + 0.4 * rnd(i * 5 + j)) * v) * 2 - 1;
      const x = at(1, 1);
      const z = at(2, 0.9);
      b.position.set(x * 1.75, 0.65 + (at(3, 1.1) * 0.5 + 0.5) * Math.max(0.1, top - 0.95), z * 1.75);
      if (c) k.paint(b, c);
    });
}

const gas = {
  id: "gas",
  view: { at: [0, 4.6, 0], r: 6.2, az: -24, el: 14 },
  vars: [
    { id: "T", sym: "T", unit: "K", min: 100, max: 600, step: 10, init: 300 },
    { id: "V", sym: "V", unit: "L", min: 5, max: 30, step: 1, init: 15 },
    { id: "n", sym: "n", unit: "mol", min: 0.5, max: 3, step: 0.5, init: 1 },
  ],
  setup(p) {
    const P = (p.n * GAS * p.T) / (p.V / 1000);
    return { P, bar: P / 1e5, count: Math.round(p.n * 14), speed: Math.sqrt(p.T / 300) * 1.6, color: heat((p.T - 100) / 500) };
  },
  phase: (p, d) => (d.bar < 1.5 ? 0 : d.bar < 5 ? 1 : 2),
  grip: (p) => [110, 204 - (p.V / 30) * 176],
  drag: (p, [, y]) => ({ V: ((204 - y) / 176) * 30 }),
  draw(s, p, d, t, w) {
    const top = 236 - (p.V / 30) * 176;
    s.rect(42, top + 8, 136, 228 - top, d.color, 0.12, 2);
    jar(s, 40, 40, 140, 198);
    for (let i = 0; i < d.count; i += 1) {
      const x = 48 + bounce(rnd(i) * 2 + t * d.speed * (0.3 + 0.4 * rnd(i + 40))) * 124;
      const y = top + 16 + bounce(rnd(i + 80) * 2 + t * d.speed * (0.3 + 0.4 * rnd(i + 120))) * Math.max(4, 212 - top);
      s.dot(x, y, 4.2, d.color);
    }
    s.rect(41, top - 4, 138, 12, "metal");
    s.line(110, top - 4, 110, top - 32, "metal", 7);
    s.tag(`V = ${num(p.V)} L`, 110, 256);
    const share = Math.sqrt(clamp(d.bar / 30, 0, 1));
    const a = Math.PI * (0.8 + 1.4 * share);
    s.ring(272, 88, 48, "soft", 5);
    for (let i = 0; i <= 10; i += 1) {
      const b = Math.PI * (0.8 + 0.14 * i);
      s.line(272 + 39 * Math.cos(b), 88 + 39 * Math.sin(b), 272 + 44 * Math.cos(b), 88 + 44 * Math.sin(b), i > 7 ? "red" : "soft", 2);
    }
    s.line(272, 88, 272 + 34 * Math.cos(a), 88 + 34 * Math.sin(a), "red", 4);
    s.dot(272, 88, 5, "ink");
    s.text(`P = ${num(d.bar)} bar`, 272, 158, { size: 17, bold: true });
    s.text(w("gauge"), 272, 28, { c: "soft", size: 12, bold: true });
    s.frame(214, 182, 116, 14, "line", 1.5, 7);
    s.rect(214, 182, 116 * clamp((p.T - 60) / 540, 0, 1), 14, d.color, 1, 7);
    s.text(`T = ${num(p.T)} K`, 272, 218, { size: 15, bold: true });
    s.text(`n = ${num(p.n)} mol`, 272, 242, { size: 13, c: "soft", bold: true });
  },
  build(k, p, d) {
    const top = 0.4 + (p.V / 30) * 6.6;
    const piston = vessel(k, 7.4);
    piston.position.y = top;
    const move = molecules(k, d.count, d.color);
    const flame = k.glow(p.T >= 300 ? "orange" : "blue", 1 + (Math.abs(p.T - 300) / 300) * 5, 0, 0.6, 3);
    k.tag(`P = ${num(d.bar)} bar`, [0, top + 4.1, 0], "red");
    k.tag(`T = ${num(p.T)} K`, [3.6, 1.1, 2], d.color);
    k.tag(`V = ${num(p.V)} L`, [-3.4, top / 2 + 0.4, 1], "blue");
    return (t) => {
      move(t * d.speed, top);
      flame.scale.setScalar((1 + (Math.abs(p.T - 300) / 300) * 5) * (1 + 0.06 * Math.sin(t * 9)));
      piston.position.y = top + 0.03 * Math.sin(t * 11) * d.speed;
    };
  },
  results: (p, d) => [
    [R`P=\frac{nRT}{V}`, R`P=\frac{${tx(p.n)}\times 8.314\times ${tx(p.T)}}{${tx(p.V / 1000)}}=${tx(d.P)}\,\text{Pa}`, "P"],
    [R`U=\tfrac32 nRT`, R`U=${tx(1.5 * p.n * GAS * p.T)}\,\text{J}`, "U"],
    [R`PV=nRT`, R`PV=${tx(p.n * GAS * p.T)}\,\text{J}`, "PV"],
  ],
  tries: [{ T: 600 }, { V: 5 }, { n: 3 }],
};

const CV = 2.5 * GAS;
const START = { V: 10, T: 300, P: (GAS * 300) / 0.01 };

const STATES = {
  isotherme: (r) => ({ V: 10 * r, P: START.P / r, T: 300 }),
  isobare: (r) => ({ V: 10 * r, P: START.P, T: 300 * r }),
  isochore: (r) => ({ V: 10, P: START.P * r, T: 300 * r }),
  adiabatique: (r) => ({ V: 10 * r, P: START.P * r ** -1.4, T: 300 * r ** -0.4 }),
};
const WORK = {
  isotherme: (r) => -GAS * 300 * Math.log(r),
  isobare: (r) => -START.P * 0.01 * (r - 1),
  isochore: () => 0,
  adiabatique: (r) => CV * 300 * (r ** -0.4 - 1),
};
const MODES = Object.keys(STATES);

function energies(mode, r) {
  const W = WORK[mode](r);
  const U = CV * (STATES[mode](r).T - 300);
  return { W, U, Q: mode === "adiabatique" ? 0 : U - W };
}

const process = {
  id: "process",
  vars: [
    { id: "mode", options: MODES, init: "isotherme" },
    { id: "x", sym: "x", unit: "", min: 0.5, max: 2.5, step: 0.1, init: 2 },
  ],
  setup(p) {
    const e = energies(p.mode, p.x);
    return { ...e, last: STATES[p.mode](p.x), max: Math.max(1, Math.abs(e.W), Math.abs(e.U), Math.abs(e.Q)), end: 6 };
  },
  phase: (p) => MODES.indexOf(p.mode),
  draw(s, p, d, t, w) {
    const r = 1 + (p.x - 1) * ease(t / 5);
    const now = STATES[p.mode](r);
    const e = energies(p.mode, r);
    const c = heat((now.T - 100) / 650);
    const top = 226 - (now.V / 25) * 160;
    s.rect(24, top + 6, 96, 220 - top, c, 0.25, 2);
    jar(s, 22, 44, 100, 184);
    if (p.mode === "adiabatique") s.frame(15, 38, 114, 197, "orange", 4, 8);
    for (let i = 0; i < 16; i += 1) s.dot(30 + bounce(rnd(i) * 2 + t * 0.5 * (0.5 + rnd(i + 9)) * Math.sqrt(now.T / 300)) * 84, top + 14 + bounce(rnd(i + 30) * 2 + t * 0.6) * Math.max(4, 204 - top), 3.5, c);
    s.rect(23, top - 4, 98, 10, "metal");
    s.line(72, top - 4, 72, top - 26, "metal", 6);
    s.text(`T = ${num(now.T)} K`, 72, 254, { size: 13, bold: true });
    const g = s.plot({ x: 166, y: 24, w: 168, h: 116, xMin: 0, xMax: 26, yMin: 0, yMax: 7, xLabel: "V (L)", yLabel: "P (bar)", grid: false });
    const steps = Array.from({ length: 41 }, (_, i) => STATES[p.mode](1 + ((r - 1) * i) / 40)).map((q) => [g.px(q.V), g.py(q.P / 1e5)]);
    if (p.mode !== "isochore" && Math.abs(r - 1) > 0.01) s.area([[steps[0][0], g.py(0)], ...steps, [steps.at(-1)[0], g.py(0)]], "blue", 0.22);
    s.path(Array.from({ length: 41 }, (_, i) => STATES[p.mode](1 + ((p.x - 1) * i) / 40)).map((q) => [g.px(q.V), g.py(q.P / 1e5)]), "line", 2, [4, 4]);
    s.path(steps, "main", 3);
    s.dot(...steps[0], 4, "ink");
    s.dot(...steps.at(-1), 6, "red");
    [["W", e.W, "blue"], ["Q", e.Q, "orange"], ["ΔU", e.U, "green"]].forEach(([name, v, col], i) => {
      const y = 180 + i * 26;
      const len = (v / d.max) * 62;
      s.line(262, y - 11, 262, y + 11, "soft", 1.5);
      s.rect(len < 0 ? 262 + len : 262, y - 8, Math.abs(len), 16, col, 0.9, 3);
      s.text(name, 172, y + 5, { size: 14, bold: true, c: col });
      s.text(`${num(Math.round(v))} J`, len < 0 ? 270 : 254, y + 4, { size: 11, bold: true, align: len < 0 ? "left" : "right" });
    });
    s.text(w("gasGets"), 262, 262, { size: 10, c: "soft" });
  },
  results(p, d) {
    const f = {
      isotherme: [R`W=-nRT\ln\frac{V_2}{V_1}`, R`Q=-W`, R`\Delta U=0`],
      isobare: [R`W=-P(V_2-V_1)`, R`Q=nC_p\,\Delta T`, R`\Delta U=nC_v\,\Delta T`],
      isochore: [R`W=0`, R`Q=\Delta U`, R`\Delta U=nC_v\,\Delta T`],
      adiabatique: [R`W=\Delta U`, R`Q=0`, R`\Delta U=nC_v\,\Delta T`],
    }[p.mode];
    return [
      [f[0], R`W=${tx(Math.round(d.W))}\,\text{J}`, "W"],
      [f[1], R`Q=${tx(Math.round(d.Q))}\,\text{J}`, "Q"],
      [f[2], R`\Delta U=W+Q=${tx(Math.round(d.U))}\,\text{J}`, "U"],
    ];
  },
  tries: [{ mode: "isobare" }, { mode: "adiabatique", x: 0.5 }, { mode: "isochore", x: 2 }],
};

const HEAT = { cuivre: 385, fer: 450, aluminium: 900 };
const LOOK = { cuivre: "copper", fer: "metal", aluminium: "#d5dbe2" };
const DROP = 1.5;

const mixing = {
  id: "mixing",
  vars: [
    { id: "metal", options: Object.keys(HEAT), init: "cuivre" },
    { id: "m", sym: "m₁", unit: "g", min: 50, max: 500, step: 50, init: 300 },
    { id: "T1", sym: "T₁", unit: "°C", min: 40, max: 100, step: 5, init: 100 },
    { id: "M", sym: "m₂", unit: "g", min: 100, max: 500, step: 50, init: 200 },
    { id: "T2", sym: "T₂", unit: "°C", min: 5, max: 35, step: 1, init: 20 },
  ],
  setup(p) {
    const c = HEAT[p.metal];
    const a = (p.m / 1000) * c;
    const b = (p.M / 1000) * 4185;
    const Tf = (a * p.T1 + b * p.T2) / (a + b);
    const at = (T) => (t) => (t < DROP ? T : Tf + (T - Tf) * Math.exp(-(t - DROP) / 1.1));
    return { c, Tf, Q: a * (p.T1 - Tf), solid: at(p.T1), water: at(p.T2), end: 8 };
  },
  phase: (p, d, t) => (t < DROP ? 0 : t < 6 ? 1 : 2),
  draw(s, p, d, t, w) {
    const level = 226 - 40 - (p.M / 500) * 90;
    const side = 24 + (p.m / 500) * 24;
    const y = 40 + (200 - side / 2 - 40) * ease(t / DROP) ** 1.6;
    s.frame(16, 78, 138, 158, "metal", 7, 14);
    s.rect(24, level, 122, 228 - level, heat(d.water(t) / 100), 0.35, 8);
    s.rect(85 - side / 2, y - side / 2, side, side, LOOK[p.metal], 1, 4);
    s.frame(85 - side / 2, y - side / 2, side, side, heat(d.solid(t) / 100), 3, 4);
    s.line(134, 60, 134, 190, "white", 8);
    s.line(134, 190 - (d.water(t) / 100) * 110, 134, 190, "red", 4);
    s.dot(134, 194, 7, "red");
    s.tag(`${w(p.metal)}: ${num(d.solid(t))} °C`, 85, 26);
    s.tag(`${w("water")}: ${num(d.water(t))} °C`, 85, 256);
    const g = s.graph({ x: 196, y: 56, w: 138, h: 160, xMax: 8, yMax: 105, xLabel: "t", yLabel: "T (°C)", now: t, curves: [{ f: d.solid, c: "red" }, { f: d.water, c: "blue" }] });
    s.line(g.px(0), g.py(d.Tf), g.px(8), g.py(d.Tf), "green", 1.8, [5, 4]);
    s.text(`Tf = ${num(d.Tf)} °C`, g.px(8), g.py(d.Tf) - 6, { c: "green", bold: true, size: 12, align: "right" });
  },
  results: (p, d) => [
    [R`T_f=\frac{m_1c_1T_1+m_2c_2T_2}{m_1c_1+m_2c_2}`, R`T_f=${tx(d.Tf)}\,^\circ\text{C}`, "Tf"],
    [R`Q=m_1c_1(T_1-T_f)`, R`Q=${tx(p.m / 1000)}\times${d.c}\times${tx(p.T1 - d.Tf)}=${tx(d.Q)}\,\text{J}`, "Q"],
  ],
  tries: [{ metal: "aluminium" }, { M: 500 }, { m: 500, T2: 5 }],
};

export const thermo = [gas, process, mixing];
