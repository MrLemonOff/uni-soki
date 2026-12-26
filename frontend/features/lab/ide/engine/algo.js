import { runAst } from "./python.js";
import { Fault } from "./stop.js";

const bad = (msg, line, hint) => new Fault("Erreur", msg, line, hint);

const plain = (w) =>
  w
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase();

const OPS = ["<-", ":=", "<=", ">=", "<>", "!=", "==", "**", "..", "\u2190", "\u2264", "\u2265", "\u2260", "+", "-", "*", "/", "^", "<", ">", "=", "(", ")", "[", "]", ",", ":", ";", "\u00d7", "\u00f7", "%"];
const ALIAS = { "\u2190": "<-", ":=": "<-", "\u2264": "<=", "\u2265": ">=", "\u2260": "<>", "!=": "<>", "==": "=", "**": "^", "\u00d7": "*", "\u00f7": "/" };
const JOIN = { "FIN SI": "FINSI", "FIN POUR": "FINPOUR", "FIN TANT": "FINTANTQUE", "TANT QUE": "TANTQUE", "FIN FONCTION": "FINFONCTION", "FIN PROCEDURE": "FINPROCEDURE", "FIN SELON": "FINSELON", "FIN REPETER": "FINREPETER", "RETOUR LIGNE": "RETOUR_LIGNE", "SINON SI": "SINONSI", "FIN ALGORITHME": "FIN" };
const SAME = { AFFICHER: "ECRIRE", SAISIR: "LIRE", ECRIRELN: "ECRIRE_LIGNE", ECRIRELIGNE: "ECRIRE_LIGNE", RETOURLIGNE: "RETOUR_LIGNE", VARIABLE: "VAR", VARIABLES: "VAR", VARS: "VAR", CONSTANTE: "CONST", CONSTANTES: "CONST", RETOURNE: "RETOURNER", RENVOYER: "RETOURNER", BOOLEAN: "BOOLEEN", ENTIERS: "ENTIER", REELS: "REEL", CAR: "CARACTERE", CARACTERES: "CARACTERE", CHAINES: "CHAINE", BOOLEENS: "BOOLEEN", FINTQ: "FINTANTQUE", REPETE: "REPETER", ALGO: "ALGORITHME", PROGRAMME: "ALGORITHME" };
const KEY = new Set("ALGORITHME DEBUT FIN VAR CONST SI ALORS SINON SINONSI FINSI POUR FAIRE FINPOUR TANTQUE FINTANTQUE REPETER JUSQUA FINREPETER SELON CAS AUTRE FINSELON FONCTION PROCEDURE FINFONCTION FINPROCEDURE RETOURNER LIRE ECRIRE ECRIRE_LIGNE RETOUR_LIGNE MOD DIV ET OU NON VRAI FAUX ENTIER REEL CARACTERE CHAINE BOOLEEN TABLEAU".split(" "));
const TYPES = { ENTIER: "int", REEL: "float", CARACTERE: "str", CHAINE: "str", BOOLEEN: "bool" };
const FUNCS = { RACINE: "@racine", SQRT: "@racine", ABS: "abs", LONGUEUR: "len", TAILLE: "len", ENT: "@ent", PARTIE_ENTIERE: "@ent", ARRONDI: "round", ALEATOIRE: "@alea", PUISSANCE: "pow", CARRE: "@carre", MAX: "max", MIN: "min", CODE: "ord", MAJUSCULE: "@maj", MINUSCULE: "@min" };

function lex(src) {
  const text = src.replace(/\r\n?/g, "\n");
  const out = [];
  let line = 1;
  let col = 0;
  let i = 0;
  const push = (t, v, raw) => out.push({ t, v, raw, line, col });
  while (i < text.length) {
    const c = text[i];
    if (c === "\n") {
      push("nl");
      line++;
      i++;
      col = 0;
      continue;
    }
    if (/\s/.test(c)) {
      col += c === "\t" ? 4 : 1;
      i++;
      continue;
    }
    if (text.startsWith("//", i) || c === "#") {
      while (i < text.length && text[i] !== "\n") i++;
      continue;
    }
    if (text.startsWith("/*", i) || (c === "{" && text.indexOf("}", i) > 0)) {
      const stop = c === "{" ? "}" : "*/";
      const end = text.indexOf(stop, i + 1);
      if (end < 0) throw bad("commentaire jamais ferm\u00e9", line, "comment");
      for (; i < end + stop.length; i++) if (text[i] === "\n") line++;
      continue;
    }
    if (c === '"' || c === "\u201c" || c === "'") {
      const close = c === "\u201c" ? "\u201d" : c;
      const end = text.indexOf(close, i + 1);
      if (end < 0 || text.slice(i, end).includes("\n")) throw bad("il manque le guillemet de fin", line, "quote");
      push("str", text.slice(i + 1, end));
      col += end + 1 - i;
      i = end + 1;
      continue;
    }
    const num = /^\d+(?:\.(?!\.)\d+)?(?:[eE][+-]?\d+)?/.exec(text.slice(i, i + 60));
    if (num) {
      push(/[.eE]/.test(num[0]) ? "flt" : "int", num[0]);
      i += num[0].length;
      col += num[0].length;
      continue;
    }
    const word = /^(jusqu\s*['\u2019]?\s*[a\u00e0](?![\p{L}\p{Nd}_])|[\p{L}_][\p{L}\p{Nd}_]*)/iu.exec(text.slice(i, i + 120));
    if (word) {
      const raw = word[0];
      let k = plain(raw);
      if (/^JUSQU/.test(k)) k = "JUSQUA";
      k = SAME[k] ?? k;
      const last = out[out.length - 1];
      const pair = last?.t === "key" || last?.t === "id" ? JOIN[`${last.key ?? last.v} ${k}`] : null;
      if (pair) {
        last.t = "key";
        last.v = pair;
        last.key = pair;
      } else if (last?.v === "FINTANTQUE" && k === "QUE" && last.t === "key") {
        last.done = true;
      } else out.push({ t: KEY.has(k) ? "key" : "id", v: KEY.has(k) ? k : raw, key: k, raw, line, col });
      i += raw.length;
      col += raw.length;
      continue;
    }
    const op = OPS.find((o) => text.startsWith(o, i));
    if (!op) throw bad(`caract\u00e8re inattendu : ${c}`, line, /[\u00ab\u00bb\u2018\u2019]/.test(c) ? "smartquote" : undefined);
    push("op", ALIAS[op] ?? op);
    i += op.length;
    col += op.length;
  }
  push("nl");
  push("end");
  return out;
}

const name = (id, line) => ({ k: "Name", id, line });
const num = (v, line) => ({ k: "Int", v: BigInt(v), line });
const callOf = (f, args, line) => ({ k: "Call", f: name(f, line), args: args.map((e) => ({ e })), line });

export function parseAlgo(src) {
  const toks = lex(src);
  let p = 0;
  const peek = (n = 0) => toks[Math.min(p + n, toks.length - 1)];
  const is = (v, t = "key") => peek().t === t && peek().v === v;
  const op = (v) => is(v, "op");
  const take = (v, t) => (is(v, t) ? toks[p++] : null);
  const takeOp = (v) => take(v, "op");
  const word = (w) => peek().key === w;
  const shown = () => (peek().t === "nl" ? "la fin de la ligne" : peek().t === "end" ? "la fin du programme" : `\u00ab ${peek().raw ?? peek().v} \u00bb`);
  const need = (v, t, what, hint) => take(v, t) ?? (() => { throw bad(`${what ?? v} attendu, trouv\u00e9 ${shown()}`, peek().t === "nl" ? peek().line : peek().line, hint); })();
  const skip = () => {
    while (peek().t === "nl" || op(";")) p++;
  };
  const count = (k) => toks.filter((x) => x.t === "key" && x.v === k).length;
  const long = (start, mark) => {
    let n = 0;
    toks.forEach((x, i) => {
      if (x.t !== "key" || x.v !== start) return;
      let j = i;
      while (toks[j].t !== "nl" && !(toks[j].t === "key" && toks[j].v === mark)) j++;
      if (toks[j].t === "nl" || toks[j + 1].t === "nl") n++;
    });
    return n;
  };
  const closed = { SI: count("FINSI") >= long("SI", "ALORS"), POUR: count("FINPOUR") >= long("POUR", "FAIRE"), TANTQUE: count("FINTANTQUE") >= long("TANTQUE", "FAIRE") };
  const breaks = count("RETOUR_LIGNE") + count("ECRIRE_LIGNE") > 0;

  const globals = new Map();
  const subs = new Map();
  let locals = null;
  const typeOf = (n) => locals?.get(n) ?? globals.get(n);

  const ident = (what = "un nom") => {
    if (peek().t === "id") return toks[p++].v;
    throw bad(peek().t === "key" ? `${peek().raw} est un mot r\u00e9serv\u00e9, choisis un autre nom` : `${what} attendu, trouv\u00e9 ${shown()}`, peek().line, peek().t === "key" ? "reserved" : undefined);
  };

  function type() {
    const { line } = peek();
    if (take("TABLEAU")) {
      const dims = [];
      while (takeOp("[")) {
        do dims.push(range());
        while (takeOp(","));
        need("]", "op");
      }
      if (word("DE") || word("D")) p++;
      return { arr: true, dims, of: peek().t === "key" && (peek().v in TYPES) ? type() : { base: "ENTIER" } };
    }
    if (peek().t === "key" && peek().v in TYPES) return { base: toks[p++].v };
    throw bad(`type attendu (ENTIER, REEL, CARACTERE, CHAINE, BOOLEEN, TABLEAU), trouv\u00e9 ${shown()}`, line, "algotype");
  }
  function range() {
    const a = expr();
    if (takeOp("..")) return { from: a, to: expr() };
    return { from: num(1, peek().line), to: a };
  }

  const blank = (t, line) => {
    if (!t.arr) return null;
    const build = ([d, ...rest]) => callOf("@tab", [d.from, d.to, rest.length ? { k: "Lambda", params: [], e: build(rest), line } : { k: "Const", v: null, line }], line);
    return t.dims.length ? build(t.dims) : { k: "List", items: [], line };
  };

  function vars(into) {
    const out = [];
    for (;;) {
      skip();
      if (peek().t !== "id" && !is("TABLEAU")) break;
      const { line } = peek();
      const names = [];
      if (take("TABLEAU")) {
        const n = ident();
        const dims = [];
        while (takeOp("[")) {
          do dims.push(range());
          while (takeOp(","));
          need("]", "op");
        }
        const of = takeOp(":") ? type() : { base: "ENTIER" };
        into.set(n, { arr: true, dims, of });
        out.push({ k: "Assign", targets: [name(n, line)], e: blank(into.get(n), line), line });
        continue;
      }
      do {
        const n = ident();
        const dims = [];
        while (takeOp("[")) {
          do dims.push(range());
          while (takeOp(","));
          need("]", "op");
        }
        names.push([n, dims]);
      } while (takeOp(","));
      need(":", "op", "deux points et un type", "algotype");
      const t = type();
      for (const [n, dims] of names) {
        const full = dims.length ? { arr: true, dims, of: t } : t;
        into.set(n, full);
        const e = blank(full, line);
        if (e) out.push({ k: "Assign", targets: [name(n, line)], e, line });
      }
    }
    return out;
  }

  function constants(into) {
    const out = [];
    for (;;) {
      skip();
      if (peek().t !== "id") break;
      const { line } = peek();
      const n = ident();
      if (!takeOp("=")) need("<-", "op", "le signe =");
      out.push({ k: "Assign", targets: [name(n, line)], e: expr(), line });
      into.set(n, { constant: true });
    }
    return out;
  }

  function atom() {
    const k = peek();
    const { line } = k;
    if (k.t === "int") {
      p++;
      return { k: "Int", v: BigInt(k.v), line };
    }
    if (k.t === "flt") {
      p++;
      return { k: "Float", v: Number(k.v), line };
    }
    if (k.t === "str") {
      p++;
      return { k: "Str", v: k.v, line };
    }
    if (take("VRAI")) return { k: "Const", v: true, line };
    if (take("FAUX")) return { k: "Const", v: false, line };
    if (takeOp("(")) {
      const e = expr();
      need(")", "op", "une parenth\u00e8se fermante", "bracket");
      return e;
    }
    if (k.t === "id") {
      p++;
      let e = name(k.v, line);
      if (op("(")) {
        const args = argList();
        if (subs.has(k.v)) {
          const s = subs.get(k.v);
          s.calls.push({ line, n: args.length });
          e = callOf(k.v, args, line);
          e.sub = k.v;
        } else if (FUNCS[k.key]) e = callOf(FUNCS[k.key], args, line);
        else {
          e = callOf(k.v, args, line);
          e.sub = k.v;
        }
      }
      while (takeOp("[")) {
        do e = { k: "Sub", o: e, i: callOf("@pos", [e, expr()], line), line };
        while (takeOp(","));
        need("]", "op", "un crochet fermant", "bracket");
      }
      return e;
    }
    throw bad(`expression attendue, trouv\u00e9 ${shown()}`, line, k.t === "nl" ? "unfinished" : undefined);
  }
  function argList() {
    need("(", "op");
    const args = [];
    while (!op(")")) {
      args.push(expr());
      if (!takeOp(",")) break;
    }
    need(")", "op", "une parenth\u00e8se fermante", "bracket");
    return args;
  }
  function power() {
    const a = atom();
    const { line } = peek();
    return takeOp("^") ? { k: "Bin", op: "**", a, b: unary(), line } : a;
  }
  function unary() {
    const { line } = peek();
    if (takeOp("-")) return { k: "Un", op: "-", e: unary(), line };
    if (takeOp("+")) return unary();
    return power();
  }
  function product() {
    let a = unary();
    for (;;) {
      const { line } = peek();
      const o = takeOp("*") ? "*" : takeOp("/") ? "/" : take("MOD") || takeOp("%") ? "%" : take("DIV") ? "//" : null;
      if (!o) return a;
      a = { k: "Bin", op: o, a, b: unary(), line };
    }
  }
  function sum() {
    let a = product();
    for (;;) {
      const { line } = peek();
      const o = takeOp("+") ? "+" : takeOp("-") ? "-" : null;
      if (!o) return a;
      a = { k: "Bin", op: o, a, b: product(), line };
    }
  }
  function compare() {
    const a = sum();
    const { line } = peek();
    const ops = [];
    const rest = [];
    while (peek().t === "op" && ["<", ">", "<=", ">=", "=", "<>"].includes(peek().v)) {
      const { v } = toks[p++];
      ops.push(v === "=" ? "==" : v === "<>" ? "!=" : v);
      rest.push(sum());
    }
    return ops.length ? { k: "Cmp", a, ops, rest, line } : a;
  }
  function not() {
    const { line } = peek();
    return take("NON") ? { k: "Not", e: not(), line } : compare();
  }
  function and() {
    const { line } = peek();
    const items = [not()];
    while (take("ET")) items.push(not());
    return items.length > 1 ? { k: "Bool", op: "and", items, line } : items[0];
  }
  function expr() {
    const { line } = peek();
    const items = [and()];
    while (take("OU")) items.push(and());
    return items.length > 1 ? { k: "Bool", op: "or", items, line } : items[0];
  }

  const refsOf = (e) => (e.k === "Call" && e.sub ? (subs.get(e.sub)?.refs ?? []) : []);

  function store(target, value, line) {
    const root = target.k === "Name" ? target.id : null;
    const t = root ? typeOf(root) : null;
    if (t?.constant) throw bad(`${root} est une constante, sa valeur ne change pas`, line, "const");
    const refs = refsOf(value);
    if (refs.length) return byRef(value, target, line);
    const base = root ? (t && !t.arr ? t.base : null) : elementType(target);
    const e = base ? callOf("@type", [{ k: "Str", v: base, line }, value], line) : value;
    return { k: "Assign", targets: [target], e, line };
  }
  const elementType = (e) => {
    let depth = 0;
    while (e.k === "Sub") {
      e = e.o;
      depth++;
    }
    let t = e.k === "Name" ? typeOf(e.id) : null;
    while (t?.arr) t = t.of;
    return depth && t && !t.constant ? t.base : null;
  };
  const lvalue = (e) => e.k === "Name" || e.k === "Sub";
  const byRef = (call, target, line) => {
    const { refs } = subs.get(call.sub);
    const outs = refs.map((i) => {
      const a = call.args[i]?.e;
      if (!a || !lvalue(a)) throw bad(`le param\u00e8tre ${i + 1} de ${call.sub} est pass\u00e9 par variable (VAR) : donne une variable`, line, "algoref");
      return a;
    });
    return { k: "Assign", targets: [{ k: "Tuple", items: [target ?? name("$_", line), ...outs], line }], e: call, line };
  };

  function read(line) {
    const paren = takeOp("(");
    const out = [];
    do {
      const e = atom();
      if (!lvalue(e)) throw bad("LIRE attend une variable", line, "algoread");
      const t = e.k === "Name" ? typeOf(e.id)?.base : elementType(e);
      out.push({ k: "Assign", targets: [e], e: callOf("@lire", [{ k: "Str", v: t ?? "", line }], line), line });
    } while (takeOp(","));
    if (paren) need(")", "op", "une parenth\u00e8se fermante", "bracket");
    return out;
  }
  function write(end, line) {
    const paren = takeOp("(");
    const args = [];
    if (!(paren && op(")")) && peek().t !== "nl") {
      do args.push(expr());
      while (takeOp(","));
    }
    if (paren) need(")", "op", "une parenth\u00e8se fermante", "bracket");
    return { k: "Expr", e: callOf("@ecrire", [{ k: "Str", v: end, line }, ...args], line), line };
  }

  const inline = () => peek().t !== "nl";
  const STOP = new Set(["FIN", "FINSI", "SINON", "SINONSI", "FINPOUR", "FINTANTQUE", "JUSQUA", "FINREPETER", "FINSELON", "FINFONCTION", "FINPROCEDURE", "CAS", "AUTRE"]);
  function body(col, open, explicit) {
    const out = [];
    for (;;) {
      skip();
      if (peek().t === "end" || (peek().t === "key" && STOP.has(peek().v)) || is("FONCTION") || is("PROCEDURE")) return out;
      if (!explicit && peek().col <= col) return out;
      out.push(...statement());
    }
  }
  const ending = (word1, text, line, explicit) => {
    skip();
    if (explicit) {
      if (!take(word1)) throw bad(`il manque ${text} pour la ligne ${line}`, line, "algoend");
    } else if (is(word1) && peek().col >= 0) take(word1);
  };

  function statement() {
    const k = peek();
    const { line, col } = k;
    if (k.t === "key") {
      p++;
      switch (k.v) {
        case "SI": {
          const c = expr();
          if (!take("ALORS")) throw bad(`ALORS attendu apr\u00e8s la condition, trouv\u00e9 ${shown()}`, line, "alors");
          const single = inline();
          const a = single ? statement() : body(col, "SI", closed.SI);
          const node = { k: "If", c, body: a, other: [], line };
          if (single) {
            const keep = p;
            skip();
            if (is("SINONSI") && peek().col >= col) {
              toks[p] = { ...toks[p], v: "SI" };
              node.other = statement();
              return [node];
            }
            if (!is("SINON")) {
              p = keep;
              return [node];
            }
          } else skip();
          if (is("SINONSI")) {
            const l = peek().line;
            toks[p] = { ...toks[p], v: "SI", col };
            const from = p;
            node.other = statement();
            node.other[0].line = l;
            if (from === p) throw bad("SINON SI incomplet", l);
            return [node];
          }
          if (take("SINON")) {
            node.other = inline() ? statement() : body(col, "SI", closed.SI);
            if (single && !(skip(), is("FINSI"))) return [node];
          }
          if (!single || is("FINSI")) ending("FINSI", "FIN SI", line, closed.SI);
          return [node];
        }
        case "POUR": {
          const v = ident("une variable");
          if (locals && !locals.has(v)) locals.set(v, { base: "ENTIER" });
          let a;
          if (takeOp("<-") || takeOp("=")) a = expr();
          else {
            if (word("ALLANT") || word("VARIANT")) p++;
            if (!word("DE")) throw bad(`DE attendu : POUR ${v} DE 1 A n FAIRE`, line, "pour");
            p++;
            a = expr();
          }
          if (is("JUSQUA")) p++;
          else if (word("A")) p++;
          else throw bad(`A attendu : POUR ${v} DE 1 A n FAIRE`, line, "pour");
          const b = expr();
          let s = null;
          if (word("PAS") || word("PAR")) {
            p++;
            if (word("PAS")) p++;
            if (word("DE")) p++;
            if (takeOp("=")) p += 0;
            s = expr();
          }
          if (!take("FAIRE") && peek().t !== "nl") throw bad(`FAIRE attendu, trouv\u00e9 ${shown()}`, line, "faire");
          const single = inline();
          const list = single ? statement() : body(col, "POUR", closed.POUR);
          if (!single) ending("FINPOUR", "FIN POUR", line, closed.POUR);
          return [{ k: "For", target: name(v, line), iter: callOf("@pour", s ? [a, b, s] : [a, b], line), body: list, other: null, line }];
        }
        case "TANTQUE": {
          const c = expr();
          if (!take("FAIRE") && peek().t !== "nl") throw bad(`FAIRE attendu, trouv\u00e9 ${shown()}`, line, "faire");
          const single = inline();
          const list = single ? statement() : body(col, "TANTQUE", closed.TANTQUE);
          if (!single) ending("FINTANTQUE", "FIN TANT QUE", line, closed.TANTQUE);
          return [{ k: "While", c, body: list, other: null, line }];
        }
        case "REPETER": {
          const list = inline() ? statement() : body(col, "REPETER", true);
          skip();
          const l = peek().line;
          if (!take("JUSQUA")) throw bad(`il manque JUSQU'A pour le REPETER de la ligne ${line}`, line, "algoend");
          const c = expr();
          return [{ k: "While", c: { k: "Const", v: true, line }, body: [...list, { k: "If", c, body: [{ k: "Break", line: l }], other: [], line: l }], other: null, line }];
        }
        case "SELON": {
          const e = expr();
          take("FAIRE");
          const branches = [];
          let other = [];
          for (;;) {
            skip();
            if (take("AUTRE") || take("SINON")) {
              if (word("CAS")) p++;
              takeOp(":");
              other = body(-1, "SELON", true);
              continue;
            }
            if (is("FINSELON") || is("FIN") || peek().t === "end") break;
            take("CAS");
            const l = peek().line;
            const values = [expr()];
            while (takeOp(",")) values.push(expr());
            need(":", "op", "deux points apr\u00e8s la valeur");
            const list = [];
            if (inline()) list.push(...statement());
            else for (skip(); !is("CAS") && !is("AUTRE") && !is("SINON") && !is("FINSELON") && peek().t !== "end" && !(["int", "str"].includes(peek().t)); skip()) list.push(...statement());
            branches.push({ c: { k: "Cmp", a: e, ops: ["in"], rest: [{ k: "List", items: values, line: l }], line: l }, list, line: l });
          }
          if (!take("FINSELON")) throw bad(`il manque FIN SELON pour la ligne ${line}`, line, "algoend");
          return branches.length ? branches.reduceRight((rest, b) => [{ k: "If", c: b.c, body: b.list, other: rest, line: b.line }], other) : other;
        }
        case "RETOURNER": {
          if (!locals) throw bad("RETOURNER s'utilise seulement dans une fonction", line, "outside");
          return [{ k: "Return", e: inline() && !op(";") ? expr() : null, line }];
        }
        case "LIRE":
          return read(line);
        case "ECRIRE":
          return [write(breaks ? "" : "\n", line)];
        case "ECRIRE_LIGNE":
          return [write("\n", line)];
        case "RETOUR_LIGNE":
          if (takeOp("(")) need(")", "op");
          return [{ k: "Expr", e: callOf("@ecrire", [{ k: "Str", v: "\n", line }], line), line }];
        case "DEBUT":
          return body(-1, "DEBUT", true).concat(take("FIN") ? [] : []);
        default:
          throw bad(k.v === "ALORS" ? "ALORS sans SI" : k.v === "FAIRE" ? "FAIRE sans POUR ni TANT QUE" : `instruction attendue, trouv\u00e9 \u00ab ${k.raw} \u00bb`, line);
      }
    }
    if (k.t !== "id") throw bad(`instruction attendue, trouv\u00e9 ${shown()}`, line);
    const e = atom();
    if (takeOp("<-")) return [store(e, expr(), line)];
    if (op("=") && lvalue(e)) throw bad("pour donner une valeur, utilise <- et pas =", line, "algoassign");
    if (e.k === "Call") return [refsOf(e).length ? byRef(e, null, line) : { k: "Expr", e, line }];
    throw bad(`<- attendu apr\u00e8s \u00ab ${k.raw} \u00bb, trouv\u00e9 ${shown()}`, line, "algoassign");
  }

  function routine() {
    const proc = toks[p++].v === "PROCEDURE";
    const { line } = peek();
    const id = ident("un nom");
    const params = [];
    const refs = [];
    locals = new Map();
    if (takeOp("(")) {
      while (!op(")")) {
        const byVar = !!take("VAR") || ((word("S") || word("ES")) && peek(1).v === ":" ? (p += 2, true) : false);
        const group = [ident()];
        while (op(",") && peek(1).t === "id" && [",", ":"].includes(peek(2).v)) {
          p++;
          group.push(ident());
        }
        const t = takeOp(":") ? type() : { base: null };
        for (const n of group) {
          if (byVar && !t.arr) refs.push(params.length);
          params.push({ name: n, kind: "pos" });
          locals.set(n, t);
        }
        if (!takeOp(",") && !takeOp(";")) break;
      }
      need(")", "op", "une parenth\u00e8se fermante", "bracket");
    }
    if (takeOp(":")) type();
    const sub = subs.get(id) ?? { calls: [] };
    sub.refs = refs;
    subs.set(id, sub);
    const pre = [];
    for (;;) {
      skip();
      if (take("VAR")) pre.push(...vars(locals));
      else if (take("CONST")) pre.push(...constants(locals));
      else break;
    }
    const opened = take("DEBUT");
    const list = body(-1, "DEBUT", true);
    skip();
    const want = proc ? "FINPROCEDURE" : "FINFONCTION";
    if (!take(want) && !take("FIN") && !take(proc ? "FINFONCTION" : "FINPROCEDURE")) throw bad(`il manque ${proc ? "Fin Procedure" : "Fin Fonction"} pour ${id}`, line, "algoend");
    if (!opened && !list.length && !pre.length) throw bad(`${id} est vide`, line);
    const mine = locals;
    locals = null;
    const all = [...pre, ...list];
    if (refs.length) {
      const outs = refs.map((i) => params[i].name);
      const wrap = (body1) =>
        body1.forEach((s) => {
          if (s.k === "Return") s.e = { k: "Tuple", items: [s.e ?? { k: "Const", v: null, line: s.line }, ...outs.map((n) => name(n, s.line))], line: s.line };
          for (const key of ["body", "other"]) if (Array.isArray(s[key])) wrap(s[key]);
        });
      wrap(all);
      all.push({ k: "Return", e: { k: "Tuple", items: [{ k: "Const", v: null, line }, ...outs.map((n) => name(n, line))], line }, line: toks[p - 1].line });
    }
    const touched = new Set();
    const scan = (l) =>
      l.forEach((s) => {
        if (s.k === "Assign") s.targets.forEach((t) => (t.k === "Tuple" ? t.items : [t]).forEach((x) => x.k === "Name" && touched.add(x.id)));
        for (const key of ["body", "other"]) if (Array.isArray(s[key])) scan(s[key]);
      });
    scan(all);
    return { k: "Def", name: id, params, body: all, line, touched: [...touched].filter((n) => !mine.has(n)) };
  }

  toks.forEach((x, i) => {
    if (x.t === "key" && (x.v === "FONCTION" || x.v === "PROCEDURE") && toks[i + 1]?.t === "id") {
      const refs = [];
      let depth = 0;
      let index = 0;
      let byVar = false;
      for (let j = i + 2; j < toks.length && toks[j].t !== "nl"; j++) {
        const y = toks[j];
        if (y.v === "(" || y.v === "[") depth++;
        else if (y.v === ")" || y.v === "]") {
          if (!--depth) break;
        } else if (depth === 1 && y.t === "key" && y.v === "VAR") byVar = true;
        else if (depth === 1 && y.t === "id" && [",", ":", ")", ";"].includes(toks[j + 1].v)) {
          let k = j + 1;
          while (toks[k].v === "," && toks[k + 1].t === "id") k += 2;
          if (byVar && !(toks[k].v === ":" && toks[k + 1].v === "TABLEAU")) refs.push(index);
          index++;
          if (toks[j + 1].v === ":") byVar = false;
        }
      }
      subs.set(toks[i + 1].v, { refs, calls: [], n: index });
    }
  });

  const defs = [];
  const main = [];
  let open = false;
  for (;;) {
    skip();
    if (peek().t === "end") break;
    if (is("FONCTION") || is("PROCEDURE")) defs.push(routine());
    else if (take("ALGORITHME")) while (peek().t !== "nl") p++;
    else if (take("VAR")) main.push(...vars(globals));
    else if (take("CONST")) main.push(...constants(globals));
    else if (take("DEBUT")) open = peek().line;
    else if (is("FIN") && open) {
      p++;
      open = false;
      takeOp(".");
    } else if (peek().t === "key" && STOP.has(peek().v)) throw bad(`${peek().raw} en trop : rien \u00e0 fermer ici`, peek().line, "algoend");
    else main.push(...statement());
  }
  if (open) throw bad("il manque FIN \u00e0 la fin du programme", open, "algoend");
  for (const d of defs) {
    const g = d.touched.filter((n) => globals.has(n));
    if (g.length) d.body.unshift({ k: "Global", names: g, line: d.line });
  }
  return [...defs, ...main];
}

export function algoTools(rt, session) {
  const { R } = rt;
  const { fail, F, wantInt } = R;
  const offsets = new WeakMap();
  const input = [];
  const tools = {
    "@racine": (a) => R.modules.math().sqrt(a),
    "@carre": (a) => R.mul(a[0], a[0]),
    "@ent": (a) => R.modules.math().floor(a),
    "@alea": (a) => R.modules.random().randint(a),
    "@maj": (a) => a[0].toUpperCase(),
    "@min": (a) => a[0].toLowerCase(),
    "@tab": ([from, to, make]) => {
      const a = wantInt(from);
      const b = wantInt(to);
      if (b - a > 200000) fail("MemoryError", "tableau trop grand");
      const l = Array.from({ length: Math.max(0, b - a + 1) }, () => (make === null ? null : R.call(make, [])));
      offsets.set(l, a);
      return l;
    },
    "@pos": ([o, i]) => {
      const from = typeof o === "string" ? 1 : (offsets.get(o) ?? 1);
      const n = R.len(o);
      const k = wantInt(i);
      if (k < from || k >= from + n) fail("IndexError", `indice ${k} hors du tableau (de ${from} \u00e0 ${from + n - 1})`, "index");
      return k - from;
    },
    "@pour": ([a, b, s]) => {
      const step = s === undefined ? 1 : wantInt(s);
      const to = wantInt(b);
      return R.T.range.call([a, step > 0 ? to + 1 : to - 1, step]);
    },
    "@type": ([base, v]) => {
      if (base === "REEL" && typeof v === "number") return F(v);
      if (base === "ENTIER" && v !== null && R.T.float === typeName(v)) {
        if (Number.isInteger(v.v)) return v.v;
        fail("TypeError", `${R.str(v)} est un REEL, la variable est un ENTIER`, "algoint");
      }
      if ((base === "CHAINE" || base === "CARACTERE") && typeof v !== "string") fail("TypeError", `${R.str(v)} n'est pas un texte`, "algotype");
      if ((base === "ENTIER" || base === "REEL") && typeof v === "string") fail("TypeError", `"${v}" est un texte, la variable est un ${base}`, "algotype");
      return v;
    },
    "@lire": ([base]) => {
      if (base !== "CHAINE" && !input.length) {
        const line = R.B.input([]);
        input.push(...(base === "CARACTERE" ? [line] : line.trim().split(/\s+/)));
      }
      const raw = base === "CHAINE" ? R.B.input([]) : input.shift();
      if (base === "ENTIER") return R.T.int.call([raw]);
      if (base === "REEL") return R.T.float.call([raw.replace(",", ".")]);
      if (base === "BOOLEEN") return /^(vrai|true|1|oui)$/i.test(raw);
      if (base === "" && /^[+-]?\d+$/.test(raw)) return Number(raw);
      if (base === "" && /^[+-]?\d*\.\d+$/.test(raw)) return F(Number(raw));
      return raw;
    },
    "@ecrire": ([end, ...a]) => {
      rt.write(a.map((v) => (v === true ? "VRAI" : v === false ? "FAUX" : v !== null && R.T.float === typeName(v) && Number.isInteger(v.v) && Math.abs(v.v) < 1e15 ? String(v.v) : v !== null && R.T.float === typeName(v) ? String(Number(v.v.toPrecision(12))) : R.str(v))).join("") + end);
      return null;
    },
  };
  const typeName = (v) => R.T.type.call([v]);
  for (const [k, f] of Object.entries(tools)) R.B[k] = Object.assign((a) => f(a), { sys: true, bn: k.slice(1) });
}

export function runAlgo(session) {
  let ast;
  try {
    ast = parseAlgo(session.code);
  } catch (e) {
    if (!(e instanceof Fault)) throw e;
    return { status: "error", out: [], files: session.files, inputs: 0, steps: [], error: { type: e.type, message: e.message, line: e.line, hint: e.hint, build: true } };
  }
  return runAst(ast, session, algoTools);
}
