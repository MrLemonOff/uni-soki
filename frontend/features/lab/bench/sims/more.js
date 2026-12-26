import { clamp, ease, num, tx } from "../paint";

const R = String.raw;

const LIMITS = {
  affine: { f: (x) => 2 * x - 1, a: 1, l: 1, tex: R`2x-1,\ x\to1` },
  carre: { f: (x) => x * x, a: 1, l: 1, tex: R`x^2,\ x\to1` },
  sinc: { f: (x) => (x === 0 ? NaN : Math.sin(x) / x), a: 0, l: 1, tex: R`\tfrac{\sin x}{x},\ x\to0` },
  saut: { f: (x) => (x < 1 ? 0.5 : 2), a: 1, l: null, tex: R`\text{saut en }1` },
};

export const limit = {
  id: "limit",
  vars: [
    { id: "f", options: Object.keys(LIMITS), init: "affine", tex: Object.fromEntries(Object.entries(LIMITS).map(([k, v]) => [k, v.tex])) },
    { id: "eps", sym: "ε", unit: "", min: 0.1, max: 1, step: 0.05, init: 0.5 },
  ],
  setup(p) {
    const { f, a, l } = LIMITS[p.f];
    let delta = null;
    if (l !== null) {
      delta = 2;
      for (let h = 0.002; h <= 2; h += 0.002)
        if (Math.abs(f(a + h) - l) >= p.eps || Math.abs(f(a - h) - l) >= p.eps) {
          delta = h - 0.002;
          break;
        }
    }
    return { delta, end: 6 };
  },
  phase: (p, d, t) => (d.delta === null ? 2 : t < 3 ? 0 : 1),
  grip: (p) => [30, 226 - (((LIMITS[p.f].l ?? 1) + p.eps + 1) / 4) * 200],
  drag: (p, [, y]) => ({ eps: ((226 - y) / 200) * 4 - 1 - (LIMITS[p.f].l ?? 1) }),
  draw(s, p, d, t) {
    const { f, a, l } = LIMITS[p.f];
    const g = s.plot({ x: 30, y: 26, w: 300, h: 200, xMin: a - 3, xMax: a + 3, yMin: -1, yMax: 3, xLabel: "x", yLabel: "y" });
    const level = l ?? 1;
    const top = g.py(level + p.eps);
    s.rect(30, top, 300, g.py(level - p.eps) - top, "green", 0.18, 0);
    s.line(30, g.py(level), 330, g.py(level), "green", 1.5, [4, 4]);
    s.text(l === null ? "ℓ ?" : "ℓ", 344, g.py(level) + 4, { c: "green", bold: true, size: 13 });
    if (d.delta !== null) {
      const x1 = g.px(a - Math.min(3, d.delta));
      const x2 = g.px(a + Math.min(3, d.delta));
      s.rect(x1, 26, x2 - x1, 200, "orange", 0.16, 0);
      s.span(x1, 238, x2, 238, "orange");
      s.text(`δ = ${num(d.delta)}`, (x1 + x2) / 2, 258, { c: "orange", bold: true, size: 13 });
    }
    if (p.f === "saut") {
      g.fn(f, "main", 3, null, a - 3, a - 0.001);
      g.fn(f, "main", 3, null, a, a + 3);
    } else g.fn(f, "main", 3);
    const h = 2.4 * (1 - ease(t / 5)) ** 1.5 + 0.004;
    for (const x of [a - h, a + h]) {
      const y = f(x);
      if (!Number.isFinite(y) || y < -1 || y > 3) continue;
      const good = Math.abs(y - level) < p.eps;
      s.line(g.px(x), g.py(0), g.px(x), g.py(y), "soft", 1, [3, 3]);
      s.dot(g.px(x), g.py(y), 6, good ? "green" : "red");
    }
    s.line(g.px(a), 26, g.px(a), 226, "soft", 1, [2, 4]);
  },
  results: (p, d) => [
    [R`|x-a|<\delta \implies |f(x)-\ell|<\varepsilon`, d.delta === null ? null : R`\varepsilon=${tx(p.eps)},\quad \delta=${tx(d.delta)}`, d.delta === null ? "none" : "delta"],
    ...(d.delta === null ? [[R`\lim_{x\to1^-}f=0{,}5 \ne \lim_{x\to1^+}f=2`, null, "sides"]] : [[R`\lim_{x\to a}f(x)=\ell`, R`\ell=${tx(LIMITS[p.f].l)}`, "limit"]]),
  ],
  tries: [{ eps: 0.1 }, { f: "sinc", eps: 0.1 }, { f: "saut" }],
};

const OPS = {
  et: { f: (a, b) => a && b, tex: R`P\wedge Q`, sym: "P ∧ Q" },
  ou: { f: (a, b) => a || b, tex: R`P\vee Q`, sym: "P ∨ Q" },
  impl: { f: (a, b) => !a || b, tex: R`P\Rightarrow Q`, sym: "P ⇒ Q" },
  equiv: { f: (a, b) => a === b, tex: R`P\Leftrightarrow Q`, sym: "P ⇔ Q" },
};
const SAME = { et: R`\overline{P\wedge Q}\Leftrightarrow\overline P\vee\overline Q`, ou: R`\overline{P\vee Q}\Leftrightarrow\overline P\wedge\overline Q`, impl: R`(P\Rightarrow Q)\Leftrightarrow(\overline P\vee Q)`, equiv: R`(P\Leftrightarrow Q)\Leftrightarrow(P\Rightarrow Q)\wedge(Q\Rightarrow P)` };
const ROWS = [[true, true], [true, false], [false, true], [false, false]];

export const truth = {
  id: "truth",
  still: true,
  vars: [
    { id: "op", options: Object.keys(OPS), init: "impl", tex: Object.fromEntries(Object.entries(OPS).map(([k, v]) => [k, v.tex])) },
    { id: "P", options: ["V", "F"], init: "V" },
    { id: "Q", options: ["V", "F"], init: "F" },
  ],
  setup: (p) => ({ out: OPS[p.op].f(p.P === "V", p.Q === "V"), end: null }),
  phase: (p, d) => (d.out ? 0 : 1),
  tap(p, [x, y]) {
    if (x > 190) {
      const row = ROWS[Math.floor((y - 92) / 36)];
      return row ? { P: row[0] ? "V" : "F", Q: row[1] ? "V" : "F" } : null;
    }
    if (y > 50 && y < 150) return x < 95 ? { P: p.P === "V" ? "F" : "V" } : { Q: p.Q === "V" ? "F" : "V" };
    return null;
  },
  draw(s, p, d) {
    [["P", 52], ["Q", 138]].forEach(([n, x]) => {
      const on = p[n] === "V";
      s.text(n, x, 48, { bold: true, size: 18 });
      s.rect(x - 26, 60, 52, 84, on ? "green" : "box", on ? 0.9 : 1, 26);
      s.dot(x, on ? 86 : 118, 21, "white");
      s.text(p[n], x, on ? 92 : 124, { bold: true, size: 17, c: on ? "green" : "red" });
    });
    s.rect(18, 172, 156, 66, d.out ? "green" : "red", 0.18, 14);
    s.text(OPS[p.op].sym, 96, 198, { bold: true, size: 17 });
    s.text(d.out ? "V" : "F", 96, 228, { bold: true, size: 24, c: d.out ? "green" : "red" });
    ["P", "Q", OPS[p.op].sym].forEach((c, i) => s.text(c, [218, 258, 316][i], 78, { bold: true, size: 14, c: "soft" }));
    s.line(196, 88, 350, 88, "soft", 1.5);
    ROWS.forEach(([a, b], i) => {
      const y = 116 + i * 36;
      if (a === (p.P === "V") && b === (p.Q === "V")) s.rect(196, y - 24, 154, 34, "orange", 0.3, 8);
      const r = OPS[p.op].f(a, b);
      [a, b, r].forEach((v, k) => s.text(v ? "V" : "F", [218, 258, 316][k], y, { bold: k === 2, size: 17, c: k === 2 ? (v ? "green" : "red") : "ink" }));
    });
  },
  results: (p) => [
    [OPS[p.op].tex, null, "op"],
    [SAME[p.op], null, "same"],
  ],
  tries: [{ op: "impl", P: "F", Q: "F" }, { op: "ou", P: "V", Q: "V" }, { op: "equiv", P: "F", Q: "F" }],
};

const SETOPS = {
  union: { tex: R`A\cup B`, in: (a, b) => a || b, n: (p, c) => p.a + p.b - c },
  inter: { tex: R`A\cap B`, in: (a, b) => a && b, n: (p, c) => c },
  moins: { tex: R`A\setminus B`, in: (a, b) => a && !b, n: (p, c) => p.a - c },
  comp: { tex: R`\overline{A}`, in: (a) => !a, n: (p) => 12 - p.a },
  sym: { tex: R`A\,\Delta\, B`, in: (a, b) => a !== b, n: (p, c) => p.a + p.b - 2 * c },
};
const SPOT = {
  A: [[76, 96], [54, 130], [84, 134], [62, 166], [92, 170], [84, 200], [44, 156], [104, 102]],
  AB: [[152, 100], [142, 128], [164, 128], [152, 154], [142, 180], [164, 180], [152, 206], [153, 78]],
  B: [[228, 96], [250, 130], [220, 134], [242, 166], [212, 170], [220, 200], [260, 156], [200, 102]],
  no: [[320, 40], [342, 74], [318, 104], [342, 136], [318, 166], [342, 198], [318, 228], [18, 30], [18, 240], [152, 252], [290, 246], [80, 252]],
};

export const venn = {
  id: "venn",
  still: true,
  vars: [
    { id: "op", options: Object.keys(SETOPS), init: "union", tex: Object.fromEntries(Object.entries(SETOPS).map(([k, v]) => [k, v.tex])) },
    { id: "a", sym: "|A|", unit: "", min: 0, max: 8, step: 1, init: 5 },
    { id: "b", sym: "|B|", unit: "", min: 0, max: 8, step: 1, init: 4 },
    { id: "c", sym: "|A∩B|", unit: "", min: 0, max: 8, step: 1, init: 2 },
  ],
  setup(p) {
    const c = clamp(p.c, Math.max(0, p.a + p.b - 12), Math.min(p.a, p.b));
    const items = [];
    const put = (n, zone, a, b) => {
      for (let i = 0; i < n; i += 1) items.push({ at: SPOT[zone][i], a, b, n: items.length + 1 });
    };
    put(p.a - c, "A", true, false);
    put(c, "AB", true, true);
    put(p.b - c, "B", false, true);
    put(12 - (p.a + p.b - c), "no", false, false);
    return { c, items, size: SETOPS[p.op].n(p, c), end: null };
  },
  phase: (p) => Object.keys(SETOPS).indexOf(p.op),
  draw(s, p, d) {
    const op = SETOPS[p.op];
    const { ctx } = s;
    const region = (a, b, alpha) => {
      ctx.save();
      const side = (x, inside) => {
        ctx.beginPath();
        if (!inside) ctx.rect(0, 0, 360, 270);
        ctx.arc(x, 145, 84, 0, Math.PI * 2);
        ctx.clip(inside ? "nonzero" : "evenodd");
      };
      side(110, a);
      side(194, b);
      s.rect(4, 4, 352, 262, "main", alpha, 10);
      ctx.restore();
    };
    for (const a of [true, false]) for (const b of [true, false]) if (op.in(a, b)) region(a, b, 0.28);
    s.frame(4, 4, 352, 262, "soft", 1.5, 10);
    s.ring(110, 145, 84, "blue", 3);
    s.ring(194, 145, 84, "orange", 3);
    s.text("A", 44, 74, { bold: true, size: 20, c: "blue" });
    s.text("B", 262, 74, { bold: true, size: 20, c: "orange" });
    s.text("E", 340, 26, { bold: true, size: 16, c: "soft" });
    for (const i of d.items) {
      const on = op.in(i.a, i.b);
      s.dot(...i.at, 11, on ? "green" : "box");
      s.text(String(i.n), i.at[0], i.at[1] + 4, { bold: true, size: 11, c: on ? "white" : "soft" });
    }
  },
  results: (p, d) => [
    [R`\left|${SETOPS[p.op].tex}\right|`, R`${d.size}`, "size"],
    [R`|A\cup B|=|A|+|B|-|A\cap B|`, R`${p.a + p.b - d.c}=${p.a}+${p.b}-${d.c}`, "sum"],
  ],
  tries: [{ op: "inter", c: 0 }, { a: 5, b: 3, c: 3 }, { op: "comp" }],
};

export const mirror = {
  id: "mirror",
  vars: [
    { id: "kind", options: ["concave", "convexe"], init: "concave" },
    { id: "f", sym: "|f|", unit: "cm", min: 5, max: 20, step: 1, init: 12 },
    { id: "p", sym: "SA", unit: "cm", min: 3, max: 60, step: 1, init: 40 },
    { id: "h", sym: "AB", unit: "cm", min: 1, max: 5, step: 0.5, init: 3 },
  ],
  setup(p) {
    const f = p.kind === "concave" ? p.f : -p.f;
    const far = p.p === f;
    const q = far ? Infinity : 1 / (1 / f - 1 / p.p);
    const g = far ? Infinity : -q / p.p;
    return { f, far, q, g, end: 5 };
  },
  phase: (p, d) => (p.kind === "convexe" ? 3 : d.far ? 2 : d.q > 0 ? 0 : 1),
  grip: (p) => [262 - p.p * 4, 132 - p.h * 14],
  drag: (p, [x, y]) => ({ p: (262 - x) / 4, h: (132 - y) / 14 }),
  draw(s, p, d, t, w) {
    const X = (x) => 262 - x * 4;
    const Y = (y) => 132 - y * 14;
    const bend = p.kind === "concave" ? -1 : 1;
    const k1 = ease(t / 1.5);
    const k2 = ease((t - 1.5) / 1.8);
    s.line(4, 132, 356, 132, "soft", 1.4);
    s.curve((y) => [262 + bend * ((y / 100) ** 2 * 16), 132 + y], -100, 100, "blue", 4, null, 40);
    for (let y = -90; y <= 90; y += 18) {
      const x = 262 + bend * ((y / 100) ** 2 * 16);
      s.line(x + 2, 132 + y, x + 10, 132 + y - 7, "soft", 1.4);
    }
    [[d.f, "F"], [2 * d.f, "C"]].forEach(([x, n]) => {
      if (X(x) < 6 || X(x) > 350) return;
      s.line(X(x), 128, X(x), 136, "ink", 2);
      s.text(n, X(x), 151, { bold: true, size: 13 });
    });
    s.text("S", 270, 151, { bold: true, size: 13 });
    const hits = [p.h, 0, ...(d.far || Math.abs(d.g * p.h) > 6.8 ? [] : [d.g * p.h])];
    hits.forEach((y, i) => {
      const c = ["red", "orange", "green"][i];
      const slope = d.far ? -p.h / p.p : (d.g * p.h - y) / d.q;
      s.line(X(p.p), Y(p.h), X(p.p - p.p * k1), Y(p.h + (y - p.h) * k1), c, 2);
      if (k2 > 0) s.line(262, Y(y), X(66 * k2), Y(y + slope * 66 * k2), c, 2);
      if (k2 > 0.9 && d.q < 0) s.line(262, Y(y), X(d.q), Y(d.g * p.h), c, 1.3, [5, 4]);
    });
    s.arrow(X(p.p), 132, X(p.p), Y(p.h), "violet", 4);
    s.text(w("object"), X(p.p), 169, { c: "violet", bold: true, size: 11 });
    if (k2 > 0.9 && !d.far) {
      s.arrow(X(d.q), 132, X(d.q), Y(d.g * p.h), "pink", 4);
      if (X(d.q) > 6 && X(d.q) < 354) s.text(w(d.q > 0 ? "real" : "virtual"), X(d.q), d.g < 0 ? 122 : 169, { c: "pink", bold: true, size: 11 });
    }
    s.tag(d.far ? w("infinity") : `SA′ = ${num(-d.q)} cm · γ = ${num(d.g, 2)}`, 180, 260);
  },
  results: (p, d) => [
    [R`\frac1{\overline{SA'}}+\frac1{\overline{SA}}=\frac1{\overline{SF}}=\frac2{\overline{SC}}`, d.far ? R`\overline{SA'}\to\infty` : R`\overline{SA'}=${tx(-d.q)}\,\text{cm}`, "q"],
    [R`\gamma=-\frac{\overline{SA'}}{\overline{SA}}`, d.far ? null : R`\gamma=${tx(d.g)}`, "g"],
  ],
  tries: [{ p: 6 }, { p: 24 }, { kind: "convexe" }],
};

const CELLS = ["LIRE 5", "AJOUTER 6", "RANGER 7", "FIN"];

export const cpu = {
  id: "cpu",
  vars: [
    { id: "x", sym: "x", unit: "", min: 0, max: 20, step: 1, init: 7 },
    { id: "y", sym: "y", unit: "", min: 0, max: 20, step: 1, init: 5 },
  ],
  setup: () => ({ end: 14.4 }),
  phase: (p, d, t) => (t >= 13.4 ? 3 : Math.floor((t % 4.5) / 1.5)),
  draw(s, p, d, t, w) {
    const k = Math.min(2, Math.floor(t / 4.5));
    const over = t >= 13.4;
    const stage = over ? 3 : Math.floor((t % 4.5) / 1.5);
    const part = ease(((t % 4.5) % 1.5) / 1);
    const doneBy = (i) => over || k > i || (k === i && stage === 2 && part >= 1);
    const acc = doneBy(1) ? p.x + p.y : doneBy(0) ? p.x : 0;
    s.rect(10, 24, 150, 222, "main", 0.1, 14);
    s.frame(10, 24, 150, 222, "main", 2, 14);
    s.text(w("cpu"), 85, 18, { bold: true, size: 13 });
    const box = (y, h, name, value, on) => {
      s.rect(24, y, 122, h, on ? "orange" : "box", on ? 0.35 : 1, 10);
      s.text(name, 85, y + 16, { bold: true, size: 11, c: "soft" });
      s.text(value, 85, y + 38, { bold: true, size: 16 });
    };
    box(38, 50, w("counter"), String(over ? 3 : k + (stage > 0 ? 1 : 0)), stage === 0);
    box(98, 50, w("unit"), over ? "FIN" : stage >= 1 || part >= 1 ? CELLS[k] : "...", stage === 1);
    box(158, 50, w("alu"), stage === 2 && k === 1 ? `${p.x} + ${p.y}` : "—", stage === 2 && k === 1);
    s.text(`${w("register")} = ${acc}`, 85, 234, { bold: true, size: 14, c: "green" });
    s.rect(220, 24, 130, 222, "blue", 0.1, 14);
    s.frame(220, 24, 130, 222, "blue", 2, 14);
    s.text(w("memory"), 285, 18, { bold: true, size: 13 });
    const cells = [...CELLS, null, String(p.x), String(p.y), doneBy(2) ? String(p.x + p.y) : "?"];
    const data = [5, 6, 7][k];
    cells.forEach((c, i) => {
      if (c === null) return;
      const n = i > 4 ? i : i;
      const y = 32 + (i > 4 ? i - 0.4 : i) * 26;
      const on = !over && ((stage === 0 && i === k) || (stage === 2 && i === data));
      s.rect(246, y, 94, 22, on ? "orange" : "box", on ? 0.45 : 1, 6);
      s.text(String(n), 234, y + 16, { size: 11, bold: true, c: "soft" });
      s.text(c, 293, y + 16, { size: 12, bold: true });
    });
    if (!over && stage !== 1) {
      const row = stage === 0 ? k : data;
      const y = 43 + (row > 4 ? row - 0.4 : row) * 26;
      const from = stage === 2 && k === 2 ? 164 : 246;
      const to = stage === 2 && k === 2 ? 246 : 164;
      s.line(164, y, 246, y, "line", 5);
      s.dot(from + (to - from) * part, y, 7, "orange");
      s.text(w("bus"), 192, y - 10, { size: 10, bold: true, c: "soft" });
    }
  },
  results: (p) => [
    [R`\text{registre}\leftarrow x+y`, R`${p.x}+${p.y}=${p.x + p.y}`, "sum"],
  ],
  tries: [{ x: 20, y: 20 }, { x: 0, y: 9 }],
};
