import { expo, fixed, general } from "./numbers.js";
import { Fault, Halt, NeedInput } from "./stop.js";

const SIZE = 8 << 20;
const DATA = 4096;
const HEAP = 1 << 20;
const STACK = SIZE - 64;
const STACK_LOW = SIZE - (3 << 20);
const RED = 16;
const MAX_OUT = 200000;
const MAX_STEPS = 4000;
const MAX_CELLS = 40;
const SHOWN = 0x7ff000000000;

export function createMachine(session) {
  const buf = new ArrayBuffer(SIZE);
  const I8 = new Int8Array(buf);
  const U8 = new Uint8Array(buf);
  const I16 = new Int16Array(buf);
  const U16 = new Uint16Array(buf);
  const I32 = new Int32Array(buf);
  const U32 = new Uint32Array(buf);
  const F32 = new Float32Array(buf);
  const F64 = new Float64Array(buf);
  const I64 = new BigInt64Array(buf);
  const U64 = new BigUint64Array(buf);
  const flags = new ArrayBuffer(SIZE);
  const IN = new Uint8Array(flags).fill(3);
  const IN16 = new Uint16Array(flags);
  const IN32 = new Uint32Array(flags);
  const S = { L: 0, n: 0, sp: STACK, depth: 0, out: [], bytes: [], size: 0, inputs: 0, text: [], pos: 0, warnings: [], seed: 1, clock: 0, steps: [], frames: [], cut: false, live: 0 };
  const deadline = Date.now() + (session.limit ?? 20000);
  const said = new Set();
  let data = DATA;
  let heap = HEAP;
  const blocks = new Map();
  const names = [];

  const die = (type, message, hint) => {
    throw new Fault(type, message, S.L, hint);
  };
  const warn = (hint, message) => {
    const k = `${hint}${S.L}`;
    if (said.has(k)) return;
    said.add(k);
    S.warnings.push({ line: S.L, hint, message });
  };
  const tick = () => {
    if ((++S.n & 16383) === 0 && Date.now() > deadline) die("Timeout", "", "timeout");
  };

  const slow = (p, write) => {
    if (!(p >= DATA && p < SIZE)) die("Segmentation fault", p >= 0 && p < DATA ? (p === 0 ? "NULL pointer" : `address ${p}`) : "invalid address", p === 0 ? "null" : "wild");
    const c = IN[p];
    if (c === 4) {
      if (write) die("Segmentation fault", "string literal is read-only", "readonly");
      return;
    }
    if (c === 2) die("Segmentation fault", "memory already freed", "freed");
    if (c === 3) die("Segmentation fault", p >= HEAP && p < STACK_LOW ? "outside the block given by malloc" : "outside the array", p >= HEAP && p < STACK_LOW ? "heapover" : "bounds");
    if (!write && c === 0) warn("uninit", "value used without being initialised");
  };
  const unaligned = () => die("Bus error", "misaligned address", "wild");

  const r = {
    i8: (p) => (IN[p] !== 1 && slow(p), I8[p]),
    u8: (p) => (IN[p] !== 1 && slow(p), U8[p]),
    i16: (p) => (IN[p] !== 1 && slow(p), p & 1 && unaligned(), I16[p >> 1]),
    u16: (p) => (IN[p] !== 1 && slow(p), p & 1 && unaligned(), U16[p >> 1]),
    i32: (p) => (IN[p] !== 1 && slow(p), p & 3 && unaligned(), I32[p >> 2]),
    u32: (p) => (IN[p] !== 1 && slow(p), p & 3 && unaligned(), U32[p >> 2]),
    f32: (p) => (IN[p] !== 1 && slow(p), p & 3 && unaligned(), F32[p >> 2]),
    f64: (p) => (IN[p] !== 1 && slow(p), p & 7 && unaligned(), F64[p >> 3]),
    i64: (p) => (IN[p] !== 1 && slow(p), p & 7 && unaligned(), I64[p >> 3]),
    u64: (p) => (IN[p] !== 1 && slow(p), p & 7 && unaligned(), U64[p >> 3]),
    ptr: (p) => (IN[p] !== 1 && slow(p), p & 7 && unaligned(), F64[p >> 3]),
  };
  const ok = (p) => IN[p] > 1 || !(p >= DATA && p < SIZE);
  const w = {
    i8: (p, v) => (ok(p) && slow(p, true), (IN[p] = 1), (I8[p] = v), I8[p]),
    u8: (p, v) => (ok(p) && slow(p, true), (IN[p] = 1), (U8[p] = v), U8[p]),
    i16: (p, v) => (ok(p) && slow(p, true), p & 1 && unaligned(), (IN16[p >> 1] = 0x0101), (I16[p >> 1] = v)),
    u16: (p, v) => (ok(p) && slow(p, true), p & 1 && unaligned(), (IN16[p >> 1] = 0x0101), (U16[p >> 1] = v)),
    i32: (p, v) => (ok(p) && slow(p, true), p & 3 && unaligned(), (IN32[p >> 2] = 0x01010101), (I32[p >> 2] = v)),
    u32: (p, v) => (ok(p) && slow(p, true), p & 3 && unaligned(), (IN32[p >> 2] = 0x01010101), (U32[p >> 2] = v)),
    f32: (p, v) => (ok(p) && slow(p, true), p & 3 && unaligned(), (IN32[p >> 2] = 0x01010101), (F32[p >> 2] = v), F32[p >> 2]),
    f64: (p, v) => (ok(p) && slow(p, true), p & 7 && unaligned(), (IN32[p >> 2] = 0x01010101), (IN32[(p >> 2) + 1] = 0x01010101), (F64[p >> 3] = v)),
    i64: (p, v) => (ok(p) && slow(p, true), p & 7 && unaligned(), (IN32[p >> 2] = 0x01010101), (IN32[(p >> 2) + 1] = 0x01010101), (I64[p >> 3] = v)),
    u64: (p, v) => (ok(p) && slow(p, true), p & 7 && unaligned(), (IN32[p >> 2] = 0x01010101), (IN32[(p >> 2) + 1] = 0x01010101), (U64[p >> 3] = v)),
    ptr: (p, v) => (ok(p) && slow(p, true), p & 7 && unaligned(), (IN32[p >> 2] = 0x01010101), (IN32[(p >> 2) + 1] = 0x01010101), (F64[p >> 3] = v)),
  };

  const flush = () => {
    if (!S.bytes.length) return;
    const s = new TextDecoder().decode(new Uint8Array(S.bytes));
    S.bytes = [];
    S.size += s.length;
    const last = S.out[S.out.length - 1];
    if (last?.t === "out") last.s += s;
    else S.out.push({ t: "out", s });
    if (S.size > MAX_OUT) die("OutputLimit", "", "output");
  };
  const put = (b) => {
    S.bytes.push(b & 255);
    if (S.bytes.length > 8192 && b === 10) flush();
  };
  const utf8 = new TextEncoder();
  const puts = (s) => {
    for (const b of utf8.encode(s)) put(b);
  };

  const refill = () => {
    flush();
    const line = session.stdin[S.inputs];
    if (line === undefined) {
      if (session.closed) return false;
      throw new NeedInput();
    }
    S.inputs++;
    S.out.push({ t: "in", s: `${line}\n` });
    for (const b of utf8.encode(`${line}\n`)) S.text.push(b);
    return true;
  };
  const peek = () => (S.pos < S.text.length || refill() ? S.text[S.pos] : -1);
  const next = () => {
    const c = peek();
    if (c >= 0) S.pos++;
    return c;
  };

  const alloc = (n) => {
    const p = data + RED;
    data = Math.ceil((p + n) / 8) * 8;
    if (data + RED > HEAP) die("error", "global data too large", "memory");
    IN.fill(1, p, p + n);
    return p;
  };
  const strings = new Map();
  const string = (bytes) => {
    const k = bytes.join();
    if (!strings.has(k)) {
      const p = alloc(bytes.length + 1);
      U8.set(bytes, p);
      IN.fill(4, p, p + bytes.length + 1);
      strings.set(k, p);
    }
    return strings.get(k);
  };
  const cstr = (p) => {
    const out = [];
    for (let i = p; ; i++) {
      const c = r.u8(i);
      if (!c) return out;
      out.push(c);
    }
  };
  const text = (p) => new TextDecoder().decode(new Uint8Array(cstr(p)));

  const push = (size) => {
    const p = S.sp - size;
    if (p < STACK_LOW || ++S.depth > 9000) die("Segmentation fault", "stack overflow", "recursion");
    S.sp = p;
    if (size > 64) IN.fill(0, p, p + size);
    else for (let i = p >> 2; i < (p + size) >> 2; i++) IN32[i] = 0;
    return p;
  };
  const pop = (p) => {
    S.sp = p;
    S.depth--;
  };
  const fence = (p, q) => {
    for (let i = p; i < q; i++) IN[i] = 3;
  };
  const wipe = (p, n) => IN.fill(0, p, p + n);
  const vla = (n, size) => {
    if (n < 0) die("error", "negative array size", "vla");
    const bytes = Math.ceil((n * size) / 8) * 8 + 8;
    const p = S.sp - bytes;
    if (p < STACK_LOW) die("Segmentation fault", "stack overflow", "recursion");
    S.sp = p;
    IN.fill(0, p, p + bytes);
    fence(p + n * size, p + bytes);
    return p;
  };
  const copy = (to, from, n) => {
    if (ok(to)) slow(to, true);
    if (IN[from] > 1 || !(from >= DATA && from < SIZE)) slow(from);
    U8.copyWithin(to, from, from + n);
    if (IN[from] === 4) IN.fill(1, to, to + n);
    else IN.copyWithin(to, from, from + n);
    return to;
  };
  let ring = 0;
  const RING = 65536;
  const ringBase = alloc(RING);
  const hold = (from, n) => {
    const size = Math.ceil(n / 8) * 8;
    if (ring + size > RING) ring = 0;
    const p = ringBase + ring;
    ring += size;
    U8.copyWithin(p, from, from + n);
    IN.copyWithin(p, from, from + n);
    return p;
  };

  const malloc = (n, clear) => {
    if (n <= 0) n = 1;
    const p = heap + RED;
    const end = Math.ceil((p + n) / 16) * 16;
    if (end + RED > STACK_LOW) return 0;
    heap = end;
    IN.fill(clear ? 1 : 0, p, p + n);
    if (clear) U8.fill(0, p, p + n);
    blocks.set(p, n);
    S.live++;
    return p;
  };
  const free = (p) => {
    if (p === 0) return;
    if (!blocks.has(p)) die("Aborted", "free(): invalid pointer", IN[p] === 2 ? "doublefree" : "badfree");
    IN.fill(2, p, p + blocks.get(p));
    blocks.delete(p);
    S.live--;
  };

  const ov = (x) => {
    if (x > 2147483647 || x < -2147483648) warn("overflow", "integer overflow");
    return x | 0;
  };
  const mul = (a, b) => {
    const x = a * b;
    if (x > 2147483647 || x < -2147483648) warn("overflow", "integer overflow");
    return Math.imul(a, b);
  };
  const zero = () => die("Floating point exception", "division by zero", "zero");
  const idiv = (a, b) => (b === 0 ? zero() : (a / b) | 0);
  const imod = (a, b) => (b === 0 ? zero() : (a % b) + 0 || 0);
  const udiv = (a, b) => (b === 0 ? zero() : Math.floor(a / b));
  const umod = (a, b) => (b === 0 ? zero() : a % b);
  const bdiv = (a, b) => (b === 0n ? zero() : a / b);
  const bmod = (a, b) => (b === 0n ? zero() : a % b);
  const lov = (x) => {
    const y = BigInt.asIntN(64, x);
    if (y !== x) warn("overflow", "integer overflow");
    return y;
  };
  const f2i = (x) => {
    if (!(x > -2147483649 && x < 2147483648)) {
      warn("convert", "value does not fit in an int");
      return -2147483648;
    }
    return Math.trunc(x) | 0;
  };
  const f2l = (x) => (Number.isFinite(x) && Math.abs(x) < 9.3e18 ? BigInt.asIntN(64, BigInt(Math.trunc(x))) : -9223372036854775808n);
  const ix = (i, n, name) => {
    if (i < 0 || i >= n) die("Segmentation fault", `${name}[${i}], size ${n}`, "bounds");
    return i;
  };

  const fmt = (bytes, args) => {
    const out = [];
    const s = String.fromCharCode(...bytes.slice(0, 60000));
    let k = 0;
    let i = 0;
    const lit = (x) => {
      for (const b of x) out.push(typeof b === "string" ? b.charCodeAt(0) : b);
    };
    while (i < s.length) {
      if (s[i] !== "%") {
        out.push(s.charCodeAt(i++));
        continue;
      }
      const m = /^%([-+ 0#]*)(\*|\d+)?(?:\.(\*|\d+)?)?(hh|h|ll|l|z|j|t|L)?([diuoxXfFeEgGcspn%])/.exec(s.slice(i));
      if (!m) {
        out.push(37);
        i++;
        continue;
      }
      i += m[0].length;
      const c = m[5];
      if (c === "%") {
        out.push(37);
        continue;
      }
      const dot = /\.(\*|\d+)?(hh|h|ll|l|z|j|t|L)?[a-zA-Z]$/.test(m[0]);
      const take = () => args[k++] ?? { c: "n", v: 1431655765 };
      let left = m[1].includes("-");
      let width = m[2] === "*" ? Number(take().v) : Number(m[2] ?? 0);
      if (width < 0) {
        left = true;
        width = -width;
      }
      let prec = dot ? (m[3] === "*" ? Number(take().v) : Number(m[3] ?? 0)) : null;
      if (prec !== null && prec < 0) prec = null;
      const a = take();
      const big = m[4] === "l" || m[4] === "ll" || m[4] === "z" || m[4] === "j" || m[4] === "t";
      const integer = () => {
        if (a.c === "f") return big ? 4607182418800017408n : -1431655766n;
        return BigInt(a.v);
      };
      const real = () => (a.c === "f" ? a.v : 0);
      let body;
      let sign = "";
      const signs = (neg) => (neg ? "-" : m[1].includes("+") ? "+" : m[1].includes(" ") ? " " : "");
      if (c === "d" || c === "i") {
        const v = BigInt.asIntN(big ? 64 : m[4] === "h" ? 16 : m[4] === "hh" ? 8 : 32, integer());
        sign = signs(v < 0n);
        body = String(v < 0n ? -v : v);
        if (prec !== null) body = body.padStart(prec, "0");
      } else if ("uoxX".includes(c)) {
        const v = BigInt.asUintN(big ? 64 : m[4] === "h" ? 16 : m[4] === "hh" ? 8 : 32, integer());
        body = v.toString(c === "u" ? 10 : c === "o" ? 8 : 16);
        if (prec !== null) body = body.padStart(prec, "0");
        if (m[1].includes("#") && v) body = (c === "o" ? "0" : "0x") + body;
        if (c === "X") body = body.toUpperCase();
      } else if ("fFeEgG".includes(c)) {
        const v = real();
        sign = signs(v < 0 || Object.is(v, -0));
        const x = Math.abs(v);
        body = c === "f" || c === "F" ? fixed(x, prec ?? 6) : c === "e" || c === "E" ? expo(x, prec ?? 6) : general(x, prec ?? 6, m[1].includes("#"));
        if (c === "E" || c === "G") body = body.toUpperCase();
      } else if (c === "c") {
        const pad = Array(Math.max(0, width - 1)).fill(32);
        const ch = [Number(BigInt.asUintN(8, integer()))];
        lit(left ? [...ch, ...pad] : [...pad, ...ch]);
        continue;
      } else if (c === "s") {
        if (a.c === "p" && a.v === 0) body = [...utf8.encode("(null)")];
        else body = cstr(a.c === "p" ? a.v : Number(integer()));
        if (prec !== null) body = body.slice(0, prec);
        const pad = Array(Math.max(0, width - body.length)).fill(32);
        lit(left ? [...body, ...pad] : [...pad, ...body]);
        continue;
      } else if (c === "p") {
        body = Number(a.v) === 0 ? "(nil)" : `0x${(SHOWN + Number(a.v)).toString(16)}`;
      } else continue;
      const gap = Math.max(0, width - sign.length - body.length);
      if (left) lit(sign + body + " ".repeat(gap));
      else if (m[1].includes("0") && !(prec !== null && "diuoxX".includes(c))) lit(sign + "0".repeat(gap) + body);
      else lit(" ".repeat(gap) + sign + body);
    }
    return out;
  };

  const STORE = { hh: "i8", h: "i16", "": "i32", l: "i64", ll: "i64", z: "i64", j: "i64" };
  const scan = (bytes, args, from) => {
    const s = String.fromCharCode(...bytes);
    const look = from ? () => (from.i < from.b.length ? from.b[from.i] : -1) : peek;
    const eat = from ? () => (from.i < from.b.length ? from.b[from.i++] : -1) : next;
    const space = (c) => c === 32 || (c >= 9 && c <= 13);
    const skip = () => {
      while (space(look())) eat();
    };
    let k = 0;
    let n = 0;
    let i = 0;
    const target = () => {
      const a = args[k++];
      if (!a) die("Segmentation fault", "scanf: missing argument", "scanfargs");
      if (a.c !== "p") die("Segmentation fault", "scanf: the argument is not an address", "amp");
      return a.v;
    };
    while (i < s.length) {
      if (space(s.charCodeAt(i))) {
        while (i < s.length && space(s.charCodeAt(i))) i++;
        if (i >= s.length && !from) {
          skip();
          return n;
        }
        skip();
        continue;
      }
      if (s[i] !== "%") {
        if (look() !== s.charCodeAt(i)) return n;
        eat();
        i++;
        continue;
      }
      const m = /^%(\*)?(\d+)?(hh|h|ll|l|z|j|L)?([diuxXofFeEgGcs%]|\[\^?\]?[^\]]*\])/.exec(s.slice(i));
      if (!m) return n;
      i += m[0].length;
      const c = m[4][0];
      const max = m[2] ? Number(m[2]) : Infinity;
      if (c === "%") {
        skip();
        if (look() !== 37) return n;
        eat();
        continue;
      }
      if (c !== "c" && c !== "[") skip();
      if (look() < 0) return n || -1;
      if (c === "c") {
        const count = m[2] ? Number(m[2]) : 1;
        const p = m[1] ? 0 : target();
        for (let j = 0; j < count; j++) {
          const b = eat();
          if (b < 0) return n || -1;
          if (!m[1]) w.i8(p + j, b);
        }
        if (!m[1]) n++;
        continue;
      }
      if (c === "s" || c === "[") {
        let test = (b) => !space(b);
        if (c === "[") {
          const not = m[4][1] === "^";
          const set = new RegExp(`^${m[4].replace(/\\/g, "\\\\")}$`);
          test = not || m[4] ? (b) => set.test(String.fromCharCode(b)) : test;
        }
        const got = [];
        while (got.length < max && look() >= 0 && test(look())) got.push(eat());
        if (!got.length) return n;
        if (!m[1]) {
          const p = target();
          got.forEach((b, j) => w.i8(p + j, b));
          w.i8(p + got.length, 0);
          n++;
        }
        continue;
      }
      let str = "";
      const isF = "fFeEgG".includes(c);
      const shape = isF ? /^[+-]?(\d+\.?\d*|\.\d*)?([eE][+-]?\d*)?$/ : c === "x" || c === "X" ? /^[+-]?(0[xX]?)?[\da-fA-F]*$/ : /^[+-]?\d*$/;
      while (str.length < max && look() >= 0 && !space(look()) && shape.test(str + String.fromCharCode(look()))) str += String.fromCharCode(eat());
      if (!/\d/.test(str) && !(c === "x" && /[a-fA-F]/.test(str))) {
        warn("scanbad", "scanf could not read a number");
        return n;
      }
      if (m[1]) continue;
      const p = target();
      if (isF) (m[3] === "l" ? w.f64 : w.f32)(p, Number(str.replace(/[eE][+-]?$/, "")));
      else {
        const v = c === "x" || c === "X" ? BigInt(`0x${str.replace(/^[+-]?(0[xX])?/, "")}`) * (str[0] === "-" ? -1n : 1n) : BigInt(str.replace("+", ""));
        const kind = STORE[m[3] ?? ""];
        w[kind](p, kind === "i64" ? BigInt.asIntN(64, v) : Number(BigInt.asIntN(32, v)));
      }
      n++;
    }
    return n;
  };

  const rand = () => {
    S.seed = (Math.imul(S.seed, 1103515245) + 12345) >>> 0;
    let x = S.seed;
    x = Math.imul(x ^ (x >>> 16), 2246822507);
    x ^= x >>> 13;
    return x & 0x7fffffff;
  };
  const now = () => {
    const k = S.clock++;
    session.times[k] ??= Date.now();
    return session.times[k];
  };

  const label = (p) => {
    for (const f of [...S.frames, { vars: names, fp: 0 }]) {
      for (const v of f.vars) {
        const a = f.fp + v.off;
        if (v.type.k === "vla" || p < a || p >= a + Math.max(1, v.type.size)) continue;
        if (v.type.k === "arr") return `${v.name}[${Math.floor((p - a) / v.type.of.size)}]`;
        return v.name;
      }
    }
    for (const [b, n] of blocks) if (p >= b && p < b + n) return `malloc${p === b ? "" : ` + ${p - b}`}`;
    return null;
  };
  const kindOf = (t) => (t.k === "ptr" || t.k === "func" ? "ptr" : t.k === "flt" ? (t.size === 4 ? "f32" : "f64") : `${t.unsigned ? "u" : "i"}${t.size * 8}`);
  const RAW = { i8: (p) => I8[p], u8: (p) => U8[p], i16: (p) => I16[p >> 1], u16: (p) => U16[p >> 1], i32: (p) => I32[p >> 2], u32: (p) => U32[p >> 2], f32: (p) => F32[p >> 2], f64: (p) => F64[p >> 3], i64: (p) => I64[p >> 3], u64: (p) => U64[p >> 3], ptr: (p) => F64[p >> 3] };
  const brief = (t, p, deep = 0) => {
    if (t.k === "arr") {
      if (t.of.k === "int" && t.of.size === 1) {
        const got = [];
        for (let i = 0; i < t.n && IN[p + i] === 1 && U8[p + i]; i++) got.push(U8[p + i]);
        return JSON.stringify(new TextDecoder().decode(new Uint8Array(got)));
      }
      return `{${Array.from({ length: Math.min(t.n, 12) }, (_, i) => brief(t.of, p + i * t.of.size, deep + 1)).join(", ")}${t.n > 12 ? ", ..." : ""}}`;
    }
    if (t.k === "struct") return deep > 2 ? "{...}" : `{${t.fields.map((f) => `${f.name}: ${brief(f.type, p + f.off, deep + 1)}`).join(", ")}}`;
    if (IN[p] !== 1) return "?";
    const v = RAW[kindOf(t)](p);
    if (t.k === "ptr") {
      if (v === 0) return "NULL";
      if (t.to.k === "func") return "f()";
      const l = label(v);
      return l ? `\u2192 ${l}` : `0x${(SHOWN + v).toString(16)}`;
    }
    if (t.k === "flt") return general(v, t.size === 4 ? 7 : 10);
    if (t.bool) return v ? "true" : "false";
    if (t.size === 1 && !t.unsigned) return v >= 32 && v < 127 ? `'${String.fromCharCode(v)}' (${v})` : v === 10 ? `'\\n' (10)` : v === 0 ? `'\\0' (0)` : String(v);
    return String(v);
  };
  const view = (v, base, typeName) => {
    let { type: t } = v;
    let p = base + v.off;
    if (t.k === "vla") {
      const info = v.info?.();
      if (!info?.p) return { name: v.name, type: typeName(t.of), v: "?" };
      p = info.p;
      t = { k: "arr", of: t.of, n: info.n, size: info.n * t.of.size };
    }
    const type = typeName(t);
    const addr = `0x${(SHOWN + p).toString(16)}`;
    if (t.k === "arr" && !(t.of.k === "int" && t.of.size === 1)) return { name: v.name, type, addr, n: t.n, cells: Array.from({ length: Math.min(t.n, MAX_CELLS) }, (_, i) => brief(t.of, p + i * t.of.size, 1)) };
    if (t.k === "struct") return { name: v.name, type, addr, n: t.fields.length, pairs: t.fields.map((f) => [f.name, brief(f.type, p + f.off, 1)]) };
    return { name: v.name, type, addr, v: brief(t, p) };
  };

  let naming = () => "";
  const shot = (extra) => {
    if (S.steps.length >= MAX_STEPS) {
      S.cut = true;
      return;
    }
    flush();
    let size = 0;
    for (const o of S.out) size += o.s.length;
    const inside = (f) => f.vars.filter((v) => v.from <= f.line && f.line <= v.to).map((v) => view(v, f.fp, naming));
    const frames = S.frames.slice(-24).map((f) => ({ name: f.name, line: f.line, vars: inside(f) }));
    const globals = names.filter((v) => !v.hidden).map((v) => view(v, 0, naming));
    if (globals.length) frames.unshift({ name: "global", global: true, vars: globals });
    const mem = [...blocks].slice(-12).map(([p, n]) => ({ addr: `0x${(SHOWN + p).toString(16)}`, n }));
    S.steps.push({ line: S.L, frames, depth: S.frames.length, out: size, heap: mem.length ? mem : undefined, ...extra });
  };
  const step = (line) => {
    S.L = line;
    const f = S.frames[S.frames.length - 1];
    if (f) f.line = line;
    shot();
  };
  const back = (v, t) => {
    shot({ ret: t === "p" ? (v === 0 ? "NULL" : `\u2192 ${label(v) ?? `0x${(SHOWN + v).toString(16)}`}`) : t === "f" ? general(v, 10) : String(v) });
    return v;
  };

  const domain = (f) => (x) => {
    const y = f(x);
    if (Number.isNaN(y) && !Number.isNaN(x)) warn("domain", "result is nan");
    return y;
  };
  const LIB = {
    printf: (f, ...a) => {
      const o = fmt(cstr(f), a);
      for (const b of o) put(b);
      return o.length;
    },
    sprintf: (to, f, ...a) => {
      const o = fmt(cstr(f), a);
      o.forEach((b, i) => w.i8(to + i, b));
      w.i8(to + o.length, 0);
      return o.length;
    },
    scanf: (f, ...a) => scan(cstr(f), a),
    sscanf: (s, f, ...a) => scan(cstr(f), a, { b: cstr(s), i: 0 }),
    puts: (p) => {
      for (const b of cstr(p)) put(b);
      put(10);
      return 1;
    },
    putchar: (c) => (put(c), c),
    getchar: () => next(),
    getch: () => next(),
    gets: (p) => {
      let i = 0;
      for (let c = next(); c !== 10 && c >= 0; c = next()) w.i8(p + i++, c);
      w.i8(p + i, 0);
      return p;
    },
    fgets: (p, n) => {
      if (peek() < 0) return 0;
      let i = 0;
      while (i < n - 1) {
        const c = next();
        if (c < 0) break;
        w.i8(p + i++, c);
        if (c === 10) break;
      }
      w.i8(p + i, 0);
      return p;
    },
    fflush: () => 0,
    malloc: (n) => malloc(Number(n), false),
    calloc: (n, s) => malloc(Number(n * s), true),
    realloc: (p, n) => {
      if (p === 0) return malloc(Number(n), false);
      if (!blocks.has(p)) die("Aborted", "realloc(): invalid pointer", "badfree");
      const q = malloc(Number(n), false);
      if (q) {
        const c = Math.min(blocks.get(p), Number(n));
        U8.copyWithin(q, p, p + c);
        IN.copyWithin(q, p, p + c);
        free(p);
      }
      return q;
    },
    free,
    rand,
    srand: (n) => {
      S.seed = n >>> 0;
    },
    exit: (c) => {
      throw new Halt(c);
    },
    abs: (x) => ov(Math.abs(x)),
    labs: (x) => (x < 0n ? -x : x),
    atoi: (p) => parseInt(text(p), 10) | 0,
    atol: (p) => BigInt(parseInt(text(p), 10) || 0),
    atof: (p) => parseFloat(text(p)) || 0,
    system: () => 0,
    Sleep: () => 0,
    sleep: () => 0,
    setlocale: () => 0,
    assert: (x) => {
      if (!x) die("Aborted", "assertion failed", "assert");
    },
    time: (p) => {
      const t = BigInt(Math.floor(now() / 1000));
      if (p) w.i64(p, t);
      return t;
    },
    clock: () => BigInt((now() - session.times[0]) * 1000),
    strlen: (p) => BigInt(cstr(p).length),
    strcpy: (a, b) => {
      const s = cstr(b);
      s.forEach((c, i) => w.i8(a + i, c));
      w.i8(a + s.length, 0);
      return a;
    },
    strncpy: (a, b, n) => {
      const s = cstr(b);
      for (let i = 0; i < Number(n); i++) w.i8(a + i, s[i] ?? 0);
      return a;
    },
    strcat: (a, b) => (LIB.strcpy(a + cstr(a).length, b), a),
    strncat: (a, b, n) => {
      const at = a + cstr(a).length;
      const s = cstr(b).slice(0, Number(n));
      s.forEach((c, i) => w.i8(at + i, c));
      w.i8(at + s.length, 0);
      return a;
    },
    strcmp: (a, b) => {
      for (let i = 0; ; i++) {
        const x = r.u8(a + i);
        const y = r.u8(b + i);
        if (x !== y) return x < y ? -1 : 1;
        if (!x) return 0;
      }
    },
    strncmp: (a, b, n) => {
      for (let i = 0; i < Number(n); i++) {
        const x = r.u8(a + i);
        const y = r.u8(b + i);
        if (x !== y) return x < y ? -1 : 1;
        if (!x) return 0;
      }
      return 0;
    },
    strchr: (p, c) => {
      const k = [...cstr(p), 0].indexOf(c & 255);
      return k < 0 ? 0 : p + k;
    },
    strrchr: (p, c) => {
      const k = [...cstr(p), 0].lastIndexOf(c & 255);
      return k < 0 ? 0 : p + k;
    },
    strstr: (a, b) => {
      const x = String.fromCharCode(...cstr(a));
      const k = x.indexOf(String.fromCharCode(...cstr(b)));
      return k < 0 ? 0 : a + k;
    },
    memset: (p, c, n) => {
      for (let i = 0; i < Number(n); i++) w.i8(p + i, c);
      return p;
    },
    memcpy: (a, b, n) => (Number(n) ? copy(a, b, Number(n)) : a),
    memmove: (a, b, n) => (Number(n) ? copy(a, b, Number(n)) : a),
    toupper: (c) => (c >= 97 && c <= 122 ? c - 32 : c),
    tolower: (c) => (c >= 65 && c <= 90 ? c + 32 : c),
    isdigit: (c) => +(c >= 48 && c <= 57),
    isalpha: (c) => +((c >= 65 && c <= 90) || (c >= 97 && c <= 122)),
    isalnum: (c) => LIB.isalpha(c) | LIB.isdigit(c),
    isspace: (c) => +(c === 32 || (c >= 9 && c <= 13)),
    isupper: (c) => +(c >= 65 && c <= 90),
    islower: (c) => +(c >= 97 && c <= 122),
    ispunct: (c) => +(c > 32 && c < 127 && !LIB.isalnum(c)),
    sqrt: domain(Math.sqrt),
    pow: (a, b) => a ** b,
    fabs: Math.abs,
    sin: Math.sin,
    cos: Math.cos,
    tan: Math.tan,
    asin: domain(Math.asin),
    acos: domain(Math.acos),
    atan: Math.atan,
    atan2: Math.atan2,
    exp: Math.exp,
    log: domain(Math.log),
    log10: domain(Math.log10),
    log2: domain(Math.log2),
    floor: Math.floor,
    ceil: Math.ceil,
    round: (x) => Math.sign(x) * Math.floor(Math.abs(x) + 0.5),
    trunc: Math.trunc,
    fmod: (a, b) => a % b,
    hypot: Math.hypot,
    cbrt: Math.cbrt,
    sinh: Math.sinh,
    cosh: Math.cosh,
    tanh: Math.tanh,
    fmax: Math.max,
    fmin: Math.min,
    sqrtf: (x) => Math.fround(Math.sqrt(x)),
    powf: (a, b) => Math.fround(a ** b),
    fabsf: Math.abs,
  };
  const FN = [null];
  LIB.qsort = (p, n, size, f) => {
    const s = Number(size);
    const count = Number(n);
    const a = Array.from({ length: count }, (_, i) => U8.slice(p + i * s, p + (i + 1) * s));
    const x = push(Math.ceil((2 * s) / 8) * 8);
    IN.fill(1, x, x + 2 * s);
    a.sort((u, v) => {
      U8.set(u, x);
      U8.set(v, x + s);
      return FN[f](x, x + s);
    });
    pop(x + Math.ceil((2 * s) / 8) * 8);
    a.forEach((u, i) => {
      if (ok(p + i * s)) slow(p + i * s, true);
      U8.set(u, p + i * s);
    });
  };

  const M = { S, r, w, tick, alloc, string, push, pop, fence, wipe, vla, copy, hold, ov, mul, idiv, imod, udiv, umod, bdiv, bmod, lov, f2i, f2l, ix, LIB, FN, step, back, die, warn, enter: (name, fp, vars) => S.frames.push({ name, fp, vars, line: S.L }), leave: () => S.frames.pop() };
  return { M, S, flush, shot, names, blocks, setNaming: (f) => (naming = f) };
}
