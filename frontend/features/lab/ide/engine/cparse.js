import { Fault } from "./stop.js";

const WORDS = new Set("auto break case char const continue default do double else enum extern float for goto if inline int long register restrict return short signed sizeof static struct switch typedef union unsigned void volatile while _Bool".split(" "));
const OPS = ["<<=", ">>=", "...", "->", "++", "--", "<<", ">>", "<=", ">=", "==", "!=", "&&", "||", "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=", "+", "-", "*", "/", "%", "&", "|", "^", "~", "!", "<", ">", "=", "?", ":", ";", ",", ".", "(", ")", "[", "]", "{", "}"];
const ESC = { n: 10, t: 9, r: 13, 0: 0, "\\": 92, "'": 39, '"': 34, a: 7, b: 8, f: 12, v: 11, "?": 63, e: 27 };

export const HEADERS = {
  "stdio.h": ["printf", "scanf", "puts", "putchar", "getchar", "gets", "fgets", "fflush", "sprintf", "sscanf"],
  "stdlib.h": ["malloc", "calloc", "realloc", "free", "rand", "srand", "exit", "abs", "labs", "atoi", "atof", "atol", "system", "qsort"],
  "math.h": ["sqrt", "pow", "fabs", "sin", "cos", "tan", "asin", "acos", "atan", "atan2", "exp", "log", "log10", "log2", "floor", "ceil", "round", "trunc", "fmod", "hypot", "cbrt", "sinh", "cosh", "tanh", "fmax", "fmin", "sqrtf", "powf", "fabsf"],
  "string.h": ["strlen", "strcpy", "strncpy", "strcat", "strncat", "strcmp", "strncmp", "strchr", "strrchr", "strstr", "memset", "memcpy", "memmove"],
  "ctype.h": ["toupper", "tolower", "isdigit", "isalpha", "isalnum", "isspace", "isupper", "islower", "ispunct"],
  "time.h": ["time", "clock"],
  "stdbool.h": [],
  "limits.h": [],
  "float.h": [],
  "stddef.h": [],
  "stdint.h": [],
  "assert.h": ["assert"],
  "windows.h": ["Sleep"],
  "unistd.h": ["sleep"],
  "conio.h": ["getch"],
  "locale.h": ["setlocale"],
};

const CONSTANTS = { NULL: "((void*)0)", EXIT_SUCCESS: "0", EXIT_FAILURE: "1", RAND_MAX: "2147483647", INT_MAX: "2147483647", INT_MIN: "(-2147483647-1)", UINT_MAX: "4294967295u", LONG_MAX: "9223372036854775807L", LONG_MIN: "(-9223372036854775807L-1)", LLONG_MAX: "9223372036854775807LL", LLONG_MIN: "(-9223372036854775807LL-1)", CHAR_MAX: "127", CHAR_MIN: "(-128)", SHRT_MAX: "32767", SHRT_MIN: "(-32768)", FLT_MAX: "3.402823466e+38F", DBL_MAX: "1.7976931348623157e+308", DBL_EPSILON: "2.2204460492503131e-16", FLT_EPSILON: "1.192092896e-07F", M_PI: "3.14159265358979323846", M_E: "2.7182818284590452354", EOF: "(-1)", CLOCKS_PER_SEC: "1000000", stdin: "0", stdout: "0", LC_ALL: "0" };

const bad = (msg, line, hint) => new Fault("error", msg, line, hint);

const utf8 = new TextEncoder();

export function lexC(src, base = 1) {
  const text = src.replace(/\r\n?/g, "\n");
  const out = [];
  let line = base;
  let i = 0;
  let start = true;
  const escape = (j) => {
    const c = text[j];
    if (c === "x") {
      const m = /^[0-9a-fA-F]{1,2}/.exec(text.slice(j + 1));
      if (!m) throw bad("\\x used with no following hex digits", line);
      return [parseInt(m[0], 16), j + 1 + m[0].length];
    }
    const oct = /^[0-7]{1,3}/.exec(text.slice(j, j + 3));
    if (oct) return [parseInt(oct[0], 8) & 255, j + oct[0].length];
    if (c in ESC) return [ESC[c], j + 1];
    return [text.codePointAt(j), j + 1];
  };
  while (i < text.length) {
    const c = text[i];
    if (c === "\n") {
      line++;
      i++;
      start = true;
      out.push({ t: "nl", line: line - 1 });
      continue;
    }
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    if (text.startsWith("//", i)) {
      while (i < text.length && text[i] !== "\n") i++;
      continue;
    }
    if (text.startsWith("/*", i)) {
      const end = text.indexOf("*/", i + 2);
      if (end < 0) throw bad("unterminated comment", line, "comment");
      for (; i < end + 2; i++) if (text[i] === "\n") line++;
      continue;
    }
    if (c === "\\" && text[i + 1] === "\n") {
      i += 2;
      line++;
      continue;
    }
    if (c === "#" && start) {
      out.push({ t: "#", line });
      i++;
      start = false;
      continue;
    }
    start = false;
    if (c === '"') {
      const bytes = [];
      let j = i + 1;
      for (;;) {
        if (j >= text.length || text[j] === "\n") throw bad('missing terminating " character', line, "quote");
        if (text[j] === '"') break;
        if (text[j] === "\\") {
          const [v, k] = escape(j + 1);
          bytes.push(v & 255);
          j = k;
        } else {
          const ch = String.fromCodePoint(text.codePointAt(j));
          bytes.push(...utf8.encode(ch));
          j += ch.length;
        }
      }
      out.push({ t: "str", v: bytes, raw: text.slice(i + 1, j), line });
      i = j + 1;
      continue;
    }
    if (c === "'") {
      let j = i + 1;
      let v;
      if (text[j] === "'" || text[j] === "\n" || j >= text.length) throw bad("empty character constant", line, "quote");
      if (text[j] === "\\") [v, j] = escape(j + 1);
      else {
        v = text.codePointAt(j);
        j += String.fromCodePoint(v).length;
      }
      if (text[j] !== "'") {
        const close = text.slice(j, j + 40).search(/'/);
        if (close >= 0 && !text.slice(j, j + close).includes("\n")) throw bad("multi-character character constant", line, "charstring");
        throw bad("missing terminating ' character", line, "quote");
      }
      out.push({ t: "chr", v: (v << 24) >> 24, line });
      i = j + 1;
      continue;
    }
    const num = /^(0[xX][\da-fA-F]+|0[bB][01]+|(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)([uUlLfF]*)/.exec(text.slice(i, i + 200));
    if (num && (/\d/.test(c) || (c === "." && /\d/.test(text[i + 1] ?? "")))) {
      const [all, body, suffix] = num;
      if (/[\p{L}_\d]/u.test(text[i + all.length] ?? "")) throw bad(`invalid suffix "${/^[\p{L}_\d]+/u.exec(text.slice(i + all.length))[0]}" on integer constant`, line, "name");
      const real = !/^0[xXbB]/.test(body) && /[.eE]/.test(body);
      if (real) out.push({ t: "flt", v: Number(body), f: /f/i.test(suffix), line });
      else out.push({ t: "int", v: /^0[0-7]+$/.test(body) ? BigInt(`0o${body.slice(1)}`) : BigInt(body), u: /u/i.test(suffix), l: /l/i.test(suffix), line });
      i += all.length;
      continue;
    }
    const name = /^[A-Za-z_][A-Za-z_0-9]*/.exec(text.slice(i, i + 300));
    if (name) {
      out.push({ t: "id", v: name[0], line });
      i += name[0].length;
      continue;
    }
    const op = OPS.find((o) => text.startsWith(o, i));
    if (!op) throw bad(/\p{L}/u.test(c) ? `stray '${c}' in program` : `stray '${c}' in program`, line, /\p{L}/u.test(c) ? "accent" : /[“”‘’«»]/.test(c) ? "smartquote" : undefined);
    out.push({ t: "op", v: op, line });
    i += op.length;
  }
  out.push({ t: "nl", line });
  return out;
}

export function preprocess(src) {
  const raw = lexC(src);
  const macros = new Map(Object.entries(CONSTANTS).map(([k, v]) => [k, { body: lexC(v).filter((t) => t.t !== "nl") }]));
  const includes = new Set();
  const out = [];
  const conds = [];
  const live = () => conds.every(Boolean);
  const expand = (list, line, hide = new Set()) => {
    const res = [];
    for (let i = 0; i < list.length; i++) {
      const k = list[i];
      const m = k.t === "id" && !hide.has(k.v) ? macros.get(k.v) : null;
      if (!m) {
        res.push(k);
        continue;
      }
      const inner = new Set(hide).add(k.v);
      if (!m.params) {
        res.push(...expand(m.body.map((b) => ({ ...b, line: k.line })), line, inner));
        continue;
      }
      if (list[i + 1]?.v !== "(") {
        res.push(k);
        continue;
      }
      const args = [[]];
      let depth = 0;
      let j = i + 1;
      for (; j < list.length; j++) {
        const x = list[j];
        if (x.v === "(" && x.t === "op") {
          if (depth++) args[args.length - 1].push(x);
        } else if (x.v === ")" && x.t === "op") {
          if (!--depth) break;
          args[args.length - 1].push(x);
        } else if (x.v === "," && depth === 1) args.push([]);
        else args[args.length - 1].push(x);
      }
      if (j >= list.length) throw bad(`unterminated argument list invoking macro "${k.v}"`, k.line, "bracket");
      const body = m.body.flatMap((b) => (b.t === "id" && m.params.includes(b.v) ? (args[m.params.indexOf(b.v)] ?? []) : [{ ...b, line: k.line }]));
      res.push(...expand(body, line, inner));
      i = j;
    }
    return res;
  };
  let buffer = [];
  const flush = () => {
    out.push(...expand(buffer));
    buffer = [];
  };
  for (let i = 0; i < raw.length; i++) {
    const k = raw[i];
    if (k.t === "nl") continue;
    if (k.t !== "#") {
      if (live()) buffer.push(k);
      continue;
    }
    flush();
    const row = [];
    for (i++; raw[i].t !== "nl"; i++) row.push(raw[i]);
    const [d, ...rest] = row;
    if (!d) continue;
    if (d.v === "ifdef" || d.v === "ifndef") conds.push(macros.has(rest[0]?.v) === (d.v === "ifdef"));
    else if (d.v === "else") conds.push(!conds.pop());
    else if (d.v === "endif") conds.pop();
    else if (!live()) continue;
    else if (d.v === "include") {
      const name = rest[0]?.t === "str" ? rest[0].raw : rest.slice(1, -1).map((x) => x.v).join("");
      if (!rest.length || (rest[0].v !== "<" && rest[0].t !== "str") || (rest[0].v === "<" && rest[rest.length - 1].v !== ">")) throw bad("#include expects \"FILENAME\" or <FILENAME>", d.line, "include");
      if (!HEADERS[name]) throw bad(`${name}: No such file or directory`, d.line, "header");
      includes.add(name);
    } else if (d.v === "define") {
      const [n, ...body] = rest;
      if (n?.t !== "id") throw bad("macro names must be identifiers", d.line, "define");
      const line = src.split("\n")[d.line - 1] ?? "";
      const fn = new RegExp(`${n.v}\\(`).test(line) && body[0]?.v === "(";
      if (fn) {
        const end = body.findIndex((x) => x.v === ")");
        macros.set(n.v, { params: body.slice(1, end).filter((x) => x.t === "id").map((x) => x.v), body: body.slice(end + 1) });
      } else macros.set(n.v, { body, line: d.line, semi: body[body.length - 1]?.v === ";", eq: body[0]?.v === "=" });
    } else if (d.v === "undef") macros.delete(rest[0]?.v);
    else if (d.v !== "pragma") throw bad(`invalid preprocessing directive #${d.v}`, d.line, "include");
  }
  flush();
  return { toks: out, includes, defines: [...macros].filter(([, m]) => m.semi || m.eq).map(([name, m]) => ({ name, line: m.line })) };
}

const prim = (name, size, extra) => ({ k: "int", name, size, ...extra });
export const TY = {
  void: { k: "void", name: "void", size: 1 },
  bool: prim("bool", 1, { unsigned: true, rank: 0, bool: true }),
  char: prim("char", 1, { rank: 1 }),
  uchar: prim("unsigned char", 1, { rank: 1, unsigned: true }),
  short: prim("short", 2, { rank: 2 }),
  ushort: prim("unsigned short", 2, { rank: 2, unsigned: true }),
  int: prim("int", 4, { rank: 3 }),
  uint: prim("unsigned int", 4, { rank: 3, unsigned: true }),
  long: prim("long", 8, { rank: 4, big: true }),
  ulong: prim("unsigned long", 8, { rank: 4, big: true, unsigned: true }),
  llong: prim("long long", 8, { rank: 5, big: true }),
  ullong: prim("unsigned long long", 8, { rank: 5, big: true, unsigned: true }),
  float: { k: "flt", name: "float", size: 4 },
  double: { k: "flt", name: "double", size: 8 },
};
export const ptr = (to) => ({ k: "ptr", to, size: 8 });
export const arr = (of, n, len) => ({ k: "arr", of, n, len, size: n === null ? 0 : n * of.size });
export const alignOf = (t) => (t.k === "arr" ? alignOf(t.of) : t.k === "struct" ? t.align : t.size);

export function typeName(t) {
  if (t.k === "ptr") return t.to.k === "func" ? `${typeName(t.to.ret)} (*)(${t.to.params.map(typeName).join(", ")})` : `${typeName(t.to)} *`.replace("* *", "**");
  if (t.k === "arr") {
    let s = "";
    let x = t;
    for (; x.k === "arr"; x = x.of) s += `[${x.n ?? ""}]`;
    return typeName(x) + s;
  }
  if (t.k === "struct") return t.alias ?? `${t.union ? "union" : "struct"} ${t.tag ?? ""}`.trim();
  if (t.k === "func") return `${typeName(t.ret)} (${t.params.map(typeName).join(", ")})`;
  return t.name;
}

const LEVELS = [["||"], ["&&"], ["|"], ["^"], ["&"], ["==", "!="], ["<", ">", "<=", ">="], ["<<", ">>"], ["+", "-"], ["*", "/", "%"]];
const ASSIGN = new Set(["=", "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=", "<<=", ">>="]);

export function parseC(src) {
  const { toks, includes, defines } = preprocess(src);
  const lastLine = toks.length ? toks[toks.length - 1].line : 1;
  toks.push({ t: "end", v: "", line: lastLine });
  let p = 0;
  const typedefs = [new Map([["size_t", TY.ulong], ["int8_t", TY.char], ["uint8_t", TY.uchar], ["int16_t", TY.short], ["uint16_t", TY.ushort], ["int32_t", TY.int], ["uint32_t", TY.uint], ["int64_t", TY.long], ["uint64_t", TY.ulong], ["time_t", TY.long], ["clock_t", TY.long], ["ptrdiff_t", TY.long]])];
  if (includes.has("stdbool.h")) typedefs[0].set("bool", TY.bool);
  const tags = new Map();
  const enums = new Map(includes.has("stdbool.h") ? [["true", 1], ["false", 0]] : []);
  const peek = (n = 0) => toks[Math.min(p + n, toks.length - 1)];
  const at = (v) => peek().v === v && (peek().t === "op" || peek().t === "id");
  const take = (v) => (at(v) ? toks[p++] : null);
  const before = () => toks[Math.max(0, p - 1)];
  const shown = () => (peek().t === "end" ? "end of input" : peek().t === "str" ? "string constant" : peek().t === "int" || peek().t === "flt" ? "numeric constant" : `'${peek().t === "chr" ? String.fromCharCode(peek().v) : peek().v}'`);
  const need = (v) => {
    if (at(v)) return toks[p++];
    if (v === ";") throw bad(`expected ';' before ${shown()}`, before().line, "semicolon");
    if (v === "}" && peek().t === "end") throw bad("expected declaration or statement at end of input", lastLine, "brace");
    throw bad(`expected '${v}' before ${shown()}`, v === ")" || v === "]" ? before().line : peek().line, v === ")" || v === "]" ? "bracket" : v === "{" ? "brace" : v === "(" ? "paren" : undefined);
  };
  const ident = () => {
    if (peek().t === "id" && !WORDS.has(peek().v)) return toks[p++].v;
    throw bad(`expected identifier before ${shown()}`, peek().line, WORDS.has(peek().v) ? "reserved" : undefined);
  };
  const typedefOf = (n) => {
    for (let i = typedefs.length - 1; i >= 0; i--) if (typedefs[i].has(n)) return typedefs[i].get(n);
    return null;
  };
  const TYPE_WORDS = new Set("void char short int long float double signed unsigned _Bool struct union enum const volatile static register extern auto inline restrict".split(" "));
  const isType = (k = peek()) => k.t === "id" && (TYPE_WORDS.has(k.v) || !!typedefOf(k.v));

  function constant(e) {
    const v = fold(e);
    if (v === null) return null;
    return Number(v);
  }
  function fold(e) {
    switch (e.k) {
      case "Int":
        return e.v;
      case "Chr":
        return BigInt(e.v);
      case "Id":
        return enums.has(e.name) ? BigInt(enums.get(e.name)) : null;
      case "Un": {
        const v = fold(e.e);
        if (v === null) return null;
        return e.op === "-" ? -v : e.op === "+" ? v : e.op === "~" ? ~v : e.op === "!" ? (v === 0n ? 1n : 0n) : null;
      }
      case "Cast":
        return e.type.k === "int" ? fold(e.e) : null;
      case "SizeofT":
        return BigInt(e.type.size);
      case "Bin": {
        const a = fold(e.a);
        const b = fold(e.b);
        if (a === null || b === null) return null;
        switch (e.op) {
          case "+":
            return a + b;
          case "-":
            return a - b;
          case "*":
            return a * b;
          case "/":
            return b === 0n ? null : a / b;
          case "%":
            return b === 0n ? null : a % b;
          case "<<":
            return a << b;
          case ">>":
            return a >> b;
          case "|":
            return a | b;
          case "&":
            return a & b;
          default:
            return null;
        }
      }
      default:
        return null;
    }
  }

  function specifiers() {
    const line = peek().line;
    const words = [];
    const flags = {};
    let type = null;
    while (peek().t === "id") {
      const { v } = peek();
      if (["const", "volatile", "register", "extern", "auto", "inline", "restrict", "static", "typedef"].includes(v)) {
        flags[v] = true;
        p++;
      } else if (["void", "char", "short", "int", "long", "float", "double", "signed", "unsigned", "_Bool"].includes(v)) {
        words.push(v);
        p++;
      } else if (v === "struct" || v === "union") {
        p++;
        type = structure(v === "union");
      } else if (v === "enum") {
        p++;
        if (peek().t === "id") p++;
        if (take("{")) {
          let n = 0;
          while (!at("}")) {
            const name = ident();
            if (take("=")) n = constant(conditional()) ?? 0;
            enums.set(name, n++);
            if (!take(",")) break;
          }
          need("}");
        }
        type = TY.int;
      } else if (!type && !words.length && typedefOf(v)) {
        type = typedefOf(v);
        p++;
      } else break;
    }
    if (words.length) {
      const count = (w) => words.filter((x) => x === w).length;
      const u = count("unsigned") > 0;
      const l = count("long");
      if (count("void")) type = TY.void;
      else if (count("_Bool")) type = TY.bool;
      else if (count("char")) type = u ? TY.uchar : TY.char;
      else if (count("float")) type = TY.float;
      else if (count("double")) type = TY.double;
      else if (count("short")) type = u ? TY.ushort : TY.short;
      else if (l >= 2) type = u ? TY.ullong : TY.llong;
      else if (l === 1) type = u ? TY.ulong : TY.long;
      else type = u ? TY.uint : TY.int;
    }
    if (!type) throw bad(peek().t === "id" ? `unknown type name '${peek().v}'` : `expected declaration before ${shown()}`, line, peek().v === "bool" ? "bool" : peek().v === "string" || peek().v === "String" ? "cstring" : "type");
    return { type, flags, line };
  }

  function structure(union) {
    const line = peek().line;
    const tag = peek().t === "id" ? toks[p++].v : null;
    let s = tag ? tags.get(tag) : null;
    if (!s) {
      s = { k: "struct", tag, union, fields: null, size: 0, align: 1 };
      if (tag) tags.set(tag, s);
    }
    if (take("{")) {
      if (s.fields) throw bad(`redefinition of 'struct ${tag}'`, line);
      const fields = [];
      let off = 0;
      while (!at("}")) {
        if (peek().t === "end") need("}");
        const { type } = specifiers();
        do {
          const d = declarator(type);
          if (d.type.k === "struct" && !d.type.fields) throw bad(`field '${d.name}' has incomplete type`, d.line);
          const a = alignOf(d.type);
          s.align = Math.max(s.align, a);
          const o = union ? 0 : Math.ceil(off / a) * a;
          fields.push({ name: d.name, type: d.type, off: o });
          off = union ? Math.max(off, d.type.size) : o + d.type.size;
        } while (take(","));
        need(";");
      }
      need("}");
      s.fields = fields;
      s.size = Math.ceil(off / s.align) * s.align;
    }
    return s;
  }

  function declarator(base, abstract) {
    let type = base;
    while (take("*")) {
      type = ptr(type);
      while (take("const") || take("restrict") || take("volatile"));
    }
    let name = null;
    let { line } = peek();
    let inner = null;
    if (at("(") && (peek(1).v === "*" || (!abstract && peek(1).t === "id" && !isType(peek(1))))) {
      p++;
      const from = p;
      declarator(TY.int, abstract);
      need(")");
      inner = from;
    } else if (peek().t === "id" && !WORDS.has(peek().v)) {
      line = peek().line;
      name = toks[p++].v;
    } else if (!abstract) throw bad(peek().t === "id" ? `'${peek().v}' is a reserved word, it cannot be a name` : `expected identifier or '(' before ${shown()}`, peek().line, WORDS.has(peek().v) ? "reserved" : "name");
    let params = null;
    if (take("(")) {
      const list = params = [];
      let variadic = false;
      if (at("void") && peek(1).v === ")") p++;
      else
        while (!at(")")) {
          if (take("...")) {
            variadic = true;
            break;
          }
          if (!isType()) throw bad(peek().t === "id" ? `unknown type name '${peek().v}'` : `expected declaration specifiers before ${shown()}`, peek().line, "paramtype");
          const s = specifiers();
          const d = declarator(s.type, true);
          list.push({ name: d.name, type: d.type.k === "arr" ? ptr(d.type.of) : d.type.k === "func" ? ptr(d.type) : d.type, line: d.line });
          if (!take(",")) break;
        }
      need(")");
      type = { k: "func", ret: type, params: list.map((x) => x.type), variadic, size: 1 };
    } else {
      const dims = [];
      while (take("[")) {
        if (at("]")) dims.push(null);
        else dims.push(assignment());
        need("]");
      }
      for (const d of dims.reverse()) {
        if (type.k === "func") throw bad("array of functions", line);
        if (d === null) type = arr(type, null);
        else {
          const n = constant(d);
          if (n !== null && n < 0) throw bad(`size of array '${name}' is negative`, line);
          type = arr(type, n, n === null ? d : undefined);
        }
      }
    }
    if (inner !== null) {
      const keep = p;
      p = inner;
      const d = declarator(type, abstract);
      p = keep;
      return d;
    }
    return { name, type, params, line };
  }

  const typeOnly = () => {
    const { type } = specifiers();
    return declarator(type, true).type;
  };

  function primary() {
    const k = peek();
    const { line } = k;
    if (k.t === "int") {
      p++;
      return { k: "Int", v: k.v, u: k.u, l: k.l, line };
    }
    if (k.t === "flt") {
      p++;
      return { k: "Flt", v: k.v, f: k.f, line };
    }
    if (k.t === "chr") {
      p++;
      return { k: "Chr", v: k.v, line };
    }
    if (k.t === "str") {
      const bytes = [];
      while (peek().t === "str") for (const b of toks[p++].v) bytes.push(b);
      return { k: "Str", v: bytes, line };
    }
    if (take("(")) {
      const e = expression();
      need(")");
      return { ...e, paren: true };
    }
    if (k.t === "id" && !WORDS.has(k.v)) {
      p++;
      return { k: "Id", name: k.v, line };
    }
    if (k.t === "end") throw bad("expected expression at end of input", line, "brace");
    throw bad(`expected expression before ${shown()}`, line, k.v === "else" ? "strayelse" : isType(k) ? "typeinexpr" : undefined);
  }

  function postfix() {
    let e = primary();
    for (;;) {
      const { line } = peek();
      if (take("[")) {
        const i = expression();
        need("]");
        e = { k: "Index", a: e, i, line };
      } else if (take("(")) {
        const args = [];
        while (!at(")")) {
          args.push(assignment());
          if (!take(",")) break;
        }
        need(")");
        e = { k: "Call", f: e, args, line };
      } else if (take(".")) e = { k: "Dot", e, name: ident(), line };
      else if (take("->")) e = { k: "Arrow", e, name: ident(), line };
      else if (at("++") || at("--")) e = { k: "Post", op: toks[p++].v, e, line };
      else return e;
    }
  }

  function unary() {
    const { line } = peek();
    if (at("++") || at("--")) {
      const op = toks[p++].v;
      return { k: "Pre", op, e: unary(), line };
    }
    for (const op of ["-", "+", "!", "~", "*", "&"]) {
      if (at(op)) {
        p++;
        return { k: op === "*" ? "Deref" : op === "&" ? "Addr" : "Un", op, e: unary(), line };
      }
    }
    if (take("sizeof")) {
      if (at("(") && isType(peek(1))) {
        p++;
        const type = typeOnly();
        need(")");
        return { k: "SizeofT", type, line };
      }
      return { k: "SizeofE", e: unary(), line };
    }
    if (at("(") && isType(peek(1))) {
      p++;
      const type = typeOnly();
      need(")");
      if (at("{")) return { k: "Compound", type, init: initializer(), line };
      return { k: "Cast", type, e: unary(), line };
    }
    return postfix();
  }

  function binary(level) {
    if (level === LEVELS.length) return unary();
    let a = binary(level + 1);
    while (peek().t === "op" && LEVELS[level].includes(peek().v)) {
      const { v: op, line } = toks[p++];
      a = { k: "Bin", op, a, b: binary(level + 1), line };
    }
    return a;
  }

  function conditional() {
    const c = binary(0);
    const { line } = peek();
    if (!take("?")) return c;
    const a = expression();
    need(":");
    return { k: "Cond", c, a, b: conditional(), line };
  }

  function assignment() {
    const a = conditional();
    if (peek().t === "op" && ASSIGN.has(peek().v)) {
      const { v: op, line } = toks[p++];
      return { k: "Assign", op, a, b: assignment(), line };
    }
    return a;
  }

  function expression() {
    let e = assignment();
    while (at(",")) {
      const { line } = toks[p++];
      e = { k: "Comma", a: e, b: assignment(), line };
    }
    return e;
  }

  function initializer() {
    const { line } = peek();
    if (!take("{")) return assignment();
    const items = [];
    while (!at("}")) {
      let at0 = null;
      if (take(".")) {
        at0 = { field: ident() };
        need("=");
      } else if (at("[")) {
        p++;
        at0 = { index: constant(conditional()) };
        need("]");
        need("=");
      }
      items.push({ at: at0, e: initializer() });
      if (!take(",")) break;
    }
    need("}");
    return { k: "Init", items, line };
  }

  function declaration(s) {
    const items = [];
    if (at(";")) {
      p++;
      return { k: "Decl", items, line: s.line };
    }
    for (;;) {
      const d = declarator(s.type);
      if (s.flags.typedef) {
        typedefs[typedefs.length - 1].set(d.name, d.type);
        if (d.type.k === "struct" && !d.type.alias) d.type.alias = d.name;
      } else {
        const init = take("=") ? initializer() : null;
        items.push({ ...d, init, static: s.flags.static, const: s.flags.const });
      }
      if (!take(",")) break;
    }
    need(";");
    return { k: "Decl", items, line: s.line };
  }

  function block() {
    const { line } = need("{");
    typedefs.push(new Map());
    const body = [];
    while (!at("}")) {
      if (peek().t === "end") need("}");
      body.push(statement());
    }
    const end = need("}").line;
    typedefs.pop();
    return { k: "Block", body, line, end };
  }

  function statement() {
    const { line } = peek();
    if (at("{")) return block();
    if (take(";")) return { k: "Empty", line };
    if (take("if")) {
      need("(");
      const c = expression();
      need(")");
      const a = statement();
      const b = take("else") ? statement() : null;
      return { k: "If", c, a, b, line };
    }
    if (take("while")) {
      need("(");
      const c = expression();
      need(")");
      return { k: "While", c, body: statement(), line };
    }
    if (take("do")) {
      const body = statement();
      const l = peek().line;
      if (!take("while")) throw bad(`expected 'while' before ${shown()}`, l, "dowhile");
      need("(");
      const c = expression();
      need(")");
      need(";");
      return { k: "Do", body, c, line, end: l };
    }
    if (take("for")) {
      need("(");
      let init = null;
      if (isType()) init = declaration(specifiers());
      else if (!take(";")) {
        init = { k: "Expr", e: expression(), line };
        if (at(",") || at(")")) throw bad(`expected ';' before ${shown()}`, line, "forsemi");
        need(";");
      }
      const c = at(";") ? null : expression();
      if (!at(";")) throw bad(`expected ';' before ${shown()}`, line, "forsemi");
      p++;
      const step = at(")") ? null : expression();
      need(")");
      return { k: "For", init, c, step, body: statement(), line };
    }
    if (take("switch")) {
      need("(");
      const e = expression();
      need(")");
      return { k: "Switch", e, body: statement(), line };
    }
    if (take("case")) {
      const e = conditional();
      const v = fold(e);
      if (v === null) throw bad("case label does not reduce to an integer constant", line, "case");
      need(":");
      return { k: "Case", v, line };
    }
    if (at("default") && peek(1).v === ":") {
      p += 2;
      return { k: "Default", line };
    }
    if (take("return")) {
      const e = at(";") ? null : expression();
      need(";");
      return { k: "Return", e, line };
    }
    if (take("break")) {
      need(";");
      return { k: "Break", line };
    }
    if (take("continue")) {
      need(";");
      return { k: "Continue", line };
    }
    if (at("goto")) throw bad("goto is not supported here", line);
    if (at("else")) throw bad("'else' without a previous 'if'", line, "strayelse");
    if (isType() || at("typedef")) return declaration(specifiers());
    if (peek().t === "id" && peek(1).t === "id" && !WORDS.has(peek(1).v)) throw bad(`unknown type name '${peek().v}'`, line, peek().v === "bool" ? "bool" : peek().v === "string" || peek().v === "String" ? "cstring" : "type");
    const e = expression();
    need(";");
    return { k: "Expr", e, line };
  }

  const items = [];
  const script = [];
  while (peek().t !== "end") {
    if (take(";")) continue;
    const from = p;
    if (!isType() && !at("typedef")) {
      if (peek().t === "id" && peek(1).v === "(" && !["if", "while", "for", "switch", "return", "do"].includes(peek().v)) {
        let depth = 0;
        let j = p + 1;
        for (; j < toks.length; j++) {
          if (toks[j].v === "(" && toks[j].t === "op") depth++;
          if (toks[j].v === ")" && toks[j].t === "op" && !--depth) break;
        }
        if (toks[j + 1]?.v === "{") {
          if (peek().v !== "main") throw bad(`return type of '${peek().v}' is missing`, peek().line, "rettype");
          const { line } = peek();
          p = from;
          const d = declarator(TY.int);
          items.push({ k: "Func", ...d, body: block(), line });
          continue;
        }
      }
      if (peek().t === "id" && peek(1).t === "id" && !WORDS.has(peek().v)) statement();
      script.push(statement());
      continue;
    }
    const s = specifiers();
    if (at(";")) {
      p++;
      continue;
    }
    const start = p;
    const d = declarator(s.type);
    if (d.type.k === "func" && at("{") && !s.flags.typedef) {
      items.push({ k: "Func", ...d, body: block(), line: s.line });
      continue;
    }
    p = start;
    const decl = declaration(s);
    if (decl.items.length) {
      if (script.length || decl.items.some((x) => x.type.k === "arr" && x.type.n === null && x.type.len)) script.push(decl);
      else items.push(decl);
    }
  }
  const main = items.find((x) => x.k === "Func" && x.name === "main");
  if (!main) {
    if (script.length || !items.some((x) => x.k === "Func")) {
      const moved = script.length ? [] : items.filter((x) => x.k === "Decl" && !x.items.every((i) => i.type.k === "func"));
      items.push({ k: "Func", name: "main", type: { k: "func", ret: TY.int, params: [], size: 1 }, params: [], body: { k: "Block", body: [...moved, ...script], line: 1, end: lastLine }, line: 1, made: true });
      return { items: items.filter((x) => !moved.includes(x)), enums, includes, defines, made: true };
    }
    throw bad("undefined reference to `main'", lastLine, "main");
  }
  if (script.length) throw bad("expected declaration before statement", script[0].line, "outsidemain");
  return { items, enums, includes, defines };
}
