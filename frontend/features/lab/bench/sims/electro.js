import { clamp, ease, num, rad, tx } from "../paint";

const R = String.raw;
const KE = 8.99e9;
const E0 = 8.854e-12;

function fieldAt(p, x, y) {
  let ex = 0;
  let ey = 0;
  for (const [q, cx] of [[p.q1, -p.d / 2], [p.q2, p.d / 2]]) {
    const dx = x - cx;
    const r3 = Math.hypot(dx, y) ** 3 || 1e-6;
    ex += (q * dx) / r3;
    ey += (q * y) / r3;
  }
  return [ex, ey];
}

function trace(p, cx, q, angle) {
  const sign = Math.sign(q);
  let x = cx + 0.35 * Math.cos(angle);
  let y = 0.35 * Math.sin(angle);
  const out = [[x, y]];
  for (let i = 0; i < 260; i += 1) {
    const [ex, ey] = fieldAt(p, x, y);
    const e = Math.hypot(ex, ey);
    if (e < 1e-5) break;
    x += (sign * ex * 0.1) / e;
    y += (sign * ey * 0.1) / e;
    out.push([x, y]);
    if (Math.abs(x) > 9.5 || Math.abs(y) > 7) break;
    const other = cx < 0 ? p.d / 2 : -p.d / 2;
    if (Math.hypot(x - other, y) < 0.35) break;
  }
  return sign > 0 ? out : out.reverse();
}

const chargeColor = (q) => (q > 0 ? "red" : q < 0 ? "blue" : "soft");
const signOf = (q) => (q > 0 ? "+" : q < 0 ? "−" : "0");

const charges = {
  id: "charges",
  view: { at: [0, 1, 0], r: 7.4, az: -28, el: 34 },
  vars: [
    { id: "q1", sym: "q₁", unit: "nC", min: -5, max: 5, step: 1, init: 4 },
    { id: "q2", sym: "q₂", unit: "nC", min: -5, max: 5, step: 1, init: -4 },
    { id: "d", sym: "d", unit: "cm", min: 2, max: 10, step: 1, init: 6 },
  ],
  setup(p) {
    const lines = [];
    const from = [[p.q1, -p.d / 2], [p.q2, p.d / 2]].filter(([q]) => q);
    const best = from.some(([q]) => q > 0) ? from.filter(([q]) => q > 0) : from;
    const strong = [...from].sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]))[0];
    const used = strong && strong[0] < 0 && Math.abs(p.q1 + p.q2) > 0 ? [strong] : best;
    for (const [q, cx] of used) {
      const n = 4 + 2 * Math.abs(q);
      for (let i = 0; i < n; i += 1) lines.push(trace(p, cx, q, ((i + 0.5) / n) * Math.PI * 2));
    }
    const m = p.d / 200;
    return { lines, F: (KE * Math.abs(p.q1 * p.q2) * 1e-18) / (p.d / 100) ** 2, E: (KE * Math.abs(p.q1 - p.q2) * 1e-9) / m ** 2, V: (KE * (p.q1 + p.q2) * 1e-9) / m };
  },
  phase: (p) => (p.q1 * p.q2 > 0 ? 0 : p.q1 * p.q2 < 0 ? 1 : 2),
  grip: (p) => [180 + p.d * 9.5, 130],
  drag: (p, [x]) => ({ d: (x - 180) / 9.5 }),
  draw(s, p, d, t) {
    const at = ([x, y]) => [180 + x * 19, 130 - y * 19];
    d.lines.forEach((line, i) => {
      const pts = line.map(at);
      s.path(pts, "main", 1.6);
      const a = Math.floor(pts.length * 0.5);
      if (a > 2) s.arrow(...pts[a - 3], ...pts[a], "main", 1.6);
      const go = Math.floor(((t * 0.25 + i * 0.37) % 1) * (pts.length - 1));
      s.dot(...pts[go], 3, "orange");
    });
    [[p.q1, -p.d / 2, "q₁"], [p.q2, p.d / 2, "q₂"]].forEach(([q, x, name]) => {
      const [cx, cy] = at([x, 0]);
      s.dot(cx, cy, 9 + Math.abs(q), chargeColor(q));
      s.text(signOf(q), cx, cy + 6, { c: "white", bold: true, size: 18 });
      s.tag(`${name} = ${num(q)} nC`, cx, 236, chargeColor(q));
    });
    const [xa] = at([-p.d / 2, 0]);
    const [xb] = at([p.d / 2, 0]);
    const dir = Math.sign(p.q1 * p.q2);
    if (dir) {
      s.arrow(xa - dir * 15, 130, xa - dir * 44, 130, "green", 4);
      s.arrow(xb + dir * 15, 130, xb + dir * 44, 130, "green", 4);
    }
    s.text(`F = ${num(d.F)} N`, 180, 22, { c: "green", bold: true, size: 15 });
  },
  build(k, p, d) {
    const height = (x, z) => {
      let v = 0;
      for (const [q, cx] of [[p.q1, -p.d / 2], [p.q2, p.d / 2]]) v += q / Math.hypot(x - cx, z, 0.45);
      return 3.6 * (Math.atan(v * 0.42) / (Math.PI / 2)) * 1.25;
    };
    const base = 2.2;
    const tone = (y) => (y > base ? ["#dfe5ee", "#e0483d", (y - base) / 3] : ["#dfe5ee", "#3b82d9", (base - y) / 3]);
    const c = (y) => {
      const [a, b, q] = tone(y);
      const f = clamp(q, 0, 1) ** 0.7;
      const hex = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
      return `#${[0, 1, 2].map((i) => Math.round(hex(a, i) + (hex(b, i) - hex(a, i)) * f).toString(16).padStart(2, "0")).join("")}`;
    };
    k.sheet(110, 84, (u, v) => [-8 + 16 * u, base + height(-8 + 16 * u, -6 + 12 * v), -6 + 12 * v], (u, v, q) => c(q[1]));
    d.lines.forEach((line) => {
      const pts = line.filter((q, i) => i % 6 === 0 && Math.abs(q[0]) < 7.9 && Math.abs(q[1]) < 5.9).map(([x, z]) => [x, base + height(x, z) + 0.05, z]);
      if (pts.length > 2) k.tube(pts, 0.035, "dark");
    });
    [[p.q1, -p.d / 2, "q₁"], [p.q2, p.d / 2, "q₂"]].forEach(([q, x, name]) => {
      const y = base + height(x, 0);
      if (q) k.ball(0.42, chargeColor(q), x, y + (q > 0 ? 0.25 : -0.1), 0, { r: 0.25 });
      k.tag(`${name} = ${num(q)} nC`, [x, y + 1.1, 0], q ? chargeColor(q) : undefined);
    });
    const runner = d.lines.length ? k.ball(0.26, "yellow", 0, 0, 0, { e: 0.35 }) : null;
    return (t) => {
      if (!runner) return;
      const line = d.lines[Math.floor(t / 4) % d.lines.length];
      const f = ((t % 4) / 4) ** 1.3 * (line.length - 1);
      const i = Math.floor(f);
      const a = line[i];
      const b = line[Math.min(line.length - 1, i + 1)];
      const x = clamp(a[0] + (b[0] - a[0]) * (f - i), -7.9, 7.9);
      const z = clamp(a[1] + (b[1] - a[1]) * (f - i), -5.9, 5.9);
      runner.position.set(x, base + height(x, z) + 0.26, z);
    };
  },
  results: (p, d) => [
    [R`F=k\,\frac{|q_1q_2|}{d^2}`, R`F=${tx(d.F)}\,\text{N}`, "F"],
    [R`E_M=k\,\frac{|q_1-q_2|}{(d/2)^2}`, R`E_M=${tx(d.E)}\,\text{V/m}`, "E"],
    [R`V_M=k\,\frac{q_1+q_2}{d/2}`, R`V_M=${tx(d.V)}\,\text{V}`, "V"],
  ],
  tries: [{ q2: 4 }, { d: 3 }, { q2: 0 }],
};

const DIRS = Array.from({ length: 22 }, (_, i) => {
  const y = 1 - (2 * (i + 0.5)) / 22;
  const a = i * 2.39996;
  const r = Math.sqrt(1 - y * y);
  return [r * Math.cos(a), y, r * Math.sin(a)];
});

const gauss = {
  id: "gauss",
  view: { at: [0, 4.6, 0], r: 6, az: -25, el: 14 },
  vars: [
    { id: "kind", options: ["volume", "surface"], init: "volume" },
    { id: "Q", sym: "Q", unit: "nC", min: 1, max: 10, step: 1, init: 5 },
    { id: "R", sym: "R", unit: "cm", min: 2, max: 8, step: 1, init: 4 },
  ],
  setup(p) {
    const at = (r) => {
      if (r <= 0) return 0;
      if (r < p.R) return p.kind === "volume" ? (KE * p.Q * 1e-9 * (r / 100)) / (p.R / 100) ** 3 : 0;
      return (KE * p.Q * 1e-9) / (r / 100) ** 2;
    };
    return { at, top: at(p.R), end: 7 };
  },
  phase: (p, d, t) => (t / d.end >= 1 / 3 ? 2 : p.kind === "volume" ? 0 : 1),
  draw(s, p, d, t, w) {
    const share = (t / d.end) * 3;
    const r = share * p.R;
    const cx = 92;
    const cy = 128;
    const R0 = 28;
    if (p.kind === "volume") s.dot(cx, cy, R0, "red", 0.35);
    s.ring(cx, cy, R0, "red", p.kind === "volume" ? 2 : 5);
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2 + 0.4;
      const q = p.kind === "volume" ? R0 * (i % 2 ? 0.75 : 0.35) : R0;
      s.text("+", cx + q * Math.cos(a), cy + q * Math.sin(a) + 5, { c: p.kind === "volume" ? "red" : "ink", bold: true, size: 14 });
    }
    const g = Math.max(1, share * R0);
    s.ring(cx, cy, Math.min(g, 86), "green", 2.5, [6, 5]);
    const len = (d.at(r) / d.top) * 26;
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      if (len > 5) s.arrow(cx + g * Math.cos(a), cy + g * Math.sin(a), cx + (g + len) * Math.cos(a), cy + (g + len) * Math.sin(a), "orange", 2);
    }
    s.tag(`r = ${num(r, 2)} cm`, cx, 244, "green");
    s.text(w("surface"), cx, 26, { c: "green", bold: true, size: 12 });
    const gr = s.graph({ x: 212, y: 54, w: 122, h: 154, xMax: 3 * p.R, yMax: (d.top * 1.15) / 1000, xLabel: "r (cm)", yLabel: "E (kV/m)", now: r, curves: [{ f: (x) => d.at(x) / 1000, c: "orange" }] });
    s.line(gr.px(p.R), gr.py(0), gr.px(p.R), gr.py(d.top / 1000), "red", 1.6, [4, 4]);
    s.text("R", gr.px(p.R), gr.py(0) + 15, { c: "red", bold: true, size: 13 });
    s.text(`E = ${num(d.at(r) / 1000)} kV/m`, 270, 250, { size: 14, bold: true, c: "orange" });
  },
  build(k, p, d) {
    const c = [0, 4.8, 0];
    k.cyl(0.12, 3.4, "metal", 0, 1.7, 0, k.METALLIC);
    k.cyl(1.5, 0.25, "dark", 0, 0.12, 0);
    k.ball(1.4, p.kind === "volume" ? "red" : "metal", ...c, p.kind === "volume" ? { o: 0.55 } : { o: 0.35, ...k.METALLIC });
    DIRS.forEach((n, i) => {
      const q = p.kind === "volume" ? (i % 3 ? 1.1 : 0.55) : 1.4;
      k.ball(0.11, "red", c[0] + n[0] * q, c[1] + n[1] * q, c[2] + n[2] * q, { e: 0.4 });
    });
    const shell = k.ball(1, "green", ...c, { o: 0.16 });
    const net = k.group(...c);
    for (let i = 0; i < 3; i += 1) {
      const ring = k.ring(1, 0.012, "green", 0, 0, 0, {}, net);
      if (i === 1) ring.rotation.y = Math.PI / 2;
      if (i === 2) ring.rotation.x = Math.PI / 2;
    }
    const arrows = DIRS.map(() => k.arrow("orange", 0.06));
    const tr = k.tag("", c, "green");
    const te = k.tag("", [0, 0.8, 1.6], "orange");
    return (t) => {
      const share = (t / d.end) * 3;
      const r = Math.max(0.05, share * 1.4);
      shell.scale.setScalar(r);
      net.scale.setScalar(r);
      const e = d.at(share * p.R);
      const len = (e / d.top) * 1.5;
      arrows.forEach((a, i) => {
        const n = DIRS[i];
        a.set(n.map((v, j) => c[j] + v * r), n.map((v, j) => c[j] + v * (r + len)));
      });
      tr.at(r * 0.72, c[1] + r * 0.72, 0);
      tr.say(`r = ${num(share * p.R, 2)} cm`);
      te.say(`E = ${num(e / 1000)} kV/m`);
    };
  },
  results: (p, d) => [
    [R`\oint \vec E\cdot d\vec S=\frac{Q_{int}}{\varepsilon_0}`, R`\Phi=\frac{Q}{\varepsilon_0}=${tx((p.Q * 1e-9) / E0)}\,\text{V·m}`, "flux"],
    p.kind === "volume" ? [R`r<R:\quad E=\frac{Q\,r}{4\pi\varepsilon_0R^3}`, R`E\!\left(\tfrac R2\right)=${tx(d.at(p.R / 2))}\,\text{V/m}`, "in"] : [R`r<R:\quad E=0`, null, "in"],
    [R`r>R:\quad E=\frac{Q}{4\pi\varepsilon_0r^2}`, R`E(2R)=${tx(d.at(2 * p.R))}\,\text{V/m}`, "out"],
  ],
  tries: [{ kind: "surface" }, { R: 8 }, { Q: 10 }],
};

const capacitor = {
  id: "capacitor",
  view: { at: [0, 3.4, 0], r: 5.6, az: -28, el: 20 },
  vars: [
    { id: "U", sym: "U", unit: "V", min: 10, max: 200, step: 10, init: 100 },
    { id: "d", sym: "d", unit: "mm", min: 1, max: 10, step: 1, init: 5 },
    { id: "S", sym: "S", unit: "cm²", min: 20, max: 200, step: 20, init: 100 },
    { id: "er", sym: "εᵣ", unit: "", min: 1, max: 6, step: 0.5, init: 1 },
  ],
  setup(p) {
    const C = (E0 * p.er * p.S * 1e-4) / (p.d * 1e-3);
    const Q = C * p.U;
    return { C, Q, E: p.U / (p.d * 1e-3), W: 0.5 * C * p.U ** 2, signs: Math.round(clamp(3 + Math.log10(Q / 1e-10) * 3, 2, 12)), end: 5 };
  },
  phase: (p, d, t) => (t < 4 ? 0 : 1),
  grip: (p) => [180, 133 + (26 + p.d * 11) / 2],
  drag: (p, [, y]) => ({ d: ((y - 133) * 2 - 26) / 11 }),
  draw(s, p, d, t, w) {
    const wide = 70 + p.S * 0.75;
    const gap = 26 + p.d * 11;
    const x = 180 - wide / 2;
    const y1 = 128 - gap / 2;
    const y2 = 128 + gap / 2;
    if (p.er > 1) s.rect(x, y1, wide, gap, "violet", 0.06 + p.er * 0.05, 0);
    s.path([[180, y1 - 10], [180, 22], [24, 22], [24, 118]], "ink", 2);
    s.path([[180, y2 + 10], [180, 234], [24, 234], [24, 138]], "ink", 2);
    s.line(8, 118, 40, 118, "red", 4);
    s.line(15, 138, 33, 138, "ink", 6);
    s.tag(`U = ${num(p.U)} V`, 80, 132);
    s.rect(x - 4, y1 - 10, wide + 8, 10, "red", 1, 3);
    s.rect(x - 4, y2, wide + 8, 10, "blue", 1, 3);
    for (let i = 0; i < d.signs; i += 1) {
      const q = x + ((i + 0.5) / d.signs) * wide;
      s.text("+", q, y1 - 14, { c: "red", bold: true, size: 14 });
      s.text("−", q, y2 + 24, { c: "blue", bold: true, size: 14 });
    }
    const n = Math.round(clamp(d.E / 12000, 2, 9));
    for (let i = 0; i < n; i += 1) {
      const q = x + ((i + 0.5) / n) * wide;
      s.arrow(q, y1 + 4, q, y2 - 4, "orange", 2);
    }
    const f = clamp(t / 4, 0, 1) ** 2;
    s.dot(180 + 7, y1 + 7 + (gap - 14) * f, 7, "green");
    s.text("+", 187, y1 + 12 + (gap - 14) * f, { c: "white", bold: true, size: 13 });
    s.text(`E = ${num(d.E / 1000)} kV/m`, 300, 60, { c: "orange", bold: true, size: 13 });
    s.text(`C = ${num(d.C * 1e12)} pF`, 300, 216, { bold: true, size: 13 });
    if (p.er > 1) s.text(w("dielectric"), 300, 132, { c: "violet", bold: true, size: 12 });
  },
  build(k, p, d) {
    const side = 2.6 + Math.sqrt(p.S / 200) * 3.2;
    const gap = 0.7 + p.d * 0.36;
    const y1 = 3.4 + gap / 2;
    const y2 = 3.4 - gap / 2;
    k.slab(side, 0.2, side, "red", 0, y1 + 0.1, 0, k.METALLIC);
    k.slab(side, 0.2, side, "blue", 0, y2 - 0.1, 0, k.METALLIC);
    if (p.er > 1) k.box(side * 0.96, gap, side * 0.96, "violet", 0, 3.4, 0, { o: 0.1 + p.er * 0.05 });
    k.link([0, 0, 0], [0, y2 - 0.2, 0], 0.09, "metal", k.METALLIC);
    k.tube([[0, y1 + 0.2, 0], [0, y1 + 1, 0], [-side / 2 - 0.4, y1 + 1, 0], [-side / 2 - 1.2, 3.4, 0], [-side / 2 - 1.2, 1.4, 0]], 0.07, "red");
    k.box(1.2, 1.3, 1.8, "dark", -side / 2 - 1.2, 0.75, 0);
    k.box(1.22, 0.4, 1.82, "orange", -side / 2 - 1.2, 1.1, 0);
    k.tube([[-side / 2 - 1.2, 0.2, 0.9], [-side / 2, 0.15, 1.2], [0, 0.4, 0]], 0.07, "blue");
    const per = Math.max(2, Math.round(Math.sqrt(d.signs * 2)));
    for (let i = 0; i < per; i += 1)
      for (let j = 0; j < per; j += 1) {
        const x = ((i + 0.5) / per - 0.5) * side * 0.9;
        const z = ((j + 0.5) / per - 0.5) * side * 0.9;
        k.ball(0.12, "red", x, y1 + 0.28, z, { e: 0.4 });
        k.ball(0.12, "blue", x, y2 - 0.28, z, { e: 0.4 });
      }
    const n = Math.round(clamp(Math.sqrt(d.E / 3000), 2, 6));
    for (let i = 0; i < n; i += 1)
      for (let j = 0; j < n; j += 1) {
        const x = ((i + 0.5) / n - 0.5) * side * 0.85;
        const z = ((j + 0.5) / n - 0.5) * side * 0.85;
        k.arrow("orange", 0.035).set([x, y1 - 0.05, z], [x, y2 + 0.05, z]);
      }
    const q = k.ball(0.24, "green", 0, 0, side / 2 - 0.3, { e: 0.35 });
    k.tag(`E = ${num(d.E / 1000)} kV/m`, [side / 2 + 0.5, 3.4, side / 2], "orange");
    k.tag(`C = ${num(d.C * 1e12)} pF`, [0, y1 + 1.6, 0], "violet");
    k.tag(`${num(p.U)} V`, [-side / 2 - 1.2, 2.2, 0.6], "red");
    return (t) => {
      q.position.y = y1 - 0.25 - (gap - 0.5) * clamp(t / 4, 0, 1) ** 2;
    };
  },
  results: (p, d) => [
    [R`C=\varepsilon_0\varepsilon_r\frac{S}{d}`, R`C=${tx(d.C)}\,\text{F}`, "C"],
    [R`E=\frac{U}{d}`, R`E=\frac{${tx(p.U)}}{${tx(p.d / 1000)}}=${tx(d.E)}\,\text{V/m}`, "E"],
    [R`Q=C\,U`, R`Q=${tx(d.Q)}\,\text{C}`, "Q"],
    [R`W=\tfrac12 C\,U^2`, R`W=${tx(d.W)}\,\text{J}`, "W"],
  ],
  tries: [{ d: 1 }, { S: 200 }, { er: 6 }],
};

const refraction = {
  id: "refraction",
  view: { at: [0, 3.6, 0], r: 5.4, az: -22, el: 14 },
  vars: [
    { id: "n1", sym: "n₁", unit: "", min: 1, max: 2.5, step: 0.05, init: 1 },
    { id: "n2", sym: "n₂", unit: "", min: 1, max: 2.5, step: 0.05, init: 1.5 },
    { id: "i", sym: "i₁", unit: "°", min: 0, max: 85, step: 1, init: 45 },
  ],
  setup(p) {
    const s = (p.n1 * Math.sin(rad(p.i))) / p.n2;
    return { total: s > 1, r: s > 1 ? null : (Math.asin(s) * 180) / Math.PI, limit: p.n1 > p.n2 ? (Math.asin(p.n2 / p.n1) * 180) / Math.PI : null, end: 4 };
  },
  phase: (p, d) => (d.total ? 2 : p.i === 0 || p.n1 === p.n2 ? 3 : p.n2 > p.n1 ? 0 : 1),
  grip: (p) => [180 - 122 * Math.sin(rad(p.i)), 135 - 122 * Math.cos(rad(p.i))],
  drag: (p, [x, y]) => ({ i: (Math.atan2(180 - x, 135 - y) * 180) / Math.PI }),
  draw(s, p, d, t, w) {
    const L = 122;
    s.rect(0, 0, 360, 135, "blue", (p.n1 - 1) * 0.28, 0);
    s.rect(0, 135, 360, 135, "blue", 0.03 + (p.n2 - 1) * 0.28, 0);
    s.line(0, 135, 360, 135, "ink", 2);
    s.line(180, 12, 180, 258, "soft", 1.5, [6, 5]);
    const a = rad(p.i);
    const k1 = ease(t / 1.2);
    const k2 = ease((t - 1.2) / 1.2);
    const from = [180 - L * Math.sin(a), 135 - L * Math.cos(a)];
    s.arrow(...from, from[0] + (180 - from[0]) * k1, from[1] + (135 - from[1]) * k1, "red", 4);
    if (k2 > 0) {
      const back = [180 + L * Math.sin(a) * k2, 135 - L * Math.cos(a) * k2];
      if (d.total) s.arrow(180, 135, ...back, "red", 4);
      else {
        s.line(180, 135, ...back, "pink", 1.6, [5, 4]);
        const b = rad(d.r);
        s.arrow(180, 135, 180 + L * Math.sin(b) * k2, 135 + L * Math.cos(b) * k2, "red", 4);
        if (d.r > 1) s.ring(180, 135, 40, "orange", 2.5, null, Math.PI / 2 - b, Math.PI / 2);
        s.text(`i₂ = ${num(d.r)}°`, 128, 205, { c: "orange", bold: true, size: 14 });
      }
    }
    if (p.i > 1) s.ring(180, 135, 34, "green", 2.5, null, -Math.PI / 2 - a, -Math.PI / 2);
    s.text(`i₁ = ${num(p.i)}°`, 128, 34, { c: "green", bold: true, size: 14 });
    s.tag(`n₁ = ${num(p.n1)}`, 322, 24);
    s.tag(`n₂ = ${num(p.n2)}`, 322, 254);
    if (d.total) s.tag(w("total"), 270, 160, "red");
  },
  build(k, p, d, w) {
    const y = 3.6;
    k.box(8, y - 0.02, 4.4, "blue", 0, y / 2, 0, { o: 0.1 + (p.n2 - 1) * 0.3, r: 0.1 });
    if (p.n1 > 1) k.box(8, 3.6, 4.4, "violet", 0, y + 1.8, 0, { o: 0.04 + (p.n1 - 1) * 0.22, r: 0.1 });
    k.box(8, 0.03, 4.4, "glass", 0, y, 0, { o: 0.5 });
    k.link([0, 0.3, 0], [0, 7, 0], 0.02, "dark");
    const a = rad(p.i);
    const L = 3.9;
    const from = [-L * Math.sin(a), y + L * Math.cos(a), 0];
    const laser = k.group(from[0] - 0.45 * Math.sin(a), from[1] + 0.45 * Math.cos(a), 0);
    laser.rotation.z = a;
    k.cyl(0.28, 1.1, "dark", 0, 0, 0, {}, laser);
    k.cyl(0.3, 0.2, "red", 0, -0.45, 0, {}, laser);
    const beam = { e: 0.9 };
    const inRay = k.rod(0.06, "red", beam);
    const outRay = k.rod(0.06, "red", beam);
    const weak = k.rod(0.025, "pink", { e: 0.5 });
    const spot = k.glow("red", 1.2, 0, y, 0);
    const arc = (r, a1, a2, c) => {
      if (Math.abs(a2 - a1) > 0.03) k.tube(Array.from({ length: 10 }, (_, i) => a1 + ((a2 - a1) * i) / 9).map((q) => [r * Math.sin(q), y + r * Math.cos(q), 0]), 0.03, c);
    };
    arc(1.2, -a, 0, "green");
    k.tag(`i₁ = ${num(p.i)}°`, [-1.6 * Math.sin(a / 2) - 0.5, y + 1.7, 0], "green");
    k.tag(`n₁ = ${num(p.n1)}`, [3.6, y + 2.6, 2.2]);
    k.tag(`n₂ = ${num(p.n2)}`, [3.6, 0.8, 2.2], "blue");
    if (d.total) k.tag(w("total"), [2, y - 0.7, 1], "red");
    else {
      const b = rad(d.r);
      arc(1.2, Math.PI, Math.PI - b, "orange");
      k.tag(`i₂ = ${num(d.r)}°`, [1.5 * Math.sin(b / 2) + 0.7, y - 1.8, 0], "orange");
    }
    return (t) => {
      const k1 = ease(t / 1.2);
      const k2 = ease((t - 1.2) / 1.2);
      inRay.userData.set(from, [from[0] * (1 - k1), from[1] + (y - from[1]) * k1, 0]);
      spot.visible = k2 > 0;
      const back = [3.5 * Math.sin(a) * k2, y + 3.5 * Math.cos(a) * k2, 0];
      const b = d.total ? 0 : rad(d.r);
      outRay.userData.set([0, y, 0], d.total ? back : [3.5 * Math.sin(b) * k2, y - 3.5 * Math.cos(b) * k2, 0]);
      weak.userData.set([0, y, 0], d.total ? [0, y, 0] : back);
    };
  },
  results: (p, d) => [
    [R`n_1\sin i_1=n_2\sin i_2`, d.total ? R`\sin i_2=${tx((p.n1 * Math.sin(rad(p.i))) / p.n2)}>1` : R`i_2=${tx(d.r)}^\circ`, "r"],
    d.limit ? [R`\sin i_\ell=\frac{n_2}{n_1}`, R`i_\ell=${tx(d.limit)}^\circ`, "limit"] : [R`n_1\le n_2`, null, "none"],
    ...(d.total ? [] : [[R`D=|i_1-i_2|`, R`D=${tx(+Math.abs(p.i - d.r).toFixed(2))}^\circ`, "D"]]),
  ],
  tries: [{ n1: 1.5, n2: 1, i: 30 }, { n1: 1.5, n2: 1, i: 50 }, { i: 0 }],
};

const lens = {
  id: "lens",
  view: { at: [0, 2.7, 0], r: 7, az: -20, el: 18 },
  vars: [
    { id: "kind", options: ["conv", "div"], init: "conv" },
    { id: "f", sym: "|f′|", unit: "cm", min: 5, max: 20, step: 1, init: 10 },
    { id: "p", sym: "AO", unit: "cm", min: 4, max: 60, step: 1, init: 30 },
    { id: "h", sym: "AB", unit: "cm", min: 1, max: 5, step: 0.5, init: 3 },
  ],
  setup(p) {
    const f = p.kind === "conv" ? p.f : -p.f;
    const far = p.p === f;
    const q = far ? Infinity : 1 / (1 / f - 1 / p.p);
    const g = far ? Infinity : -q / p.p;
    const rays = [p.h, 0, ...(far ? [] : [g * p.h])]
      .filter((y) => Math.abs(y) < 9)
      .map((y) => ({ y, slope: far ? -p.h / p.p : (g * p.h - y) / q }));
    return { f, far, q, g, rays, end: 5 };
  },
  phase: (p, d) => (p.kind === "div" ? 3 : d.far ? 2 : d.q > 0 ? 0 : 1),
  grip: (p) => [172 - p.p * 2.6, 132 - p.h * 13],
  drag: (p, [x, y]) => ({ p: (172 - x) / 2.6, h: (132 - y) / 13 }),
  draw(s, p, d, t, w) {
    const X = (x) => 172 + x * 2.6;
    const Y = (y) => 132 - y * 13;
    const k1 = ease(t / 1.5);
    const k2 = ease((t - 1.5) / 1.8);
    s.line(4, 132, 356, 132, "soft", 1.4);
    s.arrow(172, 132, 172, 24, "blue", 3);
    s.arrow(172, 132, 172, 240, "blue", 3);
    if (p.kind === "div") [[24, 1], [240, -1]].forEach(([y, a]) => s.path([[164, y - 8 * a], [172, y], [180, y - 8 * a]], "blue", 3));
    [[-d.f, "F"], [d.f, "F′"]].forEach(([x, n]) => {
      s.line(X(x), 128, X(x), 136, "ink", 2);
      s.text(n, X(x), 151, { bold: true, size: 13 });
    });
    s.text("O", 164, 151, { bold: true, size: 13 });
    d.rays.forEach(({ y, slope }, i) => {
      const c = ["red", "orange", "green"][i];
      s.line(X(-p.p), Y(p.h), X(-p.p + p.p * k1), Y(p.h + (y - p.h) * k1), c, 2);
      if (k2 > 0) s.line(X(0), Y(y), X(70 * k2), Y(y + slope * 70 * k2), c, 2);
      if (k2 > 0.9 && d.q < 0) s.line(X(0), Y(y), X(d.q), Y(d.g * p.h), c, 1.3, [5, 4]);
    });
    s.arrow(X(-p.p), 132, X(-p.p), Y(p.h), "violet", 4);
    s.text(w("object"), X(-p.p), 169, { c: "violet", bold: true, size: 11 });
    if (k2 > 0.9 && !d.far) {
      s.arrow(X(d.q), 132, X(d.q), Y(d.g * p.h), "pink", 4);
      if (Math.abs(X(d.q) - 180) < 170) s.text(w(d.q > 0 ? "real" : "virtual"), X(d.q), d.g < 0 ? 122 : 169, { c: "pink", bold: true, size: 11 });
    }
    s.tag(d.far ? w("infinity") : `OA′ = ${num(d.q)} cm · γ = ${num(d.g, 2)}`, 180, 260);
  },
  build(k, p, d, w) {
    const X = (x) => clamp(x * 0.13, -8.2, 8.2);
    const axis = 2.7;
    const u = 0.36;
    k.box(17, 0.22, 0.9, "metal", 0, 0.3, 0, k.METALLIC);
    for (let i = -8; i <= 8; i += 1) k.box(0.03, 0.03, 0.7, "dark", i, 0.43, 0);
    const stand = (x, h) => {
      k.box(0.6, 0.35, 1, "dark", x, 0.55, 0);
      k.link([x, 0.6, 0], [x, h, 0], 0.07, "metal", k.METALLIC);
    };
    stand(0, axis - 1.7);
    const glass = k.ball(1.75, "glass", 0, axis, 0, { o: 0.5, r: 0.05 });
    glass.scale.set(p.kind === "conv" ? 0.12 + 0.9 / p.f : 0.06, 1, 1);
    k.ring(1.78, 0.09, "dark", 0, axis, 0).rotation.y = Math.PI / 2;
    k.link([-8.4, axis, 0], [8.4, axis, 0], 0.012, "dark");
    for (const [x, n] of [[-d.f, "F"], [d.f, "F′"]]) {
      k.ball(0.1, "dark", X(x), axis, 0);
      k.tag(n, [X(x), axis - 0.5, 0]);
    }
    const ox = X(-p.p);
    stand(ox, axis);
    k.arrow("violet", 0.09).set([ox, axis, 0], [ox, axis + p.h * u, 0]);
    k.glow("orange", 1.3, ox, axis + p.h * u, 0);
    k.tag(w("object"), [ox, axis + p.h * u + 0.6, 0], "violet");
    const shown = !d.far && Math.abs(d.q) < 63 && Math.abs(d.g * p.h * u) < 5;
    const image = k.group();
    if (shown) {
      const x = X(d.q);
      if (d.q > 0) {
        k.box(0.08, 4, 3.4, "white", x + 0.06, axis, 0, {}, image);
        k.box(0.6, 0.35, 1, "dark", x + 0.06, 0.55, 0, {}, image);
      }
      k.arrow("pink", 0.09, d.q > 0 ? undefined : { o: 0.5 }, image).set([x, axis, 0], [x, axis + d.g * p.h * u, 0]);
    }
    const tag = k.tag(d.far ? w("infinity") : `γ = ${num(d.g, 2)}`, shown ? [X(d.q), axis + Math.max(0, d.g * p.h * u) + (d.q > 0 ? 2.5 : 0.7), 0] : [5, axis + 2.4, 0], "pink");
    const colors = ["red", "orange", "green"];
    const rays = d.rays.map((r, i) => ({ ...r, a: k.rod(0.035, colors[i], { e: 0.6 }), b: k.rod(0.035, colors[i], { e: 0.6 }), c: k.rod(0.018, colors[i], { o: 0.5 }) }));
    const reach = d.q > 0 && shown ? d.q : 62;
    return (t) => {
      const k1 = ease(t / 1.5);
      const k2 = ease((t - 1.5) / 1.8);
      for (const r of rays) {
        r.a.userData.set([ox, axis + p.h * u, 0], [ox * (1 - k1), axis + (p.h + (r.y - p.h) * k1) * u, 0]);
        r.b.userData.set([0, axis + r.y * u, 0], [X(reach * k2), axis + (r.y + r.slope * reach * k2) * u, 0]);
        r.c.userData.set([0, axis + r.y * u, 0], shown && d.q < 0 && k2 > 0.9 ? [X(d.q), axis + d.g * p.h * u, 0] : [0, axis + r.y * u, 0]);
      }
      image.visible = k2 > 0.9;
      tag.on = k2 > 0.9;
    };
  },
  results: (p, d) => [
    [R`\frac1{\overline{OA'}}-\frac1{\overline{OA}}=\frac1{f'}`, d.far ? R`\overline{OA'}\to\infty` : R`\overline{OA'}=${tx(d.q)}\,\text{cm}`, "q"],
    [R`\gamma=\frac{\overline{OA'}}{\overline{OA}}`, d.far ? null : R`\gamma=${tx(d.g)}`, "g"],
    [R`C=\frac1{f'}`, R`C=${tx(100 / d.f)}\,\delta`, "C"],
  ],
  tries: [{ p: 6 }, { p: 20 }, { kind: "div" }],
};

export const electro = [charges, gauss, capacitor, refraction, lens];
