import { clamp, ease, num, tx } from "../paint";

const R = String.raw;

const MAPS = {
  racine: { f: (x) => Math.sqrt(Math.max(0, x + 2)), l: 2, tex: R`\sqrt{2+u_n}` },
  affine: { f: (x) => x / 2 + 1, l: 2, tex: R`\tfrac12u_n+1` },
  alterne: { f: (x) => 2 - x, l: 1, tex: R`2-u_n` },
  carre: { f: (x) => (x * x) / 2, l: 0, tex: R`\tfrac12u_n^2` },
};
const STEPS = 14;

const sequence = {
  id: "sequence",
  vars: [
    { id: "f", options: Object.keys(MAPS), init: "racine", tex: Object.fromEntries(Object.entries(MAPS).map(([k, v]) => [k, v.tex])) },
    { id: "u0", sym: "u₀", unit: "", min: 0, max: 4, step: 0.1, init: 0.5 },
    { id: "eps", sym: "ε", unit: "", min: 0.1, max: 1, step: 0.1, init: 0.3 },
  ],
  setup(p) {
    const { f, l } = MAPS[p.f];
    const u = [p.u0];
    for (let i = 0; i < STEPS; i += 1) u.push(Math.min(99, f(u.at(-1))));
    const fixed = p.f === "alterne" ? p.u0 === 1 : p.f === "carre" ? p.u0 <= 2 : true;
    const limit = !fixed ? null : p.f === "carre" && p.u0 === 2 ? 2 : l;
    let N = null;
    if (limit !== null) {
      let x = p.u0;
      const long = [x];
      for (let i = 0; i < 200; i += 1) long.push((x = f(x)));
      N = long.length;
      while (N > 0 && Math.abs(long[N - 1] - limit) < p.eps) N -= 1;
    }
    return { u, limit, N, end: STEPS * 0.55 };
  },
  phase: (p, d, t) => (d.limit === null ? 2 : t / 0.55 >= d.N ? 1 : 0),
  grip: (p) => [22 + (p.u0 / 4.2) * 158, 202],
  drag: (p, [x]) => ({ u0: ((x - 22) / 158) * 4.2 }),
  draw(s, p, d, t) {
    const { f } = MAPS[p.f];
    const n = Math.min(STEPS, Math.floor(t / 0.55));
    const g = s.plot({ x: 22, y: 26, w: 158, h: 176, xMin: 0, xMax: 4.2, yMin: 0, yMax: 4.2, xLabel: "x", yLabel: "y" });
    g.fn((x) => x, "soft", 1.5, [5, 4]);
    g.fn(f, "main", 3);
    const pts = [[g.px(p.u0), g.py(0)]];
    for (let i = 0; i < n; i += 1) {
      const a = d.u[i];
      const b = d.u[i + 1];
      if (b > 4.2) {
        pts.push([g.px(a), g.py(4.2)]);
        break;
      }
      pts.push([g.px(a), g.py(b)], [g.px(b), g.py(b)]);
    }
    s.path(pts, "red", 2);
    s.dot(...pts.at(-1), 4.5, "red");
    s.text("y = f(x)", 150, 222, { c: "main", bold: true, size: 11 });
    s.text("y = x", 60, 222, { c: "soft", bold: true, size: 11 });
    const h = s.plot({ x: 216, y: 26, w: 124, h: 176, xMin: 0, xMax: STEPS, yMin: 0, yMax: 4.2, xLabel: "n", yLabel: "uₙ", grid: false });
    if (d.limit !== null) {
      const top = h.py(Math.min(4.2, d.limit + p.eps));
      const low = h.py(Math.max(0, d.limit - p.eps));
      s.rect(216, top, 124, low - top, "green", 0.2, 0);
      s.line(216, h.py(d.limit), 340, h.py(d.limit), "green", 1.5, [4, 4]);
      if (d.N <= STEPS) {
        s.line(h.px(d.N), 26, h.px(d.N), 202, "orange", 1.5, [4, 4]);
        s.text(`N = ${d.N}`, h.px(d.N), 218, { c: "orange", bold: true, size: 12 });
      }
    }
    for (let i = 0; i <= n; i += 1) {
      if (d.u[i] > 4.2) break;
      s.dot(h.px(i), h.py(d.u[i]), 3.8, d.limit !== null && Math.abs(d.u[i] - d.limit) < p.eps ? "green" : "red");
    }
    const last = d.u[n];
    s.tag(`u${String(n).replace(/\d/g, (c) => "₀₁₂₃₄₅₆₇₈₉"[c])} = ${last >= 99 ? "→ +∞" : num(last, 5)}`, 180, 250);
  },
  results: (p, d) => [
    [R`u_{n+1}=${MAPS[p.f].tex}`, R`u_1=${tx(d.u[1], 4)},\; u_2=${tx(d.u[2], 4)},\; u_3=${tx(d.u[3], 4)}`, "terms"],
    d.limit === null ? [R`\ell=f(\ell)`, R`\ell=${p.f === "alterne" ? "1" : R`0 \text{ / } 2`}`, "none"] : [R`\ell=f(\ell)`, R`\ell=${tx(d.limit)}`, "limit"],
    ...(d.limit === null ? [] : [[R`\forall n\ge N,\ |u_n-\ell|<\varepsilon`, R`N=${d.N}`, "N"]]),
  ],
  tries: [{ f: "alterne", u0: 0.5 }, { f: "carre", u0: 2.1 }, { eps: 0.1 }],
};

const CURVES = {
  carre: { f: (x) => (x * x) / 2, d: (x) => x, tex: R`\tfrac{x^2}{2}`, dtex: "x" },
  cube: { f: (x) => (x * x * x) / 3 - x, d: (x) => x * x - 1, tex: R`\tfrac{x^3}{3}-x`, dtex: "x^2-1" },
  sinus: { f: (x) => 1.5 * Math.sin(x), d: (x) => 1.5 * Math.cos(x), tex: R`\tfrac32\sin x`, dtex: R`\tfrac32\cos x` },
};

const gap = (t) => 1.6 * (1 - ease(t / 5)) ** 1.4;

const derivative = {
  id: "derivative",
  vars: [
    { id: "f", options: Object.keys(CURVES), init: "carre", tex: Object.fromEntries(Object.entries(CURVES).map(([k, v]) => [k, v.tex])) },
    { id: "a", sym: "a", unit: "", min: -2, max: 2, step: 0.1, init: 1 },
  ],
  setup(p) {
    const c = CURVES[p.f];
    return { y: c.f(p.a), m: c.d(p.a), end: 6 };
  },
  phase: (p, d, t) => (t < 5 ? 0 : 1),
  grip: (p, d) => [24 + ((p.a + 3) / 7) * 214, 236 - ((d.y + 3) / 7) * 214],
  drag: (p, [x]) => ({ a: ((x - 24) / 214) * 7 - 3 }),
  draw(s, p, d, t) {
    const { f } = CURVES[p.f];
    const g = s.plot({ x: 24, y: 22, w: 214, h: 214, xMin: -3, xMax: 4, yMin: -3, yMax: 4, xLabel: "x", yLabel: "y" });
    g.fn(f, "main", 3);
    const h = gap(t);
    const small = h < 0.02;
    const slope = small ? d.m : (f(p.a + h) - d.y) / h;
    g.fn((x) => d.y + slope * (x - p.a), small ? "green" : "orange", 2.5);
    if (!small) {
      const [x1, y1, x2, y2] = [g.px(p.a), g.py(d.y), g.px(p.a + h), g.py(f(p.a + h))];
      s.line(x1, y1, x2, y1, "soft", 1.8, [4, 4]);
      s.line(x2, y1, x2, y2, "soft", 1.8, [4, 4]);
      s.text("h", (x1 + x2) / 2, y1 + (y2 < y1 ? 15 : -6), { bold: true, size: 13 });
      s.dot(x2, y2, 5.5, "orange");
    }
    s.dot(g.px(p.a), g.py(d.y), 6, "red");
    s.text("A", g.px(p.a) - 12, g.py(d.y) - 8, { c: "red", bold: true, size: 14 });
    s.text("h", 300, 60, { c: "soft", bold: true, size: 13 });
    s.text(num(h, 2), 300, 84, { bold: true, size: 20 });
    s.text("(f(a+h) − f(a)) / h", 300, 126, { c: "soft", bold: true, size: 10 });
    s.text(num(slope, 4), 300, 152, { bold: true, size: 22, c: small ? "green" : "orange" });
    if (small) s.text(`f′(${num(p.a)}) = ${num(d.m)}`, 300, 194, { bold: true, size: 14, c: "green" });
  },
  results: (p, d) => [
    [R`f'(a)=\lim_{h\to0}\frac{f(a+h)-f(a)}{h}`, R`f'(${tx(p.a)})=${tx(d.m)}`, "d"],
    [R`f(x)=${CURVES[p.f].tex}`, R`f'(x)=${CURVES[p.f].dtex}`, "rule"],
    [R`y=f'(a)(x-a)+f(a)`, R`y=${tx(d.m)}\,(x-${p.a < 0 ? `(${tx(p.a)})` : tx(p.a)})${d.y < 0 ? "" : "+"}${tx(d.y)}`, "line"],
  ],
  tries: [{ a: 0 }, { f: "cube", a: 1 }, { f: "sinus", a: 0 }],
};

const fact = (n) => (n < 2 ? 1 : n * fact(n - 1));
const FN = {
  exp: { f: Math.exp, c: (k) => 1 / fact(k), tex: "e^x", in: () => true },
  sin: { f: Math.sin, c: (k) => (k % 2 ? (k % 4 === 1 ? 1 : -1) / fact(k) : 0), tex: R`\sin x`, in: () => true },
  cos: { f: Math.cos, c: (k) => (k % 2 ? 0 : (k % 4 ? -1 : 1) / fact(k)), tex: R`\cos x`, in: () => true },
  ln: { f: (x) => (x > -1 ? Math.log(1 + x) : NaN), c: (k) => (k ? (k % 2 ? 1 : -1) / k : 0), tex: R`\ln(1+x)`, in: (x) => x > -1 && x <= 1 },
  inverse: { f: (x) => (x < 1 ? 1 / (1 - x) : NaN), c: () => 1, tex: R`\tfrac1{1-x}`, in: (x) => Math.abs(x) < 1 },
};
const poly = (c, n, x) => {
  let v = 0;
  for (let i = n; i >= 0; i -= 1) v = v * x + c(i);
  return v;
};
const terms = (name, n) => {
  const den = { exp: fact, sin: fact, cos: fact, ln: (k) => k, inverse: () => 1 }[name];
  let s = "";
  for (let i = 0; i <= n; i += 1) {
    const c = FN[name].c(i);
    if (!c) continue;
    const x = i === 0 ? "1" : i === 1 ? "x" : `x^${i}`;
    const q = den(i);
    s += `${c < 0 ? "-" : s ? "+" : ""}${q > 1 ? `\\frac{${x}}{${q}}` : x}`;
  }
  return s || "0";
};

const taylor = {
  id: "taylor",
  vars: [
    { id: "f", options: Object.keys(FN), init: "exp", tex: Object.fromEntries(Object.entries(FN).map(([k, v]) => [k, v.tex])) },
    { id: "n", sym: "n", unit: "", min: 0, max: 9, step: 1, init: 3 },
    { id: "x", sym: "x", unit: "", min: -2, max: 2, step: 0.1, init: 1 },
  ],
  setup(p) {
    const q = FN[p.f];
    const real = q.f(p.x);
    const near = poly(q.c, p.n, p.x);
    return { real, near, err: Math.abs(real - near), inside: q.in(p.x), end: p.n * 0.8 + 2 };
  },
  phase: (p, d) => (!d.inside ? 2 : d.err > 0.1 ? 0 : 1),
  grip: (p, d) => [26 + ((p.x + 3) / 6) * 300, 210 - ((clamp(d.near, -2, 4) + 2) / 6) * 186],
  drag: (p, [x]) => ({ x: ((x - 26) / 300) * 6 - 3 }),
  draw(s, p, d, t) {
    const q = FN[p.f];
    const g = s.plot({ x: 26, y: 24, w: 300, h: 186, xMin: -3, xMax: 3, yMin: -2, yMax: 4, xLabel: "x", yLabel: "y" });
    const now = Math.min(p.n, t / 0.8);
    const k = Math.floor(now);
    for (let i = 0; i < k; i += 1) g.fn((x) => poly(q.c, i, x), "orange", 1, [3, 4]);
    g.fn(q.f, "main", 3.5);
    const b = ease(now - k);
    g.fn((x) => poly(q.c, k, x) + (k < p.n ? b * q.c(k + 1) * x ** (k + 1) : 0), "orange", 3);
    if (k === p.n) {
      const y1 = clamp(d.real, -2, 4);
      const y2 = clamp(d.near, -2, 4);
      if (Number.isFinite(d.real)) {
        s.line(g.px(p.x), g.py(y1), g.px(p.x), g.py(y2), "red", 4);
        s.dot(g.px(p.x), g.py(y1), 5, "main");
      }
      s.dot(g.px(p.x), g.py(y2), 5, "orange");
    }
    s.text("f", 330, 34, { c: "main", bold: true, size: 16 });
    s.text(`P${"₀₁₂₃₄₅₆₇₈₉"[k]}`, 330, 56, { c: "orange", bold: true, size: 16 });
    s.tag(Number.isFinite(d.real) ? `|f(x) − Pₙ(x)| = ${num(d.err)}` : `Pₙ(x) = ${num(d.near)}`, 180, 252, "red");
  },
  results: (p, d) => [
    [R`f(x)=P_n(x)+o(x^n)`, R`P_{${p.n}}(x)=${terms(p.f, p.n)}`, "poly"],
    [R`P_n(x)`, R`P_{${p.n}}(${tx(p.x)})=${tx(d.near, 5)}`, "near"],
    Number.isFinite(d.real) ? [R`|f(x)-P_n(x)|`, R`|${tx(d.real, 5)}-${d.near < 0 ? `(${tx(d.near, 5)})` : tx(d.near, 5)}|=${tx(d.err)}`, "err"] : [R`x\notin D_f`, null, "out"],
  ],
  tries: [{ n: 9 }, { f: "sin", n: 5, x: 2 }, { f: "ln", n: 9, x: 2 }],
};

export const analysis = [sequence, derivative, taylor];
