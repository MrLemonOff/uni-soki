import { parse } from "./pyparse.js";
import { generate } from "./pygen.js";
import { createRuntime } from "./pyrt.js";
import { Fault, Halt, NeedInput } from "./stop.js";

const finish = (rt, status, extra) => ({ status, out: rt.S.out, files: rt.fs, inputs: rt.S.inputs, steps: rt.S.steps, cut: rt.S.cut, ...extra });

export function runAst(ast, session, prepare) {
  const rt = createRuntime(session);
  const { R, S } = rt;
  prepare?.(rt, session);
  const starNames = (mod) => {
    if (Object.hasOwn(R.modules, mod)) return Object.keys(R.modules[mod]()).filter((n) => !n.startsWith("_"));
    const src = Object.hasOwn(rt.fs, `${mod}.py`) ? rt.fs[`${mod}.py`] : null;
    if (src === null) return [];
    return parse(src).flatMap((s) => (s.k === "Def" || s.k === "Class" ? [s.name] : s.k === "Assign" ? s.targets.flatMap((t) => (t.k === "Name" ? [t.id] : [])) : []));
  };
  const make = (tree, name, trace) => new Function("R", generate(tree, { trace, name, builtins: R.B, starNames }));
  session.load = (file, src) => {
    let tree;
    try {
      tree = parse(src);
    } catch (e) {
      if (e instanceof Fault) e.message = `${e.message} (${file}, line ${e.line})`;
      throw e;
    }
    const values = make(tree, file.replace(/\.py$/, ""), false)(R);
    return Object.fromEntries(Object.entries(values).filter(([, v]) => v !== undefined));
  };
  try {
    make(ast, "__main__", !!session.trace)(R);
    if (session.trace) rt.shot({ end: true });
    return finish(rt, "done");
  } catch (e) {
    if (e instanceof NeedInput) return finish(rt, "input");
    if (e instanceof Halt) return finish(rt, "done", { code: e.code });
    const error = rt.describe(e);
    if (!error) throw e;
    if (session.trace) rt.shot({ error: true });
    return finish(rt, "error", { error });
  }
}

export function runPython(session) {
  let ast;
  try {
    ast = parse(session.code);
  } catch (e) {
    if (!(e instanceof Fault)) throw e;
    return { status: "error", out: [], files: session.files, inputs: 0, steps: [], error: { type: e.type, message: e.message, line: e.line, hint: e.hint } };
  }
  return runAst(ast, session);
}
