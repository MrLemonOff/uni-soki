import { Fault } from "./stop.js";

const KEYWORDS = new Set("False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" "));
const OPS = ["**=", "//=", ">>=", "<<=", "...", "!=", "->", ":=", "==", "<=", ">=", "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=", "**", "//", "<<", ">>", "+", "-", "*", "/", "%", "@", "&", "|", "^", "~", "<", ">", "(", ")", "[", "]", "{", "}", ",", ":", ".", ";", "="];
const ESC = { n: "\n", t: "\t", r: "\r", "\\": "\\", "'": "'", '"': '"', a: "\x07", b: "\b", f: "\f", v: "\v", "\n": "" };

const bad = (msg, line, hint) => new Fault("SyntaxError", msg, line, hint);

function unescape(s) {
  return s.replace(/\\(\n|x[0-9a-fA-F]{2}|u[0-9a-fA-F]{4}|U[0-9a-fA-F]{8}|[0-7]{1,3}|.)/g, (all, e) => {
    if (e in ESC) return ESC[e];
    if (/^[xuU]./.test(e)) return String.fromCodePoint(parseInt(e.slice(1), 16));
    if (/^[0-7]/.test(e)) return String.fromCharCode(parseInt(e, 8));
    return all;
  });
}

export function lex(src, base = 1) {
  const out = [];
  const text = src.replace(/\r\n?/g, "\n");
  const indents = [0];
  const opened = [];
  let i = 0;
  let line = base;
  let fresh = true;
  const push = (t, v, extra) => out.push({ t, v, line, ...extra });
  while (i < text.length) {
    if (fresh && !opened.length) {
      let w = 0;
      while (text[i] === " " || text[i] === "\t" || text[i] === "\f") {
        w = text[i] === "\t" ? (Math.floor(w / 8) + 1) * 8 : w + 1;
        i++;
      }
      if (i >= text.length) break;
      if (text[i] === "\n") {
        i++;
        line++;
        continue;
      }
      if (text[i] === "#") {
        while (i < text.length && text[i] !== "\n") i++;
        continue;
      }
      const top = indents[indents.length - 1];
      if (w > top) {
        indents.push(w);
        push("indent", w);
      }
      while (w < indents[indents.length - 1]) {
        indents.pop();
        push("dedent", w);
        if (w > indents[indents.length - 1]) throw new Fault("IndentationError", "unindent does not match any outer indentation level", line, "indent");
      }
      fresh = false;
    }
    const c = text[i];
    if (c === "\n") {
      if (!opened.length) {
        push("nl");
        fresh = true;
      }
      line++;
      i++;
      continue;
    }
    if (c === " " || c === "\t" || c === "\f" || c === "\u00a0") {
      i++;
      continue;
    }
    if (c === "#") {
      while (i < text.length && text[i] !== "\n") i++;
      continue;
    }
    if (c === "\\" && text[i + 1] === "\n") {
      i += 2;
      line++;
      continue;
    }
    const str = /^([rRfFbBuU]{0,2})('''|"""|'|")/.exec(text.slice(i, i + 5));
    if (str) {
      const flags = str[1].toLowerCase();
      const q = str[2];
      const from = line;
      let j = i + str[0].length;
      const begin = j;
      for (;;) {
        if (j >= text.length || (q.length === 1 && text[j] === "\n")) throw bad(q.length === 3 ? "unterminated triple-quoted string literal" : "unterminated string literal", from, "quote");
        if (text[j] === "\\") {
          if (text[j + 1] === "\n") line++;
          j += 2;
          continue;
        }
        if (text.startsWith(q, j)) break;
        if (text[j] === "\n") line++;
        j++;
      }
      const raw = text.slice(begin, j);
      if (flags.includes("b")) throw bad("bytes literals are not supported here", from);
      out.push({ t: flags.includes("f") ? "fstr" : "str", v: flags.includes("f") ? raw : flags.includes("r") ? raw : unescape(raw), raw: flags.includes("r"), line: from });
      i = j + q.length;
      continue;
    }
    const num = /^(0[xX][\da-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|(\d[\d_]*)?\.\d[\d_]*([eE][+-]?\d+)?|\d[\d_]*\.?([eE][+-]?\d+)?)/.exec(text.slice(i, i + 400));
    if (num && /[\d.]/.test(c) && !(c === "." && !/\d/.test(text[i + 1] ?? ""))) {
      const s = num[0].replace(/_/g, "");
      const next = text[i + num[0].length] ?? "";
      if (/[jJ]/.test(next)) throw bad("complex numbers are not supported here", line);
      if (/[\p{L}_\d]/u.test(next) && !/^(and|or|if|else|in|is|not|for)\b/.test(text.slice(i + num[0].length, i + num[0].length + 6))) throw bad("invalid decimal literal", line, "name");
      if (/^0\d/.test(s) && !/[.eE]/.test(s) && /[1-9]/.test(s)) throw bad("leading zeros in decimal integer literals are not permitted", line);
      if (/^0[xXbBoO]/.test(s) || !/[.eE]/.test(s)) push("int", s);
      else push("float", Number(s));
      i += num[0].length;
      continue;
    }
    const name = /^[\p{L}_][\p{L}\p{Nd}_]*/u.exec(text.slice(i, i + 300));
    if (name) {
      push(KEYWORDS.has(name[0]) ? "kw" : "name", name[0]);
      i += name[0].length;
      continue;
    }
    const op = OPS.find((o) => text.startsWith(o, i));
    if (!op) {
      if (/[“”‘’«»]/.test(c)) throw bad(`invalid character '${c}'`, line, "smartquote");
      throw bad(c === "!" || c === "$" || c === "?" ? "invalid syntax" : `invalid character '${c}'`, line);
    }
    if ("([{".includes(op)) opened.push({ op, line });
    if (")]}".includes(op)) {
      const last = opened.pop();
      if (!last) throw bad(`unmatched '${op}'`, line, "bracket");
      if ("([{".indexOf(last.op) !== ")]}".indexOf(op)) throw bad(`closing parenthesis '${op}' does not match opening parenthesis '${last.op}'`, line, "bracket");
    }
    push("op", op);
    i += op.length;
  }
  if (opened.length) throw bad(`'${opened[opened.length - 1].op}' was never closed`, opened[opened.length - 1].line, "bracket");
  if (out.length && out[out.length - 1].t !== "nl") push("nl");
  while (indents.length > 1) {
    indents.pop();
    push("dedent");
  }
  push("end");
  return out;
}

const COMPARE = new Set(["<", ">", "==", ">=", "<=", "!="]);
const AUG = new Set(["+=", "-=", "*=", "/=", "//=", "%=", "**=", "&=", "|=", "^=", ">>=", "<<="]);
const LEVELS = [["|"], ["^"], ["&"], ["<<", ">>"], ["+", "-"], ["*", "/", "//", "%", "@"]];

export function parse(src) {
  let toks = lex(src);
  let p = 0;
  const peek = () => toks[p];
  const at = (v, t = "op") => toks[p].t === t && toks[p].v === v;
  const kw = (v) => at(v, "kw");
  const take = (v, t) => (at(v, t) ? toks[p++] : null);
  const takeKw = (v) => take(v, "kw");
  const shown = (k) => (k.t === "nl" || k.t === "end" ? "end of line" : String(k.v));
  const need = (v, t = "op") => {
    if (at(v, t)) return toks[p++];
    const line = toks[p].t === "nl" || toks[p].t !== "end" ? toks[p].line : (toks[p - 1]?.line ?? 1);
    if (v === ":") throw bad("expected ':'", line, at("=") ? "equal" : "colon");
    throw bad(v === ")" || v === "]" || v === "}" ? "invalid syntax. Perhaps you forgot a comma?" : `invalid syntax near '${shown(toks[p])}'`, line, v === ")" ? "comma" : undefined);
  };
  const ident = () => {
    if (peek().t === "name") return toks[p++].v;
    throw bad(peek().t === "kw" ? `'${peek().v}' is a reserved word` : "invalid syntax", peek().line, peek().t === "kw" ? "reserved" : undefined);
  };

  function fstring(tok) {
    const parts = [];
    const s = tok.v;
    let buf = "";
    let i = 0;
    const flush = () => {
      if (buf) parts.push(tok.raw ? buf : unescape(buf));
      buf = "";
    };
    while (i < s.length) {
      if (s[i] === "{" && s[i + 1] === "{") {
        buf += "{";
        i += 2;
      } else if (s[i] === "}" && s[i + 1] === "}") {
        buf += "}";
        i += 2;
      } else if (s[i] === "}") {
        throw bad("f-string: single '}' is not allowed", tok.line, "bracket");
      } else if (s[i] === "{") {
        flush();
        let depth = 0;
        let j = i + 1;
        let quote = "";
        for (; j < s.length; j++) {
          const c = s[j];
          if (quote) {
            if (c === quote) quote = "";
          } else if (c === "'" || c === '"') quote = c;
          else if ("([{".includes(c)) depth++;
          else if (depth && ")]}".includes(c)) depth--;
          else if (!depth && (c === "}" || c === ":" || (c === "!" && s[j + 1] !== "="))) break;
        }
        if (j >= s.length) throw bad("f-string: expecting '}'", tok.line, "bracket");
        let code = s.slice(i + 1, j);
        if (!code.trim()) throw bad("f-string: valid expression required before '}'", tok.line);
        let conv = "";
        let spec = null;
        let show = "";
        const eq = /^(.*[^=!<>])=\s*$/s.exec(code);
        if (eq) {
          show = code;
          code = eq[1];
        }
        if (s[j] === "!") {
          conv = s[j + 1];
          j += 2;
        }
        if (s[j] === ":") {
          let k = j + 1;
          let d = 0;
          for (; k < s.length; k++) {
            if (s[k] === "{") d++;
            else if (s[k] === "}") {
              if (!d) break;
              d--;
            }
          }
          spec = fstring({ v: s.slice(j + 1, k), line: tok.line, raw: tok.raw });
          j = k;
        }
        if (s[j] !== "}") throw bad("f-string: expecting '}'", tok.line, "bracket");
        const keep = [toks, p];
        toks = lex(code.trim(), tok.line);
        p = 0;
        const e = exprList();
        if (peek().t !== "nl") throw bad("f-string: invalid syntax", tok.line);
        [toks, p] = keep;
        if (show) parts.push(show);
        parts.push({ e, conv: conv || (show && !spec ? "r" : ""), spec });
        i = j + 1;
      } else {
        if (s[i] === "\\" && !tok.raw) buf += s[i++];
        buf += s[i++] ?? "";
      }
    }
    flush();
    return parts;
  }

  function atom() {
    const k = peek();
    const line = k.line;
    if (k.t === "int") {
      p++;
      return { k: "Int", v: BigInt(k.v), line };
    }
    if (k.t === "float") {
      p++;
      return { k: "Float", v: k.v, line };
    }
    if (k.t === "str" || k.t === "fstr") {
      const parts = [];
      let f = false;
      while (peek().t === "str" || peek().t === "fstr") {
        const s = toks[p++];
        if (s.t === "fstr") {
          f = true;
          parts.push(...fstring(s));
        } else parts.push(s.v);
      }
      return f ? { k: "FStr", parts, line } : { k: "Str", v: parts.join(""), line };
    }
    if (k.t === "name") {
      p++;
      if (k.v === "print" && ["str", "int", "float", "name", "fstr"].includes(peek().t)) throw bad("Missing parentheses in call to 'print'. Did you mean print(...)?", line, "print");
      return { k: "Name", id: k.v, line };
    }
    if (k.t === "kw") {
      if (k.v === "True" || k.v === "False" || k.v === "None") {
        p++;
        return { k: "Const", v: k.v === "None" ? null : k.v === "True", line };
      }
      if (k.v === "lambda") return test();
      if (k.v === "yield") return yieldExpr();
      throw bad("invalid syntax", line, "reserved");
    }
    if (take("(")) {
      if (take(")")) return { k: "Tuple", items: [], line };
      if (kw("yield")) {
        const y = yieldExpr();
        need(")");
        return y;
      }
      const first = starOr();
      if (kw("for")) {
        const gens = compFor();
        need(")");
        return { k: "Comp", kind: "gen", elt: first, gens, line };
      }
      if (at(",")) {
        const items = [first];
        while (take(",")) {
          if (at(")")) break;
          items.push(starOr());
        }
        need(")");
        return { k: "Tuple", items, line };
      }
      need(")");
      return { ...first, paren: true };
    }
    if (take("[")) {
      const items = [];
      if (!at("]")) {
        items.push(starOr());
        if (kw("for")) {
          const gens = compFor();
          need("]");
          return { k: "Comp", kind: "list", elt: items[0], gens, line };
        }
        while (take(",")) {
          if (at("]")) break;
          items.push(starOr());
        }
      }
      need("]");
      return { k: "List", items, line };
    }
    if (take("{")) {
      if (take("}")) return { k: "Dict", items: [], line };
      const items = [];
      const one = () => {
        if (take("**")) return [null, orTest()];
        const a = starOr();
        if (take(":")) return [a, test()];
        return [a];
      };
      const first = one();
      const dict = first.length === 2;
      if (kw("for")) {
        const gens = compFor();
        need("}");
        return dict ? { k: "Comp", kind: "dict", key: first[0], elt: first[1], gens, line } : { k: "Comp", kind: "set", elt: first[0], gens, line };
      }
      items.push(first);
      while (take(",")) {
        if (at("}")) break;
        const x = one();
        if ((x.length === 2) !== dict) throw bad("':' expected after dictionary key", peek().line, "colon");
        items.push(x);
      }
      need("}");
      return dict ? { k: "Dict", items, line } : { k: "Set", items: items.map((x) => x[0]), line };
    }
    if (take("...")) return { k: "Const", v: undefined, ellipsis: true, line };
    if (k.t === "indent") throw new Fault("IndentationError", "unexpected indent", line, "indent");
    if (k.t === "op" && k.v === "=") throw bad("invalid syntax. Maybe you meant '==' instead of '='?", line, "equal");
    throw bad("invalid syntax", line, k.t === "nl" ? "unfinished" : undefined);
  }

  function yieldExpr() {
    const line = need("yield", "kw").line;
    if (takeKw("from")) return { k: "YieldFrom", e: test(), line };
    if (peek().t === "nl" || at(")") || at("]") || at("=")) return { k: "Yield", e: null, line };
    return { k: "Yield", e: exprList(), line };
  }

  function compFor() {
    const gens = [];
    while (takeKw("for")) {
      const target = targets();
      need("in", "kw");
      const iter = orTest();
      const ifs = [];
      while (takeKw("if")) ifs.push(orTest());
      gens.push({ target, iter, ifs });
    }
    return gens;
  }

  function targets() {
    const line = peek().line;
    const items = [take("*") ? { k: "Star", e: bin(0), line } : bin(0)];
    let many = false;
    while (take(",")) {
      many = true;
      if (kw("in") || at("=")) break;
      items.push(take("*") ? { k: "Star", e: bin(0), line } : bin(0));
    }
    const x = many ? { k: "Tuple", items, line } : items[0];
    store(x);
    return x;
  }

  function args() {
    const list = [];
    while (!at(")")) {
      const line = peek().line;
      if (take("**")) list.push({ dstar: test() });
      else if (take("*")) list.push({ star: test() });
      else if (peek().t === "name" && toks[p + 1].t === "op" && toks[p + 1].v === "=") {
        const name = toks[p].v;
        p += 2;
        list.push({ name, e: test() });
      } else {
        let e = test();
        if (at(":=")) e = walrus(e);
        if (kw("for")) e = { k: "Comp", kind: "gen", elt: e, gens: compFor(), line };
        if (list.some((x) => x.name)) throw bad("positional argument follows keyword argument", line);
        list.push({ e });
      }
      if (!take(",")) break;
    }
    need(")");
    return list;
  }

  function subscript() {
    const one = () => {
      const line = peek().line;
      let a = null;
      let b = null;
      let c = null;
      if (!at(":")) a = test();
      if (!take(":")) return a;
      if (!at(":") && !at("]") && !at(",")) b = test();
      if (take(":") && !at("]") && !at(",")) c = test();
      return { k: "Slice", a, b, c, line };
    };
    const line = peek().line;
    if (at("]")) throw bad("invalid syntax", line);
    const first = one();
    if (!at(",")) return first;
    const items = [first];
    while (take(",")) {
      if (at("]")) break;
      items.push(one());
    }
    return { k: "Tuple", items, line };
  }

  function primary() {
    let e = atom();
    for (;;) {
      const line = peek().line;
      if (take("(")) e = { k: "Call", f: e, args: args(), line };
      else if (take("[")) {
        const i = subscript();
        need("]");
        e = { k: "Sub", o: e, i, line };
      } else if (take(".")) {
        e = { k: "Attr", o: e, name: ident(), line };
      } else return e;
    }
  }

  function power() {
    const e = primary();
    const line = peek().line;
    if (take("**")) return { k: "Bin", op: "**", a: e, b: unary(), line };
    return e;
  }

  function unary() {
    const line = peek().line;
    for (const op of ["-", "+", "~"]) if (take(op)) return { k: "Un", op, e: unary(), line };
    return power();
  }

  function bin(level) {
    if (level === LEVELS.length) return unary();
    let a = bin(level + 1);
    while (peek().t === "op" && LEVELS[level].includes(peek().v)) {
      const { v: op, line } = toks[p++];
      if (peek().t === "op" && peek().v === op && op === "+" && toks[p + 1].t === "nl") throw bad("invalid syntax", line, "increment");
      a = { k: "Bin", op, a, b: bin(level + 1), line };
    }
    return a;
  }

  function comparison() {
    const a = bin(0);
    const ops = [];
    const rest = [];
    const line = peek().line;
    for (;;) {
      if (peek().t === "op" && COMPARE.has(peek().v)) ops.push(toks[p++].v);
      else if (takeKw("in")) ops.push("in");
      else if (kw("not") && toks[p + 1].t === "kw" && toks[p + 1].v === "in") {
        p += 2;
        ops.push("not in");
      } else if (takeKw("is")) ops.push(takeKw("not") ? "is not" : "is");
      else break;
      rest.push(bin(0));
    }
    return ops.length ? { k: "Cmp", a, ops, rest, line } : a;
  }

  function notTest() {
    const line = peek().line;
    if (takeKw("not")) return { k: "Not", e: notTest(), line };
    return comparison();
  }

  function andTest() {
    const line = peek().line;
    const items = [notTest()];
    while (takeKw("and")) items.push(notTest());
    return items.length > 1 ? { k: "Bool", op: "and", items, line } : items[0];
  }

  function orTest() {
    const line = peek().line;
    const items = [andTest()];
    while (takeKw("or")) items.push(andTest());
    return items.length > 1 ? { k: "Bool", op: "or", items, line } : items[0];
  }

  function params(end) {
    const list = [];
    let bare = false;
    let hadDefault = false;
    while (!at(end)) {
      const line = peek().line;
      if (take("/")) {
        if (!take(",")) break;
        continue;
      }
      if (take("**")) {
        list.push({ name: ident(), kind: "dstar" });
      } else if (take("*")) {
        if (at(",")) bare = true;
        else {
          list.push({ name: ident(), kind: "star" });
          bare = true;
        }
      } else {
        const x = { name: ident(), kind: bare ? "kw" : "pos" };
        if (end === ")" && take(":")) test();
        if (take("=")) {
          x.def = test();
          hadDefault = true;
        } else if (hadDefault && !bare) throw bad("parameter without a default follows parameter with a default", line);
        list.push(x);
      }
      if (end === ")" && take(":")) test();
      if (!take(",")) break;
    }
    const seen = new Set();
    for (const x of list) {
      if (seen.has(x.name)) throw bad(`duplicate argument '${x.name}' in function definition`, peek().line);
      seen.add(x.name);
    }
    return list;
  }

  function test() {
    const line = peek().line;
    if (takeKw("lambda")) {
      const ps = params(":");
      need(":");
      return { k: "Lambda", params: ps, e: test(), line };
    }
    const a = orTest();
    if (takeKw("if")) {
      const c = orTest();
      if (!takeKw("else")) throw bad("expected 'else' after 'if' expression", line, "ifexp");
      return { k: "IfExp", c, a, b: test(), line };
    }
    return a;
  }

  const walrus = (e) => {
    const line = need(":=").line;
    if (e.k !== "Name") throw bad("cannot use assignment expressions here", line);
    return { k: "Walrus", target: e, e: test(), line };
  };

  function starOr() {
    const line = peek().line;
    if (take("*")) return { k: "Star", e: bin(0), line };
    const e = test();
    return at(":=") ? walrus(e) : e;
  }

  function exprList() {
    const line = peek().line;
    const items = [starOr()];
    let many = false;
    while (take(",")) {
      many = true;
      if (peek().t === "nl" || at("=") || at(")") || at(";") || at(":")) break;
      items.push(starOr());
    }
    return many ? { k: "Tuple", items, line } : items[0];
  }

  function store(e) {
    if (e.k === "Name" || e.k === "Attr" || e.k === "Sub") return;
    if (e.k === "Star") return store(e.e);
    if (e.k === "Tuple" || e.k === "List") return e.items.forEach(store);
    const what = { Int: "literal", Float: "literal", Str: "literal", FStr: "f-string expression", Call: "function call", Bin: "expression", Un: "expression", Cmp: "comparison", Const: String(e.v === null ? "None" : e.v === true ? "True" : "False"), Lambda: "lambda" }[e.k] ?? "expression";
    throw bad(`cannot assign to ${what} here. Maybe you meant '==' instead of '='?`, e.line, "equal");
  }

  function block(name, headLine) {
    need(":");
    if (peek().t !== "nl") {
      const body = simpleLine();
      return body;
    }
    p++;
    if (peek().t !== "indent") throw new Fault("IndentationError", `expected an indented block after ${name} on line ${headLine}`, peek().t === "end" ? headLine : peek().line, "indent");
    p++;
    const body = [];
    while (peek().t !== "dedent" && peek().t !== "end") body.push(...statement());
    if (peek().t === "dedent") p++;
    return body;
  }

  function simpleLine() {
    const out = [simple()];
    while (take(";")) {
      if (peek().t === "nl") break;
      out.push(simple());
    }
    if (peek().t !== "nl") {
      const k = peek();
      const prev = toks[p - 1];
      if (k.t === "op" && k.v === "=") throw bad("invalid syntax", k.line, "equal");
      if (k.t === "op" && k.v === ":") throw bad("invalid syntax", k.line, prev.t === "kw" && prev.v === "else" ? "elseif" : undefined);
      throw bad("invalid syntax", k.line, k.t === "name" || k.t === "int" || k.t === "str" ? "operator" : undefined);
    }
    p++;
    return out;
  }

  function dotted() {
    let s = ident();
    while (take(".")) s += `.${ident()}`;
    return s;
  }

  function simple() {
    const { line } = peek();
    if (takeKw("pass")) return { k: "Pass", line };
    if (takeKw("break")) return { k: "Break", line };
    if (takeKw("continue")) return { k: "Continue", line };
    if (takeKw("return")) return { k: "Return", e: peek().t === "nl" || at(";") ? null : exprList(), line };
    if (takeKw("raise")) {
      const e = peek().t === "nl" ? null : test();
      if (takeKw("from")) test();
      return { k: "Raise", e, line };
    }
    if (kw("global") || kw("nonlocal")) {
      const k = toks[p++].v;
      const names = [ident()];
      while (take(",")) names.push(ident());
      return { k: k === "global" ? "Global" : "Nonlocal", names, line };
    }
    if (takeKw("del")) {
      const items = [bin(0)];
      while (take(",")) items.push(bin(0));
      return { k: "Del", items: items.flatMap((x) => (x.k === "Tuple" ? x.items : [x])), line };
    }
    if (takeKw("assert")) {
      const c = test();
      return { k: "Assert", c, msg: take(",") ? test() : null, line };
    }
    if (takeKw("import")) {
      const items = [];
      do {
        const mod = dotted();
        items.push({ mod, as: takeKw("as") ? ident() : null });
      } while (take(","));
      return { k: "Import", items, line };
    }
    if (takeKw("from")) {
      const mod = dotted();
      need("import", "kw");
      if (take("*")) return { k: "From", mod, star: true, items: [], line };
      const par = take("(");
      const items = [];
      do {
        if (par && at(")")) break;
        const name = ident();
        items.push({ name, as: takeKw("as") ? ident() : name });
      } while (take(","));
      if (par) need(")");
      return { k: "From", mod, items, line };
    }
    const e = kw("yield") ? yieldExpr() : exprList();
    if (peek().t === "op" && AUG.has(peek().v)) {
      const op = toks[p++].v.slice(0, -1);
      if (e.k === "Tuple" || e.k === "List") throw bad("illegal expression for augmented assignment", line);
      store(e);
      return { k: "Aug", target: e, op, e: exprList(), line };
    }
    if (at(":") && ["Name", "Attr", "Sub"].includes(e.k) && !e.paren) {
      if (["else", "elif"].includes(e.id)) throw bad("invalid syntax", line);
      p++;
      if (peek().t === "nl") throw bad("invalid syntax", line, "block");
      test();
      return take("=") ? { k: "Assign", targets: [e], e: exprList(), line } : { k: "Pass", line };
    }
    if (at("=")) {
      const targetList = [e];
      let value = null;
      while (take("=")) {
        value = kw("yield") ? yieldExpr() : exprList();
        targetList.push(value);
      }
      targetList.pop();
      targetList.forEach(store);
      return { k: "Assign", targets: targetList, e: value, line };
    }
    return { k: "Expr", e, line };
  }

  const FRENCH = { si: "if", sinon: "else", tantque: "while", pour: "for", afficher: "print", ecrire: "print" };

  function statement() {
    const k = peek();
    const { line } = k;
    if (k.t === "nl") {
      p++;
      return [];
    }
    if (k.t === "indent") throw new Fault("IndentationError", "unexpected indent", line, "indent");
    if (take("@")) {
      const dec = test();
      if (peek().t === "nl") p++;
      const [def] = statement();
      if (!def || (def.k !== "Def" && def.k !== "Class")) throw bad("invalid syntax", line);
      return [{ ...def, decorators: [dec, ...(def.decorators ?? [])] }];
    }
    if (k.t === "kw") {
      if (takeKw("if")) {
        const branch = () => {
          const c = starOr();
          if (at("=")) throw bad("invalid syntax. Maybe you meant '==' or ':=' instead of '='?", line, "equal");
          return c;
        };
        const c = branch();
        const node = { k: "If", c, body: block("'if' statement", line), other: [], line };
        let tail = node;
        while (kw("elif")) {
          const l = toks[p++].line;
          const c2 = branch();
          const next = { k: "If", c: c2, body: block("'elif' statement", l), other: [], line: l };
          tail.other = [next];
          tail = next;
        }
        if (kw("else")) {
          const l = toks[p++].line;
          if (kw("if")) throw bad("expected ':'", l, "elseif");
          tail.other = block("'else' statement", l);
        }
        return [node];
      }
      if (takeKw("while")) {
        const c = starOr();
        if (at("=")) throw bad("invalid syntax. Maybe you meant '==' or ':=' instead of '='?", line, "equal");
        const body = block("'while' statement", line);
        const other = kw("else") ? (p++, block("'else' statement", line)) : null;
        return [{ k: "While", c, body, other, line }];
      }
      if (takeKw("for")) {
        const target = targets();
        need("in", "kw");
        const iter = exprList();
        const body = block("'for' statement", line);
        const other = kw("else") ? (p++, block("'else' statement", line)) : null;
        return [{ k: "For", target, iter, body, other, line }];
      }
      if (takeKw("def")) {
        const name = ident();
        need("(");
        const ps = params(")");
        need(")");
        if (take("->")) test();
        return [{ k: "Def", name, params: ps, body: block("function definition", line), line }];
      }
      if (takeKw("class")) {
        const name = ident();
        const bases = take("(") ? args().map((a) => a.e) : [];
        return [{ k: "Class", name, bases, body: block("class definition", line), line }];
      }
      if (takeKw("try")) {
        const body = block("'try' statement", line);
        const handlers = [];
        while (kw("except")) {
          const l = toks[p++].line;
          let type = null;
          let as = null;
          if (!at(":")) {
            type = test();
            if (takeKw("as")) as = ident();
          }
          handlers.push({ type, as, body: block("'except' statement", l), line: l });
        }
        const other = takeKw("else") ? block("'else' statement", line) : null;
        const last = takeKw("finally") ? block("'finally' statement", line) : null;
        if (!handlers.length && !last) throw bad("expected 'except' or 'finally' block", line);
        return [{ k: "Try", body, handlers, other, last, line }];
      }
      if (takeKw("with")) {
        const items = [];
        do {
          const e = test();
          items.push({ e, as: takeKw("as") ? bin(0) : null });
        } while (take(","));
        return [{ k: "With", items, body: block("'with' statement", line), line }];
      }
      if (k.v === "elif" || k.v === "else") throw bad("invalid syntax", line, "strayelse");
      if (k.v === "except" || k.v === "finally") throw bad("invalid syntax", line);
      if (k.v === "async" || k.v === "await") throw bad("async is not supported here", line);
    }
    if (k.t === "name" && FRENCH[k.v.toLowerCase()] && toks[p + 1].t !== "op") throw bad("invalid syntax", line, "french");
    return simpleLine();
  }

  const body = [];
  while (peek().t !== "end") {
    if (peek().t === "dedent") p++;
    else body.push(...statement());
  }
  return body;
}
