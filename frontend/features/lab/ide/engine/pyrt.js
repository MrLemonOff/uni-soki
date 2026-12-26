import { expo, fixed, general, shortest } from "./numbers.js";
import { Fault, Halt, NeedInput } from "./stop.js";

const MAX_DEPTH = 1000;
const MAX_OUT = 200000;
const MAX_STEPS = 4000;
const MAX_CELLS = 40;

export class Flt {
  constructor(v) {
    this.v = v;
  }
}

class Tup {
  constructor(a) {
    this.a = a;
  }
}

class Rng {
  constructor(a, b, s) {
    this.a = a;
    this.b = b;
    this.s = s;
    this.n = Math.max(0, Math.ceil((b - a) / s));
  }
  *[Symbol.iterator]() {
    for (let i = 0; i < this.n; i++) yield this.a + i * this.s;
  }
}

class Slice {
  constructor(a, b, c) {
    this.a = a;
    this.b = b;
    this.c = c;
  }
}

class Iter {
  constructor(it, kind = "generator") {
    this.it = it;
    this.kind = kind;
  }
  [Symbol.iterator]() {
    return { next: () => this.it.next() };
  }
}

class Mod {
  constructor(name, d) {
    this.name = name;
    this.d = d;
  }
}

class Cls {
  constructor(name, bases = [], d = {}, call = null) {
    this.name = name;
    this.bases = bases;
    this.d = Object.assign(Object.create(null), d);
    this.call = call;
    this.mro = [this, ...new Set(bases.flatMap((b) => b.mro))];
  }
  find(n) {
    for (const c of this.mro) if (n in c.d) return c.d[n];
    return undefined;
  }
  is(o) {
    return this.mro.includes(o);
  }
}

class Inst {
  constructor(cls) {
    this.cls = cls;
    this.d = Object.create(null);
  }
}

class Sup {
  constructor(cls, self) {
    this.cls = cls;
    this.self = self;
  }
}

class Wrapped {
  constructor(kind, f, set) {
    this.kind = kind;
    this.f = f;
    this.set = set;
  }
}

class Doc {
  constructor(fs, name, mode) {
    this.fs = fs;
    this.name = name;
    this.mode = mode;
    this.pos = 0;
    this.open = true;
    if (mode[0] === "w") fs[name] = "";
  }
}

const big = (n) => (n >= Number.MIN_SAFE_INTEGER && n <= Number.MAX_SAFE_INTEGER ? Number(n) : n);

export function createRuntime(session) {
  const S = { L: 0, d: 0, n: 0, out: [], size: 0, inputs: 0, clock: 0, steps: [], frames: [], ids: new WeakMap(), nextId: 1, seed: session.seed >>> 0, cut: false, halt: false };
  const deadline = Date.now() + (session.limit ?? 20000);
  const fs = { ...session.files };

  const T = {};
  const ty = (name, bases = []) => (T[name] = new Cls(name, bases));
  ty("object");
  for (const n of ["type", "int", "float", "str", "list", "tuple", "dict", "set", "range", "function", "builtin_function_or_method", "NoneType", "module", "generator", "method", "slice", "ellipsis", "super", "property", "staticmethod", "classmethod", "TextIOWrapper", "map", "filter", "zip", "enumerate", "reversed", "frozenset"]) ty(n, [T.object]);
  ty("bool", [T.int]);
  const EXC = { BaseException: "object", Exception: "BaseException", KeyboardInterrupt: "BaseException", SystemExit: "BaseException", ArithmeticError: "Exception", ZeroDivisionError: "ArithmeticError", OverflowError: "ArithmeticError", AssertionError: "Exception", AttributeError: "Exception", EOFError: "Exception", ImportError: "Exception", ModuleNotFoundError: "ImportError", LookupError: "Exception", IndexError: "LookupError", KeyError: "LookupError", NameError: "Exception", UnboundLocalError: "NameError", OSError: "Exception", FileNotFoundError: "OSError", FileExistsError: "OSError", RuntimeError: "Exception", RecursionError: "RuntimeError", NotImplementedError: "RuntimeError", StopIteration: "Exception", SyntaxError: "Exception", TypeError: "Exception", ValueError: "Exception", UnicodeError: "ValueError", MemoryError: "Exception" };
  for (const [n, b] of Object.entries(EXC)) ty(n, [T[b]]);

  const err = (name, msg, hint) => {
    const e = new Inst(T[name]);
    e.args = msg === undefined ? [] : [msg];
    e.line = S.L;
    e.hint = hint;
    return e;
  };
  const fail = (name, msg, hint) => {
    throw err(name, msg, hint);
  };

  const typeOf = (v) => {
    if (v === null || v === undefined) return T.NoneType;
    switch (typeof v) {
      case "number":
      case "bigint":
        return T.int;
      case "boolean":
        return T.bool;
      case "string":
        return T.str;
      case "function":
        return v.py ? T.function : T.builtin_function_or_method;
      default:
    }
    if (Array.isArray(v)) return T.list;
    if (v instanceof Flt) return T.float;
    if (v instanceof Inst) return v.cls;
    if (v instanceof Tup) return T.tuple;
    if (v instanceof Dict) return T.dict;
    if (v instanceof PSet) return T.set;
    if (v instanceof Rng) return T.range;
    if (v instanceof Cls) return T.type;
    if (v instanceof Mod) return T.module;
    if (v instanceof Iter) return T[v.kind] ?? T.generator;
    if (v instanceof Doc) return T.TextIOWrapper;
    if (v instanceof Wrapped) return T[v.kind];
    return T.object;
  };
  const tn = (v) => typeOf(v).name;

  const keyOf = (v) => {
    switch (typeof v) {
      case "string":
        return `s${v}`;
      case "number":
        return v;
      case "boolean":
        return v ? 1 : 0;
      case "bigint":
        return `n${v}`;
      default:
    }
    if (v === null) return "None";
    if (v instanceof Flt) return Number.isSafeInteger(v.v) ? v.v + 0 : `f${v.v}`;
    if (v instanceof Tup) return `t(${v.a.map((x) => {
      const k = keyOf(x);
      const s = typeof k === "object" || typeof k === "function" ? `o${idOf(k)}` : `${typeof k === "number" ? "i" : ""}${k}`;
      return `${s.length}:${s}`;
    }).join(",")})`;
    if (Array.isArray(v) || v instanceof Dict || v instanceof PSet) fail("TypeError", `unhashable type: '${tn(v)}'`, "unhashable");
    if (v instanceof Inst) {
      const h = v.cls.find("__hash__");
      if (h) return `h${call(h, [v])}`;
    }
    return v;
  };

  class Dict {
    constructor(pairs) {
      this.m = new Map();
      if (pairs) for (const [k, v] of pairs) this.set(k, v);
    }
    get size() {
      return this.m.size;
    }
    get(k) {
      return this.m.get(keyOf(k))?.[1];
    }
    has(k) {
      return this.m.has(keyOf(k));
    }
    set(k, v) {
      const h = keyOf(k);
      const e = this.m.get(h);
      if (e) e[1] = v;
      else this.m.set(h, [k, v]);
    }
    del(k) {
      return this.m.delete(keyOf(k));
    }
    *walk(pick) {
      const n = this.m.size;
      for (const e of this.m.values()) {
        yield pick(e);
        if (this.m.size !== n) fail("RuntimeError", "dictionary changed size during iteration", "changed");
      }
    }
    [Symbol.iterator]() {
      return this.walk((e) => e[0]);
    }
  }

  class PSet {
    constructor(items) {
      this.m = new Map();
      if (items) for (const x of items) this.add(x);
    }
    get size() {
      return this.m.size;
    }
    add(x) {
      const h = keyOf(x);
      if (!this.m.has(h)) this.m.set(h, x);
    }
    has(x) {
      return this.m.has(keyOf(x));
    }
    del(x) {
      return this.m.delete(keyOf(x));
    }
    *[Symbol.iterator]() {
      const n = this.m.size;
      const all = [...this.m.entries()];
      if (all.every(([k]) => typeof k === "number")) all.sort((a, b) => a[0] - b[0]);
      for (const [, v] of all) {
        yield v;
        if (this.m.size !== n) fail("RuntimeError", "Set changed size during iteration", "changed");
      }
    }
  }

  class View {
    constructor(d, kind) {
      this.d = d;
      this.kind = kind;
    }
    get size() {
      return this.d.size;
    }
    [Symbol.iterator]() {
      return this.d.walk(this.kind === "keys" ? (e) => e[0] : this.kind === "values" ? (e) => e[1] : (e) => new Tup([e[0], e[1]]));
    }
  }

  const idOf = (o) => {
    let i = S.ids.get(o);
    if (!i) S.ids.set(o, (i = S.nextId++));
    return i;
  };
  const address = (o) => `0x7f${(0x10000000 + idOf(o) * 112).toString(16)}`;

  const isInt = (v) => typeof v === "number" || typeof v === "bigint" || typeof v === "boolean";
  const isNum = (v) => isInt(v) || v instanceof Flt;
  const toF = (v) => {
    if (v instanceof Flt) return v.v;
    const n = Number(v);
    if (!Number.isFinite(n)) fail("OverflowError", "int too large to convert to float");
    return n;
  };
  const toBig = (v) => BigInt(v);
  const F = (v) => new Flt(v);

  const chk = () => {
    if (Date.now() > deadline) throw new Fault("Timeout", "", S.L, "timeout");
  };
  const tick = () => {
    if ((++S.n & 8191) === 0) chk();
  };

  const write = (s) => {
    if (!s) return;
    S.size += s.length;
    const last = S.out[S.out.length - 1];
    if (last && last.t === "out") last.s += s;
    else S.out.push({ t: "out", s });
    if (S.size > MAX_OUT) throw new Fault("OutputLimit", "", S.L, "output");
  };

  const strRepr = (s) => {
    const q = s.includes("'") && !s.includes('"') ? '"' : "'";
    let o = "";
    for (const c of s) {
      if (c === q || c === "\\") o += `\\${c}`;
      else if (c === "\n") o += "\\n";
      else if (c === "\t") o += "\\t";
      else if (c === "\r") o += "\\r";
      else if (c < " " || c === "\x7f") o += `\\x${c.charCodeAt(0).toString(16).padStart(2, "0")}`;
      else o += c;
    }
    return q + o + q;
  };

  const busy = new Set();
  const nest = (o, f, loop) => {
    if (busy.has(o)) return loop;
    busy.add(o);
    try {
      return f();
    } finally {
      busy.delete(o);
    }
  };

  const repr = (v) => {
    if (v === null) return "None";
    if (v === undefined) return "Ellipsis";
    switch (typeof v) {
      case "number":
      case "bigint":
        return String(v);
      case "boolean":
        return v ? "True" : "False";
      case "string":
        return strRepr(v);
      case "function":
        return v.py ? `<function ${v.py.name} at ${address(v)}>` : `<built-in function ${v.bn ?? "f"}>`;
      default:
    }
    if (v instanceof Flt) return shortest(v.v);
    if (Array.isArray(v)) return nest(v, () => `[${v.map(repr).join(", ")}]`, "[...]");
    if (v instanceof Tup) return v.a.length === 1 ? `(${repr(v.a[0])},)` : `(${v.a.map(repr).join(", ")})`;
    if (v instanceof Dict) return nest(v, () => `{${[...v.m.values()].map(([k, x]) => `${repr(k)}: ${repr(x)}`).join(", ")}}`, "{...}");
    if (v instanceof PSet) return v.size ? `{${[...v].map(repr).join(", ")}}` : "set()";
    if (v instanceof View) return `dict_${v.kind}([${[...v].map(repr).join(", ")}])`;
    if (v instanceof Rng) return v.s === 1 ? `range(${v.a}, ${v.b})` : `range(${v.a}, ${v.b}, ${v.s})`;
    if (v instanceof Cls) return `<class '${v.user ? "__main__." : ""}${v.name}'>`;
    if (v instanceof Mod) return `<module '${v.name}'>`;
    if (v instanceof Inst) {
      const r = v.cls.find("__repr__");
      if (r) return call(r, [v]);
      if (v.cls.is(T.BaseException)) return `${v.cls.name}(${(v.args ?? []).map(repr).join(", ")})`;
      return `<__main__.${v.cls.name} object at ${address(v)}>`;
    }
    if (v instanceof Doc) return `<_io.TextIOWrapper name=${strRepr(v.name)} mode=${strRepr(v.mode)} encoding='UTF-8'>`;
    return `<${tn(v)} object at ${address(v)}>`;
  };

  const str = (v) => {
    if (typeof v === "string") return v;
    if (v instanceof Inst) {
      const s = v.cls.find("__str__");
      if (s) return call(s, [v]);
      if (v.cls.is(T.BaseException)) {
        const a = v.args ?? [];
        return a.length === 0 ? "" : a.length === 1 ? (v.cls.is(T.KeyError) ? repr(a[0]) : str(a[0])) : repr(new Tup(a));
      }
    }
    return repr(v);
  };

  const len = (v) => {
    if (typeof v === "string" || Array.isArray(v)) return v.length;
    if (v instanceof Tup) return v.a.length;
    if (v instanceof Dict || v instanceof PSet || v instanceof View) return v.size;
    if (v instanceof Rng) return v.n;
    if (v instanceof Inst && v.cls.find("__len__")) return call(v.cls.find("__len__"), [v]);
    return fail("TypeError", `object of type '${tn(v)}' has no len()`, "len");
  };

  const tr = (v) => {
    if (v === true || v === false) return v;
    if (v === null) return false;
    if (typeof v === "number") return v !== 0;
    if (typeof v === "string") return v !== "";
    if (typeof v === "bigint") return v !== 0n;
    if (v instanceof Flt) return v.v !== 0;
    if (Array.isArray(v)) return v.length > 0;
    if (v instanceof Tup || v instanceof Dict || v instanceof PSet || v instanceof Rng || v instanceof View) return len(v) > 0;
    if (v instanceof Inst) {
      const b = v.cls.find("__bool__");
      if (b) return tr(call(b, [v]));
      if (v.cls.find("__len__")) return len(v) > 0;
    }
    return true;
  };

  const it = (v) => {
    if (typeof v === "string" || Array.isArray(v)) return v;
    if (v instanceof Tup) return v.a;
    if (v instanceof Dict || v instanceof PSet || v instanceof Rng || v instanceof Iter || v instanceof View) return v;
    if (v instanceof Inst) {
      const f = v.cls.find("__iter__");
      if (f) {
        const o = call(f, [v]);
        if (!(o instanceof Inst)) return it(o);
        return (function* walk() {
          for (;;) {
            let x;
            try {
              x = method(o, "__next__", []);
            } catch (e) {
              if (e instanceof Inst && e.cls.is(T.StopIteration)) return;
              throw e;
            }
            yield x;
          }
        })();
      }
    }
    if (v instanceof Doc) return (function* walk() {
      for (;;) {
        const l = readLine(v);
        if (!l) return;
        yield l;
      }
    })();
    return fail("TypeError", `'${tn(v)}' object is not iterable`, "iterable");
  };

  const OPN = { "+": "add", "-": "sub", "*": "mul", "/": "truediv", "//": "floordiv", "%": "mod", "**": "pow", "&": "and", "|": "or", "^": "xor", "<<": "lshift", ">>": "rshift", "@": "matmul" };
  const dunder = (op, a, b) => {
    const n = OPN[op];
    if (a instanceof Inst) {
      const f = a.cls.find(`__${n}__`);
      if (f) return call(f, [a, b]);
    }
    if (b instanceof Inst) {
      const f = b.cls.find(`__r${n}__`);
      if (f) return call(f, [b, a]);
    }
    return undefined;
  };
  const noOp = (op, a, b) => {
    const r = dunder(op, a, b);
    if (r !== undefined) return r;
    const hint = (typeof a === "string" && isNum(b)) || (typeof b === "string" && isNum(a)) ? "strnum" : a === null || b === null ? "none" : typeof a === "function" || typeof b === "function" ? "callit" : undefined;
    if (op === "+" && typeof a === "string") return fail("TypeError", `can only concatenate str (not "${tn(b)}") to str`, hint);
    if (op === "+" && Array.isArray(a)) return fail("TypeError", `can only concatenate list (not "${tn(b)}") to list`);
    return fail("TypeError", `unsupported operand type(s) for ${op === "**" ? "** or pow()" : op}: '${tn(a)}' and '${tn(b)}'`, hint);
  };

  const add = (a, b) => {
    if (typeof a === "number" && typeof b === "number") {
      const r = a + b;
      return Number.isSafeInteger(r) ? r : BigInt(a) + BigInt(b);
    }
    if (typeof a === "string" && typeof b === "string") return a + b;
    if (isNum(a) && isNum(b)) return a instanceof Flt || b instanceof Flt ? F(toF(a) + toF(b)) : big(toBig(a) + toBig(b));
    if (Array.isArray(a) && Array.isArray(b)) return a.concat(b);
    if (a instanceof Tup && b instanceof Tup) return new Tup(a.a.concat(b.a));
    return noOp("+", a, b);
  };
  const sub = (a, b) => {
    if (typeof a === "number" && typeof b === "number") {
      const r = a - b;
      return Number.isSafeInteger(r) ? r : BigInt(a) - BigInt(b);
    }
    if (isNum(a) && isNum(b)) return a instanceof Flt || b instanceof Flt ? F(toF(a) - toF(b)) : big(toBig(a) - toBig(b));
    if (a instanceof PSet && b instanceof PSet) return new PSet([...a].filter((x) => !b.has(x)));
    return noOp("-", a, b);
  };
  const times = (s, n) => {
    const k = Math.max(0, Number(n));
    const size = (typeof s === "string" ? s.length : s.length) * k;
    if (size > 5e6) fail("MemoryError", undefined);
    if (typeof s === "string") return s.repeat(k);
    const out = [];
    for (let i = 0; i < k; i++) for (const x of s) out.push(x);
    return out;
  };
  const mul = (a, b) => {
    if (typeof a === "number" && typeof b === "number") {
      const r = a * b;
      return Number.isSafeInteger(r) ? r + 0 : big(BigInt(a) * BigInt(b));
    }
    if (isNum(a) && isNum(b)) return a instanceof Flt || b instanceof Flt ? F(toF(a) * toF(b)) : big(toBig(a) * toBig(b));
    if (isInt(b) && (typeof a === "string" || Array.isArray(a))) return times(a, b);
    if (isInt(a) && (typeof b === "string" || Array.isArray(b))) return times(b, a);
    if (isInt(b) && a instanceof Tup) return new Tup(times(a.a, b));
    if (isInt(a) && b instanceof Tup) return new Tup(times(b.a, a));
    if (typeof a === "string" || Array.isArray(a)) {
      const r = dunder("*", a, b);
      return r !== undefined ? r : fail("TypeError", `can't multiply sequence by non-int of type '${tn(b)}'`, "strnum");
    }
    return noOp("*", a, b);
  };
  const div = (a, b) => {
    if (isNum(a) && isNum(b)) {
      const y = toF(b);
      if (y === 0) fail("ZeroDivisionError", a instanceof Flt || b instanceof Flt ? "float division by zero" : "division by zero", "zero");
      if (typeof a === "bigint" || typeof b === "bigint") {
        if (isInt(a) && isInt(b) && toBig(a) % toBig(b) === 0n) return F(Number(toBig(a) / toBig(b)));
      }
      return F(toF(a) / y);
    }
    return noOp("/", a, b);
  };
  const fmod = (x, y) => {
    const m = x % y;
    return m !== 0 && m < 0 !== y < 0 ? m + y : m === 0 ? (y < 0 ? -0 : 0) : m;
  };
  const fdiv = (a, b) => {
    if (typeof a === "number" && typeof b === "number") {
      if (b === 0) fail("ZeroDivisionError", "integer division or modulo by zero", "zero");
      return (a - fmod(a, b)) / b + 0;
    }
    if (isNum(a) && isNum(b)) {
      if (toF(b) === 0) fail("ZeroDivisionError", a instanceof Flt || b instanceof Flt ? "float floor division by zero" : "integer division or modulo by zero", "zero");
      if (a instanceof Flt || b instanceof Flt) return F(Math.round((toF(a) - fmod(toF(a), toF(b))) / toF(b)));
      const x = toBig(a);
      const y = toBig(b);
      const q = x / y;
      return big(x % y !== 0n && x < 0n !== y < 0n ? q - 1n : q);
    }
    return noOp("//", a, b);
  };
  const mod = (a, b) => {
    if (typeof a === "number" && typeof b === "number") {
      if (b === 0) fail("ZeroDivisionError", "integer modulo by zero", "zero");
      return fmod(a, b) + 0;
    }
    if (typeof a === "string") return percent(a, b);
    if (isNum(a) && isNum(b)) {
      if (toF(b) === 0) fail("ZeroDivisionError", a instanceof Flt || b instanceof Flt ? "float modulo by zero" : "integer modulo by zero", "zero");
      if (a instanceof Flt || b instanceof Flt) return F(fmod(toF(a), toF(b)));
      const m = toBig(a) % toBig(b);
      return big(m !== 0n && m < 0n !== toBig(b) < 0n ? m + toBig(b) : m);
    }
    return noOp("%", a, b);
  };
  const pow = (a, b) => {
    if (isInt(a) && isInt(b)) {
      if (b < 0) {
        if (Number(a) === 0) fail("ZeroDivisionError", "0.0 cannot be raised to a negative power", "zero");
        return F(toF(a) ** toF(b));
      }
      const r = Number(a) ** Number(b);
      if (Number.isSafeInteger(r)) return r;
      if (Number(b) * Math.log2(Math.abs(Number(a)) + 1) > 2e6) throw new Fault("Timeout", "", S.L, "timeout");
      return big(toBig(a) ** toBig(b));
    }
    if (isNum(a) && isNum(b)) {
      const x = toF(a);
      const y = toF(b);
      if (x === 0 && y < 0) fail("ZeroDivisionError", "0.0 cannot be raised to a negative power", "zero");
      if (x < 0 && !Number.isInteger(y)) fail("ValueError", "math domain error", "domain");
      const r = x ** y;
      if (!Number.isFinite(r) && Number.isFinite(x) && Number.isFinite(y)) fail("OverflowError", "(34, 'Numerical result out of range')");
      return F(r);
    }
    return noOp("**", a, b);
  };
  const bits = (op, f) => (a, b) => {
    if (typeof a === "boolean" && typeof b === "boolean" && op !== "<<" && op !== ">>") return f(BigInt(a), BigInt(b)) !== 0n;
    if (isInt(a) && isInt(b)) {
      if ((op === "<<" || op === ">>") && b < 0) fail("ValueError", "negative shift count");
      if (op === "<<" && b > 100000) fail("MemoryError", undefined);
      return big(f(toBig(a), toBig(b)));
    }
    if (a instanceof PSet && b instanceof PSet) {
      if (op === "&") return new PSet([...a].filter((x) => b.has(x)));
      if (op === "|") return new PSet([...a, ...b]);
      if (op === "^") return new PSet([...[...a].filter((x) => !b.has(x)), ...[...b].filter((x) => !a.has(x))]);
    }
    if (op === "|" && a instanceof Dict && b instanceof Dict) return new Dict([...a.m.values(), ...b.m.values()]);
    return noOp(op, a, b);
  };
  const OP = {
    "+": add,
    "-": sub,
    "*": mul,
    "/": div,
    "//": fdiv,
    "%": mod,
    "**": pow,
    "&": bits("&", (a, b) => a & b),
    "|": bits("|", (a, b) => a | b),
    "^": bits("^", (a, b) => a ^ b),
    "<<": bits("<<", (a, b) => a << b),
    ">>": bits(">>", (a, b) => a >> b),
    "@": (a, b) => noOp("@", a, b),
  };
  const aug = (op, a, b) => {
    if (op === "+" && Array.isArray(a)) {
      const items = [...it(b)];
      for (const x of items) a.push(x);
      return a;
    }
    if (op === "*" && Array.isArray(a) && isInt(b)) {
      const all = times(a, b);
      a.length = 0;
      for (const x of all) a.push(x);
      return a;
    }
    if (a instanceof Inst) {
      const f = a.cls.find(`__i${OPN[op]}__`);
      if (f) return call(f, [a, b]);
    }
    if (typeof a !== "string" && typeof b === "string" && op === "+" && !(b instanceof Inst) && isNum(a)) return fail("TypeError", `unsupported operand type(s) for +=: '${tn(a)}' and 'str'`, "strnum");
    return OP[op](a, b);
  };
  const neg = (v) => {
    if (typeof v === "number") return 0 - v;
    if (v instanceof Flt) return F(-v.v);
    if (isInt(v)) return big(-toBig(v));
    if (v instanceof Inst && v.cls.find("__neg__")) return call(v.cls.find("__neg__"), [v]);
    return fail("TypeError", `bad operand type for unary -: '${tn(v)}'`, typeof v === "string" ? "strnum" : undefined);
  };
  const un = (op, v) => {
    if (op === "-") return neg(v);
    if (op === "+") return isInt(v) ? big(toBig(v)) : v instanceof Flt ? v : fail("TypeError", `bad operand type for unary +: '${tn(v)}'`);
    return isInt(v) ? big(~toBig(v)) : fail("TypeError", `bad operand type for unary ~: '${tn(v)}'`);
  };

  const eq = (a, b) => {
    if (a === b) return true;
    if (typeof a === "string" || typeof b === "string" || a === null || b === null) {
      if (!(a instanceof Inst || b instanceof Inst)) return false;
    }
    if (isNum(a) && isNum(b)) {
      if (a instanceof Flt || b instanceof Flt) return (a instanceof Flt ? a.v : typeof a === "bigint" ? a : Number(a)) == (b instanceof Flt ? b.v : typeof b === "bigint" ? b : Number(b));
      return toBig(a) === toBig(b);
    }
    if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => eq(x, b[i]));
    if (a instanceof Tup && b instanceof Tup) return a.a.length === b.a.length && a.a.every((x, i) => eq(x, b.a[i]));
    if (a instanceof Dict && b instanceof Dict) return a.size === b.size && [...a.m].every(([h, e]) => b.m.has(h) && eq(e[1], b.m.get(h)[1]));
    if (a instanceof PSet && b instanceof PSet) return a.size === b.size && [...a.m.keys()].every((h) => b.m.has(h));
    if (a instanceof Rng && b instanceof Rng) return a.n === b.n && (a.n === 0 || (a.a === b.a && (a.n === 1 || a.s === b.s)));
    if (a instanceof Inst || b instanceof Inst) {
      const x = a instanceof Inst && a.cls.find("__eq__") ? [a, b] : b instanceof Inst && b.cls.find("__eq__") ? [b, a] : null;
      return x ? tr(call(x[0].cls.find("__eq__"), x)) : false;
    }
    return false;
  };

  const LT = { "<": "__lt__", ">": "__gt__", "<=": "__le__", ">=": "__ge__" };
  const FLIP = { "<": ">", ">": "<", "<=": ">=", ">=": "<=" };
  const rel = (op, x, y) => (op === "<" ? x < y : op === ">" ? x > y : op === "<=" ? x <= y : x >= y);
  const cmp = (op, a, b) => {
    if (typeof a === "number" && typeof b === "number") return rel(op, a, b);
    if (typeof a === "string" && typeof b === "string") return rel(op, a, b);
    if (isNum(a) && isNum(b)) return rel(op, a instanceof Flt ? a.v : a, b instanceof Flt ? b.v : b);
    const seq = Array.isArray(a) && Array.isArray(b) ? [a, b] : a instanceof Tup && b instanceof Tup ? [a.a, b.a] : null;
    if (seq) {
      const n = Math.min(seq[0].length, seq[1].length);
      for (let i = 0; i < n; i++) if (!eq(seq[0][i], seq[1][i])) return cmp(op, seq[0][i], seq[1][i]);
      return rel(op, seq[0].length, seq[1].length);
    }
    if (a instanceof PSet && b instanceof PSet) {
      const inside = (x, y) => [...x].every((k) => y.has(k));
      return op === "<=" ? inside(a, b) : op === ">=" ? inside(b, a) : op === "<" ? a.size < b.size && inside(a, b) : b.size < a.size && inside(b, a);
    }
    if (a instanceof Inst && a.cls.find(LT[op])) return tr(call(a.cls.find(LT[op]), [a, b]));
    if (b instanceof Inst && b.cls.find(LT[FLIP[op]])) return tr(call(b.cls.find(LT[FLIP[op]]), [b, a]));
    return fail("TypeError", `'${op}' not supported between instances of '${tn(a)}' and '${tn(b)}'`, typeof a === "string" || typeof b === "string" ? "strnum" : a === null || b === null ? "none" : undefined);
  };
  const lt = (a, b) => (typeof a === "number" && typeof b === "number" ? a < b : cmp("<", a, b));

  const contains = (x, c) => {
    if (typeof c === "string") {
      if (typeof x !== "string") fail("TypeError", `'in <string>' requires string as left operand, not ${tn(x)}`);
      return c.includes(x);
    }
    if (c instanceof Dict || c instanceof PSet) return c.has(x);
    if (c instanceof Rng) return isInt(x) && x >= Math.min(c.a, c.a + (c.n - 1) * c.s) && x <= Math.max(c.a, c.a + (c.n - 1) * c.s) && c.n > 0 && (Number(x) - c.a) % c.s === 0;
    if (c instanceof Inst && c.cls.find("__contains__")) return tr(call(c.cls.find("__contains__"), [c, x]));
    if (!(Array.isArray(c) || c instanceof Tup || c instanceof View || c instanceof Iter || c instanceof Inst)) fail("TypeError", `argument of type '${tn(c)}' is not iterable`, "iterable");
    for (const y of it(c)) if (eq(x, y)) return true;
    return false;
  };
  const same = (a, b) => a === b || (a instanceof Tup && b instanceof Tup && !a.a.length && !b.a.length);

  const index = (i, n, what) => {
    if (typeof i !== "number") {
      if (typeof i === "boolean") i = Number(i);
      else return fail("TypeError", `${what} indices must be integers${what === "string" ? "" : " or slices"}, not ${what === "string" ? `'${tn(i)}'` : tn(i)}`, i instanceof Flt ? "floatindex" : typeof i === "string" ? "strindex" : undefined);
    }
    const k = i < 0 ? i + n : i;
    return k >= 0 && k < n ? k : -1;
  };
  const span = (s, n) => {
    const one = (v, d) => (v === null ? d : isInt(v) ? Number(v) : fail("TypeError", "slice indices must be integers or None or have an __index__ method", "floatindex"));
    const step = one(s.c, 1);
    if (step === 0) fail("ValueError", "slice step cannot be zero");
    const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v < 0 ? v + n : v));
    const a = s.a === null ? (step > 0 ? 0 : n - 1) : clamp(one(s.a), step > 0 ? 0 : -1, step > 0 ? n : n - 1);
    const b = s.b === null ? (step > 0 ? n : -1) : clamp(one(s.b), step > 0 ? 0 : -1, step > 0 ? n : n - 1);
    const list = [];
    for (let i = a; step > 0 ? i < b : i > b; i += step) list.push(i);
    return { list, a, b, step };
  };
  const slice = (o, s) => {
    if (typeof o === "string") return s.c === null || s.c === 1 ? (({ a, b }) => o.slice(a, Math.max(a, b)))(span(s, o.length)) : span(s, o.length).list.map((i) => o[i]).join("");
    if (Array.isArray(o)) return span(s, o.length).list.map((i) => o[i]);
    if (o instanceof Tup) return new Tup(span(s, o.a.length).list.map((i) => o.a[i]));
    if (o instanceof Rng) {
      const { list, step } = span(s, o.n);
      return list.length ? new Rng(o.a + list[0] * o.s, o.a + (list[list.length - 1] + Math.sign(step)) * o.s, o.s * step) : new Rng(0, 0, 1);
    }
    return fail("TypeError", `'${tn(o)}' object is not subscriptable`, "subscript");
  };

  const gi = (o, i) => {
    if (Array.isArray(o)) {
      if (typeof i === "number") {
        const v = o[i < 0 ? i + o.length : i];
        return v !== undefined ? v : fail("IndexError", "list index out of range", "index");
      }
      if (i instanceof Slice) return slice(o, i);
      return o[index(i, o.length, "list")] ?? fail("IndexError", "list index out of range", "index");
    }
    if (o instanceof Dict) {
      const e = o.m.get(keyOf(i));
      if (e) return e[1];
      if (o.make) {
        const v = call(o.make, []);
        o.set(i, v);
        return v;
      }
      return fail("KeyError", i, "key");
    }
    if (i instanceof Slice) return slice(o, i);
    if (typeof o === "string") {
      const k = index(i, o.length, "string");
      return k < 0 ? fail("IndexError", "string index out of range", "index") : o[k];
    }
    if (o instanceof Tup) {
      const k = index(i, o.a.length, "tuple");
      return k < 0 ? fail("IndexError", "tuple index out of range", "index") : o.a[k];
    }
    if (o instanceof Rng) {
      const k = index(i, o.n, "range");
      return k < 0 ? fail("IndexError", "range object index out of range", "index") : o.a + k * o.s;
    }
    if (o instanceof Inst && o.cls.find("__getitem__")) return call(o.cls.find("__getitem__"), [o, i]);
    return fail("TypeError", `'${tn(o)}' object is not subscriptable`, typeof o === "function" ? "callit" : o === null ? "none" : "subscript");
  };
  const si = (o, i, v) => {
    if (Array.isArray(o)) {
      if (i instanceof Slice) {
        const items = [...it(v)];
        const { list, a, b, step } = span(i, o.length);
        if (step === 1) o.splice(a, Math.max(0, b - a), ...items);
        else {
          if (items.length !== list.length) fail("ValueError", `attempt to assign sequence of size ${items.length} to extended slice of size ${list.length}`);
          list.forEach((k, j) => (o[k] = items[j]));
        }
        return;
      }
      const k = index(i, o.length, "list");
      if (k < 0) fail("IndexError", "list assignment index out of range", "append");
      o[k] = v;
    } else if (o instanceof Dict) o.set(i, v);
    else if (o instanceof Inst && o.cls.find("__setitem__")) call(o.cls.find("__setitem__"), [o, i, v]);
    else fail("TypeError", `'${tn(o)}' object does not support item assignment`, typeof o === "string" || o instanceof Tup ? "immutable" : undefined);
  };
  const di = (o, i) => {
    if (Array.isArray(o)) {
      if (i instanceof Slice) {
        const drop = new Set(span(i, o.length).list);
        const keep = o.filter((_, k) => !drop.has(k));
        o.length = 0;
        o.push(...keep);
        return;
      }
      const k = index(i, o.length, "list");
      if (k < 0) fail("IndexError", "list assignment index out of range", "index");
      o.splice(k, 1);
    } else if (o instanceof Dict) {
      if (!o.del(i)) fail("KeyError", i, "key");
    } else fail("TypeError", `'${tn(o)}' object doesn't support item deletion`, typeof o === "string" || o instanceof Tup ? "immutable" : undefined);
  };

  const unp = (v, n, star = -1) => {
    if (!(typeof v === "string" || Array.isArray(v) || v instanceof Tup || v instanceof Dict || v instanceof PSet || v instanceof Rng || v instanceof Iter || v instanceof View || v instanceof Inst)) fail("TypeError", `cannot unpack non-iterable ${tn(v)} object`, "unpack");
    const a = [...it(v)];
    if (star < 0) {
      if (a.length < n) fail("ValueError", `not enough values to unpack (expected ${n}, got ${a.length})`, "unpack");
      if (a.length > n) fail("ValueError", `too many values to unpack (expected ${n})`, "unpack");
      return a;
    }
    if (a.length < n - 1) fail("ValueError", `not enough values to unpack (expected at least ${n - 1}, got ${a.length})`, "unpack");
    const tail = n - star - 1;
    return [...a.slice(0, star), a.slice(star, a.length - tail), ...a.slice(a.length - tail)];
  };

  const M = Object.create(null);
  const reg = (type, table) => {
    M[type] = Object.create(null);
    for (const [k, f] of Object.entries(table)) M[type][k] = f;
  };

  const bind = (o, name, f) => {
    const g = (args, kw) => f(o, args, kw);
    g.bn = name;
    g.sys = true;
    return g;
  };
  const own = (f) => typeof f === "function" && f.py;
  const boundUser = (o, f) => {
    const g = (args, kw) => call(f, [o, ...args], kw);
    g.bn = f.py.name;
    g.sys = true;
    return g;
  };
  const builtinBase = (cls) => cls.mro.find((c) => M[c.name] && !c.user);

  const lookup = (o, name) => {
    if (o instanceof Inst) {
      if (name in o.d) return { v: o.d[name] };
      const f = o.cls.find(name);
      if (f !== undefined) {
        if (f instanceof Wrapped) return f.kind === "property" ? { v: call(f.f, [o]) } : f.kind === "staticmethod" ? { v: f.f } : { v: boundUser(o.cls, f.f) };
        return own(f) ? { f, self: o } : { v: f };
      }
      if (name === "__class__") return { v: o.cls };
      if (name === "__dict__") return { v: new Dict(Object.entries(o.d)) };
      if (name === "args" && o.args) return { v: new Tup(o.args) };
      return null;
    }
    if (o instanceof Cls) {
      const f = o.find(name);
      if (f !== undefined) return { v: f instanceof Wrapped ? (f.kind === "classmethod" ? boundUser(o, f.f) : f.f) : f };
      if (name === "__name__") return { v: o.name };
      const table = M[o.name];
      if (table && name in table && !o.user) {
        const g = (args, kw) => table[name](args[0], args.slice(1), kw);
        g.sys = true;
        g.bn = name;
        return { v: g };
      }
      if (name === "__init__") return { v: Object.assign(() => null, { sys: true, bn: name }) };
      return null;
    }
    if (o instanceof Mod) return name in o.d ? { v: o.d[name] } : null;
    if (o instanceof Sup) {
      const mro = o.self.cls.mro;
      for (const c of mro.slice(mro.indexOf(o.cls) + 1)) if (name in c.d) return own(c.d[name]) ? { f: c.d[name], self: o.self } : { v: c.d[name] };
      if (name === "__init__") return { v: Object.assign((args) => ((o.self.args = args), null), { sys: true, bn: name }) };
      return null;
    }
    if (typeof o === "function" && name === "__name__") return { v: o.py?.name ?? o.bn };
    if (typeof o === "function" && name === "__doc__") return { v: o.py?.doc ?? null };
    return null;
  };

  const attrError = (o, name) => {
    if (o instanceof Mod) return fail("AttributeError", `module '${o.name}' has no attribute '${name}'`, "attr");
    if (o instanceof Cls) return fail("AttributeError", `type object '${o.name}' has no attribute '${name}'`, "attr");
    return fail("AttributeError", `'${tn(o)}' object has no attribute '${name}'`, o === null ? "none" : "attr");
  };

  const ga = (o, name) => {
    const r = lookup(o, name);
    if (r) return r.f ? boundUser(r.self, r.f) : r.v;
    const m = M[tn(o)]?.[name];
    if (m) return bind(o, name, m);
    return attrError(o, name);
  };
  const sa = (o, name, v) => {
    if (o instanceof Inst) {
      const f = o.cls.find(name);
      if (f instanceof Wrapped && f.kind === "property") {
        if (!f.set) fail("AttributeError", `property '${name}' of '${o.cls.name}' object has no setter`);
        call(f.set, [o, v]);
      } else o.d[name] = v;
    } else if (o instanceof Cls && o.user) o.d[name] = v;
    else if (o instanceof Mod) o.d[name] = v;
    else if (own(o)) o[`$${name}`] = v;
    else fail("AttributeError", `'${tn(o)}' object has no attribute '${name}'`, "attr");
  };
  const da = (o, name) => {
    if (o instanceof Inst && name in o.d) delete o.d[name];
    else attrError(o, name);
  };

  const method = (o, name, args, kw) => {
    if (typeof o !== "object" || o === null || Array.isArray(o) || !(o instanceof Inst || o instanceof Cls || o instanceof Mod || o instanceof Sup)) {
      const m = M[tn(o)]?.[name];
      if (m) {
        const l = S.L;
        const r = m(o, args, kw);
        S.L = l;
        return r;
      }
      return call(ga(o, name), args, kw);
    }
    const r = lookup(o, name);
    if (!r) return attrError(o, name);
    return r.f ? call(r.f, [r.self, ...args], kw) : call(r.v, args, kw);
  };

  const plural = (n) => (n === 1 ? "" : "s");
  const call = (f, args, kw) => {
    if (typeof f === "function") {
      const l = S.L;
      if (!f.py) {
        if (!f.sys) fail("TypeError", "object is not callable");
        const r = f(args, kw ?? null);
        S.L = l;
        return r;
      }
      const d = f.py;
      if (d.simple && !kw && args.length === d.names.length) {
        const r = f(...args);
        S.L = l;
        return r;
      }
      const vals = new Array(d.names.length).fill(undefined);
      const { pos } = d;
      if (args.length > pos.length && d.star < 0) {
        const need = pos.filter((i) => d.defs[i] === undefined).length;
        fail("TypeError", `${d.name}() takes ${need < pos.length ? `from ${need} to ${pos.length}` : pos.length} positional argument${plural(pos.length)} but ${args.length} ${args.length === 1 ? "was" : "were"} given`, "args");
      }
      for (let i = 0; i < Math.min(args.length, pos.length); i++) vals[pos[i]] = args[i];
      if (d.star >= 0) vals[d.star] = new Tup(args.slice(pos.length));
      const more = d.dstar >= 0 ? new Dict() : null;
      if (more) vals[d.dstar] = more;
      if (kw) {
        for (const [k, v] of kw) {
          const i = d.names.indexOf(k);
          if (i < 0 || i === d.star || i === d.dstar) {
            if (!more) fail("TypeError", `${d.name}() got an unexpected keyword argument '${k}'`, "args");
            more.set(k, v);
          } else {
            if (vals[i] !== undefined) fail("TypeError", `${d.name}() got multiple values for argument '${k}'`, "args");
            vals[i] = v;
          }
        }
      }
      const missing = [];
      for (let i = 0; i < vals.length; i++) {
        if (vals[i] !== undefined) continue;
        if (d.defs[i] !== undefined) vals[i] = d.defs[i];
        else missing.push(`'${d.names[i]}'`);
      }
      if (missing.length) fail("TypeError", `${d.name}() missing ${missing.length} required positional argument${plural(missing.length)}: ${missing.length > 1 ? `${missing.slice(0, -1).join(", ")} and ${missing[missing.length - 1]}` : missing[0]}`, "args");
      const r = f(...vals);
      S.L = l;
      return r;
    }
    if (f instanceof Cls) {
      if (f.call) return f.call(args, kw ?? null);
      const o = new Inst(f);
      if (f.is(T.BaseException)) {
        o.args = args;
        o.line = S.L;
      }
      const init = f.find("__init__");
      if (init) call(init, [o, ...args], kw);
      else if (args.length && !f.is(T.BaseException)) fail("TypeError", `${f.name}() takes no arguments`, "args");
      return o;
    }
    if (f instanceof Inst && f.cls.find("__call__")) return call(f.cls.find("__call__"), [f, ...args], kw);
    return fail("TypeError", `'${tn(f)}' object is not callable`, isNum(f) ? "callnum" : Array.isArray(f) || f instanceof Dict || f instanceof Tup ? "calllist" : f === null ? "none" : "calltype");
  };
  const K = (f, ...args) => {
    if (typeof f === "function" && f.py !== undefined && f.py.simple && f.py.names.length === args.length) {
      const l = S.L;
      const r = f(...args);
      S.L = l;
      return r;
    }
    return call(f, args, null);
  };

  const mkf = (f, name, names, kinds, defs, doc) => {
    const pos = [];
    kinds.forEach((k, i) => k === "pos" && pos.push(i));
    f.py = { name, names, pos, star: kinds.indexOf("star"), dstar: kinds.indexOf("dstar"), defs, doc, simple: kinds.every((k) => k === "pos") };
    return f;
  };

  const usable = (kw, names, who) => {
    if (kw) for (const [k] of kw) if (!names.includes(k)) fail("TypeError", `${who}() got an unexpected keyword argument '${k}'`, "args");
    return Object.fromEntries(kw ?? []);
  };
  const arity = (name, args, lo, hi = lo) => {
    if (args.length < lo) fail("TypeError", hi === lo ? `${name}() takes exactly ${lo === 1 ? "one argument" : `${lo} arguments`} (${args.length} given)` : `${name}() expected at least ${lo} argument${plural(lo)}, got ${args.length}`, "args");
    if (args.length > hi) fail("TypeError", hi === 0 ? `${name}() takes no arguments (${args.length} given)` : hi === lo ? `${name}() takes exactly ${lo === 1 ? "one argument" : `${lo} arguments`} (${args.length} given)` : `${name}() expected at most ${hi} argument${plural(hi)}, got ${args.length}`, "args");
  };
  const wantInt = (v, who) => (isInt(v) ? Number(v) : fail("TypeError", who ?? `'${tn(v)}' object cannot be interpreted as an integer`, v instanceof Flt ? "floatint" : typeof v === "string" ? "strnum" : undefined));
  const wantNum = (v) => (isNum(v) ? toF(v) : fail("TypeError", `must be real number, not ${tn(v)}`, typeof v === "string" ? "strnum" : undefined));
  const wantStr = (v, who) => (typeof v === "string" ? v : fail("TypeError", who ?? `expected str instance, ${tn(v)} found`));

  const sortList = (items, kw) => {
    const { key = null, reverse = false } = usable(kw, ["key", "reverse"], "sort");
    const rows = items.map((v, i) => ({ v, i, k: key === null ? v : call(key, [v]) }));
    const down = tr(reverse);
    rows.sort((a, b) => {
      if (lt(a.k, b.k)) return down ? 1 : -1;
      if (lt(b.k, a.k)) return down ? -1 : 1;
      return a.i - b.i;
    });
    return rows.map((r) => r.v);
  };

  const group = (digits, sep, n = 3) => digits.replace(new RegExp(`\\B(?=([\\da-fA-F]{${n}})+$)`, "g"), sep);
  const format = (v, spec) => {
    if (v instanceof Inst && v.cls.find("__format__")) return call(v.cls.find("__format__"), [v, spec]);
    if (!spec) return str(v);
    const m = /^(?:(.)?([<>=^]))?([+\- ])?(#)?(0)?(\d+)?([,_])?(?:\.(\d+))?([a-zA-Z%])?$/su.exec(spec);
    if (!m) fail("ValueError", "Invalid format specifier", "format");
    let [, fill, align, sign = "-", alt, zero, width, sep, prec, type] = m;
    const w = Number(width ?? 0);
    let body;
    let head = "";
    if (typeof v === "string" || !isNum(v)) {
      if (typeof v !== "string" && spec) {
        if (v === null || Array.isArray(v) || v instanceof Tup || v instanceof Dict) fail("TypeError", `unsupported format string passed to ${tn(v)}.__format__`, v === null ? "none" : "format");
      }
      if (type && type !== "s") fail("ValueError", `Unknown format code '${type}' for object of type 'str'`, "format");
      body = str(v);
      if (prec !== undefined) body = body.slice(0, Number(prec));
      align ??= "<";
      fill ??= zero ? "0" : " ";
    } else {
      const floaty = v instanceof Flt || (type && "eEfFgG%".includes(type));
      let negative;
      if (floaty) {
        const x = toF(v);
        negative = x < 0 || Object.is(x, -0);
        const a = Math.abs(x);
        const p = prec === undefined ? 6 : Number(prec);
        if (!type) body = prec === undefined ? shortest(a) : general(a, p) + (/[.e]/.test(general(a, p)) ? "" : ".0");
        else if ("fF".includes(type)) body = fixed(a, p);
        else if (type === "%") body = `${fixed(a * 100, p)}%`;
        else if ("eE".includes(type)) body = expo(a, p);
        else if ("gG".includes(type)) body = general(a, p);
        else fail("ValueError", `Unknown format code '${type}' for object of type 'float'`, "format");
        if (type === "E" || type === "G") body = body.toUpperCase();
      } else {
        if (prec !== undefined) fail("ValueError", "Precision not allowed in integer format specifier", "format");
        if (type === "s") fail("ValueError", "Unknown format code 's' for object of type 'int'", "format");
        const n = toBig(v);
        negative = n < 0n;
        const a = negative ? -n : n;
        if (!type && typeof v === "boolean") return format(str(v), spec);
        if (type === "b") body = a.toString(2);
        else if (type === "o") body = a.toString(8);
        else if (type === "x" || type === "X") body = a.toString(16);
        else if (type === "c") body = String.fromCodePoint(Number(a));
        else if (!type || type === "d" || type === "n") body = a.toString();
        else fail("ValueError", `Unknown format code '${type}' for object of type 'int'`, "format");
        if (alt && "boxX".includes(type)) head = `0${type}`;
        if (type === "X") body = body.toUpperCase();
      }
      if (sep) {
        const [i, ...rest] = body.split(/(?=[.e%])/);
        body = group(i, sep) + rest.join("");
      }
      head = (negative ? "-" : sign === "+" ? "+" : sign === " " ? " " : "") + head;
      if (zero && !align) {
        align = "=";
        fill = "0";
      }
      align ??= ">";
      fill ??= " ";
    }
    const gap = Math.max(0, w - head.length - body.length);
    if (align === "=") return head + fill.repeat(gap) + body;
    if (align === "<") return head + body + fill.repeat(gap);
    if (align === ">") return fill.repeat(gap) + head + body;
    return fill.repeat(Math.floor(gap / 2)) + head + body + fill.repeat(Math.ceil(gap / 2));
  };
  const fmtv = (v, conv, spec) => format(conv === "r" ? repr(v) : conv === "s" ? str(v) : v, spec ?? "");

  const percent = (s, arg) => {
    const args = arg instanceof Tup ? arg.a : [arg];
    let i = 0;
    const out = s.replace(/%(?:\((\w+)\))?([-+ 0#]*)(\d+|\*)?(?:\.(\d+))?([a-zA-Z%])/g, (_, name, flags, width, prec, type) => {
      if (type === "%") return "%";
      if (!name && i >= args.length) fail("TypeError", "not enough arguments for format string", "format");
      const v = name ? gi(arg, name) : args[i++];
      let body;
      if (type === "s") body = str(v);
      else if (type === "r") body = repr(v);
      else if (type === "c") body = typeof v === "string" ? v : String.fromCodePoint(Number(v));
      else {
        if (!isNum(v)) fail("TypeError", `%${type} format: a real number is required, not ${tn(v)}`, "strnum");
        const kind = type === "i" || type === "u" ? "d" : type;
        const x = "dxXo".includes(kind) && v instanceof Flt ? truncate(v) : v;
        return format(x, `${flags.includes("-") ? "<" : ""}${flags.includes("+") ? "+" : flags.includes(" ") ? " " : ""}${flags.includes("0") && !flags.includes("-") ? "0" : ""}${width ?? ""}${prec !== undefined ? `.${prec}` : ""}${kind}`);
      }
      if (prec !== undefined) body = body.slice(0, Number(prec));
      return flags.includes("-") ? body.padEnd(Number(width ?? 0)) : body.padStart(Number(width ?? 0));
    });
    if (i < args.length && !(arg instanceof Dict)) fail("TypeError", "not all arguments converted during string formatting", "format");
    return out;
  };

  const dotFormat = (s, args, kw) => {
    const named = Object.fromEntries(kw ?? []);
    let auto = 0;
    const run = (text) =>
      text.replace(/\{\{|\}\}|\{([^{}:!]*)(?:!([rs]))?(?::((?:[^{}]|\{[^{}]*\})*))?\}/g, (all, field, conv, spec) => {
        if (all === "{{") return "{";
        if (all === "}}") return "}";
        const parts = /^([^.[\]]*)(.*)$/s.exec(field ?? "");
        const base = parts[1];
        let v;
        if (base === "") v = args[auto++];
        else if (/^\d+$/.test(base)) v = args[Number(base)];
        else {
          if (!(base in named)) fail("KeyError", base, "key");
          v = named[base];
        }
        if (v === undefined) fail("IndexError", "Replacement index out of range for positional args tuple", "format");
        for (const m of parts[2].matchAll(/\.(\w+)|\[([^\]]+)\]/g)) v = m[1] ? ga(v, m[1]) : gi(v, /^\d+$/.test(m[2]) ? Number(m[2]) : m[2]);
        return fmtv(v, conv, spec ? run(spec) : "");
      });
    return run(s);
  };

  const truncate = (v) => {
    if (!Number.isFinite(v.v)) fail(Number.isNaN(v.v) ? "ValueError" : "OverflowError", `cannot convert float ${Number.isNaN(v.v) ? "NaN" : "infinity"} to integer`);
    return big(BigInt(Math.trunc(v.v)));
  };

  const find = (s, sub, a, b, last) => {
    const from = a === undefined || a === null ? 0 : Math.max(0, a < 0 ? a + s.length : a);
    const to = b === undefined || b === null ? s.length : b < 0 ? b + s.length : Math.min(b, s.length);
    const part = s.slice(0, to);
    const k = last ? part.lastIndexOf(sub) : part.indexOf(sub, from);
    return k >= from ? k : -1;
  };
  const strip = (s, chars, l, r) => {
    const set = chars === undefined || chars === null ? null : new Set(chars);
    const hit = (c) => (set ? set.has(c) : /\s/.test(c));
    let a = 0;
    let b = s.length;
    if (l) while (a < b && hit(s[a])) a++;
    if (r) while (b > a && hit(s[b - 1])) b--;
    return s.slice(a, b);
  };
  const letters = (s) => s.length > 0 && /^\p{L}+$/u.test(s);
  const pad = (s, args, side) => {
    const w = wantInt(args[0]);
    const c = args[1] ?? " ";
    const gap = Math.max(0, w - s.length);
    const l = side === "l" ? 0 : side === "r" ? gap : Math.floor(gap / 2) + (gap & w & 1);
    return c.repeat(l) + s + c.repeat(gap - l);
  };
  const affix = (s, x, f) => (x instanceof Tup ? x.a.some((y) => s[f](y)) : s[f](wantStr(x, `${f === "startsWith" ? "startswith" : "endswith"} first arg must be str or a tuple of str, not ${tn(x)}`)));

  reg("str", {
    upper: (s) => s.toUpperCase(),
    lower: (s) => s.toLowerCase(),
    casefold: (s) => s.toLowerCase(),
    capitalize: (s) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase(),
    title: (s) => s.toLowerCase().replace(/\p{L}+/gu, (w) => w[0].toUpperCase() + w.slice(1)),
    swapcase: (s) => [...s].map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())).join(""),
    strip: (s, a) => strip(s, a[0], true, true),
    lstrip: (s, a) => strip(s, a[0], true, false),
    rstrip: (s, a) => strip(s, a[0], false, true),
    split: (s, a, kw) => {
      const o = usable(kw, ["sep", "maxsplit"], "split");
      const sep = a[0] ?? o.sep ?? null;
      const max = Number(a[1] ?? o.maxsplit ?? -1);
      if (sep === "") fail("ValueError", "empty separator");
      if (sep === null) {
        const words = s.trim() ? s.trim().split(/\s+/) : [];
        if (max < 0 || words.length <= max + 1) return words;
        const out = [];
        let rest = s.trimStart();
        for (let i = 0; i < max; i++) {
          const m = /^\S+/.exec(rest);
          out.push(m[0]);
          rest = rest.slice(m[0].length).trimStart();
        }
        return [...out, rest];
      }
      const all = s.split(wantStr(sep, `must be str or None, not ${tn(sep)}`));
      return max < 0 || all.length <= max + 1 ? all : [...all.slice(0, max), all.slice(max).join(sep)];
    },
    splitlines: (s) => {
      const l = s.split(/\r\n|\n|\r/);
      if (l[l.length - 1] === "") l.pop();
      return l;
    },
    join: (s, a) => {
      arity("join", a, 1);
      return [...it(a[0])].map((x, i) => (typeof x === "string" ? x : fail("TypeError", `sequence item ${i}: expected str instance, ${tn(x)} found`, "join"))).join(s);
    },
    replace: (s, a) => {
      arity("replace", a, 2, 3);
      const n = a[2] === undefined ? -1 : Number(a[2]);
      if (n < 0) return s.split(wantStr(a[0], `replace() argument 1 must be str, not ${tn(a[0])}`)).join(wantStr(a[1], `replace() argument 2 must be str, not ${tn(a[1])}`));
      let out = s;
      let from = 0;
      for (let i = 0; i < n; i++) {
        const k = out.indexOf(a[0], from);
        if (k < 0) break;
        out = out.slice(0, k) + a[1] + out.slice(k + a[0].length);
        from = k + a[1].length;
      }
      return out;
    },
    find: (s, a) => find(s, wantStr(a[0], `must be str, not ${tn(a[0])}`), a[1], a[2]),
    rfind: (s, a) => find(s, wantStr(a[0], `must be str, not ${tn(a[0])}`), a[1], a[2], true),
    index: (s, a) => {
      const k = find(s, wantStr(a[0], `must be str, not ${tn(a[0])}`), a[1], a[2]);
      return k < 0 ? fail("ValueError", "substring not found") : k;
    },
    count: (s, a) => (a[0] === "" ? s.length + 1 : s.split(wantStr(a[0], `must be str, not ${tn(a[0])}`)).length - 1),
    startswith: (s, a) => affix(s, a[0], "startsWith"),
    endswith: (s, a) => affix(s, a[0], "endsWith"),
    isdigit: (s) => /^\d+$/.test(s),
    isdecimal: (s) => /^\d+$/.test(s),
    isnumeric: (s) => /^\p{N}+$/u.test(s),
    isalpha: (s) => letters(s),
    isalnum: (s) => /^[\p{L}\p{N}]+$/u.test(s),
    isspace: (s) => /^\s+$/.test(s),
    isupper: (s) => s !== s.toLowerCase() && s === s.toUpperCase(),
    islower: (s) => s !== s.toUpperCase() && s === s.toLowerCase(),
    istitle: (s) => /\p{L}/u.test(s) && s === M.str.title(s),
    isidentifier: (s) => /^[\p{L}_][\p{L}\p{N}_]*$/u.test(s),
    center: (s, a) => pad(s, a, "c"),
    ljust: (s, a) => pad(s, a, "l"),
    rjust: (s, a) => pad(s, a, "r"),
    zfill: (s, a) => {
      const n = wantInt(a[0]);
      return /^[+-]/.test(s) ? s[0] + s.slice(1).padStart(n - 1, "0") : s.padStart(n, "0");
    },
    format: (s, a, kw) => dotFormat(s, a, kw),
    partition: (s, a) => {
      const k = s.indexOf(a[0]);
      return new Tup(k < 0 ? [s, "", ""] : [s.slice(0, k), a[0], s.slice(k + a[0].length)]);
    },
    removeprefix: (s, a) => (s.startsWith(a[0]) ? s.slice(a[0].length) : s),
    removesuffix: (s, a) => (a[0] && s.endsWith(a[0]) ? s.slice(0, -a[0].length) : s),
    encode: () => fail("NotImplementedError", "bytes are not supported here"),
  });

  reg("list", {
    append: (l, a) => {
      arity("list.append", a, 1);
      l.push(a[0]);
      return null;
    },
    extend: (l, a) => {
      arity("list.extend", a, 1);
      for (const x of [...it(a[0])]) l.push(x);
      return null;
    },
    insert: (l, a) => {
      arity("insert", a, 2);
      const i = wantInt(a[0]);
      l.splice(i < 0 ? Math.max(0, i + l.length) : i, 0, a[1]);
      return null;
    },
    pop: (l, a) => {
      arity("pop", a, 0, 1);
      if (!l.length) fail("IndexError", "pop from empty list", "empty");
      if (!a.length) return l.pop();
      const k = index(a[0], l.length, "list");
      return k < 0 ? fail("IndexError", "pop index out of range", "index") : l.splice(k, 1)[0];
    },
    remove: (l, a) => {
      arity("list.remove", a, 1);
      const k = l.findIndex((x) => eq(x, a[0]));
      if (k < 0) fail("ValueError", "list.remove(x): x not in list", "notin");
      l.splice(k, 1);
      return null;
    },
    clear: (l) => {
      l.length = 0;
      return null;
    },
    index: (l, a) => {
      const k = l.findIndex((x, i) => i >= Number(a[1] ?? 0) && eq(x, a[0]));
      return k < 0 ? fail("ValueError", `${repr(a[0])} is not in list`, "notin") : k;
    },
    count: (l, a) => l.filter((x) => eq(x, a[0])).length,
    sort: (l, a, kw) => {
      if (a.length) fail("TypeError", "sort() takes no positional arguments", "args");
      const s = sortList(l, kw);
      l.length = 0;
      for (const x of s) l.push(x);
      return null;
    },
    reverse: (l) => {
      l.reverse();
      return null;
    },
    copy: (l) => l.slice(),
  });

  reg("tuple", {
    index: (l, a) => {
      const k = l.a.findIndex((x) => eq(x, a[0]));
      return k < 0 ? fail("ValueError", "tuple.index(x): x not in tuple", "notin") : k;
    },
    count: (l, a) => l.a.filter((x) => eq(x, a[0])).length,
  });

  reg("dict", {
    keys: (d) => new View(d, "keys"),
    values: (d) => new View(d, "values"),
    items: (d) => new View(d, "items"),
    get: (d, a) => {
      arity("get", a, 1, 2);
      return d.has(a[0]) ? d.get(a[0]) : (a[1] ?? null);
    },
    pop: (d, a) => {
      arity("pop", a, 1, 2);
      if (!d.has(a[0])) return a.length > 1 ? a[1] : fail("KeyError", a[0], "key");
      const v = d.get(a[0]);
      d.del(a[0]);
      return v;
    },
    popitem: (d) => {
      if (!d.size) fail("KeyError", "popitem(): dictionary is empty");
      const [k, v] = [...d.m.values()].pop();
      d.del(k);
      return new Tup([k, v]);
    },
    setdefault: (d, a) => {
      if (!d.has(a[0])) d.set(a[0], a[1] ?? null);
      return d.get(a[0]);
    },
    update: (d, a, kw) => {
      if (a[0] instanceof Dict) for (const [k, v] of a[0].m.values()) d.set(k, v);
      else if (a.length) for (const p of it(a[0])) d.set(...unp(p, 2));
      for (const [k, v] of kw ?? []) d.set(k, v);
      return null;
    },
    clear: (d) => {
      d.m.clear();
      return null;
    },
    copy: (d) => new Dict(d.m.values()),
  });

  reg("set", {
    add: (s, a) => {
      arity("set.add", a, 1);
      s.add(a[0]);
      return null;
    },
    remove: (s, a) => (s.del(a[0]) ? null : fail("KeyError", a[0], "notin")),
    discard: (s, a) => {
      s.del(a[0]);
      return null;
    },
    pop: (s) => {
      if (!s.size) fail("KeyError", "pop from an empty set", "empty");
      const [x] = s;
      s.del(x);
      return x;
    },
    clear: (s) => {
      s.m.clear();
      return null;
    },
    copy: (s) => new PSet(s),
    update: (s, a) => {
      for (const l of a) for (const x of [...it(l)]) s.add(x);
      return null;
    },
    union: (s, a) => new PSet([s, ...a.map(it)].flatMap((x) => [...x])),
    intersection: (s, a) => a.reduce((acc, l) => OP["&"](acc, new PSet(it(l))), new PSet(s)),
    difference: (s, a) => a.reduce((acc, l) => sub(acc, new PSet(it(l))), new PSet(s)),
    symmetric_difference: (s, a) => OP["^"](s, new PSet(it(a[0]))),
    issubset: (s, a) => cmp("<=", s, new PSet(it(a[0]))),
    issuperset: (s, a) => cmp(">=", s, new PSet(it(a[0]))),
    isdisjoint: (s, a) => ![...it(a[0])].some((x) => s.has(x)),
  });

  const intMethods = {
    bit_length: (n) => toBig(n < 0 ? -n : n).toString(2).length - (Number(n) === 0 ? 1 : 0),
  };
  reg("int", intMethods);
  reg("bool", intMethods);
  reg("float", {
    is_integer: (x) => Number.isInteger(x.v),
  });

  const readLine = (f) => {
    const s = fs[f.name] ?? "";
    if (f.pos >= s.length) return "";
    const k = s.indexOf("\n", f.pos);
    const l = k < 0 ? s.slice(f.pos) : s.slice(f.pos, k + 1);
    f.pos += l.length;
    return l;
  };
  const usableFile = (f, mode) => {
    if (!f.open) fail("ValueError", "I/O operation on closed file.", "closed");
    if (mode === "r" && f.mode[0] !== "r" && !f.mode.includes("+")) fail("OSError", "not readable", "filemode");
    if (mode === "w" && f.mode[0] === "r" && !f.mode.includes("+")) fail("OSError", "not writable", "filemode");
  };
  reg("TextIOWrapper", {
    read: (f) => {
      usableFile(f, "r");
      const s = (fs[f.name] ?? "").slice(f.pos);
      f.pos += s.length;
      return s;
    },
    readline: (f) => {
      usableFile(f, "r");
      return readLine(f);
    },
    readlines: (f) => {
      usableFile(f, "r");
      const out = [];
      for (let l = readLine(f); l; l = readLine(f)) out.push(l);
      return out;
    },
    write: (f, a) => {
      usableFile(f, "w");
      arity("write", a, 1);
      const s = wantStr(a[0], `write() argument must be str, not ${tn(a[0])}`);
      if ((fs[f.name] ?? "").length + s.length > 500000) fail("MemoryError", undefined);
      fs[f.name] = (fs[f.name] ?? "") + s;
      return s.length;
    },
    writelines: (f, a) => {
      for (const s of it(a[0])) M.TextIOWrapper.write(f, [s]);
      return null;
    },
    close: (f) => {
      f.open = false;
      return null;
    },
    flush: () => null,
  });

  const nextOf = (o, args) => {
    if (o instanceof Iter) {
      const r = o.it.next();
      if (!r.done) return r.value;
      return args.length ? args[0] : fail("StopIteration", undefined);
    }
    if (o instanceof Inst && o.cls.find("__next__")) return method(o, "__next__", []);
    return fail("TypeError", `'${tn(o)}' object is not an iterator`);
  };
  reg("generator", { __next__: (g) => nextOf(g, []) });

  const parseIntPy = (s, base) => {
    const c = s.trim().replace(/(\d)_(?=\d)/g, "$1").toLowerCase();
    const bodyOf = /^([+-]?)(0b|0o|0x)?([0-9a-z]+)$/.exec(c);
    const badInt = () => fail("ValueError", `invalid literal for int() with base ${base}: ${strRepr(s)}`, /^\s*[+-]?\d*[.,]\d+\s*$/.test(s) ? "intfloat" : "intstr");
    if (!bodyOf) return badInt();
    const prefix = { 2: "0b", 8: "0o", 16: "0x" }[base];
    if (bodyOf[2] && bodyOf[2] !== prefix) return badInt();
    if ([...bodyOf[3]].some((d) => !(parseInt(d, 36) < base))) return badInt();
    let n = 0n;
    if (base === 10) n = BigInt(bodyOf[3]);
    else for (const d of bodyOf[3]) n = n * BigInt(base) + BigInt(parseInt(d, 36));
    return big(bodyOf[1] === "-" ? -n : n);
  };
  T.int.call = (a) => {
    arity("int", a, 0, 2);
    if (!a.length) return 0;
    const v = a[0];
    if (typeof v === "string") return parseIntPy(v, a.length > 1 ? wantInt(a[1]) : 10);
    if (isInt(v)) return big(toBig(v));
    if (v instanceof Flt) return truncate(v);
    return fail("TypeError", `int() argument must be a string, a bytes-like object or a real number, not '${tn(v)}'`, v === null ? "none" : undefined);
  };
  T.float.call = (a) => {
    if (!a.length) return F(0);
    const v = a[0];
    if (typeof v === "string") {
      const s = v.trim().replace(/(\d)_(?=\d)/g, "$1");
      if (/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(s)) return F(Number(s));
      const w = /^([+-]?)(inf|infinity|nan)$/i.exec(s);
      if (w) return F(w[2].toLowerCase() === "nan" ? NaN : w[1] === "-" ? -Infinity : Infinity);
      return fail("ValueError", `could not convert string to float: ${strRepr(v)}`, /^\s*[+-]?\d+,\d+\s*$/.test(v) ? "comma2" : "intstr");
    }
    return isNum(v) ? F(toF(v)) : fail("TypeError", `float() argument must be a string or a real number, not '${tn(v)}'`, v === null ? "none" : undefined);
  };
  T.str.call = (a) => (a.length ? str(a[0]) : "");
  T.bool.call = (a) => (a.length ? tr(a[0]) : false);
  T.list.call = (a) => (a.length ? [...it(a[0])] : []);
  T.tuple.call = (a) => (a.length ? new Tup([...it(a[0])]) : new Tup([]));
  T.set.call = (a) => (a.length ? new PSet(it(a[0])) : new PSet());
  T.frozenset.call = T.set.call;
  T.dict.call = (a, kw) => {
    const d = new Dict();
    M.dict.update(d, a, kw);
    return d;
  };
  T.range.call = (a) => {
    arity("range", a, 1, 3);
    const [x, y, z] = a.map((v) => wantInt(v));
    if (z === 0) fail("ValueError", "range() arg 3 must not be zero");
    return a.length === 1 ? new Rng(0, x, 1) : new Rng(x, y, z ?? 1);
  };
  T.type.call = (a) => {
    arity("type", a, 1);
    return typeOf(a[0]);
  };
  T.object.call = () => new Inst(T.object);
  T.property.call = (a) => new Wrapped("property", a[0]);
  T.staticmethod.call = (a) => new Wrapped("staticmethod", a[0]);
  T.classmethod.call = (a) => new Wrapped("classmethod", a[0]);
  T.zip.call = (a) => {
    const lists = a.map(it);
    return new Iter(
      (function* walk() {
        if (!lists.length) return;
        const its = lists.map((l) => l[Symbol.iterator]());
        for (;;) {
          const row = [];
          for (const i of its) {
            const r = i.next();
            if (r.done) return;
            row.push(r.value);
          }
          yield new Tup(row);
        }
      })(),
      "zip",
    );
  };
  T.enumerate.call = (a, kw) => {
    let i = Number(a[1] ?? usable(kw, ["start"], "enumerate").start ?? 0);
    const l = it(a[0]);
    return new Iter(
      (function* walk() {
        for (const x of l) yield new Tup([i++, x]);
      })(),
      "enumerate",
    );
  };
  T.reversed.call = (a) => {
    if (!(typeof a[0] === "string" || Array.isArray(a[0]) || a[0] instanceof Tup || a[0] instanceof Rng || a[0] instanceof Dict)) fail("TypeError", `'${tn(a[0])}' object is not reversible`);
    return new Iter([...it(a[0])].reverse()[Symbol.iterator](), "reversed");
  };
  T.map.call = (a) => {
    arity("map", a, 2, 9);
    const lists = a.slice(1).map((l) => it(l)[Symbol.iterator]());
    return new Iter(
      (function* walk() {
        for (;;) {
          const row = lists.map((l) => l.next());
          if (row.some((r) => r.done)) return;
          yield call(a[0], row.map((r) => r.value));
        }
      })(),
      "map",
    );
  };
  T.filter.call = (a) => {
    arity("filter", a, 2);
    const l = it(a[1]);
    return new Iter(
      (function* walk() {
        for (const x of l) if (tr(a[0] === null ? x : call(a[0], [x]))) yield x;
      })(),
      "filter",
    );
  };

  const best = (name, sign) => (a, kw) => {
    const o = usable(kw, ["key", "default"], name);
    if (!a.length) fail("TypeError", `${name} expected at least 1 argument, got 0`, "args");
    const items = a.length === 1 ? [...it(a[0])] : a;
    if (!items.length) return "default" in o ? o.default : fail("ValueError", `${name}() iterable argument is empty`, "empty");
    const key = (x) => (o.key === undefined || o.key === null ? x : call(o.key, [x]));
    let top = items[0];
    let topKey = key(top);
    for (const x of items.slice(1)) {
      const k = key(x);
      if (cmp(sign, k, topKey)) {
        top = x;
        topKey = k;
      }
    }
    return top;
  };

  const roundTo = (v, n) => {
    if (n === undefined || n === null) return isInt(v) ? big(toBig(v)) : truncate(F(Number(fixed(v.v, 0))));
    const p = wantInt(n);
    if (isInt(v)) {
      if (p >= 0) return big(toBig(v));
      const u = 10n ** BigInt(-p);
      const x = toBig(v);
      const q = x < 0n ? -x : x;
      const r = q % u;
      let d = q / u;
      if (r * 2n > u || (r * 2n === u && d % 2n === 1n)) d += 1n;
      return big((x < 0n ? -d : d) * u);
    }
    if (p < 0) return F(Number(roundTo(big(BigInt(Math.trunc(v.v))), p)));
    return F(Number(fixed(v.v, Math.min(p, 50))));
  };

  const B = Object.create(null);
  const def = (name, f) => {
    f.bn = name;
    f.sys = true;
    B[name] = f;
  };
  for (const n of ["int", "float", "str", "bool", "list", "tuple", "dict", "set", "frozenset", "range", "type", "object", "property", "staticmethod", "classmethod", "zip", "enumerate", "reversed", "map", "filter", ...Object.keys(EXC)]) B[n] = T[n];
  B.IOError = T.OSError;

  def("print", (a, kw) => {
    const o = usable(kw, ["sep", "end", "file", "flush"], "print");
    const text = a.map(str).join(o.sep ?? " ") + (o.end ?? "\n");
    if (o.file instanceof Doc) M.TextIOWrapper.write(o.file, [text]);
    else write(text);
    return null;
  });
  def("input", (a) => {
    arity("input", a, 0, 1);
    if (a.length) write(str(a[0]));
    const line = session.stdin[S.inputs];
    if (line === undefined) {
      if (session.closed) fail("EOFError", "EOF when reading a line", "eof");
      throw new NeedInput();
    }
    S.inputs++;
    S.out.push({ t: "in", s: `${line}\n` });
    return line;
  });
  def("len", (a) => {
    arity("len", a, 1);
    return len(a[0]);
  });
  def("abs", (a) => {
    arity("abs", a, 1);
    const v = a[0];
    if (v instanceof Flt) return F(Math.abs(v.v));
    if (isInt(v)) return v < 0 ? neg(v) : big(toBig(v));
    if (v instanceof Inst && v.cls.find("__abs__")) return method(v, "__abs__", []);
    return fail("TypeError", `bad operand type for abs(): '${tn(v)}'`);
  });
  def("sum", (a, kw) => {
    arity("sum", a, 1, 2);
    let s = a[1] ?? usable(kw, ["start"], "sum").start ?? 0;
    for (const x of it(a[0])) {
      if (typeof x === "string") fail("TypeError", `unsupported operand type(s) for +: '${tn(s)}' and 'str'`, "strnum");
      s = add(s, x);
    }
    return s;
  });
  def("min", best("min", "<"));
  def("max", best("max", ">"));
  def("round", (a, kw) => {
    arity("round", a, 1, 2);
    const v = a[0];
    if (!isNum(v)) fail("TypeError", `type ${tn(v)} doesn't define __round__ method`, typeof v === "string" ? "strnum" : undefined);
    return roundTo(v, a[1] ?? usable(kw, ["ndigits"], "round").ndigits);
  });
  def("pow", (a) => {
    arity("pow", a, 2, 3);
    if (a.length < 3) return pow(a[0], a[1]);
    let base = toBig(a[0]);
    let e = toBig(a[1]);
    const m = toBig(a[2]);
    if (m === 0n) fail("ValueError", "pow() 3rd argument cannot be 0");
    if (e < 0n) fail("ValueError", "base is not invertible for the given modulus");
    let r = 1n;
    base = ((base % m) + m) % m;
    while (e > 0n) {
      if (e & 1n) r = (r * base) % m;
      base = (base * base) % m;
      e >>= 1n;
    }
    return big(r % m);
  });
  def("divmod", (a) => {
    arity("divmod", a, 2);
    return new Tup([fdiv(a[0], a[1]), mod(a[0], a[1])]);
  });
  def("sorted", (a, kw) => {
    arity("sorted", a, 1);
    return sortList([...it(a[0])], kw);
  });
  def("any", (a) => {
    for (const x of it(a[0])) if (tr(x)) return true;
    return false;
  });
  def("all", (a) => {
    for (const x of it(a[0])) if (!tr(x)) return false;
    return true;
  });
  def("iter", (a) => new Iter(it(a[0])[Symbol.iterator]()));
  def("next", (a) => nextOf(a[0], a.slice(1)));
  def("ord", (a) => {
    const s = wantStr(a[0], `ord() expected string of length 1, but ${tn(a[0])} found`);
    if ([...s].length !== 1) fail("TypeError", `ord() expected a character, but string of length ${s.length} found`, "ord");
    return s.codePointAt(0);
  });
  def("chr", (a) => {
    const n = wantInt(a[0]);
    if (n < 0 || n > 0x10ffff) fail("ValueError", "chr() arg not in range(0x110000)");
    return String.fromCodePoint(n);
  });
  const radix = (p, b) => (a) => {
    const n = toBig(isInt(a[0]) ? a[0] : wantInt(a[0]));
    return `${n < 0n ? "-" : ""}${p}${(n < 0n ? -n : n).toString(b)}`;
  };
  def("bin", radix("0b", 2));
  def("oct", radix("0o", 8));
  def("hex", radix("0x", 16));
  def("repr", (a) => repr(a[0]));
  def("format", (a) => format(a[0], a[1] ?? ""));
  def("id", (a) => 0x7f0000000000 + 0x10000000 + (typeof a[0] === "object" && a[0] !== null ? idOf(a[0]) * 112 : typeof a[0] === "number" ? 0x9000000 + a[0] * 32 : 0x8000000 + str(a[0]).length * 16));
  def("hash", (a) => {
    const k = keyOf(a[0]);
    if (typeof k === "number") return k;
    let h = 7;
    for (const c of typeof k === "object" ? String(idOf(k)) : String(k)) h = (h * 31 + c.charCodeAt(0)) % 1000000007;
    return h;
  });
  def("isinstance", (a) => {
    arity("isinstance", a, 2);
    const list = a[1] instanceof Tup ? a[1].a : [a[1]];
    if (!list.every((c) => c instanceof Cls)) fail("TypeError", "isinstance() arg 2 must be a type, a tuple of types, or a union");
    return list.some((c) => typeOf(a[0]).is(c));
  });
  def("issubclass", (a) => a[0].is(a[1]));
  def("callable", (a) => typeof a[0] === "function" || a[0] instanceof Cls || (a[0] instanceof Inst && !!a[0].cls.find("__call__")));
  def("getattr", (a) => {
    const r = lookup(a[0], a[1]);
    if (!r && a.length > 2 && !M[tn(a[0])]?.[a[1]]) return a[2];
    return ga(a[0], a[1]);
  });
  def("setattr", (a) => (sa(...a), null));
  def("hasattr", (a) => !!lookup(a[0], a[1]) || !!M[tn(a[0])]?.[a[1]]);
  def("exit", (a) => {
    throw new Halt(a[0] ?? 0);
  });
  B.quit = B.exit;
  def("open", (a, kw) => {
    const o = usable(kw, ["mode", "encoding", "newline"], "open");
    const name = wantStr(a[0], `expected str, not ${tn(a[0])}`);
    const mode = a[1] ?? o.mode ?? "r";
    if (!/^[rwax]\+?t?$/.test(mode)) fail("ValueError", `invalid mode: ${strRepr(mode)}`);
    if (mode[0] === "r" && !Object.hasOwn(fs, name)) fail("FileNotFoundError", `[Errno 2] No such file or directory: ${strRepr(name)}`, "file");
    if (mode[0] === "x" && Object.hasOwn(fs, name)) fail("FileExistsError", `[Errno 17] File exists: ${strRepr(name)}`);
    if (!Object.hasOwn(fs, name)) {
      if (!/^[\p{L}\p{N}_ .-]{1,60}$/u.test(name) || name === "__proto__") fail("OSError", `[Errno 22] Invalid argument: ${strRepr(name)}`);
      fs[name] = "";
    }
    return new Doc(fs, name, mode);
  });
  def("help", () => (write("https://docs.python.org/fr/3/\n"), null));
  def("dir", (a) => {
    const v = a[0];
    const names = v instanceof Mod ? Object.keys(v.d) : [...Object.keys(M[tn(v)] ?? {}), ...(v instanceof Inst ? [...Object.keys(v.d), ...v.cls.mro.flatMap((c) => Object.keys(c.d))] : [])];
    return [...new Set(names)].sort();
  });

  const fn = (name, f) => Object.assign((a, kw) => f(a, kw), { sys: true, bn: name });
  const table = (o) => Object.fromEntries(Object.entries(o).map(([k, f]) => [k, typeof f === "function" && !f.sys ? fn(k, f) : f]));
  const real = (name, f, ok) => [name, (a) => {
    arity(name, a, 1);
    const x = wantNum(a[0]);
    if (ok && !ok(x)) fail("ValueError", "math domain error", "domain");
    const r = f(x);
    if (!Number.isFinite(r) && Number.isFinite(x)) fail("OverflowError", "math range error");
    return F(r);
  }];
  const whole = (f) => (a) => {
    if (isInt(a[0])) return big(toBig(a[0]));
    return truncate(F(f(wantNum(a[0]))));
  };
  const gcd = (a, b) => {
    let x = toBig(wantIntBig(a));
    let y = toBig(wantIntBig(b));
    while (y) [x, y] = [y, x % y];
    return x < 0n ? -x : x;
  };
  const wantIntBig = (v) => (isInt(v) ? v : wantInt(v));
  const factorial = (a) => {
    if (a[0] instanceof Flt) fail("TypeError", "'float' object cannot be interpreted as an integer", "floatint");
    const n = wantInt(a[0]);
    if (n < 0) fail("ValueError", "factorial() not defined for negative values", "domain");
    if (n > 20000) throw new Fault("Timeout", "", S.L, "timeout");
    let r = 1n;
    for (let i = 2n; i <= n; i++) r *= i;
    return big(r);
  };

  const rand = () => {
    S.seed = (S.seed + 0x6d2b79f5) >>> 0;
    let t = S.seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const between = (a, b) => a + Math.floor(rand() * (b - a + 1));
  const mix = (l) => {
    for (let i = l.length - 1; i > 0; i--) {
      const j = between(0, i);
      [l[i], l[j]] = [l[j], l[i]];
    }
  };
  const clock = () => {
    const k = S.clock++;
    session.times[k] ??= Date.now();
    return session.times[k];
  };
  const clone = (v, deep, seen = new Map()) => {
    if (typeof v !== "object" || v === null || v instanceof Flt || v instanceof Cls || v instanceof Mod) return v;
    if (seen.has(v)) return seen.get(v);
    const sub1 = (x) => (deep ? clone(x, deep, seen) : x);
    if (Array.isArray(v)) {
      const l = [];
      seen.set(v, l);
      for (const x of v) l.push(sub1(x));
      return l;
    }
    if (v instanceof Tup) return deep ? new Tup(v.a.map(sub1)) : v;
    if (v instanceof Dict) {
      const d = new Dict();
      seen.set(v, d);
      for (const [k, x] of v.m.values()) d.set(k, sub1(x));
      return d;
    }
    if (v instanceof PSet) return new PSet(v);
    if (v instanceof Inst) {
      const o = new Inst(v.cls);
      seen.set(v, o);
      for (const k of Object.keys(v.d)) o.d[k] = sub1(v.d[k]);
      return o;
    }
    return v;
  };

  const MODULES = {
    math: () => ({
      pi: F(Math.PI),
      e: F(Math.E),
      tau: F(2 * Math.PI),
      inf: F(Infinity),
      nan: F(NaN),
      ...table({
        ...Object.fromEntries([real("sqrt", Math.sqrt, (x) => x >= 0), real("exp", Math.exp), real("sin", Math.sin), real("cos", Math.cos), real("tan", Math.tan), real("asin", Math.asin, (x) => Math.abs(x) <= 1), real("acos", Math.acos, (x) => Math.abs(x) <= 1), real("atan", Math.atan), real("sinh", Math.sinh), real("cosh", Math.cosh), real("tanh", Math.tanh), real("log2", Math.log2, (x) => x > 0), real("log10", Math.log10, (x) => x > 0), real("fabs", Math.abs), real("radians", (x) => (x * Math.PI) / 180), real("degrees", (x) => (x * 180) / Math.PI)]),
        log: (a) => {
          arity("log", a, 1, 2);
          const x = wantNum(a[0]);
          if (x <= 0) fail("ValueError", "math domain error", "domain");
          return F(a.length > 1 ? Math.log(x) / Math.log(wantNum(a[1])) : Math.log(x));
        },
        pow: (a) => F(wantNum(a[0]) ** wantNum(a[1])),
        atan2: (a) => F(Math.atan2(wantNum(a[0]), wantNum(a[1]))),
        hypot: (a) => F(Math.hypot(...a.map(wantNum))),
        floor: whole(Math.floor),
        ceil: whole(Math.ceil),
        trunc: whole(Math.trunc),
        factorial,
        gcd: (a) => big(a.reduce((x, y) => gcd(x, y), 0)),
        lcm: (a) => big(a.map(toBig).reduce((x, y) => (x && y ? (x * y) / gcd(x, y) : 0n), 1n)),
        isqrt: (a) => {
          const n = toBig(wantIntBig(a[0]));
          if (n < 0n) fail("ValueError", "isqrt() argument must be nonnegative", "domain");
          let r = BigInt(Math.floor(Math.sqrt(Number(n))));
          while (r * r > n) r--;
          while ((r + 1n) * (r + 1n) <= n) r++;
          return big(r);
        },
        comb: (a) => {
          const n = wantInt(a[0]);
          const k = wantInt(a[1]);
          if (k > n) return 0;
          let r = 1n;
          for (let i = 1; i <= Math.min(k, n - k); i++) r = (r * BigInt(n - i + 1)) / BigInt(i);
          return big(r);
        },
        fmod: (a) => F(wantNum(a[0]) % wantNum(a[1])),
        prod: (a) => [...it(a[0])].reduce((x, y) => mul(x, y), 1),
        isclose: (a) => Math.abs(wantNum(a[0]) - wantNum(a[1])) <= 1e-9 * Math.max(Math.abs(wantNum(a[0])), Math.abs(wantNum(a[1]))),
        isnan: (a) => Number.isNaN(wantNum(a[0])),
        isinf: (a) => Math.abs(wantNum(a[0])) === Infinity,
      }),
    }),
    random: () =>
      table({
        random: () => F(rand()),
        randint: (a) => {
          arity("randint", a, 2);
          const [x, y] = a.map((v) => wantInt(v));
          if (y < x) fail("ValueError", `empty range for randrange() (${x}, ${y + 1}, ${y + 1 - x})`);
          return between(x, y);
        },
        randrange: (a) => {
          const r = T.range.call(a);
          if (!r.n) fail("ValueError", "empty range for randrange()");
          return r.a + between(0, r.n - 1) * r.s;
        },
        uniform: (a) => F(wantNum(a[0]) + rand() * (wantNum(a[1]) - wantNum(a[0]))),
        choice: (a) => {
          const n = len(a[0]);
          if (!n) fail("IndexError", "Cannot choose from an empty sequence", "empty");
          return gi(a[0], between(0, n - 1));
        },
        choices: (a, kw) => {
          const { k = 1 } = usable(kw, ["k"], "choices");
          return Array.from({ length: Number(k) }, () => gi(a[0], between(0, len(a[0]) - 1)));
        },
        shuffle: (a) => {
          if (!Array.isArray(a[0])) fail("TypeError", `'${tn(a[0])}' object does not support item assignment`, "immutable");
          mix(a[0]);
          return null;
        },
        sample: (a) => {
          const l = [...it(a[0])];
          const k = wantInt(a[1]);
          if (k > l.length) fail("ValueError", "Sample larger than population or is negative");
          mix(l);
          return l.slice(0, k);
        },
        seed: (a) => {
          S.seed = a.length ? Number(B.hash([a[0]])) >>> 0 : session.seed >>> 0;
          return null;
        },
      }),
    time: () => table({ time: () => F(clock() / 1000), perf_counter: () => F(clock() / 1000), sleep: () => null }),
    string: () => ({ ascii_lowercase: "abcdefghijklmnopqrstuvwxyz", ascii_uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ", ascii_letters: "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ", digits: "0123456789", punctuation: "!\"#$%&'()*+,-./:;<=>?@[\\]^_`{|}~" }),
    sys: () => ({ maxsize: 9223372036854775807n, version: "3.13 (Soki)", argv: [session.name ?? "main.py"], ...table({ exit: (a) => { throw new Halt(a[0] ?? 0); }, setrecursionlimit: () => null, getrecursionlimit: () => MAX_DEPTH, getsizeof: (a) => 28 + 8 * (typeof a[0] === "object" && a[0] ? 8 : 0) }) }),
    copy: () => table({ copy: (a) => clone(a[0], false), deepcopy: (a) => clone(a[0], true) }),
    functools: () => table({ reduce: (a) => { const l = [...it(a[1])]; if (a.length < 3 && !l.length) fail("TypeError", "reduce() of empty iterable with no initial value", "empty"); return (a.length > 2 ? l : l.slice(1)).reduce((x, y) => call(a[0], [x, y]), a.length > 2 ? a[2] : l[0]); }, lru_cache: (a) => (typeof a[0] === "function" ? memo(a[0]) : fn("cache", (b) => memo(b[0]))), cache: (a) => memo(a[0]) }),
    itertools: () => table({ permutations: (a) => { const l = [...it(a[0])]; const k = a.length > 1 ? wantInt(a[1]) : l.length; return new Iter((function* walk(rest, got) { if (got.length === k) { yield new Tup(got); return; } for (let i = 0; i < rest.length; i++) yield* walk([...rest.slice(0, i), ...rest.slice(i + 1)], [...got, rest[i]]); })(l, [])); }, combinations: (a) => { const l = [...it(a[0])]; const k = wantInt(a[1]); return new Iter((function* walk(from, got) { if (got.length === k) { yield new Tup(got); return; } for (let i = from; i < l.length; i++) yield* walk(i + 1, [...got, l[i]]); })(0, [])); }, product: (a) => new Iter(a.map((x) => [...it(x)]).reduce((acc, l) => acc.flatMap((r) => l.map((x) => [...r, x])), [[]]).map((r) => new Tup(r))[Symbol.iterator]()), chain: (a) => new Iter(a.flatMap((x) => [...it(x)])[Symbol.iterator]()), count: (a) => new Iter((function* walk() { for (let i = a[0] ?? 0; ; i = add(i, a[1] ?? 1)) yield i; })()) }),
    collections: () => ({ ...table({ Counter: (a) => { const d = new Dict(); if (a.length) for (const x of it(a[0])) d.set(x, (d.get(x) ?? 0) + 1); return d; }, defaultdict: (a) => Object.assign(new Dict(), { make: a[0] }), deque: (a) => (a.length ? [...it(a[0])] : []) }) }),
  };
  M.list.popleft = (l) => (l.length ? l.shift() : fail("IndexError", "pop from an empty deque", "empty"));
  M.list.appendleft = (l, a) => (l.unshift(a[0]), null);
  M.dict.most_common = (d, a) => [...d.m.values()].sort((x, y) => y[1] - x[1]).slice(0, a[0] ?? undefined).map((e) => new Tup(e));
  const memo = (f) => {
    const seen = new Map();
    return fn("cached", (a) => {
      const k = keyOf(new Tup(a));
      if (!seen.has(k)) seen.set(k, call(f, a));
      return seen.get(k);
    });
  };

  const loaded = {};
  const module = (name) => {
    if (loaded[name]) return loaded[name];
    if (Object.hasOwn(MODULES, name)) return (loaded[name] = new Mod(name, MODULES[name]()));
    if (session.load && Object.hasOwn(fs, `${name}.py`)) {
      const l = S.L;
      const m = new Mod(name, Object.create(null));
      loaded[name] = m;
      Object.assign(m.d, session.load(`${name}.py`, fs[`${name}.py`]));
      S.L = l;
      return m;
    }
    return fail("ModuleNotFoundError", `No module named '${name}'`, "module");
  };
  const from = (m, name) => (name in m.d ? m.d[name] : fail("ImportError", `cannot import name '${name}' from '${m.name}'`, "attr"));

  const nm = (name) => fail("NameError", `name '${name}' is not defined`, /^(true|false|none|null)$/i.test(name) ? "capital" : name in FR ? "french" : "undefined");
  const FR = { afficher: 1, ecrire: 1, lire: 1, printf: 1, scanf: 1, Print: 1, Input: 1, racine: 1 };
  const ul = (name) => fail("UnboundLocalError", `cannot access local variable '${name}' where it is not associated with a value`, "unbound");

  const cls = (name, bases, fill) => {
    const parents = bases.length ? bases : [T.object];
    if (!parents.every((b) => b instanceof Cls)) fail("TypeError", "bases must be types");
    if (parents.some((b) => b.call && b !== T.object)) fail("NotImplementedError", `inheriting from '${parents[0].name}' is not supported here`);
    const ns = Object.create(null);
    const c = new Cls(name, parents, {});
    c.user = true;
    fill(ns, c);
    c.d = ns;
    return c;
  };
  const deco = (d, f) => {
    if (d && d.setter) return new Wrapped("property", d.setter.f, f);
    return call(d, [f]);
  };
  const setter = (o) => ({ setter: o });

  const raise = (e) => {
    if (e instanceof Cls && e.is(T.BaseException)) e = call(e, []);
    if (!(e instanceof Inst && e.cls.is(T.BaseException))) fail("TypeError", "exceptions must derive from BaseException");
    e.line = S.L;
    throw e;
  };
  const caught = (e) => {
    if (e instanceof Inst) return e;
    if (e instanceof RangeError && /call stack|recursion/i.test(e.message)) return err("RecursionError", "maximum recursion depth exceeded", "recursion");
    throw e;
  };
  const match = (e, type) => {
    const list = type instanceof Tup ? type.a : [type];
    if (!list.every((c) => c instanceof Cls && c.is(T.BaseException))) fail("TypeError", "catching classes that do not inherit from BaseException is not allowed");
    return list.some((c) => e.cls.is(c));
  };
  const deep = () => fail("RecursionError", "maximum recursion depth exceeded", "recursion");

  const brief = (v) => {
    const s = repr(v);
    return s.length > 80 ? `${s.slice(0, 77)}...` : s;
  };
  const view = (v) => {
    const type = v instanceof Cls ? "class" : tn(v);
    if (Array.isArray(v) || v instanceof Tup || v instanceof PSet) {
      const l = Array.isArray(v) ? v : v instanceof Tup ? v.a : [...v];
      return { type, id: v instanceof Tup ? undefined : idOf(v), n: l.length, cells: l.slice(0, MAX_CELLS).map(brief) };
    }
    if (v instanceof Dict) return { type, id: idOf(v), n: v.size, pairs: [...v.m.values()].slice(0, MAX_CELLS).map(([k, x]) => [brief(k), brief(x)]) };
    if (v instanceof Inst && !v.cls.is(T.BaseException)) return { type, id: idOf(v), n: Object.keys(v.d).length, pairs: Object.entries(v.d).slice(0, MAX_CELLS).map(([k, x]) => [k, brief(x)]) };
    return { type, v: brief(v) };
  };
  const hidden = (v) => v === undefined || v instanceof Mod || typeof v === "function" || (v instanceof Cls && v.user);
  const shot = (extra) => {
    if (S.steps.length >= MAX_STEPS) {
      S.cut = true;
      return;
    }
    let size = 0;
    for (const o of S.out) size += o.s.length;
    const frames = S.frames.slice(-24).map((f) => ({ name: f.name, line: f.line, vars: Object.entries(f.get()).filter(([k, v]) => k !== "$_" && !hidden(v)).map(([k, v]) => ({ name: k, ...view(v) })) }));
    S.steps.push({ line: S.L, frames, depth: S.frames.length, out: size, ...extra });
  };
  const enter = (name, get) => {
    S.frames.push({ name, line: S.L, get });
  };
  const leave = () => {
    S.frames.pop();
  };
  const step = (line) => {
    S.L = line;
    const f = S.frames[S.frames.length - 1];
    if (f) f.line = line;
    shot();
  };
  const back = (v) => {
    shot({ ret: brief(v) });
    return v;
  };

  const starArgs = (parts) => {
    const args = [];
    const kw = [];
    for (const [k, v] of parts) {
      if (k === 0) args.push(v);
      else if (k === 1) args.push(...it(v));
      else if (k === 2) for (const [n, x] of v.m.values()) kw.push([n, x]);
      else kw.push([k, v]);
    }
    return [args, kw.length ? kw : null];
  };

  const describe = (e) => {
    if (e instanceof Inst) return { type: e.cls.name, message: str(e), line: e.line ?? S.L, hint: e.hint };
    if (e instanceof RangeError && /call stack|recursion/i.test(e.message)) return { type: "RecursionError", message: "maximum recursion depth exceeded", line: S.L, hint: "recursion" };
    if (e instanceof Fault) return { type: e.type, message: e.message, line: e.line ?? S.L, hint: e.hint };
    return null;
  };

  const hold = (e) => {
    if (e instanceof NeedInput || e instanceof Fault) S.halt = true;
  };
  const openWith = (c) => {
    if (c instanceof Doc) return c;
    if (c instanceof Inst && c.cls.find("__enter__")) return method(c, "__enter__", []);
    return fail("TypeError", `'${tn(c)}' object does not support the context manager protocol`);
  };
  const closeWith = (c) => {
    if (c instanceof Doc) c.open = false;
    else if (!S.halt) method(c, "__exit__", [null, null, null]);
  };

  const R = { hold, openWith, closeWith, Dots: undefined, S, T, B, F, Tup, Dict, PSet, Rng, Slice, Iter, Sup, MAX_DEPTH, tick, add, sub, mul, div, fdiv, mod, pow, OP, aug, neg, un, eq, cmp, lt, contains, same, gi, si, di, ga, sa, da, it, tr, unp, call, K, method, mkf, starArgs, str, fmtv, nm, ul, cls, deco, setter, raise, caught, match, deep, module, from, step, back, enter, leave, len, fail, modules: MODULES, wantInt };
  return { R, S, fs, shot, describe, write };
}
