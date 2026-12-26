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

const finalsDir = path.join(root, "backend/courses/content/finals");
const pagesDir = path.join(root, "backend/courses/finals");
const plain = (text, where) => math(String(text ?? "").replace(/```[\s\S]*?```|`[^`]*`/g, ""), where);
const pageCount = (await import(pathToFileURL(path.join(pagesDir, "pages.js")).href)).default;
const lessonIds = new Set((await import(pathToFileURL(path.join(root, "backend/courses/catalog.js")).href)).RAW_COURSES.flatMap((c) => c.chapters.flatMap((ch) => ch.lessons.map((l) => l.id))));
const finalIds = new Set();
const noPdf = (await import(pathToFileURL(path.join(root, "backend/courses/finals.js")).href)).NO_PDF;

for (const f of files(finalsDir).filter((name) => !["question.js", "off.js"].includes(name))) {
  let list;
  try {
    list = (await import(pathToFileURL(path.join(finalsDir, f)).href)).default;
  } catch (e) {
    errors.push(`finals/${f}: ${e.message}`);
    continue;
  }
  let count = 0;
  for (const exam of list) {
    if (finalIds.has(exam.id)) errors.push(`${exam.id}: id used twice`);
    finalIds.add(exam.id);
    for (const name of [exam.files.subject, exam.files.correction].filter(Boolean)) {
      if (!noPdf.has(name) && !existsSync(path.join(pagesDir, `${name}.pdf`))) errors.push(`${exam.id}: ${name}.pdf is missing`);
      if (!pageCount[name]) errors.push(`${exam.id}: ${name} has no page count`);
      for (let p = 1; p <= (pageCount[name] ?? 0); p += 1) if (!existsSync(path.join(pagesDir, `${name}-${p}.webp`))) errors.push(`${exam.id}: ${name}-${p}.webp is missing`);
    }
    (exam.parts ?? []).forEach((part) => {
      plain(part.intro, `${exam.id} intro`);
      [part, ...part.items].forEach((x) => x.img && !existsSync(path.join(root, "public", x.img)) && errors.push(`${exam.id}: ${x.img} is missing`));
      part.items.forEach((q) => {
        count += 1;
        const where = `${exam.id} question ${count}`;
        [q.q, q.why, q.note, ...q.choices].forEach((text) => plain(text, where));
        if (!q.q || !q.why) errors.push(`${where}: empty question or explanation`);
        if (q.choices.length < 2 || !q.ok.length || q.ok.some((i) => !(i >= 0 && i < q.choices.length))) errors.push(`${where}: bad answer`);
        if (!q.note && new Set(q.choices).size !== q.choices.length) errors.push(`${where}: two identical choices`);
        if (q.lesson && !lessonIds.has(q.lesson)) errors.push(`${where}: unknown lesson ${q.lesson}`);
      });
    });
  }
  console.log(`finals/${f}: ${list.length} exams, ${count} questions`);
}

console.log(errors.length ? errors.slice(0, 30).join("\n") : "OK");
process.exit(errors.length ? 1 : 0);
