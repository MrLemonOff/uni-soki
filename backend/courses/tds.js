import { SUBJECTS } from "./catalog.js";
import analyse from "./content/tds/analyse.js";
import algebre from "./content/tds/algebre.js";
import electrostatique from "./content/tds/electrostatique.js";
import mecanique from "./content/tds/mecanique.js";
import architecture from "./content/tds/architecture.js";
import programmation from "./content/tds/programmation.js";

const BY_SUBJECT = { analyse, algebre, electrostatique, mecanique, architecture, programmation };

const MOCK_RE = /^blanc-([a-z]+)-(\d{1,6})$/;
const MOCK_SIZE = 5;

const evenMath = (s) => (s.replace(/\\\$/g, "").match(/\$/g) || []).length % 2 === 0;

function cutAt(text, labels, inlineToo) {
  const cuts = [];
  let from = 0;
  for (const k of labels) {
    const re = new RegExp(`(^|\\n${inlineToo ? "|\\s" : ""})(\\*\\*)?${k}\\)\\s`, "g");
    re.lastIndex = from;
    let m = re.exec(text);
    while (m && !evenMath(text.slice(0, m.index))) m = re.exec(text);
    if (!m) return null;
    cuts.push({ at: m.index, body: m.index + m[0].length });
    from = m.index + m[0].length;
  }
  const parts = cuts.map((c, i) => text.slice(c.body, cuts[i + 1]?.at ?? text.length).trim());
  return parts.every((p) => p && evenMath(p)) ? { intro: text.slice(0, cuts[0].at).trim(), parts } : null;
}

function splitParts(q, solution) {
  const labels = [...solution.matchAll(/(?:^|\n)(?:\*\*)?([a-z]|\d{1,2})\)\s/g)].map((m) => m[1]);
  if (labels.length < 2 || new Set(labels).size !== labels.length) return null;
  const inQ = [...q.matchAll(/(?:^|\s)([a-z]|\d{1,2})\)\s/g)].map((m) => m[1]);
  if (inQ.join() !== labels.join()) return null;
  const a = cutAt(solution, labels, false);
  const b = cutAt(q, labels, true);
  if (!a || !b) return null;
  if (a.intro) a.parts[0] = `${a.intro}\n${a.parts[0]}`;
  return { intro: b.intro, items: labels.map((n, i) => ({ n, q: b.parts[i], a: a.parts[i] })) };
}

function choicesOf(ex) {
  const good = ex.solution.match(/^Réponse ([A-E])\b/);
  const at = ex.q.search(/(^|\n)A\. /);
  if (!good || at < 0) return null;
  const list = ex.q
    .slice(at)
    .trim()
    .split(/\s{2,}(?=[B-E]\. )|\n(?=[B-E]\. )/)
    .map((s) => [s.slice(0, 1), s.slice(3).trim()]);
  if (list.length < 2 || list.some(([k], i) => k !== "ABCDE"[i])) return null;
  return { q: ex.q.slice(0, at).trim(), choices: list, answer: good[1] };
}

const itemOf = (ex, n) => {
  const qcm = choicesOf(ex);
  return qcm ? { n, type: "qcm", title: ex.title, ...qcm, img: ex.img, a: ex.solution } : { n, title: ex.title, q: ex.q, img: ex.img, a: ex.solution };
};

function exerciseOf(ex) {
  const split = splitParts(ex.q, ex.solution);
  if (!split) return { title: ex.title, items: [{ ...itemOf(ex, "1"), title: undefined }] };
  return { title: ex.title, intro: split.intro, img: ex.img, items: split.items };
}

function build(sheet, subject) {
  const quiz = sheet.exercises.filter((e) => choicesOf(e));
  const rest = sheet.exercises.filter((e) => !quiz.includes(e));
  const exercises = [...rest.map(exerciseOf), ...(quiz.length ? [{ title: "Questions à choix multiple", items: quiz.map((e, i) => itemOf(e, String(i + 1))) }] : [])];
  const items = exercises.flatMap((e) => e.items);
  const minutes = items.reduce((n, i) => n + (i.type ? 2 : 6), 0);
  return { id: sheet.id, title: sheet.title, by: sheet.by ?? null, mock: sheet.mock ?? false, subject, color: SUBJECTS[subject].color, duration: Math.max(10, Math.round(minutes / 5) * 5), total: items.length, exercises };
}

const kindOf = (sheet) => (sheet.by === "soki" ? "practice" : /^Devoir/.test(sheet.title) ? "homework" : "td");

const SHEETS = new Map(Object.entries(BY_SUBJECT).flatMap(([subject, sheets]) => sheets.map((s) => [s.id, { ...build(s, subject), kind: kindOf(s), raw: s }])));

export function tdList() {
  return Object.keys(BY_SUBJECT).map((subject) => ({
    subject,
    ...SUBJECTS[subject],
    sheets: [...SHEETS.values()]
      .filter((s) => s.subject === subject)
      .map((s) => ({ id: s.id, title: s.title, kind: s.kind, duration: s.duration, exercises: s.raw.exercises.length, questions: s.total })),
  }));
}

export function shuffler(seed) {
  let x = (seed * 2654435761 + 1013904223) >>> 0 || 1;
  const next = () => {
    x ^= x << 13;
    x >>>= 0;
    x ^= x >>> 17;
    x ^= x << 5;
    x >>>= 0;
    return x / 4294967296;
  };
  return (list) => {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(next() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
}

function mockOf(id) {
  const [, subject, seed] = id.match(MOCK_RE) ?? [];
  if (!BY_SUBJECT[subject]) return null;
  const mix = shuffler(Number(seed));
  const all = BY_SUBJECT[subject];
  const quiz = mix(all.flatMap((s) => s.exercises.filter((e) => choicesOf(e)))).slice(0, 10);
  const pools = mix(all.map((s) => mix(s.exercises.filter((e) => !choicesOf(e)))).filter((p) => p.length));
  const size = quiz.length ? MOCK_SIZE - 2 : MOCK_SIZE;
  const picked = [];
  for (let round = 0; picked.length < size && round < size; round += 1) for (const p of pools) if (p[round] && picked.length < size) picked.push(p[round]);
  const raw = { id, title: `Examen blanc n° ${Number(seed)}`, mock: true, exercises: [...picked, ...quiz] };
  return { ...build(raw, subject), kind: "mock", raw };
}

const find = (id) => SHEETS.get(id) ?? (MOCK_RE.test(id) ? mockOf(id) : null);

export function findSheet(id) {
  const found = find(id);
  if (!found) return null;
  const { raw, ...sheet } = found;
  return sheet;
}

export const rawSheet = (id) => find(id)?.raw ?? null;
