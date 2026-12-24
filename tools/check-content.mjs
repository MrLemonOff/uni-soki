import { pathToFileURL } from "node:url";
import path from "node:path";
import { readdirSync, existsSync } from "node:fs";
import katex from "katex";
import { parseBody } from "../backend/courses/print/markup.js";

const root = path.resolve(import.meta.dirname, "..");
const lessonsDir = path.join(root, "backend/courses/content/lessons");
const tdsDir = path.join(root, "backend/courses/content/tds");
const bad = /LMNBAC|[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const errors = [];

function math(text, where) {
  const s = String(text);
  if (bad.test(s)) errors.push(`${where}: banned word or emoji`);
  const stripped = s.replace(/\\\$/g, "");
  if ((stripped.match(/\$/g) || []).length % 2) errors.push(`${where}: odd number of $ in ${s.slice(0, 90)}`);
  for (const p of stripped.match(/\$[^$]+\$/g) || []) {
    try {
      katex.renderToString(p.slice(1, -1), { throwOnError: true, strict: false });
    } catch (e) {
      errors.push(`${where}: ${e.message.split("\n")[0]} in ${p.slice(0, 80)}`);
    }
  }
}

function markup(text, where) {
  let code = false;
  for (const [i, raw] of String(text).split("\n").entries()) {
    const line = raw.trim();
    if (!code && (line === ":code" || line.startsWith(":code "))) code = true;
    else if (code && line === ":end") code = false;
    else if (!code) math(line, `${where} line ${i + 1}`);
  }
  if (code) errors.push(`${where}: code block never closed`);
}

const exercises = (list, where) =>
  (list || []).forEach((e, i) => {
    if (!e.q || !e.solution) errors.push(`${where} ex${i + 1}: empty q or solution`);
    math(e.title || "", `${where} ex${i + 1} title`);
    math(e.q || "", `${where} ex${i + 1} q`);
    markup(e.solution || "", `${where} ex${i + 1} solution`);
  });

const only = process.argv[2] || "";
const files = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".js") && f.includes(only)) : []);

for (const f of files(lessonsDir)) {
  const id = f.slice(0, -3);
  let mod;
  try {
    mod = (await import(pathToFileURL(path.join(lessonsDir, f)).href)).default;
  } catch (e) {
    errors.push(`${id}: ${e.message}`);
    continue;
  }
  const blocks = parseBody(mod.body);
  markup(mod.body, id);
  exercises(mod.exercises, id);
  (mod.quiz || []).forEach((q, i) => {
    [q.q, q.why || "", ...(q.choices || [])].forEach((s) => math(s, `${id} quiz${i + 1}`));
    if (!Array.isArray(q.choices) || q.choices.length < 2 || !(q.answer >= 0 && q.answer < q.choices.length)) errors.push(`${id} quiz${i + 1}: bad answer`);
  });
  console.log(`${id}: ${blocks.filter((b) => b.type === "h").length} sections, ${blocks.filter((b) => b.type === "check").length} checks, ${(mod.exercises || []).length} ex, ${(mod.quiz || []).length} quiz`);
}

for (const f of files(tdsDir)) {
  let list;
  try {
    list = (await import(pathToFileURL(path.join(tdsDir, f)).href)).default;
  } catch (e) {
    errors.push(`${f}: ${e.message}`);
    continue;
  }
  list.forEach((td) => exercises(td.exercises, td.id));
  console.log(`tds/${f}: ${list.length} sheets, ${list.reduce((n, td) => n + td.exercises.length, 0)} exercises`);
}

console.log(errors.length ? errors.slice(0, 30).join("\n") : "OK");
process.exit(errors.length ? 1 : 0);
