import { ease } from "../paint";

const R = String.raw;

const bits = {
  id: "bits",
  vars: [{ id: "N", sym: "N", unit: "", min: 0, max: 255, step: 1, init: 173 }],
  setup(p) {
    const list = Array.from({ length: 8 }, (_, i) => (p.N >> (7 - i)) & 1);
    const rests = [];
    let rest = p.N;
    for (let i = 0; i < 8; i += 1) {
      const w = 128 >> i;
      rests.push(rest);
      if (list[i]) rest -= w;
    }
    return { list, rests, hex: p.N.toString(16).toUpperCase().padStart(2, "0"), oct: p.N.toString(8), end: 7.4 };
  },
  phase: (p, d, t) => (t < 6.4 ? 0 : 1),
  tap: (p, [x, y]) => (y > 50 && y < 156 && x > 12 && x < 340 ? { N: p.N ^ (128 >> Math.min(7, Math.floor((x - 16) / 41))) } : null),
  draw(s, p, d, t, w) {
    const now = Math.min(8, t / 0.8);
    d.list.forEach((bit, i) => {
      const x = 20 + i * 41;
      const done = now >= i + 0.6;
      const here = Math.floor(now) === i;
      const on = done && bit;
      if (on) s.dot(x + 16, 92, 27, "orange", 0.25);
      s.dot(x + 16, 92, 16, on ? "orange" : "box");
      s.ring(x + 16, 92, 16, here ? "main" : "soft", here ? 3 : 1.5);
      s.rect(x + 10, 108, 12, 9, "metal", 1, 2);
      s.text(String(128 >> i), x + 16, 62, { bold: true, size: 13, c: here ? "main" : "soft" });
      s.text(done ? String(bit) : "·", x + 16, 146, { bold: true, size: 24, c: on ? "orange" : "ink" });
    });
    const i = Math.min(7, Math.floor(now));
    const weight = 128 >> i;
    s.text(now < 8 ? `${d.rests[i]} ${d.list[i] ? "≥" : "<"} ${weight}` : `${p.N} = ${d.list.map((b, j) => (b ? 128 >> j : 0)).filter(Boolean).join(" + ") || 0}`, 180, 30, { bold: true, size: 17, c: now < 8 && !d.list[i] ? "soft" : "ink" });
    if (now >= 8) {
      for (const [x, v] of [[20, d.hex[0]], [184, d.hex[1]]]) {
        s.path([[x, 158], [x, 166], [x + 155, 166], [x + 155, 158]], "violet", 2.5);
        s.text(v, x + 78, 190, { bold: true, size: 20, c: "violet" });
      }
      s.text(`${w("hex")} ${d.hex}  ·  ${w("oct")} ${d.oct}`, 180, 230, { bold: true, size: 15 });
    }
  },
  results: (p, d) => [
    [R`N=\sum b_i\,2^i`, R`${p.N}=(${d.list.join("")})_2`, "bin"],
    [R`4\ \text{bits}\to1\ \text{hex}`, R`(${d.list.slice(0, 4).join("")}\;${d.list.slice(4).join("")})_2=(${d.hex})_{16}`, "hex"],
    [R`3\ \text{bits}\to1\ \text{oct}`, R`${p.N}=(${d.oct})_8`, "oct"],
  ],
  tries: [{ N: 255 }, { N: 64 }, { N: 170 }],
};

const GATES = {
  ET: { f: (a, b) => a & b, tex: R`S=A\cdot B`, sym: "&" },
  OU: { f: (a, b) => a | b, tex: R`S=A+B`, sym: "≥1" },
  NON: { f: (a) => 1 - a, tex: R`S=\overline{A}`, sym: "1", one: true, not: true },
  NAND: { f: (a, b) => 1 - (a & b), tex: R`S=\overline{A\cdot B}=\overline A+\overline B`, sym: "&", not: true },
  NOR: { f: (a, b) => 1 - (a | b), tex: R`S=\overline{A+B}=\overline A\cdot\overline B`, sym: "≥1", not: true },
  XOR: { f: (a, b) => a ^ b, tex: R`S=A\oplus B=\overline A B+A\overline B`, sym: "=1" },
};

const gates = {
  id: "gates",
  vars: [
    { id: "g", options: Object.keys(GATES), init: "ET" },
    { id: "A", options: ["0", "1"], init: "1" },
    { id: "B", options: ["0", "1"], init: "0" },
  ],
  setup(p) {
    const g = GATES[p.g];
    const a = +p.A;
    const b = +p.B;
    return { a, b, out: g.f(a, b), rows: g.one ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]], end: 3 };
  },
  phase: (p, d, t) => (t < 1.6 ? 0 : d.out ? 2 : 1),
  tap(p, [x, y]) {
    if (x > 70) return null;
    const n = GATES[p.g].one || y < 130 ? "A" : "B";
    return { [n]: p[n] === "1" ? "0" : "1" };
  },
  draw(s, p, d, t) {
    const g = GATES[p.g];
    const wire = (v) => (v ? "green" : "soft");
    const k1 = ease(t / 0.9);
    const k2 = ease((t - 1.6) / 0.7);
    const inputs = g.one ? [[d.a, 130, "A"]] : [[d.a, 98, "A"], [d.b, 162, "B"]];
    inputs.forEach(([v, y, n]) => {
      s.line(46, y, 92, y, "line", 4);
      s.line(46, y, 46 + 46 * k1, y, wire(v), 4);
      s.dot(34, y, 15, v ? "green" : "box");
      s.ring(34, y, 15, wire(v), 2);
      s.text(String(v), 34, y + 6, { bold: true, size: 16, c: v ? "white" : "ink" });
      s.text(n, 34, y - 22, { bold: true, size: 14 });
    });
    s.rect(92, 72, 72, 116, "main", 0.14, 8);
    s.frame(92, 72, 72, 116, "main", 3, 8);
    s.text(g.sym, 128, 138, { bold: true, size: 24, c: "main" });
    const from = g.not ? 178 : 164;
    if (g.not) s.ring(171, 130, 6, "main", 3);
    s.line(from, 130, 206, 130, "line", 4);
    if (k2 > 0) s.line(from, 130, from + (206 - from) * k2, 130, wire(d.out), 4);
    const lit = k2 >= 1 && d.out;
    if (lit) s.dot(222, 130, 26, "orange", 0.3);
    s.dot(222, 130, 16, lit ? "orange" : "box");
    s.ring(222, 130, 16, "soft", 2);
    s.text(k2 >= 1 ? String(d.out) : "?", 222, 136, { bold: true, size: 16, c: lit ? "white" : "ink" });
    s.text("S", 222, 104, { bold: true, size: 14 });
    s.text(p.g, 128, 50, { bold: true, size: 18 });
    const cols = g.one ? ["A", "S"] : ["A", "B", "S"];
    const cw = 88 / cols.length;
    cols.forEach((c, i) => s.text(c, 262 + cw * (i + 0.5), 74, { bold: true, size: 14, c: "soft" }));
    s.line(262, 82, 350, 82, "soft", 1.5);
    d.rows.forEach((r, j) => {
      const y = 106 + j * 28;
      if (r[0] === d.a && (g.one || r[1] === d.b)) s.rect(260, y - 18, 92, 26, "orange", 0.3, 6);
      [...r, g.f(...r)].forEach((v, i, all) => s.text(String(v), 262 + cw * (i + 0.5), y, { bold: i === all.length - 1, size: 15, c: i === all.length - 1 && v ? "green" : "ink" }));
    });
  },
  results: (p, d) => [
    [GATES[p.g].tex, GATES[p.g].one ? R`A=${d.a}\Rightarrow S=${d.out}` : R`A=${d.a},\ B=${d.b}\Rightarrow S=${d.out}`, "S"],
    [R`\overline{A\cdot B}=\overline A+\overline B`, R`\overline{A+B}=\overline A\cdot\overline B`, "morgan"],
  ],
  tries: [{ g: "OU" }, { g: "XOR", A: "1", B: "1" }, { g: "NAND", A: "1", B: "1" }],
};

const GRAY = [0, 1, 3, 2];
const NAMES = ["00", "01", "11", "10"];
const cellOf = (m) => [GRAY.indexOf(m >> 2), GRAY.indexOf(m & 3)];
const FUNCS = {
  f1: { on: [5, 7, 13, 15], groups: [{ cells: [5, 7, 13, 15], tex: "BD", say: "B·D", c: "orange" }] },
  f2: { on: [0, 2, 8, 10], groups: [{ cells: [0, 2, 8, 10], tex: R`\overline B\,\overline D`, say: "B̅·D̅", c: "orange" }] },
  f3: { on: [0, 1, 4, 5, 10, 11, 14, 15], groups: [{ cells: [0, 1, 4, 5], tex: R`\overline A\,\overline C`, say: "A̅·C̅", c: "orange" }, { cells: [10, 11, 14, 15], tex: "AC", say: "A·C", c: "blue" }] },
  f4: { on: [1, 3, 4, 5, 6, 7, 9, 11], groups: [{ cells: [1, 3, 9, 11], tex: R`\overline B D`, say: "B̅·D", c: "orange" }, { cells: [4, 5, 6, 7], tex: R`\overline A B`, say: "A̅·B", c: "blue" }] },
};

const split = (list) => (list.includes(0) && list.includes(3) && list.length === 2 ? [[0, 0], [3, 3]] : [[Math.min(...list), Math.max(...list)]]);

const karnaugh = {
  id: "karnaugh",
  vars: [{ id: "f", options: Object.keys(FUNCS), init: "f1" }],
  setup(p) {
    const f = FUNCS[p.f];
    return { ...f, fill: f.on.length * 0.35, end: f.on.length * 0.35 + f.groups.length * 1.5 + 0.6 };
  },
  phase: (p, d, t) => (t < d.fill ? 0 : t < d.end - 0.6 ? 1 : 2),
  draw(s, p, d, t) {
    const X = 78;
    const Y = 62;
    const c = 44;
    s.text("CD", 66, 34, { bold: true, size: 13, c: "main" });
    s.text("AB", 40, 54, { bold: true, size: 13, c: "main" });
    s.line(44, 30, 76, 60, "soft", 1.5);
    for (let i = 0; i < 4; i += 1) {
      s.text(NAMES[i], X + c * (i + 0.5), 54, { bold: true, size: 14, c: "soft" });
      s.text(NAMES[i], 58, Y + c * (i + 0.5) + 5, { bold: true, size: 14, c: "soft" });
      for (let j = 0; j < 4; j += 1) s.frame(X + c * j, Y + c * i, c, c, "line", 1.5, 0);
    }
    for (let m = 0; m < 16; m += 1) {
      const [r, q] = cellOf(m);
      const at = d.on.indexOf(m);
      const lit = at >= 0 && t > at * 0.35;
      s.text(lit ? "1" : at >= 0 ? "" : "0", X + c * (q + 0.5), Y + c * (r + 0.5) + 7, { bold: lit, size: lit ? 21 : 14, c: lit ? "ink" : "soft" });
      s.text(String(m), X + c * q + 8, Y + c * r + 11, { size: 8, c: "soft" });
    }
    d.groups.forEach((g, i) => {
      const k = ease((t - d.fill - i * 1.5) / 0.8);
      if (k <= 0) return;
      const at = g.cells.map(cellOf);
      const rows = split([...new Set(at.map((a) => a[0]))]);
      const cols = split([...new Set(at.map((a) => a[1]))]);
      for (const [r1, r2] of rows)
        for (const [c1, c2] of cols) {
          const w = c * (c2 - c1 + 1) - 8;
          const h = c * (r2 - r1 + 1) - 8;
          s.rect(X + c * c1 + 4, Y + c * r1 + 4, w, h, g.c, 0.22 * k, 12);
          s.frame(X + c * c1 + 4, Y + c * r1 + 4, w * k, h * k, g.c, 3, 12);
        }
      s.text(g.say, 304, 118 + i * 44, { bold: true, size: 21, c: g.c });
      if (i) s.text("+", 304, 98 + i * 44, { bold: true, size: 16, c: "soft" });
    });
    if (t >= d.fill) s.text("F =", 304, 84, { bold: true, size: 16 });
  },
  results: (p, d) => [
    [R`F=\sum m(${d.on.join(",\\,")})`, null, "sum"],
    [R`2^k\ \text{cases}\to 4-k\ \text{variables}`, d.groups.map((g) => R`${g.cells.length}\to ${g.tex}`).join(R`,\quad `), "rule"],
    [R`F=${d.groups.map((g) => g.tex).join("+")}`, null, "F"],
  ],
  tries: [{ f: "f2" }, { f: "f3" }, { f: "f4" }],
};

export const logic = [bits, gates, karnaugh];
