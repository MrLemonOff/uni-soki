import { SUBJECTS, RAW_COURSES } from "./catalog.js";
import { shuffler } from "./tds.js";
import analyse from "./content/finals/analyse.js";
import electrostatique from "./content/finals/electrostatique.js";
import mecanique from "./content/finals/mecanique.js";
import architecture from "./content/finals/architecture.js";
import programmation from "./content/finals/programmation.js";
import papers from "./content/finals/papers.js";
import { NOT_STUDIED } from "./content/finals/off.js";
import pages from "./finals/pages.js";

const BY_SUBJECT = { analyse, electrostatique, mecanique, architecture, programmation };
const KEYS = "ABCDEFGH";
const MIX_RE = /^mix-([a-z]+)-(\d{1,6})$/;
const MIX_SIZE = 20;
export const NO_PDF = new Set(["elec-cf-2024-corrige", "elec-cf-2025-corrige"]);

const LESSONS = new Map(RAW_COURSES.flatMap((c) => c.chapters.flatMap((ch) => ch.lessons.map((l) => [l.id, { id: l.id, title: l.title, href: `/courses/${c.slug}/${l.id}` }]))));

const fileOf = (name) => (name && pages[name] ? { name, pages: pages[name], pdf: !NO_PDF.has(name) } : null);

function itemOf(raw, exam) {
  const keys = raw.ok.map((i) => KEYS[i]);
  const multi = !raw.either && keys.length > 1;
  return {
    type: "qcm",
    q: raw.q,
    choices: raw.choices.map((c, i) => [KEYS[i], c]),
    answer: multi ? keys : keys[0],
    also: raw.either ? keys.slice(1) : undefined,
    pts: raw.pts ?? 1,
    a: raw.why,
    note: raw.note,
    img: raw.img,
    out: raw.out,
    lesson: LESSONS.get(raw.lesson) ?? null,
    from: exam?.id,
  };
}

function build(raw, subject) {
  const files = { subject: fileOf(raw.files.subject), correction: fileOf(raw.files.correction) };
  const head = {
    id: raw.id,
    subject,
    title: raw.title ?? null,
    session: raw.session,
    year: raw.year ? raw.year.split("-").at(-1) : null,
    track: raw.track,
    duration: raw.minutes ?? null,
    solvedBySoki: raw.solved === "soki",
    skip: raw.skip ?? null,
    topics: raw.topics ?? [],
    files,
  };
  if (raw.paper) return { ...head, paper: true, total: 0, points: 0 };
  let n = 0;
  const off = NOT_STUDIED[raw.id] ?? {};
  const kept = raw.parts.map((p, i) => ({ ...p, items: off[i] === true ? [] : p.items.filter((_, k) => !off[i]?.includes(k)) })).filter((p) => p.items.length);
  const parts = kept.map((p) => ({
    title: p.title ?? null,
    intro: p.intro ?? null,
    img: p.img ?? null,
    items: p.items.map((i) => {
      n += 1;
      return { ...itemOf(i, raw), n };
    }),
  }));
  const items = parts.flatMap((p) => p.items);
  return { ...head, paper: false, rule: { wrong: raw.wrong ?? 0, share: raw.wrongShare ?? 0 }, total: items.length, points: items.reduce((s, i) => s + i.pts, 0), parts };
}

const EXAMS = new Map([...Object.entries(BY_SUBJECT).flatMap(([subject, list]) => list.map((e) => build(e, subject))), ...papers.map((p) => build(p, p.subject))].map((e) => [e.id, e]));

const card = (e) => ({ id: e.id, subject: e.subject, title: e.title, session: e.session, year: e.year, track: e.track, duration: e.duration, paper: e.paper, total: e.total, topics: e.topics, corrected: Boolean(e.files.correction), pages: (e.files.subject ?? e.files.correction)?.pages ?? 0, rule: e.rule ?? null });

const byYear = (a, b) => Number(a.paper) - Number(b.paper) || String(b.year ?? "").localeCompare(String(a.year ?? "")) || a.session.localeCompare(b.session);

export function finalList() {
  return Object.keys(BY_SUBJECT).map((subject) => {
    const exams = [...EXAMS.values()].filter((e) => e.subject === subject);
    return { subject, ...SUBJECTS[subject], questions: exams.reduce((n, e) => n + e.total, 0), exams: exams.map(card).sort(byYear) };
  });
}

function mixOf(id) {
  const [, subject, seed] = id.match(MIX_RE) ?? [];
  if (!BY_SUBJECT[subject]) return null;
  const shuffle = shuffler(Number(seed));
  const pool = [...EXAMS.values()].filter((e) => e.subject === subject && !e.paper).flatMap((e) => e.parts.flatMap((p) => p.items.filter((i) => !i.out).map((i) => ({ ...i, intro: p.intro, introImg: p.img, title: p.title }))));
  const items = shuffle(pool)
    .slice(0, MIX_SIZE)
    .map((i, k) => ({ ...i, pts: 1, n: k + 1 }));
  if (!items.length) return null;
  const parts = items.map(({ intro, introImg, title, ...i }) => ({ title: intro ? title : null, intro, img: introImg, items: [i] }));
  return { id, subject, title: null, session: "mix", year: null, track: null, duration: 60, solvedBySoki: false, skip: null, topics: [], files: { subject: null, correction: null }, paper: false, mix: true, rule: { wrong: 0.25, share: 0 }, total: items.length, points: items.length, parts };
}

export const findFinal = (id) => (typeof id === "string" ? (EXAMS.get(id) ?? mixOf(id)) : null);

export function finalFile(name) {
  const m = String(name).match(/^([a-z0-9-]+?)(?:-p(\d{1,3}))?\.(pdf|webp)$/);
  if (!m || !Object.hasOwn(pages, m[1])) return null;
  if (m[3] === "pdf") return m[2] || NO_PDF.has(m[1]) ? null : { file: `${m[1]}.pdf`, type: "application/pdf" };
  const page = Number(m[2]);
  return page >= 1 && page <= pages[m[1]] ? { file: `${m[1]}-${page}.webp`, type: "image/webp" } : null;
}
