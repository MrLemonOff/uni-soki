import { findQuiz } from "./quizzes.js";
import { getStreak, recordStudy } from "../activity/studyDays.js";
import { filiereTrack, levelKey } from "../auth/filieres.js";
import { createProgressStore, lessonEntry as entryOf, quizBest, clampScore, PASS_RATIO } from "../learn/progressStore.js";
import { OPEN_TRACKS, TRACKS, courseSummary, defaultTrackId, findLesson, getCourse, getTrack, lessonKey } from "./catalog.js";

const { getRow, update, deleteRow } = createProgressStore("courseProgress", () => ({ track: null }));

export async function getTrackChoice(user) {
  const row = await getRow(user.id);
  const chosen = getTrack(row.track);
  return { trackId: chosen ? chosen.id : defaultTrackId(user), chosen: Boolean(chosen) };
}

export function setTrack(userId, trackId) {
  if (!getTrack(trackId) || !OPEN_TRACKS.includes(trackId)) return Promise.resolve({ error: "bad_track" });
  return update(userId, (row) => {
    row.track = trackId;
    return { track: trackId };
  });
}

export function openLesson(userId, courseSlug, lessonId) {
  if (!findLesson(courseSlug, lessonId)) return Promise.resolve({ error: "not_found" });
  const key = lessonKey(courseSlug, lessonId);
  const now = new Date().toISOString();
  return update(userId, (row) => {
    const e = entryOf(row, key);
    row.lessons[key] = { ...e, openedAt: e.openedAt ?? now, seenAt: now };
    row.last = { course: courseSlug, lesson: lessonId, at: now };
    return { entry: publicEntry(row.lessons[key]) };
  });
}

export const PARTS = ["lesson", "animation", "exercises", "quiz"];

const SECTION_RE = /^s\d{1,2}$/;

export const sectionCount = (lesson) => String(lesson.body ?? "").split("\n").filter((l) => l.startsWith("## ")).length;

const sectionIds = (lesson) => Array.from({ length: sectionCount(lesson) }, (_, i) => `s${i + 1}`);

function requiredParts(lesson) {
  return PARTS.filter((p) => {
    if (p === "lesson") return true;
    if (p === "animation") return lesson.animation.length > 0;
    if (p === "exercises") return lesson.exercises.length > 0;
    return lesson.quiz.length > 0;
  });
}

function settle(e, lesson, now) {
  const parts = e.parts ?? {};
  const all = requiredParts(lesson).every((p) => parts[p]);
  return { ...e, parts, completedAt: all ? e.completedAt ?? now : e.completedAt };
}

export async function setLessonComplete(userId, courseSlug, lessonId, done) {
  const found = findLesson(courseSlug, lessonId);
  if (!found) return { error: "not_found" };
  const key = lessonKey(courseSlug, lessonId);
  const now = new Date().toISOString();
  const result = await update(userId, (row) => {
    const e = entryOf(row, key);
    const parts = done ? Object.fromEntries(requiredParts(found.lesson).map((p) => [p, e.parts?.[p] ?? now])) : {};
    const sections = done ? Object.fromEntries(sectionIds(found.lesson).map((id) => [id, e.sections?.[id] ?? now])) : {};
    row.lessons[key] = { ...e, openedAt: e.openedAt ?? now, parts, sections, completedAt: done ? e.completedAt ?? now : null };
    return { entry: publicEntry(row.lessons[key]) };
  });
  if (done) await recordStudy(userId, "lesson");
  return result;
}

export async function setLessonPart(userId, courseSlug, lessonId, part, done) {
  const found = findLesson(courseSlug, lessonId);
  if (!found) return { error: "not_found" };
  if (!requiredParts(found.lesson).includes(part)) return { error: "bad_part" };
  const key = lessonKey(courseSlug, lessonId);
  const now = new Date().toISOString();
  let completedNow = false;
  const result = await update(userId, (row) => {
    const e = entryOf(row, key);
    const parts = { ...(e.parts ?? {}) };
    let sections = { ...(e.sections ?? {}) };
    if (done) parts[part] = parts[part] ?? now;
    else delete parts[part];
    if (part === "lesson") sections = done ? Object.fromEntries(sectionIds(found.lesson).map((id) => [id, sections[id] ?? now])) : {};
    let next = { ...e, openedAt: e.openedAt ?? now, parts, sections };
    if (done) {
      next = settle(next, found.lesson, now);
      completedNow = !e.completedAt && Boolean(next.completedAt);
    } else next.completedAt = null;
    row.lessons[key] = next;
    return { entry: publicEntry(next) };
  });
  if (done) await recordStudy(userId, "lesson");
  if (completedNow) result.completed = true;
  return result;
}

export async function setLessonSection(userId, courseSlug, lessonId, section, done) {
  const found = findLesson(courseSlug, lessonId);
  if (!found) return { error: "not_found" };
  const ids = sectionIds(found.lesson);
  if (typeof section !== "string" || !SECTION_RE.test(section) || !ids.includes(section)) return { error: "bad_section" };
  const key = lessonKey(courseSlug, lessonId);
  const now = new Date().toISOString();
  let completedNow = false;
  const result = await update(userId, (row) => {
    const e = entryOf(row, key);
    const sections = { ...(e.sections ?? {}) };
    const parts = { ...(e.parts ?? {}) };
    if (done) sections[section] = sections[section] ?? now;
    else delete sections[section];
    const all = ids.every((id) => sections[id]);
    if (all) parts.lesson = parts.lesson ?? now;
    else delete parts.lesson;
    let next = { ...e, openedAt: e.openedAt ?? now, sections, parts };
    if (all) {
      next = settle(next, found.lesson, now);
      completedNow = !e.completedAt && Boolean(next.completedAt);
    } else next.completedAt = null;
    row.lessons[key] = next;
    return { entry: publicEntry(next) };
  });
  if (done) await recordStudy(userId, "lesson");
  if (completedNow) result.completed = true;
  return result;
}

export async function saveQuizScore(userId, courseSlug, lessonId, rawScore) {
  const found = findLesson(courseSlug, lessonId);
  if (!found) return { error: "not_found" };
  const total = found.lesson.quiz.length;
  if (!total) return { error: "no_quiz" };
  const score = clampScore(rawScore, total);
  if (score === null) return { error: "bad_score" };
  const key = lessonKey(courseSlug, lessonId);
  const now = new Date().toISOString();
  const passed = score / total >= PASS_RATIO;
  const result = await update(userId, (row) => {
    const e = entryOf(row, key);
    const best = quizBest(score, total, e.best);
    const parts = { ...(e.parts ?? {}) };
    if (passed) parts.quiz = parts.quiz ?? now;
    row.lessons[key] = settle({ ...e, openedAt: e.openedAt ?? now, best, quizTotal: total, quizAt: now, parts }, found.lesson, now);
    return { entry: publicEntry(row.lessons[key]), score, total, passed };
  });
  await recordStudy(userId, "quiz");
  return result;
}

function publicEntry(e) {
  return {
    opened: Boolean(e?.openedAt),
    done: Boolean(e?.completedAt),
    completedAt: e?.completedAt ?? null,
    parts: { lesson: Boolean(e?.parts?.lesson), animation: Boolean(e?.parts?.animation), exercises: Boolean(e?.parts?.exercises), quiz: Boolean(e?.parts?.quiz) },
    sections: Object.keys(e?.sections ?? {}).filter((id) => SECTION_RE.test(id)),
    best: Number.isFinite(e?.best) ? e.best : null,
  };
}

export async function countCompletedLessons(userId) {
  const row = await getRow(userId);
  return Object.entries(row.lessons).filter(([key, e]) => {
    if (!e.completedAt) return false;
    const [course, lesson] = key.split("/");
    return Boolean(findLesson(course, lesson));
  }).length;
}

function courseStats(course, row) {
  const total = course.lessons.length;
  let done = 0;
  for (const l of course.lessons) if (row.lessons[lessonKey(course.slug, l.id)]?.completedAt) done += 1;
  return { total, done, chapters: course.chapters.length, readyChapters: course.chapters.filter((c) => c.lessons.length).length };
}

function nextLessonIn(course, row, afterId = null) {
  const start = afterId ? course.lessons.findIndex((l) => l.id === afterId) + 1 : 0;
  const ordered = [...course.lessons.slice(start), ...course.lessons.slice(0, start)];
  return ordered.find((l) => !row.lessons[lessonKey(course.slug, l.id)]?.completedAt) ?? null;
}

function lessonCard(course, lesson, row) {
  if (!course || !lesson) return null;
  const chapter = course.chapters.find((c) => c.id === lesson.chapter);
  const e = row.lessons[lessonKey(course.slug, lesson.id)];
  return {
    course: course.slug,
    subject: course.subject,
    lang: course.lang,
    color: courseSummary(course).color,
    icon: courseSummary(course).icon,
    lesson: lesson.id,
    title: lesson.title,
    chapter: chapter?.title ?? "",
    minutes: lesson.minutes,
    done: Boolean(e?.completedAt),
    stats: courseStats(course, row),
  };
}

export async function takeSnapshot(userId) {
  const row = await getRow(userId);
  return { track: row.track, lessons: row.lessons, last: row.last };
}

export function applySnapshot(userId, snapshot) {
  return update(userId, (row) => {
    row.track = snapshot?.track ?? null;
    row.lessons = { ...(snapshot?.lessons ?? {}) };
    row.last = snapshot?.last ?? null;
    return true;
  });
}

export const countSnapshotDone = (snapshot) => Object.values(snapshot?.lessons ?? {}).filter((e) => e?.completedAt).length;

export const hasLessonProgress = (snapshot) =>
  Object.values(snapshot?.lessons ?? {}).some((e) => e?.completedAt || Number.isFinite(e?.best) || Object.keys(e?.parts ?? {}).length > 0 || Object.keys(e?.sections ?? {}).length > 0);

const trackList = () => TRACKS.map((t) => ({ id: t.id, year: t.year, stream: t.stream, subjects: t.courses.map((slug) => getCourse(slug)?.subject).filter(Boolean) }));

export async function getHomeData(user) {
  if (user.other) {
    return { noLessons: true, other: true, level: "other", track: "", trackChosen: true, tracks: trackList(), streak: await getStreak(user.id) };
  }
  const row = await getRow(user.id);
  const { trackId, chosen } = await getTrackChoice(user);
  if (user.filiere && !filiereTrack(user) && !chosen) {
    return {
      noLessons: true,
      level: levelKey(user),
      track: trackId,
      trackChosen: false,
      tracks: trackList(),
      streak: await getStreak(user.id),
    };
  }
  if (!OPEN_TRACKS.includes(trackId)) {
    return {
      noLessons: true,
      soon: true,
      level: levelKey(user),
      track: trackId,
      trackChosen: chosen || Boolean(user.filiere && filiereTrack(user)),
      tracks: trackList(),
      streak: await getStreak(user.id),
    };
  }
  const track = getTrack(trackId);
  const courses = track.courses.map(getCourse).filter(Boolean);
  const subjects = courses.map((c) => {
    const s = courseSummary(c);
    return { slug: c.slug, subject: c.subject, lang: c.lang, color: s.color, icon: s.icon, ...courseStats(c, row) };
  });
  let resume = null;
  if (row.last) {
    const found = findLesson(row.last.course, row.last.lesson);
    if (found) {
      const lastDone = Boolean(row.lessons[lessonKey(found.course.slug, found.lesson.id)]?.completedAt);
      const target = lastDone ? nextLessonIn(found.course, row, found.lesson.id) : found.course.lessons.find((l) => l.id === found.lesson.id);
      resume = target ? lessonCard(found.course, target, row) : null;
    }
  }
  let start = null;
  if (!resume) {
    for (const c of courses) {
      const l = nextLessonIn(c, row);
      if (l) {
        start = lessonCard(c, l, row);
        break;
      }
    }
  }
  const overall = subjects.reduce((acc, s) => ({ done: acc.done + s.done, total: acc.total + s.total }), { done: 0, total: 0 });
  return {
    level: levelKey(user),
    track: trackId,
    trackChosen: chosen || Boolean(user.filiere && filiereTrack(user)),
    tracks: trackList(),
    subjects,
    resume,
    start,
    overall,
    completedAll: await countCompletedLessons(user.id),
    streak: await getStreak(user.id),
  };
}

export async function getCourseView(user, slug) {
  const course = getCourse(slug);
  if (!course) return null;
  const row = await getRow(user.id);
  const progress = {};
  for (const l of course.lessons) progress[l.id] = publicEntry(row.lessons[lessonKey(slug, l.id)]);
  const resumeLesson = row.last?.course === slug && course.lessons.some((l) => l.id === row.last.lesson) && !row.lessons[lessonKey(slug, row.last.lesson)]?.completedAt
    ? row.last.lesson
    : nextLessonIn(course, row, row.last?.course === slug ? row.last.lesson : null)?.id ?? null;
  return {
    course: courseSummary(course),
    progress,
    stats: courseStats(course, row),
    resume: resumeLesson,
    started: course.lessons.some((l) => row.lessons[lessonKey(slug, l.id)]?.openedAt),
  };
}

export async function getLessonView(user, slug, lessonId) {
  const found = findLesson(slug, lessonId);
  if (!found) return null;
  const row = await getRow(user.id);
  const { course, chapter, lesson, prev, next } = found;
  const quiz = lesson.quiz.map((q) => ({ q: q.q, choices: q.choices, answer: q.answer, why: q.why ?? "" }));
  return {
    course: { slug: course.slug, subject: course.subject, lang: course.lang, dir: course.dir, color: courseSummary(course).color, icon: courseSummary(course).icon },
    chapter: { id: chapter.id, title: chapter.title, part: chapter.part, index: course.chapters.indexOf(chapter) + 1 },
    lesson: {
      id: lesson.id,
      title: lesson.title,
      minutes: lesson.minutes,
      body: lesson.body,
      quiz,
      exercises: lesson.exercises,
      source: lesson.source,
      parts: requiredParts(lesson),
      sectionCount: sectionCount(lesson),
      animation: lesson.animation,
      translations: lesson.translations,
      quizzes: findQuiz(`${lesson.id}-1`)?.of ?? 0,
    },
    entry: publicEntry(row.lessons[lessonKey(slug, lessonId)]),
    prev: prev ? { id: prev.id, title: prev.title } : null,
    next: next ? { id: next.id, title: next.title } : null,
    stats: courseStats(course, row),
  };
}

export async function exportCourseProgress(userId) {
  const row = await getRow(userId);
  return { track: row.track, lessons: row.lessons, last: row.last, updatedAt: row.updatedAt };
}

export function deleteCourseProgress(userId) {
  return deleteRow(userId);
}
