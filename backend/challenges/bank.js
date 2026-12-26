import { createHash, randomInt } from "node:crypto";
import { SUBJECTS, getCourse, getTrack, validQuiz } from "../courses/catalog.js";
import { dayNumber } from "./days.js";

const REF_RE = /^(c):([a-z0-9-]{1,80}):([a-z0-9-]{1,80}):(\d{1,3}):([0-9a-f]{8})$/;

export const hashText = (s) => createHash("sha1").update(String(s)).digest("hex").slice(0, 8);

const seedOf = (key) => parseInt(createHash("sha1").update(String(key)).digest("hex").slice(0, 8), 16);

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededShuffle(list, key) {
  const next = rng(seedOf(key));
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(next() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function randomShuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function sourceOf(kind, slug) {
  if (kind === "c") return getCourse(slug);
  return null;
}

const quizOf = (src, lessonId) => validQuiz(src.content[lessonId]?.quiz);

function looks(kind, src) {
  return { color: SUBJECTS[src.subject]?.color ?? "#4a72d9", icon: SUBJECTS[src.subject]?.icon ?? "book" };
}

export function poolOf(kind, slug, chapter = null) {
  const src = sourceOf(kind, slug);
  if (!src) return [];
  const out = [];
  for (const l of src.lessons) {
    if (chapter && l.chapter !== chapter) continue;
    quizOf(src, l.id).forEach((q, i) => out.push(`${kind}:${slug}:${l.id}:${i}:${hashText(q.q)}`));
  }
  return out;
}

export const sourceKey = (kind, slug) => `${kind}:${slug}`;

export function describeSource(kind, slug) {
  const src = sourceOf(kind, slug);
  if (!src) return null;
  const chapters = src.chapters
    .map((c) => ({ id: c.id, title: c.title, part: c.part ?? null, count: poolOf(kind, slug, c.id).length }))
    .filter((c) => c.count > 0);
  return { kind, slug, subject: src.subject, lang: src.lang, dir: src.lang === "ar" ? "rtl" : "ltr", ...looks(kind, src), count: chapters.reduce((n, c) => n + c.count, 0), chapters };
}

export function trackSources(trackId) {
  const track = getTrack(trackId);
  if (!track) return [];
  return track.courses.map((slug) => describeSource("c", slug)).filter((s) => s && s.count > 0);
}

export function resolveRef(ref) {
  const m = REF_RE.exec(String(ref ?? ""));
  if (!m) return null;
  const [, kind, slug, lessonId, idx, h] = m;
  const src = sourceOf(kind, slug);
  const lesson = src?.lessons.find((l) => l.id === lessonId);
  if (!lesson) return null;
  const quiz = quizOf(src, lessonId);
  let q = quiz[Number(idx)];
  if (!q || hashText(q.q) !== h) q = quiz.find((x) => hashText(x.q) === h);
  if (!q) return null;
  const chapter = src.chapters.find((c) => c.id === lesson.chapter);
  return {
    kind,
    slug,
    subject: src.subject,
    lang: src.lang,
    dir: src.lang === "ar" ? "rtl" : "ltr",
    ...looks(kind, src),
    chapter: chapter?.title ?? "",
    lesson: lesson.title,
    lessonId,
    q: q.q,
    choices: q.choices,
    answer: q.answer,
    why: q.why ?? "",
  };
}

export function publicQuestion(resolved) {
  if (!resolved) return { missing: true };
  const { answer, why, lessonId, ...rest } = resolved;
  return rest;
}

export function revealQuestion(resolved) {
  if (!resolved) return { missing: true };
  const { lessonId, ...rest } = resolved;
  return { ...rest, href: `/courses/${resolved.slug}/${lessonId}` };
}

export function sample(pool, n) {
  return randomShuffle(pool).slice(0, n);
}

export function mixedSample(pools, n) {
  const lists = randomShuffle(pools.filter((p) => p.length).map((p) => randomShuffle(p)));
  const out = [];
  let i = 0;
  while (out.length < n && lists.some((l) => l.length)) {
    const l = lists[i % lists.length];
    if (l.length) out.push(l.pop());
    i += 1;
  }
  return randomShuffle(out);
}

function spreadCycle(subjects, key) {
  const items = [];
  for (const s of subjects) {
    const perm = seededShuffle(s.pool, `${key}:${s.slug}`);
    const offset = rng(seedOf(`${key}:${s.slug}:offset`))();
    perm.forEach((ref, k) => items.push({ ref, at: (k + offset) / perm.length }));
  }
  return items.sort((a, b) => a.at - b.at).map((x) => x.ref);
}

export function dailyRefs(trackId, date, size = 5) {
  const subjects = trackSources(trackId)
    .map((s) => ({ slug: s.slug, pool: poolOf("c", s.slug) }))
    .filter((s) => s.pool.length);
  const total = subjects.reduce((n, s) => n + s.pool.length, 0);
  if (!total) return [];
  const base = dayNumber(date) * size;
  const window = Math.min(14 * size, Math.floor(total / 2));
  const cycles = new Map();
  let prev = null;
  const last = Math.max(0, Math.floor((base + size * 4) / total));
  for (let c = 0; c <= last; c += 1) {
    let list = spreadCycle(subjects, `${trackId}:${c}`);
    if (prev && window > 0) {
      const tail = new Set(prev.slice(-window));
      list = [...list.filter((r) => !tail.has(r)), ...list.filter((r) => tail.has(r))];
    }
    if (c >= Math.floor(base / total) - 1) cycles.set(c, list);
    prev = list;
  }
  const cycleAt = (c) => cycles.get(c) ?? spreadCycle(subjects, `${trackId}:${c}`);
  const picked = [];
  const seen = new Set();
  for (let k = 0; k < size * 4 && picked.length < Math.min(size, total); k += 1) {
    const n = base + k;
    const list = cycleAt(Math.floor(n / total));
    const ref = list[((n % total) + total) % total];
    if (seen.has(ref)) continue;
    seen.add(ref);
    picked.push(ref);
  }
  return seededShuffle(picked, `${trackId}:${date}:mix`);
}

export const seededRandom = (key) => rng(seedOf(key));
