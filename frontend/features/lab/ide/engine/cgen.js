import { alignOf, arr, HEADERS, ptr, TY, typeName } from "./cparse.js";
import { Fault } from "./stop.js";

const J = JSON.stringify;
const bad = (msg, line, hint) => new Fault("error", msg, line, hint);

const f1 = ["sqrt", "fabs", "sin", "cos", "tan", "asin", "acos", "atan", "exp", "log", "log10", "log2", "floor", "ceil", "round", "trunc", "cbrt", "sinh", "cosh", "tanh"];
const f2 = ["pow", "atan2", "fmod", "hypot", "fmax", "fmin"];
const chars = ["toupper", "tolower", "isdigit", "isalpha", "isalnum", "isspace", "isupper", "islower", "ispunct"];
const S = ptr(TY.char);
const V = ptr(TY.void);
const fn = (ret, params, variadic = false) => ({ k: "func", ret, params, variadic, size: 1 });

export const LIBRARY = {
  ...Object.fromEntries(f1.map((n) => [n, fn(TY.double, [TY.double])])),
  ...Object.fromEntries(f2.map((n) => [n, fn(TY.double, [TY.double, TY.double])])),
  ...Object.fromEntries(chars.map((n) => [n, fn(TY.int, [TY.int])])),
  sqrtf: fn(TY.float, [TY.float]),
  fabsf: fn(TY.float, [TY.float]),
  powf: fn(TY.float, [TY.float, TY.float]),
  printf: fn(TY.int, [S], true),
  scanf: fn(TY.int, [S], true),
  sprintf: fn(TY.int, [S, S], true),
  sscanf: fn(TY.int, [S, S], true),
  puts: fn(TY.int, [S]),
  putchar: fn(TY.int, [TY.int]),
  getchar: fn(TY.int, []),
  getch: fn(TY.int, []),
  gets: fn(S, [S]),
  fgets: fn(S, [S, TY.int, TY.int]),
  fflush: fn(TY.int, [TY.int]),
  malloc: fn(V, [TY.ulong]),
  calloc: fn(V, [TY.ulong, TY.ulong]),
  realloc: fn(V, [V, TY.ulong]),
  free: fn(TY.void, [V]),
  rand: fn(TY.int, []),
  srand: fn(TY.void, [TY.uint]),
  exit: fn(TY.void, [TY.int]),
  abs: fn(TY.int, [TY.int]),
  labs: fn(TY.long, [TY.long]),
  atoi: fn(TY.int, [S]),
  atol: fn(TY.long, [S]),
  atof: fn(TY.double, [S]),
  system: fn(TY.int, [S]),
  Sleep: fn(TY.int, [TY.uint]),
  sleep: fn(TY.int, [TY.uint]),
  setlocale: fn(TY.int, [TY.int, S]),
  assert: fn(TY.void, [TY.int]),
  time: fn(TY.long, [ptr(TY.long)]),
  clock: fn(TY.long, []),
  strlen: fn(TY.ulong, [S]),
  strcpy: fn(S, [S, S]),
  strncpy: fn(S, [S, S, TY.ulong]),
  strcat: fn(S, [S, S]),
  strncat: fn(S, [S, S, TY.ulong]),
  strcmp: fn(TY.int, [S, S]),
  strncmp: fn(TY.int, [S, S, TY.ulong]),
  strchr: fn(S, [S, TY.int]),
  strrchr: fn(S, [S, TY.int]),
  strstr: fn(S, [S, S]),
  memset: fn(V, [V, TY.int, TY.ulong]),
  memcpy: fn(V, [V, V, TY.ulong]),
  memmove: fn(V, [V, V, TY.ulong]),
  qsort: fn(TY.void, [V, TY.ulong, TY.ulong, ptr(fn(TY.int, [V, V]))]),
};

const headerOf = (n) => Object.keys(HEADERS).find((h) => HEADERS[h].includes(n));
const isNum = (t) => t.k === "int" || t.k === "flt";
const isInt = (t) => t.k === "int";
const decay = (t) => (t.k === "arr" ? ptr(t.of) : t.k === "func" ? ptr(t) : t);
const kindOf = (t) => (t.k === "ptr" ? "ptr" : t.k === "flt" ? (t.size === 4 ? "f32" : "f64") : `${t.unsigned ? "u" : "i"}${t.size * 8}`);
const same = (a, b) => {
  if (a === b) return true;
  if (a.k !== b.k) return false;
  if (a.k === "ptr") return same(a.to, b.to);
  if (a.k === "arr") return same(a.of, b.of) && (a.n === b.n || a.n === null || b.n === null);
  if (a.k === "func") return same(a.ret, b.ret) && a.params.length === b.params.length && a.params.every((x, i) => same(x, b.params[i]));
  return a.name !== undefined && a.name === b.name;
};
const promote = (t) => (t.k === "int" && t.rank < 3 ? TY.int : t);
const common = (a, b) => {
  if (a.k === "flt" || b.k === "flt") return a === TY.double || b === TY.double || (a.k === "flt" && b.k === "flt" && a.size + b.size > 8) ? TY.double : TY.float;
  const x = promote(a);
  const y = promote(b);
  if (x === y) return x;
  if (!!x.unsigned === !!y.unsigned) return x.rank > y.rank ? x : y;
  const u = x.unsigned ? x : y;
  const s = x.unsigned ? y : x;
  if (u.rank >= s.rank) return u;
  return s.size > u.size ? s : u;
};

export function generateC(prog, { trace }) {
  const warnings = [];
  const warned = new Set();
  const warn = (line, hint, message) => {
    const k = `${line}${hint}`;
    if (warned.has(k)) return;
    warned.add(k);
    warnings.push({ line, hint, message });
  };
  let uid = 0;
  const globals = new Map();
  const scopes = [globals];
  const init = [];
  const names = [];
  const funcs = [];
  const fnIndex = new Map();
  let cur = null;

  prog.defines.forEach((d) => warn(d.line, "define", `macro '${d.name}' ends with ';' or contains '='`));

  const find = (n) => {
    for (let i = scopes.length - 1; i >= 0; i--) if (scopes[i].has(n)) return scopes[i].get(n);
    return null;
  };
  const constant = (v, t) => (t.big ? `${BigInt(v)}n` : String(Number(v)));

  function conv(e, to, line, why = "assign") {
    const { type: t, code } = e;
    if (to.k === "void") return code;
    if (t.k === "void") throw bad("void value not ignored as it ought to be", line, "voidvalue");
    if (to.k === "struct" || t.k === "struct") {
      if (same(t, to)) return code;
      throw bad(`incompatible types when ${why === "return" ? "returning" : "assigning to"} type '${typeName(to)}' from type '${typeName(t)}'`, line);
    }
    if (to.k === "ptr") {
      if (t.k === "ptr" || t.k === "arr" || t.k === "func") {
        const x = decay(t);
        if (why !== "cast" && !same(x, to) && x.to.k !== "void" && to.to.k !== "void" && !(isInt(x.to) && isInt(to.to) && x.to.size === to.to.size)) warn(line, "ptrtype", `'${typeName(to)}' from incompatible pointer type '${typeName(x)}'`);
        return code;
      }
      if (t.k === "flt") throw bad(`incompatible types: '${typeName(to)}' from '${typeName(t)}'`, line, "ptrtype");
      if (why !== "cast" && !(e.zero === true)) warn(line, "intptr", `makes pointer from integer without a cast`);
      return t.big ? `Number(${code})` : code;
    }
    if (t.k === "ptr" || t.k === "arr" || t.k === "func") {
      if (to.k === "flt") throw bad(`incompatible types: '${typeName(to)}' from '${typeName(decay(t))}'`, line, "ptrtype");
      if (to.bool) return `(${code}?1:0)`;
      if (why !== "cast") warn(line, "ptrint", "makes integer from pointer without a cast");
      return to.big ? `BigInt(${code})` : `(${code}|0)`;
    }
    if (t === to) return code;
    if (to.k === "flt") {
      const n = t.big ? `Number(${code})` : code;
      return to.size === 4 && t !== TY.float ? `Math.fround(${n})` : n;
    }
    if (to.bool) return `(${code}${t.big ? "!==0n" : "!==0"}?1:0)`;
    if (t.k === "flt") {
      const n = to.big ? `f2l(${code})` : `f2i(${code})`;
      return conv({ type: to.big ? TY.long : TY.int, code: n }, to, line, why);
    }
    if (to.big) {
      if (t.big) return !!t.unsigned === !!to.unsigned ? code : `BigInt.as${to.unsigned ? "Uint" : "Int"}N(64,${code})`;
      return to.unsigned && !t.unsigned ? `BigInt.asUintN(64,BigInt(${code}))` : /^\d+$/.test(code) ? `${code}n` : `BigInt(${code})`;
    }
    const n = t.big ? `Number(BigInt.asIntN(32,${code}))` : code;
    if (to.size === 4) return to.unsigned ? (t.unsigned && !t.big ? n : /^\d+$/.test(n) ? n : `(${n}>>>0)`) : t.unsigned && t.size === 4 ? `(${n}|0)` : n;
    if (e.lit !== undefined && !to.unsigned && Number(e.lit) >= -(2 ** (to.size * 8 - 1)) && Number(e.lit) < 2 ** (to.size * 8 - 1)) return n;
    if (to.unsigned) return `(${n}&${2 ** (to.size * 8) - 1})`;
    if (t.size < to.size || (t.size === to.size && !t.unsigned && !t.big)) return n;
    return `(${n}<<${32 - to.size * 8}>>${32 - to.size * 8})`;
  }

  const truth = (e, line) => {
    const t = decay(e.type);
    if (t.k === "void") throw bad("void value not ignored as it ought to be", line, "voidvalue");
    if (t.k === "struct") throw bad("used struct type value where scalar is required", line);
    if (e.bool) return e.raw;
    return `(${e.code}${t.big ? "!==0n" : "!==0"})`;
  };
  const test = (node, line) => {
    if (node.k === "Assign" && node.op === "=" && !node.paren) warn(line, "assigncond", "suggest parentheses around assignment used as truth value");
    if (node.k === "Bin" && ["<", ">", "<=", ">="].includes(node.op) && node.a.k === "Bin" && ["<", ">", "<=", ">="].includes(node.a.op) && !node.a.paren) warn(line, "chain", "comparisons like 'X<=Y<=Z' do not have their mathematical meaning");
    return truth(ex(node), line);
  };
  const flag = (raw) => ({ type: TY.int, code: `(${raw}?1:0)`, bool: true, raw: `(${raw})` });

  const load = (lv) => {
    const { type: t } = lv;
    if (t.k === "arr" || t.k === "struct" || t.k === "func") return { type: t, code: lv.addr, vla: lv.vla, of: lv };
    return { type: t, code: `r.${kindOf(t)}(${lv.addr})`, of: lv };
  };
  const store = (t, addr, code) => (t.k === "struct" ? `copy(${addr},${code},${t.size})` : `w.${kindOf(t)}(${addr},${code})`);

  function lv(node, forAddr = false) {
    const { line } = node;
    switch (node.k) {
      case "Id": {
        const v = find(node.name);
        if (!v) {
          if (LIBRARY[node.name]) throw bad(`'${node.name}' is a function`, line, "callit");
          throw bad(`'${node.name}' undeclared (first use in this function)`, line, node.name === "true" || node.name === "false" || node.name === "bool" ? "bool" : headerConst(node.name) ? "header" : "undeclared");
        }
        if (v.fn) return { type: v.type, addr: String(indexOf(node.name)), fn: true };
        v.used = true;
        if (v.vla) return { type: v.type, addr: v.vla, vla: v.len, name: node.name, var: v };
        return { type: v.type, addr: v.global ? String(v.addr) : `(fp+${v.off})`, name: node.name, var: v };
      }
      case "Deref": {
        const e = ex(node.e);
        const t = decay(e.type);
        if (t.k !== "ptr") throw bad(`invalid type argument of unary '*' (have '${typeName(t)}')`, line, "deref");
        if (t.to.k === "void") throw bad("dereferencing 'void *' pointer", line, "deref");
        return { type: t.to, addr: e.code };
      }
      case "Index": {
        const a = ex(node.a);
        const i = ex(node.i);
        const t = decay(a.type);
        if (t.k !== "ptr") throw bad("subscripted value is neither array nor pointer", line, "subscript");
        if (!isInt(i.type)) throw bad("array subscript is not an integer", line, "floatindex");
        const n = i.type.big ? `Number(${i.code})` : i.code;
        const len = a.type.k === "arr" ? (a.vla ?? a.type.n) : null;
        const k = len === null ? n : `ix(${n},${forAddr ? (typeof len === "number" ? len + 1 : `${len}+1`) : len},${J(node.a.name ?? "array")})`;
        return { type: t.to, addr: `(${a.code}+${k}*${t.to.size})` };
      }
      case "Dot": {
        const e = node.e.k === "Call" || node.e.k === "Assign" || node.e.k === "Cond" ? { type: ex(node.e).type, addr: ex(node.e).code } : lv(node.e);
        if (e.type.k !== "struct") throw bad(`request for member '${node.name}' in something not a structure or union`, line, e.type.k === "ptr" ? "arrow" : "member");
        return field(e.type, e.addr, node.name, line);
      }
      case "Arrow": {
        const e = ex(node.e);
        const t = decay(e.type);
        if (t.k !== "ptr" || t.to.k !== "struct") throw bad(`invalid type argument of '->' (have '${typeName(t)}')`, line, t.k === "struct" ? "dot" : "member");
        return field(t.to, e.code, node.name, line);
      }
      case "Str":
        return { type: arr(TY.char, node.v.length + 1), addr: `s$${stringId(node.v)}` };
      case "Compound": {
        const v = local("(literal)", node.type.k === "arr" && node.type.n === null ? arr(node.type.of, node.init.items.length) : node.type, line, true);
        cur.pre.push(fill(v.type, `(fp+${v.off})`, node.init, line).join(""));
        return { type: v.type, addr: `(fp+${v.off})` };
      }
      default:
        throw bad(forAddr ? "lvalue required as unary '&' operand" : "lvalue required as left operand of assignment", line, "lvalue");
    }
  }
  const headerConst = (n) => ["INT_MAX", "M_PI"].includes(n);
  const field = (t, addr, name, line) => {
    if (!t.fields) throw bad(`invalid use of undefined type '${typeName(t)}'`, line);
    const f = t.fields.find((x) => x.name === name);
    if (!f) throw bad(`'${typeName(t)}' has no member named '${name}'`, line, "member");
    return { type: f.type, addr: `(${addr}+${f.off})`, name };
  };
  const strs = [];
  const stringId = (bytes) => {
    const k = bytes.join();
    let i = strs.indexOf(k);
    if (i < 0) i = strs.push(k) - 1;
    return i;
  };
  const indexOf = (name) => {
    if (!fnIndex.has(name)) fnIndex.set(name, fnIndex.size + 1);
    return fnIndex.get(name);
  };

  const tmp = () => {
    const t = `t${++uid}`;
    cur.temps.push(t);
    return t;
  };

  function arith(op, a, b, line) {
    const ta = decay(a.type);
    const tb = decay(b.type);
    if (ta.k === "ptr" || tb.k === "ptr") {
      if (op === "+" && isInt(ta.k === "ptr" ? tb : ta)) {
        const [p, i] = ta.k === "ptr" ? [a, b] : [b, a];
        const t = decay(p.type);
        return { type: t, code: `(${p.code}+${i.type.big ? `Number(${i.code})` : i.code}*${t.to.size})` };
      }
      if (op === "-" && ta.k === "ptr" && isInt(tb)) return { type: ta, code: `(${a.code}-${tb.big ? `Number(${b.code})` : b.code}*${ta.to.size})` };
      if (op === "-" && ta.k === "ptr" && tb.k === "ptr") return { type: TY.long, code: `BigInt(Math.trunc((${a.code}-${b.code})/${ta.to.size}))` };
      throw bad(`invalid operands to binary ${op} (have '${typeName(ta)}' and '${typeName(tb)}')`, line, "operands");
    }
    if (!isNum(ta) || !isNum(tb)) throw bad(`invalid operands to binary ${op} (have '${typeName(ta)}' and '${typeName(tb)}')`, line, ta.k === "void" || tb.k === "void" ? "voidvalue" : "operands");
    const t = common(ta, tb);
    const x = conv(a, t, line);
    const y = conv(b, t, line);
    if (t.k === "flt") {
      if (!"+-*/".includes(op)) throw bad(`invalid operands to binary ${op} (have '${typeName(ta)}' and '${typeName(tb)}')`, line, op === "%" ? "modfloat" : "operands");
      return { type: t, code: t.size === 4 ? `Math.fround(${x}${op}${y})` : `(${x}${op}${y})` };
    }
    if ((op === "/" || op === "%") && b.lit !== undefined && Number(b.lit) === 0) warn(line, "zero", "division by zero");
    if (t.big) {
      const wrap = t.unsigned ? (c) => `BigInt.asUintN(64,${c})` : (c) => `lov(${c})`;
      if (op === "/") return { type: t, code: `bdiv(${x},${y})`, idiv: true };
      if (op === "%") return { type: t, code: `bmod(${x},${y})` };
      return { type: t, code: wrap(`${x}${op}${y}`) };
    }
    if (t.unsigned) {
      if (op === "/") return { type: t, code: `udiv(${x},${y})`, idiv: true };
      if (op === "%") return { type: t, code: `umod(${x},${y})` };
      return { type: t, code: op === "*" ? `(Math.imul(${x},${y})>>>0)` : `((${x}${op}${y})>>>0)` };
    }
    if (op === "/") return { type: t, code: `idiv(${x},${y})`, idiv: true };
    if (op === "%") return { type: t, code: `imod(${x},${y})` };
    return { type: t, code: op === "*" ? `mul(${x},${y})` : `ov(${x}${op}${y})` };
  }

  function bitwise(op, a, b, line) {
    if (!isInt(a.type) || !isInt(b.type)) throw bad(`invalid operands to binary ${op} (have '${typeName(decay(a.type))}' and '${typeName(decay(b.type))}')`, line, "operands");
    const shift = op === "<<" || op === ">>";
    const t = shift ? promote(a.type) : common(a.type, b.type);
    const x = conv(a, t, line);
    const y = conv(b, shift ? (t.big ? t : TY.int) : t, line);
    if (t.big) return { type: t, code: `BigInt.as${t.unsigned ? "Uint" : "Int"}N(64,${x}${op}${y})` };
    if (shift && t.unsigned && op === ">>") return { type: t, code: `(${x}>>>${y})` };
    return { type: t, code: t.unsigned ? `((${x}${op}${y})>>>0)` : `(${x}${op}${y})` };
  }

  const compute = (op, a, b, line) => (["+", "-", "*", "/", "%"].includes(op) ? arith(op, a, b, line) : bitwise(op, a, b, line));

  function compare(op, a, b, line) {
    const ta = decay(a.type);
    const tb = decay(b.type);
    const js = op === "==" ? "===" : op === "!=" ? "!==" : op;
    if (ta.k === "ptr" || tb.k === "ptr") {
      if (ta.k === "struct" || tb.k === "struct") throw bad(`invalid operands to binary ${op}`, line, "operands");
      const str = (t) => t.k === "ptr" && t.to === TY.char;
      if (str(ta) && str(tb) && (op === "==" || op === "!=")) warn(line, "strcmp", "comparison of strings with == compares addresses");
      else if ((ta.k !== "ptr" && !a.zero) || (tb.k !== "ptr" && !b.zero)) warn(line, "ptrint", "comparison between pointer and integer");
      const n = (e, t) => (t.big ? `Number(${e.code})` : e.code);
      return flag(`${n(a, ta)}${js}${n(b, tb)}`);
    }
    if (!isNum(ta) || !isNum(tb)) throw bad(`invalid operands to binary ${op} (have '${typeName(ta)}' and '${typeName(tb)}')`, line, "operands");
    const t = common(ta, tb);
    return flag(`${conv(a, t, line)}${js}${conv(b, t, line)}`);
  }

  function assignTo(target, value, line) {
    const { type: t } = target;
    if (t.k === "arr") throw bad("assignment to expression with array type", line, t.of === TY.char ? "strcpy" : "arrayassign");
    if (t.k === "func") throw bad("lvalue required as left operand of assignment", line, "lvalue");
    if (target.var?.const) throw bad(`assignment of read-only variable '${target.name}'`, line, "const");
    if (t.k === "flt" && value.idiv) warn(line, "intdiv", "integer division: the decimals are lost");
    return { type: t, code: store(t, target.addr, conv(value, t, line)) };
  }

  function bump(node, post) {
    const { line } = node;
    const target = lv(node.e);
    const { type: t } = target;
    if (target.var?.const) throw bad(`increment of read-only variable '${target.name}'`, line, "const");
    if (!isNum(t) && t.k !== "ptr") throw bad("wrong type argument to increment", line, "lvalue");
    const a = tmp();
    const old = { type: t, code: `r.${kindOf(t)}(${a})` };
    const one = { type: TY.int, code: "1", lit: 1 };
    const op = node.op[0];
    if (!post) return { type: t, code: `(${a}=${target.addr},w.${kindOf(t)}(${a},${conv(arith(op, old, one, line), t, line)}))` };
    const v = tmp();
    return { type: t, code: `(${a}=${target.addr},${v}=${old.code},w.${kindOf(t)}(${a},${conv(arith(op, { type: t, code: v }, one, line), t, line)}),${v})` };
  }

  const FORMAT = /%([-+ 0#]*)(\*|\d+)?(?:\.(\*|\d+)?)?(hh|h|ll|l|z|j|t|L)?([a-zA-Z%])/g;
  function checkPrintf(bytes, args, line) {
    const s = String.fromCharCode(...bytes);
    let k = 0;
    for (const m of s.matchAll(FORMAT)) {
      const c = m[5];
      if (c === "%") continue;
      if (m[2] === "*") k++;
      if (m[3] === "*") k++;
      const a = args[k++];
      if (!a) {
        warn(line, "fmtfew", `format '${m[0]}' expects a matching argument`);
        return;
      }
      const t = decay(a.type);
      const wants = "diuxXoc".includes(c) ? "int" : "fFeEgG".includes(c) ? "flt" : c === "s" ? "str" : c === "p" ? "ptr" : null;
      if (!wants) {
        warn(line, "fmt", `unknown conversion type character '${c}' in format`);
        continue;
      }
      const long = m[4] === "l" || m[4] === "ll" || m[4] === "z";
      const good = wants === "int" ? t.k === "int" && (!!t.big === long || c === "c") : wants === "flt" ? t.k === "flt" : t.k === "ptr" && (wants === "ptr" || t.to.size === 1);
      if (!good) warn(line, "fmt", `format '${m[0]}' expects argument of type '${wants === "int" ? (long ? "long" : "int") : wants === "flt" ? "double" : wants === "str" ? "char *" : "void *"}', but argument has type '${typeName(t)}'`);
    }
    if (k < args.length) warn(line, "fmtmany", "too many arguments for format");
  }
  function checkScanf(bytes, args, line, nodes) {
    const s = String.fromCharCode(...bytes);
    if (/\\n$|\n$|[^\s%] *$/.test(s) && /\s$/.test(s)) warn(line, "scanfend", "the format ends with a space or a line break: scanf waits for one more value");
    let k = 0;
    for (const m of s.matchAll(/%(\*)?(\d+)?(hh|h|ll|l|z|j|L)?([diuxXofFeEgGcs%]|\[\^?\]?[^\]]*\])/g)) {
      const c = m[4][0];
      if (c === "%" || m[1]) continue;
      const a = args[k];
      const node = nodes[k++];
      if (!a) {
        warn(line, "scanfargs", `format '${m[0]}' expects a matching argument`);
        return;
      }
      const t = decay(a.type);
      if (t.k !== "ptr") {
        warn(line, "amp", `format '${m[0]}' expects argument of type '${c === "f" ? (m[3] === "l" ? "double" : "float") : "int"} *', but argument has type '${typeName(t)}'`);
        continue;
      }
      const to = t.to;
      if ((c === "s" || c === "[") && node?.k === "Addr" && to.k === "arr") continue;
      const size = "fFeEgG".includes(c) ? (m[3] === "l" ? 8 : 4) : c === "c" || c === "s" || c === "[" ? 1 : m[3] === "l" || m[3] === "ll" || m[3] === "z" ? 8 : m[3] === "h" ? 2 : m[3] === "hh" ? 1 : 4;
      const kind = "fFeEgG".includes(c) ? "flt" : "int";
      if (to.k !== kind || to.size !== size) warn(line, to === TY.double && kind === "flt" ? "lf" : "scanfmt", `format '${m[0]}' expects argument of type '${kind === "flt" ? (size === 8 ? "double" : "float") : size === 1 ? "char" : size === 8 ? "long" : "int"} *', but argument has type '${typeName(t)}'`);
    }
    if (k < args.length) warn(line, "fmtmany", "too many arguments for format");
  }

  function call(node) {
    const { line } = node;
    let type;
    let head;
    let lib = false;
    const args = node.args.map(ex);
    if (node.f.k === "Id") {
      const v = find(node.f.name);
      if (v?.fn) {
        type = v.type;
        head = `f$${node.f.name}`;
        v.called ??= line;
        if (!v.defined) cur.calls.push([node.f.name, line]);
      } else if (!v) {
        const { name } = node.f;
        if (!LIBRARY[name]) {
          const near = [...globals.keys(), ...Object.keys(LIBRARY)].find((x) => x.toLowerCase() === name.toLowerCase());
          throw bad(`undefined reference to '${name}'`, line, near ? "case" : "undeffn");
        }
        lib = true;
        type = LIBRARY[name];
        head = `LIB.${name}`;
        const h = headerOf(name);
        if (h && !prog.includes.has(h) && !(prog.made && !prog.includes.size)) warn(line, "noheader", `implicit declaration of function '${name}': #include <${h}>`);
        if (name === "gets") warn(line, "gets", "the 'gets' function is dangerous and should not be used");
      }
    }
    if (!type) {
      const f = ex(node.f);
      const t = decay(f.type);
      if (t.k !== "ptr" || t.to.k !== "func") throw bad("called object is not a function or function pointer", line, "callnum");
      type = t.to;
      head = `(FN[${f.code}]??die("Segmentation fault","bad function pointer","null"))`;
    }
    const name = node.f.name ?? "function";
    if (args.length < type.params.length) throw bad(`too few arguments to function '${name}'`, line, "args");
    if (args.length > type.params.length && !type.variadic) throw bad(`too many arguments to function '${name}'`, line, "args");
    const list = args.map((a, i) => {
      if (i < type.params.length) {
        if (type.params[i].k === "flt" && a.idiv) warn(line, "intdiv", "integer division: the decimals are lost");
        return conv(a, type.params[i], line);
      }
      const t = decay(a.type);
      if (t.k === "void") throw bad("void value not ignored as it ought to be", line, "voidvalue");
      return `{c:"${t.k === "flt" ? "f" : t.k === "int" ? "n" : "p"}",v:${a.code}}`;
    });
    if (lib && type.variadic) {
      const at = type.params.length - 1;
      const f = node.args[at];
      if (f.k === "Str") (/scanf$/.test(name) ? checkScanf : checkPrintf)(f.v, args.slice(at + 1), line, node.args.slice(at + 1));
    }
    return { type: type.ret, code: lib ? `${head}(${list.join(",")})` : `call(${[head, ...list].join(",")})` };
  }

  function ex(node) {
    const { line } = node;
    switch (node.k) {
      case "Int": {
        const t = node.l ? (node.u ? TY.ulong : TY.long) : node.v > 2147483647n ? (node.u && node.v <= 4294967295n ? TY.uint : TY.long) : node.u ? TY.uint : TY.int;
        return { type: t, code: constant(node.v, t), lit: node.v, zero: node.v === 0n };
      }
      case "Flt":
        return { type: node.f ? TY.float : TY.double, code: node.f ? String(Math.fround(node.v)) : node.v === Infinity ? "Infinity" : String(node.v) };
      case "Chr":
        return { type: TY.int, code: String(node.v), lit: node.v };
      case "Id":
        if (prog.enums.has(node.name) && !find(node.name)) return { type: TY.int, code: String(prog.enums.get(node.name)), lit: prog.enums.get(node.name) };
        if (LIBRARY[node.name] && !find(node.name)) return { type: LIBRARY[node.name], code: `lib(${J(node.name)})` };
        return load(lv(node));
      case "Str":
      case "Deref":
      case "Index":
      case "Arrow":
      case "Dot":
      case "Compound":
        return load(lv(node));
      case "Addr": {
        const x = lv(node.e, true);
        return { type: ptr(x.type), code: x.addr, of: x };
      }
      case "Call":
        return call(node);
      case "Pre":
        return bump(node, false);
      case "Post":
        return bump(node, true);
      case "Cast": {
        const e = ex(node.e);
        const code = conv(e, node.type, line, "cast");
        return { type: node.type, code, zero: e.zero };
      }
      case "SizeofT":
        return { type: TY.ulong, code: `${node.type.size}n`, lit: node.type.size };
      case "SizeofE": {
        const keep = cur.temps.length;
        const e = ex(node.e);
        cur.temps.length = keep;
        return e.vla ? { type: TY.ulong, code: `BigInt(${e.vla}*${e.type.of.size})` } : { type: TY.ulong, code: `${e.type.size}n`, lit: e.type.size };
      }
      case "Un": {
        const e = ex(node.e);
        if (node.op === "!") return flag(`!${truth(e, line)}`);
        if (!isNum(e.type)) throw bad(`wrong type argument to unary ${node.op}`, line, "operands");
        const t = promote(e.type);
        const x = conv(e, t, line);
        if (node.op === "+") return { type: t, code: x };
        if (node.op === "~") {
          if (t.k === "flt") throw bad("wrong type argument to bit-complement", line, "operands");
          return { type: t, code: t.big ? `BigInt.as${t.unsigned ? "Uint" : "Int"}N(64,~${x})` : t.unsigned ? `(~${x}>>>0)` : `(~${x})` };
        }
        if (t.k === "flt") return { type: t, code: `(-${x})` };
        if (e.lit !== undefined && !t.unsigned) return { type: t, code: Number(e.lit) === 0 ? x : `(-${x})`, lit: -Number(e.lit) };
        return { type: t, code: t.big ? `BigInt.as${t.unsigned ? "Uint" : "Int"}N(64,-${x})` : t.unsigned ? `(-${x}>>>0)` : `ov(0-${x})` };
      }
      case "Bin": {
        const { op } = node;
        if (op === "&&" || op === "||") return flag(`(${test(node.a, line)}${op}${test(node.b, line)})`);
        const a = ex(node.a);
        const b = ex(node.b);
        if (["==", "!=", "<", ">", "<=", ">="].includes(op)) return compare(op, a, b, line);
        return compute(op, a, b, line);
      }
      case "Cond": {
        const c = test(node.c, line);
        const a = ex(node.a);
        const b = ex(node.b);
        const ta = decay(a.type);
        const tb = decay(b.type);
        const t = isNum(ta) && isNum(tb) ? common(ta, tb) : ta.k === "ptr" ? ta : tb.k === "ptr" ? tb : ta;
        if (t.k === "void") return { type: t, code: `(${c}?(${a.code}):(${b.code}))` };
        return { type: t, code: `(${c}?${conv(a, t, line)}:${conv(b, t, line)})` };
      }
      case "Comma": {
        const a = ex(node.a);
        const b = ex(node.b);
        return { ...b, code: `(${a.code},${b.code})`, of: undefined, bool: false, lit: undefined, zero: false };
      }
      case "Assign": {
        const target = lv(node.a);
        if (node.op === "=") return assignTo(target, ex(node.b), line);
        const a = tmp();
        const op = node.op.slice(0, -1);
        const value = compute(op, { type: target.type, code: `r.${kindOf(target.type)}(${a})` }, ex(node.b), line);
        const out = assignTo({ ...target, addr: a }, { ...value, idiv: false }, line);
        return { type: out.type, code: `(${a}=${target.addr},${out.code})` };
      }
      case "Init":
        throw bad("expected expression before '{' token", line, "arrayassign");
      default:
        throw bad("invalid expression", line);
    }
  }

  function local(name, type, line, hidden) {
    const a = Math.max(4, alignOf(type));
    cur.size = Math.ceil(cur.size / a) * a;
    const off = cur.size;
    cur.size += type.size;
    if (type.k === "arr" || type.k === "struct") {
      cur.size = Math.ceil(cur.size / 8) * 8;
      if (type.k === "arr") {
        cur.fences.push([off + type.size, cur.size + 8]);
        cur.size += 8;
      }
    }
    const v = { name, type, off, from: line, to: cur.end };
    if (!hidden) cur.vars.push(v);
    return v;
  }

  function fill(t, addr, node, line) {
    const out = [];
    if (t.k === "arr") {
      if (node.k === "Str" || (node.k === "Init" && node.items.length === 1 && node.items[0].e.k === "Str" && t.of.size === 1)) {
        const s = node.k === "Str" ? node : node.items[0].e;
        if (t.of.size !== 1) throw bad("wide character array initialized from non-wide string", line);
        if (s.v.length > t.n) warn(line, "longstr", "initializer-string for array of 'char' is too long");
        for (let i = 0; i < t.n; i++) out.push(`w.i8(${addr}+${i},${((s.v[i] ?? 0) << 24) >> 24});`);
        return out;
      }
      if (node.k !== "Init") throw bad("invalid initializer", line, "arrayassign");
      let i = 0;
      const seen = new Set();
      for (const { at, e } of node.items) {
        if (at?.index !== undefined) i = at.index;
        if (i >= t.n) {
          warn(line, "excess", "excess elements in array initializer");
          break;
        }
        seen.add(i);
        out.push(...fill(t.of, `${addr}+${i * t.of.size}`, e, line));
        i++;
      }
      if (t.n - seen.size > 32 && t.of.k !== "struct") out.unshift(`LIB.memset(${addr},0,${t.size}n);`);
      else for (let k = 0; k < t.n; k++) if (!seen.has(k)) out.push(...blank(t.of, `${addr}+${k * t.of.size}`));
      return out;
    }
    if (t.k === "struct") {
      if (node.k !== "Init") {
        const e = ex(node);
        out.push(`${store(t, addr, conv(e, t, line))};`);
        return out;
      }
      let i = 0;
      const seen = new Set();
      for (const { at, e } of node.items) {
        if (at?.field) i = t.fields.findIndex((f) => f.name === at.field);
        const f = t.fields[i];
        if (!f) {
          if (at?.field) throw bad(`'${typeName(t)}' has no member named '${at.field}'`, line, "member");
          warn(line, "excess", "excess elements in struct initializer");
          break;
        }
        seen.add(i);
        out.push(...fill(f.type, `${addr}+${f.off}`, e, line));
        i++;
      }
      if (!t.union) t.fields.forEach((f, k) => !seen.has(k) && out.push(...blank(f.type, `${addr}+${f.off}`)));
      return out;
    }
    const e = node.k === "Init" ? node.items[0]?.e : node;
    if (!e) return blank(t, addr);
    const v = ex(e);
    if (t.k === "flt" && v.idiv) warn(line, "intdiv", "integer division: the decimals are lost");
    out.push(`${store(t, addr, conv(v, t, line))};`);
    return out;
  }
  const blank = (t, addr) => {
    if (t.k === "arr") return Array.from({ length: t.n }, (_, i) => blank(t.of, `${addr}+${i * t.of.size}`)).flat();
    if (t.k === "struct") return t.fields.flatMap((f) => blank(f.type, `${addr}+${f.off}`));
    return [`w.${kindOf(t)}(${addr},${t.big ? "0n" : "0"});`];
  };

  const sized = (d) => {
    if (d.type.k === "arr" && d.type.n === null && !d.type.len) {
      if (!d.init) throw bad(`array size missing in '${d.name}'`, d.line, "arraysize");
      const n = d.init.k === "Str" ? d.init.v.length + 1 : d.init.k === "Init" ? (d.init.items.length === 1 && d.init.items[0].e.k === "Str" && d.type.of.size === 1 ? d.init.items[0].e.v.length + 1 : d.init.items.reduce((m, x, i) => Math.max(m, (x.at?.index ?? i) + 1), 0)) : 0;
      return arr(d.type.of, n);
    }
    return d.type;
  };
  const declare = (d, v) => {
    const s = scopes[scopes.length - 1];
    if (s.has(d.name) && !(s === globals && s.get(d.name).fn)) throw bad(`redeclaration of '${d.name}'`, d.line, "redeclare");
    s.set(d.name, { ...v, const: d.const && d.type.k !== "ptr" });
  };

  const mark = (line) => (trace ? `step(${line});` : `S.L=${line};`);
  const seal = (f) => {
    const keep = cur.pre;
    cur.pre = [];
    const code = f();
    const pre = cur.pre.join("");
    cur.pre = keep;
    return pre + code;
  };

  function decl(s) {
    const out = [];
    let touched = false;
    for (const d of s.items) {
      if (d.type.k === "func") {
        if (!globals.has(d.name)) globals.set(d.name, { fn: true, type: d.type });
        continue;
      }
      if (d.type.k === "void") throw bad(`variable or field '${d.name}' declared void`, d.line);
      if (d.type.k === "struct" && !d.type.fields) throw bad(`storage size of '${d.name}' isn't known`, d.line);
      if (d.type.k === "arr" && d.type.n === null && d.type.len) {
        if (d.init) throw bad("variable-sized object may not be initialized", d.line, "vla");
        const n = ex(d.type.len);
        const k = ++uid;
        cur.temps.push(`vp${k}`, `vn${k}`);
        out.push(`vn${k}=${conv(n, TY.int, d.line)};vp${k}=vla(vn${k},${d.type.of.size});`);
        const v = { type: d.type, vla: `vp${k}`, len: `vn${k}` };
        declare(d, v);
        cur.vars.push({ name: d.name, type: { k: "vla", of: d.type.of }, off: 0, from: d.line, to: cur.end, vla: k });
        touched = true;
        continue;
      }
      const type = sized(d);
      if (d.static) {
        const v = global({ ...d, type }, true);
        declare(d, v);
        continue;
      }
      const v = local(d.name, type, d.line);
      v.to = cur.blockEnd;
      if (type.k !== "arr" || !d.init) declare(d, v);
      if (d.init) {
        out.push(...fill(type, `(fp+${v.off})`, d.init, d.line));
        if (type.k === "arr") declare(d, v);
        touched = true;
      } else if (cur.loop) out.push(`wipe(fp+${v.off},${type.size});`);
    }
    return `${touched || trace ? mark(s.line) : ""}${out.join("")}`;
  }

  let dataEnd = 0;
  function global(d, hidden) {
    const type = d.type;
    const id = `d$${++dataEnd}`;
    const v = { type, global: true, addr: id };
    init.push({ id, size: type.size, name: d.name, type, hidden });
    if (d.init) init.push({ code: () => fill(type, id, d.init, d.line).join("") });
    return v;
  }

  const scoped = (end, f) => {
    scopes.push(new Map());
    const keep = cur.blockEnd;
    cur.blockEnd = end ?? keep;
    const out = f();
    cur.blockEnd = keep;
    scopes.pop();
    return out;
  };
  const inLoop = (kind, f) => {
    const keep = [cur.loop, cur.inSwitch];
    if (kind === "switch") cur.inSwitch = true;
    else {
      cur.loop = true;
      cur.inSwitch = false;
    }
    const out = f();
    [cur.loop, cur.inSwitch] = keep;
    return out;
  };
  const lastLine = (s) => (s.end ?? (s.body?.end || (s.k === "If" ? lastLine(s.b ?? s.a) : s.body && !Array.isArray(s.body) ? lastLine(s.body) : s.line)));

  const lonely = (body, line, what) => {
    if (body.k === "Empty") warn(line, "emptybody", `suggest braces around empty body in '${what}' statement`);
  };

  function st(s) {
    switch (s.k) {
      case "Empty":
        return "";
      case "Block":
        return `{${scoped(s.end, () => s.body.map(st).join(""))}}`;
      case "Decl":
        return seal(() => decl(s));
      case "Expr":
        if (s.e.k === "Bin" && s.e.op === "==") warn(s.line, "eqstmt", "statement with no effect: '==' compares, '=' assigns");
        else if (["Id", "Int", "Bin", "Flt"].includes(s.e.k)) warn(s.line, "noeffect", "statement with no effect");
        return `${mark(s.line)}${seal(() => `${ex(s.e).code};`)}`;
      case "If": {
        lonely(s.a, s.line, "if");
        const c = seal(() => `if(${test(s.c, s.line)})`);
        return `${mark(s.line)}${c}{${scoped(null, () => st(s.a))}}${s.b ? `else{${scoped(null, () => st(s.b))}}` : ""}`;
      }
      case "While":
        lonely(s.body, s.line, "while");
        return `for(;;){${mark(s.line)}${seal(() => `if(!${test(s.c, s.line)})break;`)}tick();{${inLoop("loop", () => scoped(lastLine(s), () => st(s.body)))}}}`;
      case "Do":
        return `do{tick();{${inLoop("loop", () => scoped(lastLine(s), () => st(s.body)))}}${""}}while((${trace ? `step(${s.end})` : `S.L=${s.end}`},${test(s.c, s.end)}));`;
      case "For": {
        lonely(s.body, s.line, "for");
        return scoped(lastLine(s), () => {
          const a = s.init ? st(s.init) : "";
          const again = trace && !s.c ? mark(s.line) : "";
          const c = s.c ? seal(() => `if(!${test(s.c, s.line)})break;`) : "";
          const step = s.step ? ex(s.step).code : "";
          const body = inLoop("loop", () => scoped(null, () => st(s.body)));
          const first = s.init && trace ? `if(${"n$"}${++uid})${mark(s.line)}else n$${uid}=1;` : mark(s.line);
          if (s.init && trace) cur.temps.push(`n$${uid}`);
          const reset = s.init && trace ? `n$${uid}=0;` : "";
          return `{${a}${reset}for(;;${step ? `S.L=${s.line},${step}` : ""}){${c || again ? first : ""}${c}tick();{${body}}}}`;
        });
      }
      case "Switch": {
        const e = ex(s.e);
        if (!isInt(e.type)) throw bad("switch quantity not an integer", s.line, "switchtype");
        const t = promote(e.type);
        const body = s.body.k === "Block" ? s.body.body : [s.body];
        const seen = new Set();
        cur.cases.push({ t, seen });
        const code = inLoop("switch", () => scoped(s.body.end, () => body.map(st).join("")));
        cur.cases.pop();
        const start = body.findIndex((x) => x.k === "Case" || x.k === "Default");
        if (start < 0) return `${mark(s.line)}${e.code};`;
        return `${mark(s.line)}switch(${conv(e, t, s.line)}){${code}}`;
      }
      case "Case": {
        const c = cur.cases[cur.cases.length - 1];
        if (!c) throw bad("case label not within a switch statement", s.line);
        if (c.seen.has(s.v)) throw bad("duplicate case value", s.line);
        c.seen.add(s.v);
        return `case ${c.t.big ? `${s.v}n` : s.v}:`;
      }
      case "Default":
        if (!cur.cases.length) throw bad("'default' label not within a switch statement", s.line);
        return "default:";
      case "Break":
        if (!cur.loop && !cur.inSwitch) throw bad("break statement not within loop or switch", s.line, "outside");
        return `${mark(s.line)}break;`;
      case "Continue":
        if (!cur.loop) throw bad("continue statement not within a loop", s.line, "outside");
        return `${mark(s.line)}continue;`;
      case "Return": {
        const t = cur.ret;
        cur.returned = true;
        if (!s.e) {
          if (t.k !== "void") warn(s.line, "noreturn", "'return' with no value, in function returning non-void");
          return `${mark(s.line)}{${leave()}return 0;}`;
        }
        if (t.k === "void") throw bad("'return' with a value, in function returning void", s.line, "voidreturn");
        const e = ex(s.e);
        if (e.of && (e.type.k === "arr" || (s.e.k === "Addr" && e.type.k === "ptr")) && e.of.var && !e.of.var.global) warn(s.line, "retlocal", "function returns address of local variable");
        if (t.k === "flt" && e.idiv) warn(s.line, "intdiv", "integer division: the decimals are lost");
        let code = conv(e, t, s.line, "return");
        if (t.k === "struct") code = `hold(${code},${t.size})`;
        const kind = t.k === "flt" ? "f" : t.k === "int" ? "n" : t.k === "ptr" ? "p" : null;
        return `${mark(s.line)}${seal(() => `{const v=${trace && kind ? `back(${code},"${kind}")` : code};${leave()}return v;}`)}`;
      }
      default:
        throw bad("invalid statement", s.line);
    }
  }
  const leave = () => `${trace ? "leave();" : ""}pop(fp+SZ);`;

  const ends = (s) => {
    if (!s) return false;
    if (s.k === "Return") return true;
    if (s.k === "Block") return s.body.some(ends);
    if (s.k === "If") return ends(s.a) && ends(s.b);
    if (s.k === "While" || s.k === "For") return s.c === null || s.c?.k === "Int";
    if (s.k === "Switch") return s.body.k === "Block" && s.body.body.some((x) => x.k === "Default") && s.body.body.some(ends);
    if (s.k === "Expr") return s.e.k === "Call" && s.e.f.name === "exit";
    return false;
  };

  const newFrame = (over) => ({ size: 0, vars: [], temps: [], fences: [], calls: [], cases: [], pre: [], loop: false, inSwitch: false, end: 0, blockEnd: 0, ...over });

  for (const it of prog.items) {
    if (it.k === "Func") {
      if (LIBRARY[it.name] && prog.includes.has(headerOf(it.name))) warn(it.line, "shadowlib", `'${it.name}' is already a function of <${headerOf(it.name)}>`);
      const old = globals.get(it.name);
      if (old?.defined) throw bad(`redefinition of '${it.name}'`, it.line, "redeclare");
      if (old && !old.fn) throw bad(`'${it.name}' redeclared as different kind of symbol`, it.line, "redeclare");
      if (old && !same(old.type, it.type)) throw bad(`conflicting types for '${it.name}'`, it.line, "proto");
      it.entry = { fn: true, type: it.type };
      if (!old) it.fresh = true;
    }
  }

  const pending = [];
  cur = newFrame();
  for (const it of prog.items) {
    if (it.k === "Decl") {
      cur = newFrame();
      for (const d of it.items) {
        if (d.type.k === "func") {
          const old = globals.get(d.name);
          if (old?.fn && !same(old.type, d.type)) throw bad(`conflicting types for '${d.name}'`, d.line, "proto");
          if (!old) globals.set(d.name, { fn: true, type: d.type });
          continue;
        }
        const type = sized(d);
        if (type.k === "arr" && type.n === null) throw bad(`variably modified '${d.name}' at file scope`, d.line, "vla");
        declare(d, global({ ...d, type }));
      }
      init.filter((x) => x.code && typeof x.code === "function").forEach((x) => (x.code = x.code()));
      continue;
    }
    const entry = globals.get(it.name) ?? { fn: true, type: it.type };
    entry.defined = true;
    entry.type = it.type;
    globals.set(it.name, entry);
    cur = newFrame({ ret: it.type.ret, end: it.body.end, blockEnd: it.body.end });
    const args = [];
    const enter = [];
    const code = scoped(it.body.end, () => {
      it.params.forEach((x, i) => {
        if (!x.name) throw bad("parameter name omitted", it.line, "paramname");
        const v = local(x.name, x.type, it.line);
        declare(x, v);
        args.push(`a${i}`);
        enter.push(`${store(x.type, `fp+${v.off}`, `a${i}`)};`);
      });
      return it.body.body.map(st).join("");
    });
    if (it.type.ret.k !== "void" && it.name !== "main" && !ends(it.body)) warn(it.body.end, "noreturn", "control reaches end of non-void function");
    pending.push(...cur.calls);
    const SZ = Math.ceil(cur.size / 8) * 8 + 8;
    const vars = cur.vars.map((v, i) => ({ ...v, i }));
    funcs.push({ name: it.name, vars });
    const list = trace ? `const vs=V[${funcs.length - 1}].map((v)=>v.vla?{...v,info:()=>({p:eval("vp"+v.vla),n:eval("vn"+v.vla)})}:v);enter(${J(it.name)},fp,vs);` : "";
    const info = trace && vars.some((v) => v.vla) ? `const vs=V[${funcs.length - 1}].map((v)=>v.vla?{...v,info:({${vars.filter((v) => v.vla).map((v) => `${v.vla}:()=>({p:vp${v.vla},n:vn${v.vla}})`).join(",")}})[v.vla]}:v);enter(${J(it.name)},fp,vs);` : trace ? `enter(${J(it.name)},fp,V[${funcs.length - 1}]);` : list;
    const last = it.type.ret.k === "void" || it.name === "main" ? "0" : it.type.ret.big ? "0n" : "0";
    it.js = `function f$${it.name}(${args.join(",")}){const SZ=${SZ};const fp=push(SZ);${cur.temps.length ? `let ${[...new Set(cur.temps)].join(",")};` : ""}${cur.fences.map(([a, b]) => `fence(fp+${a},fp+${b});`).join("")}${enter.join("")}${info}${code}${trace ? mark(it.body.end) : ""}{${leave()}return ${last};}}`;
  }
  for (const [name, line] of pending) if (!globals.get(name)?.defined) throw bad(`undefined reference to '${name}'`, line, "undeffn");

  for (const x of init) if (x.id && !x.hidden) names.push({ id: x.id, name: x.name, type: x.type });
  const code = [
    `"use strict";const {S,r,w,tick,push,pop,fence,wipe,vla,copy,hold,ov,mul,idiv,imod,udiv,umod,bdiv,bmod,lov,f2i,f2l,ix,LIB,FN,step,back,enter,leave,die,alloc,string}=M;`,
    `const call=(f,...a)=>{const l=S.L;const v=f(...a);S.L=l;return v;};const lib=(n)=>{let i=FN.indexOf(LIB[n]);if(i<0)i=FN.push(LIB[n])-1;return i;};`,
    strs.map((k, i) => `const s$${i}=string([${k}]);`).join(""),
    [...fnIndex].map(([n, i]) => `FN[${i}]=${globals.get(n)?.defined ? `f$${n}` : "null"};`).join(""),
    prog.items.filter((x) => x.js).map((x) => x.js).join("\n"),
    "let fp=0;",
    cur && `let ${["t0", ...new Set(init.flatMap((x) => (typeof x.code === "string" ? (x.code.match(/\bt\d+(?==)/g) ?? []) : [])))].join(",")};`,
    init.map((x) => (x.id ? `const ${x.id}=alloc(${x.size});` : "")).join(""),
    init.filter((x) => typeof x.code === "string").map((x) => x.code).join(""),
    init.filter((x) => typeof x.code === "function").map((x) => x.code()).join(""),
    `names([${names.map((n) => n.id).join(",")}]);`,
    `return f$main(${prog.items.find((x) => x.name === "main" && x.k === "Func").params.map((_, i) => (i ? "0" : "1")).join(",")});`,
  ].join("\n");
  return { code, warnings, vars: funcs.map((f) => f.vars), names };
}
