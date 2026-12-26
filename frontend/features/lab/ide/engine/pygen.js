import { Fault } from "./stop.js";

const J = JSON.stringify;

function targetNames(e, add) {
  if (e.k === "Name") add(e.id);
  else if (e.k === "Tuple" || e.k === "List") e.items.forEach((x) => targetNames(x, add));
  else if (e.k === "Star") targetNames(e.e, add);
}

function eachExpr(node, f) {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) return node.forEach((x) => eachExpr(x, f));
  if (node.k === "Def" || node.k === "Class") return;
  if (node.k) f(node);
  for (const key of Object.keys(node)) if (key !== "line" && typeof node[key] === "object") eachExpr(node[key], f);
}

function bound(body) {
  const names = new Set();
  const globals = new Set();
  const nonlocals = new Set();
  const add = (n) => names.add(n);
  const walk = (list) =>
    list?.forEach((s) => {
      switch (s.k) {
        case "Assign":
          s.targets.forEach((t) => targetNames(t, add));
          break;
        case "Aug":
          targetNames(s.target, add);
          break;
        case "For":
          targetNames(s.target, add);
          walk(s.body);
          walk(s.other);
          break;
        case "While":
        case "If":
          walk(s.body);
          walk(s.other);
          break;
        case "Def":
        case "Class":
          add(s.name);
          break;
        case "Import":
          s.items.forEach((i) => add(i.as ?? i.mod.split(".")[0]));
          break;
        case "From":
          s.items.forEach((i) => add(i.as));
          break;
        case "Try":
          walk(s.body);
          s.handlers.forEach((h) => {
            if (h.as) add(h.as);
            walk(h.body);
          });
          walk(s.other);
          walk(s.last);
          break;
        case "With":
          s.items.forEach((i) => i.as && targetNames(i.as, add));
          walk(s.body);
          break;
        case "Del":
          s.items.forEach((t) => t.k === "Name" && add(t.id));
          break;
        case "Global":
          s.names.forEach((n) => globals.add(n));
          break;
        case "Nonlocal":
          s.names.forEach((n) => nonlocals.add(n));
          break;
        default:
      }
    });
  walk(body);
  eachExpr(body, (e) => e.k === "Walrus" && add(e.target.id));
  for (const n of [...globals, ...nonlocals]) names.delete(n);
  return { names, globals, nonlocals };
}

function globalsIn(node, out) {
  if (!node || typeof node !== "object") return out;
  if (Array.isArray(node)) {
    node.forEach((x) => globalsIn(x, out));
    return out;
  }
  if (node.k === "Global") node.names.forEach((n) => out.add(n));
  for (const key of ["body", "other", "handlers", "last"]) globalsIn(node[key], out);
  return out;
}

const yields = (body) => {
  let found = false;
  eachExpr(body, (e) => (found ||= e.k === "Yield" || e.k === "YieldFrom"));
  return found;
};

export function generate(ast, { trace, name = "__main__", builtins, starNames }) {
  let uid = 0;
  const id = (p) => `${p}${++uid}`;
  const top = bound(ast);
  globalsIn(ast, top.names);
  eachStar(ast);
  function eachStar(list) {
    list?.forEach((s) => {
      if (s.k === "From" && s.star) (starNames(s.mod) ?? []).forEach((n) => top.names.add(n));
      for (const key of ["body", "other", "last"]) if (Array.isArray(s[key]) && s.k !== "Def" && s.k !== "Class") eachStar(s[key]);
    });
  }
  const root = { kind: "module", names: top.names, parent: null };

  let scope = root;
  let func = { temps: [], first: null, cls: null, loops: [], exc: null, gen: false };

  const temp = () => {
    const t = id("t");
    func.temps.push(t);
    return t;
  };
  const within = (s, f) => {
    const keep = scope;
    scope = { ...s, parent: scope };
    try {
      return f();
    } finally {
      scope = keep;
    }
  };

  const find = (n) => {
    let s = scope;
    let current = true;
    while (s) {
      if (s.globals?.has(n)) return root;
      if (s !== root && s.names.has(n) && (current || s.kind !== "class")) return s;
      if (s.kind !== "comp") current = false;
      s = s.parent;
    }
    return root;
  };
  const slot = (n) => {
    const s = find(n);
    return s === root ? `g$${n}` : s.kind === "class" ? `${s.ns}[${J(n)}]` : `l$${n}`;
  };
  const read = (n) => {
    if (n === "__name__") return J(name);
    const s = find(n);
    const global = root.names.has(n) ? `(g$${n}===undefined?${n in builtins ? `B[${J(n)}]` : `nm(${J(n)})`}:g$${n})` : n in builtins ? `B[${J(n)}]` : `nm(${J(n)})`;
    if (s === root) return global;
    if (s.kind === "class") {
      const keep = scope;
      scope = s.parent;
      const outer = read(n);
      scope = keep;
      return `(${J(n)} in ${s.ns}?${s.ns}[${J(n)}]:${outer})`;
    }
    return `(l$${n}===undefined?ul(${J(n)}):l$${n})`;
  };

  const list = (items) => (items.some((x) => x.k === "Star") ? `[${items.map((x) => (x.k === "Star" ? `...it(${ex(x.e)})` : ex(x))).join(",")}]` : `[${items.map(ex).join(",")}]`);

  const BIN = { "+": "add", "-": "sub", "*": "mul", "/": "div", "//": "fdiv", "%": "mod", "**": "pow" };
  const bin = (op, a, b) => (BIN[op] ? `${BIN[op]}(${a},${b})` : `OP[${J(op)}](${a},${b})`);
  const compare = (op, a, b) => {
    switch (op) {
      case "==":
        return `eq(${a},${b})`;
      case "!=":
        return `!eq(${a},${b})`;
      case "in":
        return `contains(${a},${b})`;
      case "not in":
        return `!contains(${a},${b})`;
      case "is":
        return `same(${a},${b})`;
      case "is not":
        return `!same(${a},${b})`;
      default:
        return `cmp(${J(op)},${a},${b})`;
    }
  };

  const cond = (e) => {
    if (e.k === "Bool") return `(${e.items.map(cond).join(e.op === "and" ? "&&" : "||")})`;
    if (e.k === "Not") return `!${cond(e.e)}`;
    if (e.k === "Cmp") return ex(e);
    if (e.k === "Const" && !e.ellipsis) return String(!!e.v);
    return `tr(${ex(e)})`;
  };

  const fparts = (parts) =>
    parts.length
      ? parts.map((x) => (typeof x === "string" ? J(x) : !x.conv && !x.spec ? `str(${ex(x.e)})` : `fmtv(${ex(x.e)},${J(x.conv)},${x.spec ? fparts(x.spec) : '""'})`)).join("+")
      : '""';

  const signature = (params) => ({
    names: J(params.map((p) => p.name)),
    kinds: J(params.map((p) => p.kind)),
    defs: `[${params.map((p) => (p.def ? ex(p.def) : "undefined")).join(",")}]`,
    list: params.map((p) => `l$${p.name}`).join(","),
  });

  const enterFunc = (s, f) => {
    const keep = func;
    func = { temps: [], first: null, cls: keep.cls, loops: [], exc: null, gen: false, ...s };
    try {
      return f();
    } finally {
      func = keep;
    }
  };

  function comp(e) {
    const names = new Set();
    e.gens.forEach((g) => targetNames(g.target, (n) => names.add(n)));
    const first = ex(e.gens[0].iter);
    return within({ kind: "comp", names }, () => {
      const q = id("q");
      const o = id("o");
      const gen = e.kind === "gen";
      const inner = e.kind === "dict" ? `${o}.set(${ex(e.key)},${ex(e.elt)});` : e.kind === "set" ? `${o}.add(${ex(e.elt)});` : gen ? `yield ${ex(e.elt)};` : `${o}.push(${ex(e.elt)});`;
      const loops = e.gens.reduceRight((body, g, i) => {
        const v = id("v");
        const test = g.ifs.map(cond).join("&&");
        return `for(const ${v} of ${i ? `it(${ex(g.iter)})` : q}){tick();${assign(g.target, v)}${test ? `if(${test}){${body}}` : body}}`;
      }, inner);
      const decl = `let ${[...names].map((n) => `l$${n}`).join(",")};`;
      if (gen) return `new Iter((function*(${q}){${decl}${loops}})(it(${first})))`;
      return `((${q})=>{${decl}const ${o}=${e.kind === "dict" ? "new Dict()" : e.kind === "set" ? "new PSet()" : "[]"};${loops}return ${o};})(it(${first}))`;
    });
  }

  function lambda(e) {
    const s = signature(e.params);
    const names = new Set(e.params.map((p) => p.name));
    eachExpr(e.e, (x) => x.k === "Walrus" && names.add(x.target.id));
    return within({ kind: "func", names }, () => `mkf((${s.list})=>(${ex(e.e)}),"<lambda>",${s.names},${s.kinds},${s.defs},null)`);
  }

  function callOf(e) {
    const { f, args } = e;
    if (f.k === "Name" && f.id === "super" && !args.length && func.cls) return `new Sup(${func.cls},l$${func.first})`;
    const plain = args.every((a) => a.e && !a.name);
    const stars = args.some((a) => a.star || a.dstar);
    if (f.k === "Attr" && !stars) {
      const kw = args.filter((a) => a.name);
      return `method(${ex(f.o)},${J(f.name)},[${args.filter((a) => !a.name).map((a) => ex(a.e)).join(",")}]${kw.length ? `,[${kw.map((a) => `[${J(a.name)},${ex(a.e)}]`).join(",")}]` : ""})`;
    }
    if (plain) return `K(${[ex(f), ...args.map((a) => ex(a.e))].join(",")})`;
    if (!stars) return `call(${ex(f)},[${args.filter((a) => !a.name).map((a) => ex(a.e)).join(",")}],[${args.filter((a) => a.name).map((a) => `[${J(a.name)},${ex(a.e)}]`).join(",")}])`;
    return `call(${ex(f)},...starArgs([${args.map((a) => (a.star ? `[1,${ex(a.star)}]` : a.dstar ? `[2,${ex(a.dstar)}]` : a.name ? `[${J(a.name)},${ex(a.e)}]` : `[0,${ex(a.e)}]`)).join(",")}]))`;
  }

  function sub(i) {
    if (i.k === "Slice") return `new Slice(${[i.a, i.b, i.c].map((x) => (x ? ex(x) : "null")).join(",")})`;
    return ex(i);
  }

  function ex(e) {
    switch (e.k) {
      case "Int":
        return e.v <= BigInt(Number.MAX_SAFE_INTEGER) ? String(e.v) : `${e.v}n`;
      case "Float":
        return `F(${e.v === Infinity ? "Infinity" : e.v})`;
      case "Str":
        return J(e.v);
      case "FStr":
        return `(""+${fparts(e.parts)})`;
      case "Const":
        return e.ellipsis ? "R.Dots" : String(e.v);
      case "Name":
        return read(e.id);
      case "List":
        return list(e.items);
      case "Tuple":
        return `new Tup(${list(e.items)})`;
      case "Set":
        return `new PSet(${list(e.items)})`;
      case "Dict":
        return e.items.length ? `new Dict([${e.items.map(([k, v]) => (k ? `[${ex(k)},${ex(v)}]` : `...${ex(v)}.m.values()`)).join(",")}])` : "new Dict()";
      case "Bin":
        return bin(e.op, ex(e.a), ex(e.b));
      case "Un":
        return e.op === "-" && e.e.k === "Int" && e.e.v > 0n ? `(-${ex(e.e)})` : `un(${J(e.op)},${ex(e.e)})`;
      case "Not":
        return `(!${cond(e.e)})`;
      case "Bool": {
        return e.items.slice(0, -1).reduceRight((rest, x) => {
          const t = temp();
          return `(tr(${t}=${ex(x)})${e.op === "and" ? `?${rest}:${t}` : `?${t}:${rest}`})`;
        }, ex(e.items[e.items.length - 1]));
      }
      case "Cmp": {
        if (e.ops.length === 1) return `(${compare(e.ops[0], ex(e.a), ex(e.rest[0]))})`;
        let left = ex(e.a);
        return `(${e.ops
          .map((op, i) => {
            const last = i === e.ops.length - 1;
            const t = last ? null : temp();
            const s = compare(op, left, last ? ex(e.rest[i]) : `${t}=${ex(e.rest[i])}`);
            left = t;
            return s;
          })
          .join("&&")})`;
      }
      case "IfExp":
        return `(${cond(e.c)}?${ex(e.a)}:${ex(e.b)})`;
      case "Lambda":
        return lambda(e);
      case "Call":
        return callOf(e);
      case "Attr":
        return `ga(${ex(e.o)},${J(e.name)})`;
      case "Sub":
        return `gi(${ex(e.o)},${sub(e.i)})`;
      case "Comp":
        return comp(e);
      case "Walrus":
        return `(${slot(e.target.id)}=${ex(e.e)})`;
      case "Yield":
        return `((yield ${e.e ? ex(e.e) : "null"}),null)`;
      case "YieldFrom":
        return `((yield* it(${ex(e.e)})),null)`;
      case "Star":
        throw new Fault("SyntaxError", "can't use starred expression here", e.line);
      case "Slice":
        return sub(e);
      default:
        throw new Fault("SyntaxError", "invalid syntax", e.line);
    }
  }

  function assign(t, v) {
    if (t.k === "Name") return `${slot(t.id)}=${v};`;
    if (t.k === "Attr") return `sa(${ex(t.o)},${J(t.name)},${v});`;
    if (t.k === "Sub") return `si(${ex(t.o)},${sub(t.i)},${v});`;
    const a = id("a");
    const star = t.items.findIndex((x) => x.k === "Star");
    return `const ${a}=unp(${v},${t.items.length}${star >= 0 ? `,${star}` : ""});${t.items.map((x, i) => assign(x.k === "Star" ? x.e : x, `${a}[${i}]`)).join("")}`;
  }

  const mark = (line) => (trace ? `step(${line});` : `S.L=${line};`);
  const block = (body) => body.map(st).join("");

  function st(s) {
    const m = mark(s.line);
    switch (s.k) {
      case "Expr":
        if (s.e.k === "Str") return "";
        return `${m}${ex(s.e)};`;
      case "Assign": {
        const [t] = s.targets;
        if (s.targets.length === 1 && t.k === "Tuple" && s.e.k === "Tuple" && t.items.length === s.e.items.length && ![...t.items, ...s.e.items].some((x) => x.k === "Star")) {
          const z = s.e.items.map(() => id("z"));
          return `${m}{const ${s.e.items.map((x, i) => `${z[i]}=${ex(x)}`).join(",")};${t.items.map((x, i) => assign(x, z[i])).join("")}}`;
        }
        if (s.targets.length === 1 && t.k !== "Tuple" && t.k !== "List") {
          if (t.k === "Name") return `${m}${assign(t, ex(s.e))}`;
          const v = id("v");
          return `${m}{const ${v}=${ex(s.e)};${assign(t, v)}}`;
        }
        const v = id("v");
        return `${m}{const ${v}=${ex(s.e)};${s.targets.map((x) => assign(x, v)).join("")}}`;
      }
      case "Aug": {
        const { target: t, op } = s;
        const f = (a) => `aug(${J(op)},${a},${ex(s.e)})`;
        if (t.k === "Name") return `${m}${slot(t.id)}=${f(read(t.id))};`;
        const o = id("o");
        if (t.k === "Attr") return `${m}{const ${o}=${ex(t.o)};sa(${o},${J(t.name)},${f(`ga(${o},${J(t.name)})`)});}`;
        const i = id("i");
        return `${m}{const ${o}=${ex(t.o)},${i}=${sub(t.i)};si(${o},${i},${f(`gi(${o},${i})`)});}`;
      }
      case "If":
        return `${m}if(${cond(s.c)}){${block(s.body)}}${s.other.length ? `else{${block(s.other)}}` : ""}`;
      case "While":
      case "For": {
        const label = s.other ? id("B") : null;
        func.loops.push(label);
        let code;
        if (s.k === "While") code = `for(;;){${m}if(!${cond(s.c)})break;tick();${block(s.body)}}`;
        else {
          const c = id("c");
          const again = trace ? `if(${c})${m}else ${c}=1;` : m;
          const args = s.iter.k === "Call" && s.iter.f.k === "Name" && s.iter.f.id === "range" && !root.names.has("range") && find("range") === root && s.iter.args.length && s.iter.args.every((a) => a.e && !a.name) ? s.iter.args : null;
          const v = id("v");
          if (args) {
            const r = id("r");
            const n = id("n");
            code = `${m}{const ${r}=T.range.call([${args.map((a) => ex(a.e)).join(",")}]);let ${c}=0;for(let ${v}=${r}.a,${n}=${r}.n;${n}>0;${n}--,${v}+=${r}.s){${again}tick();${assign(s.target, v)}${block(s.body)}}}`;
          } else code = `${m}{let ${c}=0;for(const ${v} of it(${ex(s.iter)})){${again}tick();${assign(s.target, v)}${block(s.body)}}}`;
        }
        func.loops.pop();
        return label ? `${label}:{${code}${block(s.other)}}` : code;
      }
      case "Break": {
        if (!func.loops.length) throw new Fault("SyntaxError", "'break' outside loop", s.line, "outside");
        const label = func.loops[func.loops.length - 1];
        return `${m}break${label ? ` ${label}` : ""};`;
      }
      case "Continue":
        if (!func.loops.length) throw new Fault("SyntaxError", "'continue' not properly in loop", s.line, "outside");
        return `${m}continue;`;
      case "Pass":
        return m;
      case "Return": {
        if (!func.fn) throw new Fault("SyntaxError", "'return' outside function", s.line, "outside");
        const v = s.e ? ex(s.e) : "null";
        return `${m}return ${trace && !func.gen ? `back(${v})` : v};`;
      }
      case "Def":
        return `${m}${bind(s, define(s))}`;
      case "Class":
        return `${m}${classOf(s)}`;
      case "Global":
      case "Nonlocal":
        return "";
      case "Del":
        return `${m}${s.items.map((t) => (t.k === "Name" ? `${read(t.id)};${slot(t.id)}=undefined;` : t.k === "Attr" ? `R.da(${ex(t.o)},${J(t.name)});` : `R.di(${ex(t.o)},${sub(t.i)});`)).join("")}`;
      case "Assert":
        return `${m}if(!${cond(s.c)})R.fail("AssertionError",${s.msg ? ex(s.msg) : "undefined"},"assert");`;
      case "Raise":
        if (!s.e) return func.exc ? `${m}throw ${func.exc};` : `${m}R.fail("RuntimeError","No active exception to reraise");`;
        return `${m}R.raise(${ex(s.e)});`;
      case "Import":
        return `${m}${s.items.map((i) => `${slot(i.as ?? i.mod.split(".")[0])}=R.module(${J(i.mod)});`).join("")}`;
      case "From": {
        const v = id("m");
        const names = s.star ? (starNames(s.mod) ?? []).map((n) => ({ name: n, as: n })) : s.items;
        return `${m}{const ${v}=R.module(${J(s.mod)});${names.map((i) => `${slot(i.as)}=R.from(${v},${J(i.name)});`).join("")}}`;
      }
      case "Try": {
        const ok = s.other ? id("k") : null;
        const e0 = id("e");
        const e = id("e");
        const keep = func.exc;
        let code = `try{${block(s.body)}${ok ? `${ok}=true;` : ""}}`;
        if (s.handlers.length) {
          func.exc = e;
          code += `catch(${e0}){const ${e}=R.caught(${e0});${s.handlers.map((h) => `if(${h.type ? `R.match(${e},${ex(h.type)})` : "true"}){${h.as ? `${slot(h.as)}=${e};` : ""}${block(h.body)}}else `).join("")}throw ${e};}`;
          func.exc = keep;
        } else code = block(s.body);
        if (ok) code = `let ${ok}=false;${code}if(${ok}){${block(s.other)}}`;
        if (s.last) {
          const z = id("z");
          code = `try{${code}}catch(${z}){R.hold(${z});throw ${z};}finally{if(!S.halt){${block(s.last)}}}`;
        }
        return `${m}{${code}}`;
      }
      case "With":
        return `${m}${s.items.reduceRight((body, i) => {
          const c = id("c");
          return `{const ${c}=${ex(i.e)};${i.as ? assign(i.as, `R.openWith(${c})`) : `R.openWith(${c});`}try{${body}}finally{R.closeWith(${c});}}`;
        }, block(s.body))}`;
      default:
        throw new Fault("SyntaxError", "invalid syntax", s.line);
    }
  }

  const bind = (s, code) => {
    let v = code;
    for (const d of [...(s.decorators ?? [])].reverse()) v = d.k === "Attr" && d.name === "setter" ? `R.deco(R.setter(${ex(d.o)}),${v})` : `R.deco(${ex(d)},${v})`;
    return `${slot(s.name)}=${v};`;
  };

  function define(s) {
    const sig = signature(s.params);
    const b = bound(s.body);
    const params = new Set(s.params.map((p) => p.name));
    for (const n of b.globals) if (params.has(n)) throw new Fault("SyntaxError", `name '${n}' is parameter and global`, s.line);
    const names = new Set([...params, ...b.names]);
    const gen = yields(s.body);
    const doc = s.body[0]?.k === "Expr" && s.body[0].e.k === "Str" ? J(s.body[0].e.v) : "null";
    const holder = scope.kind === "class" ? scope.token : null;
    return within({ kind: "func", names, globals: b.globals }, () =>
      enterFunc({ fn: true, gen, first: s.params[0]?.name, cls: holder ?? (scope.parent.kind === "class" ? null : func.cls) }, () => {
        const body = block(s.body);
        const locals = [...b.names].filter((n) => !params.has(n));
        const decl = [...locals.map((n) => `l$${n}`), ...func.temps];
        const head = decl.length ? `let ${decl.join(",")};` : "";
        const f = gen
          ? `(${sig.list})=>new Iter((function*(){${head}${body}})())`
          : `function(${sig.list}){${head}if(++S.d>MAX_DEPTH){S.d--;R.deep();}${trace ? `enter(${J(s.name)},()=>({${[...names].map((n) => `${J(n)}:l$${n}`).join(",")}}));` : ""}try{${body}return ${trace ? "back(null)" : "null"};}finally{S.d--;${trace ? "leave();" : ""}}}`;
        return `mkf(${f},${J(s.name)},${sig.names},${sig.kinds},${sig.defs},${doc})`;
      }),
    );
  }

  function classOf(s) {
    const b = bound(s.body);
    const ns = id("ns");
    const token = id("C");
    const code = within({ kind: "class", names: b.names, ns, token }, () => {
      const keep = func;
      func = { ...func, cls: token };
      const out = block(s.body);
      func = keep;
      return out;
    });
    return bind(s, `R.cls(${J(s.name)},[${s.bases.map(ex).join(",")}],(${ns},${token})=>{${code}})`);
  }

  const body = block(ast);
  const names = [...root.names];
  const decl = [...names.map((n) => `g$${n}`), ...func.temps];
  const all = `({${names.map((n) => `${J(n)}:g$${n}`).join(",")}})`;
  return `"use strict";const {S,T,B,F,Tup,Dict,PSet,Slice,Iter,Sup,MAX_DEPTH,tick,add,sub,mul,div,fdiv,mod,pow,OP,aug,un,eq,cmp,contains,same,gi,si,ga,sa,it,tr,unp,call,K,method,mkf,starArgs,str,fmtv,nm,ul,step,back,enter,leave}=R;${decl.length ? `let ${decl.join(",")};` : ""}${trace ? `enter(${J(name)},()=>${all});` : ""}${body}return ${all};`;
}
