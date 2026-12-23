const BUILTIN = {
  sin: "Math.sin",
  cos: "Math.cos",
  tan: "Math.tan",
  asin: "Math.asin",
  acos: "Math.acos",
  atan: "Math.atan",
  sinh: "Math.sinh",
  cosh: "Math.cosh",
  tanh: "Math.tanh",
  sqrt: "Math.sqrt",
  cbrt: "Math.cbrt",
  abs: "Math.abs",
  ln: "Math.log",
  log: "Math.log10",
  exp: "Math.exp",
  floor: "Math.floor",
  ceil: "Math.ceil",
  round: "Math.round",
  sign: "Math.sign",
  min: "Math.min",
  max: "Math.max",
};
const CONSTS = { pi: "Math.PI", e: "Math.E", tau: "(2*Math.PI)" };
const LOCALS = new Set(["x", "y", "t"]);

function normalize(src) {
  return src
    .replace(/π/g, "pi")
    .replace(/τ/g, "tau")
    .replace(/√/g, "sqrt")
    .replace(/×|·/g, "*")
    .replace(/÷/g, "/")
    .replace(/[−–]/g, "-")
    .replace(/≤/g, "<=")
    .replace(/≥/g, ">=")
    .replace(/\\left|\\right/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(src) {
  const out = [];
  const re = /\s*(\d+\.?\d*(?:e[+-]?\d+)?|\.\d+|[A-Za-z_][A-Za-z_0-9]*|<=|>=|[()+\-*/^,=<>|])/gy;
  let m;
  let last = 0;
  while ((m = re.exec(src)) !== null) {
    const v = m[1];
    last = re.lastIndex;
    if (/^[\d.]/.test(v)) out.push({ t: "num", v });
    else if (/^[A-Za-z_]/.test(v)) out.push({ t: "id", v });
    else out.push({ t: "op", v });
  }
  if (src.slice(last).trim() !== "") throw new Error("syntax");
  return out;
}

function splitIdent(name, known) {
  if (known(name) || name.length === 1) return [name];
  const chars = name.split("");
  if (chars.every((c) => /[a-z]/.test(c))) return chars;
  return [name];
}

export function compile(src, userFns = {}) {
  const tokens = [];
  const known = (n) => n in BUILTIN || n in CONSTS || n in userFns;
  for (const tk of tokenize(normalize(src))) {
    if (tk.t === "id") {
      const next = splitIdent(tk.v, known);
      next.forEach((n, i) => {
        if (i > 0) tokens.push({ t: "op", v: "*" });
        tokens.push({ t: "id", v: n });
      });
    } else tokens.push(tk);
  }
  let pos = 0;
  const free = new Set();
  let usesX = false;
  let usesY = false;
  const peek = () => tokens[pos];
  const eat = (v) => {
    if (peek() && peek().t === "op" && peek().v === v) {
      pos++;
      return true;
    }
    return false;
  };
  let absOpen = 0;
  const startsPrimary = (tk) => tk && (tk.t === "num" || tk.t === "id" || (tk.t === "op" && (tk.v === "(" || (tk.v === "|" && absOpen === 0))));

  function expr() {
    let left = term();
    for (;;) {
      if (eat("+")) left = `(${left}+${term()})`;
      else if (eat("-")) left = `(${left}-${term()})`;
      else return left;
    }
  }
  function term() {
    let left = unary();
    for (;;) {
      if (eat("*")) left = `(${left}*${unary()})`;
      else if (eat("/")) left = `(${left}/${unary()})`;
      else if (startsPrimary(peek())) left = `(${left}*${unary()})`;
      else return left;
    }
  }
  function unary() {
    if (eat("-")) return `(-${unary()})`;
    if (eat("+")) return unary();
    return power();
  }
  function power() {
    const base = primary();
    if (eat("^")) return `Math.pow(${base},${unary()})`;
    return base;
  }
  function primary() {
    const tk = peek();
    if (!tk) throw new Error("syntax");
    if (tk.t === "num") {
      pos++;
      return tk.v;
    }
    if (tk.t === "op" && tk.v === "(") {
      pos++;
      const inner = expr();
      if (!eat(")")) throw new Error("syntax");
      return `(${inner})`;
    }
    if (tk.t === "op" && tk.v === "|") {
      pos++;
      absOpen++;
      const inner = expr();
      absOpen--;
      if (!eat("|")) throw new Error("syntax");
      return `Math.abs(${inner})`;
    }
    if (tk.t === "id") {
      pos++;
      const name = tk.v;
      const nextTk = peek();
      const call = nextTk && nextTk.t === "op" && nextTk.v === "(";
      if (name in BUILTIN || name in userFns) {
        let args;
        if (call) {
          pos++;
          args = [expr()];
          while (eat(",")) args.push(expr());
          if (!eat(")")) throw new Error("syntax");
        } else if (name in BUILTIN && startsPrimary(nextTk)) {
          args = [power()];
        } else throw new Error("syntax");
        return name in BUILTIN ? `${BUILTIN[name]}(${args.join(",")})` : `F.${name}(${args.join(",")})`;
      }
      if (name in CONSTS) return CONSTS[name];
      if (LOCALS.has(name)) {
        if (name === "x") usesX = true;
        if (name === "y") usesY = true;
        return name;
      }
      free.add(name);
      return `V[${JSON.stringify(name)}]`;
    }
    throw new Error("syntax");
  }

  const body = expr();
  if (pos < tokens.length) throw new Error("syntax");
  const fn = new Function("x", "y", "t", "V", "F", `"use strict";return ${body};`);
  return { fn, free: [...free], usesX, usesY };
}

export function splitTop(src, ch) {
  const out = [];
  let depth = 0;
  let cur = "";
  for (const c of src) {
    if (c === "(") depth++;
    if (c === ")") depth--;
    if (c === ch && depth === 0) {
      out.push(cur);
      cur = "";
    } else cur += c;
  }
  out.push(cur);
  return out;
}

export function parseRow(raw, userFns) {
  const src = normalize(raw);
  if (!src) return { kind: "empty" };
  try {
    const rel = /<=|>=|<|>/.exec(src);
    if (rel) {
      const op = rel[0];
      const l = src.slice(0, rel.index);
      const r = src.slice(rel.index + op.length);
      if (l.trim() === "y") {
        const c = compile(r, userFns);
        if (!c.usesY) return { kind: "ineq", op, c };
      }
      return { kind: "ineqImplicit", op, L: compile(l, userFns), R: compile(r, userFns) };
    }
    const eqParts = splitTop(src, "=");
    if (eqParts.length === 2) {
      const [l, r] = [eqParts[0].trim(), eqParts[1].trim()];
      if (l === "y") {
        const c = compile(r, userFns);
        if (!c.usesY) return { kind: "fn", c };
      }
      const fnDef = /^([a-z])\(\s*x\s*\)$/i.exec(l);
      if (fnDef) return { kind: "def", name: fnDef[1], c: compile(r, userFns) };
      if (l === "x") {
        const c = compile(r, userFns);
        if (!c.usesX && !c.usesY) return { kind: "vline", c };
      }
      if (/^[a-zA-Z]$/.test(l) && !LOCALS.has(l)) {
        const c = compile(r, userFns);
        if (!c.usesX && !c.usesY) return { kind: "var", name: l, c };
      }
      const L = compile(l, userFns);
      const R = compile(r, userFns);
      return { kind: "implicit", L, R };
    }
    if (eqParts.length > 2) throw new Error("syntax");
    if (src.startsWith("(") && src.endsWith(")")) {
      const inner = splitTop(src.slice(1, -1), ",");
      if (inner.length === 2) return { kind: "point", cx: compile(inner[0], userFns), cy: compile(inner[1], userFns) };
    }
    return { kind: "fn", c: compile(src, userFns) };
  } catch {
    return { kind: "error" };
  }
}

export function formatNumber(v) {
  if (!isFinite(v)) return String(v);
  const r = Math.round(v * 1e6) / 1e6;
  return String(r);
}
