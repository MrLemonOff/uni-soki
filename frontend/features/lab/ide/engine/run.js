import { runAlgo } from "./algo.js";
import { runC } from "./c.js";
import { runPython } from "./python.js";

const ENGINES = { py: runPython, c: runC, algo: runAlgo };

export function execute(lang, session) {
  try {
    return ENGINES[lang]({ files: {}, times: [], stdin: [], seed: 1, limit: 20000, ...session });
  } catch (e) {
    return { status: "error", out: [], files: {}, inputs: 0, steps: [], warnings: [], error: { type: "Internal", message: String(e?.message ?? e).slice(0, 200), line: null, hint: "internal" } };
  }
}
