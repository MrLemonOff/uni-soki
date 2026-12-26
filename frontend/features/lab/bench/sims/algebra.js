import { ease, mix } from "../paint";

const R = String.raw;
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const mod = (a, n) => ((a % n) + n) % n;

const modulo = {
  id: "modulo",
  vars: [
    { id: "a", sym: "a", unit: "", min: 1, max: 12, step: 1, init: 3 },
    { id: "n", sym: "n", unit: "", min: 2, max: 12, step: 1, init: 8 },
    { id: "b", sym: "b", unit: "", min: 0, max: 11, step: 1, init: 0 },
  ],
  setup(p) {
    const g = gcd(p.a, p.n);
    const order = p.n / g;
    const seen = Array.from({ length: order + 1 }, (_, i) => mod(p.b + i * p.a, p.n));
    let inverse = null;
    for (let i = 1; i < p.n; i += 1) if (mod(i * p.a, p.n) === 1) inverse = i;
    return { g, order, seen, inverse, end: order * 0.7 + 0.5 };
  },
  phase: (p, d) => (d.g === 1 ? 0 : 1),
  draw(s, p, d, t, w) {
    const cx = 134;
    const cy = 132;
    const at = (i, r = 96) => [cx + r * Math.sin((i / p.n) * Math.PI * 2), cy - r * Math.cos((i / p.n) * Math.PI * 2)];
    s.ring(cx, cy, 96, "line", 3);
    const step = Math.min(d.order, t / 0.7);
    const n = Math.floor(step);
    for (let i = 0; i < n; i += 1) s.line(...at(d.seen[i]), ...at(d.seen[i + 1]), mix("#8a5cf5", "#e8489b", i / d.order), 3);
    if (n < d.order) {
      const [x1, y1] = at(d.seen[n]);
      const [x2, y2] = at(d.seen[n + 1]);
      const k = ease(step - n);
      s.arrow(x1, y1, x1 + (x2 - x1) * k, y1 + (y2 - y1) * k, "orange", 3.5);
    }
    for (let i = 0; i < p.n; i += 1) {
      const hit = d.seen.indexOf(i);
      const on = hit >= 0 && hit <= n;
      s.dot(...at(i), 14, on ? "violet" : "box");
      const [x, y] = at(i);
      s.text(String(i), x, y + 5, { bold: true, size: 14, c: on ? "white" : "ink" });
    }
    s.text(`ℤ/${p.n}ℤ`, cx, cy + 6, { bold: true, size: 17, c: "soft" });
    s.text(w("visited"), 304, 78, { c: "soft", bold: true, size: 12 });
    s.text(`${Math.min(n + 1, d.order)} / ${p.n}`, 304, 104, { bold: true, size: 21, c: "violet" });
    s.text(w("gcd"), 304, 150, { c: "soft", bold: true, size: 12 });
    s.text(String(d.g), 304, 176, { bold: true, size: 21, c: d.g === 1 ? "green" : "orange" });
    s.tag(`${p.b} + ${n} × ${p.a} ≡ ${d.seen[n]} [${p.n}]`, 180, 256);
  },
  results: (p, d) => [
    [R`d=a\wedge n`, R`${p.a}\wedge${p.n}=${d.g}`, "g"],
    [R`\frac{n}{a\wedge n}`, R`\frac{${p.n}}{${d.g}}=${d.order}`, "order"],
    d.inverse === null ? [R`a\wedge n\ne1`, null, "none"] : [R`a\,a^{-1}\equiv1\ [n]`, R`${p.a}\times${d.inverse}\equiv1\ [${p.n}]`, "inverse"],
  ],
  tries: [{ a: 4 }, { a: 5, n: 12 }, { a: 7, n: 10, b: 2 }],
};

function divisions(a, b) {
  const rows = [];
  let [x, y] = [Math.max(a, b), Math.min(a, b)];
  while (y) {
    rows.push({ a: x, b: y, q: Math.floor(x / y), r: x % y });
    [x, y] = [y, x % y];
  }
  return rows;
}

function bezout(a, b) {
  let [r0, r1, u0, u1, v0, v1] = [a, b, 1, 0, 0, 1];
  while (r1) {
    const q = Math.floor(r0 / r1);
    [r0, r1, u0, u1, v0, v1] = [r1, r0 - q * r1, u1, u0 - q * u1, v1, v0 - q * v1];
  }
  return [u0, v0];
}

const TINTS = ["#3b82d9", "#f08c1e", "#2f9e67", "#8a5cf5", "#e8489b", "#e0483d", "#c26a3d"];

const euclid = {
  id: "euclid",
  vars: [
    { id: "a", sym: "a", unit: "", min: 2, max: 60, step: 1, init: 48 },
    { id: "b", sym: "b", unit: "", min: 2, max: 60, step: 1, init: 18 },
  ],
  setup(p) {
    const rows = divisions(p.a, p.b);
    const tiles = [];
    let [x, y, w, h] = [0, 0, Math.max(p.a, p.b), Math.min(p.a, p.b)];
    let level = 0;
    while (w && h) {
      const side = Math.min(w, h);
      tiles.push({ x, y, side, level });
      const wide = w >= h;
      if (wide) {
        x += side;
        w -= side;
        if (w < side) level += 1;
      } else {
        y += side;
        h -= side;
        if (h < side) level += 1;
      }
    }
    const [u, v] = bezout(p.a, p.b);
    return { rows, tiles, g: gcd(p.a, p.b), u, v, big: Math.max(p.a, p.b), small: Math.min(p.a, p.b), end: 7 };
  },
  phase: (p, d, t) => (t < 6 ? 0 : d.g === 1 ? 2 : 1),
  draw(s, p, d, t) {
    const k = Math.min(224 / d.big, 190 / d.small);
    const ox = 14 + (224 - d.big * k) / 2;
    const oy = 34 + (190 - d.small * k) / 2;
    s.frame(ox - 1, oy - 1, d.big * k + 2, d.small * k + 2, "soft", 2, 2);
    const shown = (t / 6) * d.tiles.length;
    d.tiles.forEach((q, i) => {
      const z = ease((shown - i) * 1.2);
      if (z <= 0) return;
      const side = Math.max(1, q.side * k * z - 1.2);
      s.rect(ox + q.x * k + 0.6, oy + q.y * k + 0.6, side, side, TINTS[q.level % 7], 0.85, 2);
      if (q.side * k > 17 && z > 0.9) s.text(String(q.side), ox + (q.x + q.side / 2) * k, oy + (q.y + q.side / 2) * k + 5, { c: "white", bold: true, size: Math.min(16, q.side * k * 0.45) });
    });
    s.text(String(d.big), ox + (d.big * k) / 2, oy - 10, { bold: true, size: 14 });
    s.text(String(d.small), ox + (d.big * k) / 2, oy + d.small * k + 18, { bold: true, size: 14, c: "soft" });
    const level = d.tiles[Math.min(d.tiles.length - 1, Math.floor(shown))].level;
    d.rows.slice(0, 8).forEach((q, i) => {
      if (i > level && t < 6) return;
      s.text(`${q.a} = ${q.b}×${q.q} + ${q.r}`, 350, 52 + i * 23, { size: 12, bold: true, align: "right", c: TINTS[i % 7] });
    });
    if (t >= 6) s.tag(`${p.a} ∧ ${p.b} = ${d.g}`, 296, 250, "green");
  },
  results: (p, d) => [
    [R`a=bq+r,\quad 0\le r<b`, d.rows.slice(0, 1).map((q) => `${q.a}=${q.b}\\times${q.q}+${q.r}`)[0], "div"],
    [R`a\wedge b=b\wedge r`, R`${p.a}\wedge${p.b}=${d.g}`, "g"],
    [R`au+bv=a\wedge b`, R`${p.a}\times(${d.u})+${p.b}\times(${d.v})=${d.g}`, "bezout"],
    [R`a\vee b=\frac{ab}{a\wedge b}`, R`${p.a}\vee${p.b}=${(p.a * p.b) / d.g}`, "lcm"],
  ],
  tries: [{ a: 55, b: 34 }, { a: 60, b: 12 }, { a: 35, b: 12 }],
};

const mapping = {
  id: "mapping",
  vars: [
    { id: "n", sym: "|E|", unit: "", min: 2, max: 7, step: 1, init: 4 },
    { id: "m", sym: "|F|", unit: "", min: 2, max: 7, step: 1, init: 5 },
    { id: "a", sym: "a", unit: "", min: 0, max: 6, step: 1, init: 2 },
    { id: "b", sym: "b", unit: "", min: 0, max: 6, step: 1, init: 1 },
  ],
  setup(p) {
    const to = Array.from({ length: p.n }, (_, x) => mod(p.a * x + p.b, p.m));
    const count = Array.from({ length: p.m }, (_, y) => to.filter((v) => v === y).length);
    const inj = count.every((c) => c <= 1);
    const sur = count.every((c) => c >= 1);
    return { to, count, inj, sur, image: count.filter(Boolean).length, end: p.n * 0.7 + 1.2 };
  },
  phase: (p, d, t) => (t < p.n * 0.7 ? 0 : d.inj && d.sur ? 1 : d.inj ? 2 : d.sur ? 3 : 4),
  draw(s, p, d, t, w) {
    const Y = (i, n) => 134 + (i - (n - 1) / 2) * Math.min(38, 200 / n);
    const blob = (cx, c) => {
      s.rect(cx - 36, 28, 72, 212, c, 0.12, 36);
      s.frame(cx - 36, 28, 72, 212, c, 2, 36);
    };
    blob(80, "blue");
    blob(280, "orange");
    s.text("E", 80, 20, { bold: true, size: 16, c: "blue" });
    s.text("F", 280, 20, { bold: true, size: 16, c: "orange" });
    const full = t >= p.n * 0.7;
    d.to.forEach((y, x) => {
      const k = ease((t - x * 0.7) / 0.6);
      if (k <= 0) return;
      const [x1, y1, x2, y2] = [96, Y(x, p.n), 262, Y(y, p.m)];
      s.arrow(x1, y1, x1 + (x2 - x1) * k, y1 + (y2 - y1) * k, full && d.count[y] > 1 ? "red" : "violet", 2.5);
    });
    for (let i = 0; i < p.n; i += 1) {
      s.dot(80, Y(i, p.n), 13, "blue");
      s.text(String(i), 80, Y(i, p.n) + 5, { c: "white", bold: true, size: 14 });
    }
    for (let i = 0; i < p.m; i += 1) {
      const c = !full ? "orange" : d.count[i] > 1 ? "red" : d.count[i] ? "green" : "metal";
      s.dot(280, Y(i, p.m), 13, c);
      s.text(String(i), 280, Y(i, p.m) + 5, { c: "white", bold: true, size: 14 });
    }
    s.text(`f(x) = ${p.a}x + ${p.b}`, 180, 22, { bold: true, size: 13 });
    s.text(`mod ${p.m}`, 180, 39, { bold: true, size: 11, c: "soft" });
    if (full) {
      s.tag(w(d.inj ? "inj" : "notInj"), 130, 258, d.inj ? "green" : "red");
      s.tag(w(d.sur ? "sur" : "notSur"), 246, 258, d.sur ? "green" : "red");
    }
  },
  results: (p, d) => [
    [R`f(x)=f(x')\Rightarrow x=x'`, null, d.inj ? "inj" : "notInj"],
    [R`f(E)=F`, R`|f(E)|=${d.image},\quad |F|=${p.m}`, d.sur ? "sur" : "notSur"],
    [R`f(E)=\{f(x)\mid x\in E\}`, R`f(E)=\{${d.count.map((c, i) => (c ? i : null)).filter((v) => v !== null).join(",\\,")}\}`, "image"],
  ],
  tries: [{ n: 5, m: 5 }, { n: 7, m: 3, a: 1 }, { n: 4, m: 6, a: 0 }],
};

export const algebra = [modulo, euclid, mapping];
