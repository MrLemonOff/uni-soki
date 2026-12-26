import { generateC } from "./cgen.js";
import { parseC, typeName } from "./cparse.js";
import { createMachine } from "./crt.js";
import { Fault, Halt, NeedInput } from "./stop.js";

export function runC(session) {
  let gen;
  try {
    gen = generateC(parseC(session.code), { trace: !!session.trace });
  } catch (e) {
    if (!(e instanceof Fault)) throw e;
    return { status: "error", out: [], files: session.files, inputs: 0, steps: [], warnings: [], error: { type: e.type, message: e.message, line: e.line, hint: e.hint, build: true } };
  }
  const box = createMachine(session);
  const { M, S } = box;
  box.setNaming(typeName);
  const place = (ids) => gen.names.forEach((n, i) => box.names.push({ name: n.name, type: n.type, off: ids[i] }));
  const finish = (status, extra) => {
    if (status !== "input") {
      try {
        box.flush();
      } catch {}
    }
    return { status, out: S.out, files: session.files, inputs: S.inputs, steps: S.steps, cut: S.cut, warnings: [...gen.warnings, ...S.warnings].sort((a, b) => a.line - b.line), leak: S.live, ...extra };
  };
  try {
    const code = new Function("M", "V", "names", gen.code)(M, gen.vars, place);
    if (session.trace) box.shot({ end: true });
    return finish("done", { code });
  } catch (e) {
    if (e instanceof NeedInput) return finish("input");
    if (e instanceof Halt) return finish("done", { code: e.code });
    const error = e instanceof Fault ? { type: e.type, message: e.message, line: e.line || S.L, hint: e.hint } : e instanceof RangeError ? { type: "Segmentation fault", message: "stack overflow", line: S.L, hint: "recursion" } : null;
    if (!error) throw e;
    if (session.trace) {
      try {
        box.shot({ error: true });
      } catch {}
    }
    return finish("error", { error });
  }
}
