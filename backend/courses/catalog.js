import { SEMESTERS, filiereTrack } from "../auth/filieres.js";
import analyse from "./content/analyse.js";
import algebre from "./content/algebre.js";
import programmation from "./content/programmation.js";
import architecture from "./content/architecture.js";
import electrostatique from "./content/electrostatique.js";
import mecanique from "./content/mecanique.js";
import { withMore } from "./exercises.js";

export const SUBJECTS = {
  analyse: { color: "#2f6fd6", icon: "functions" },
  algebre: { color: "#825ccd", icon: "calculate" },
  electrostatique: { color: "#b97f0e", icon: "bolt" },
  mecanique: { color: "#2e966c", icon: "science" },
  architecture: { color: "#35627a", icon: "apps" },
  programmation: { color: "#5a5fc7", icon: "code" },
};

const course = (slug, subject, data = { content: {}, chapters: [] }) => ({ slug, subject, year: 1, lang: "fr", ...data });

export const RAW_COURSES = [
  course("analyse", "analyse", analyse),
  course("algebre", "algebre", algebre),
  course("electrostatique", "electrostatique", electrostatique),
  course("mecanique-du-point", "mecanique", mecanique),
  course("architecture-des-ordinateurs", "architecture", architecture),
  course("algorithmique-programmation", "programmation", programmation),
];

export const TRACKS = SEMESTERS.map((id) => ({ id, year: 1, stream: "science", courses: id === "s1" ? RAW_COURSES.map((c) => c.slug) : [] }));

export const OPEN_TRACKS = ["s1"];

export const validQuiz = (quiz) =>
  (Array.isArray(quiz) ? quiz : []).filter(
    (q) => q && typeof q.q === "string" && Array.isArray(q.choices) && q.choices.length >= 2 && Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.choices.length,
  );

export const validExercises = (list) =>
  (Array.isArray(list) ? list : []).filter((e) => e && typeof e.q === "string" && typeof e.solution === "string").map((e) => ({ title: typeof e.title === "string" ? e.title : "", q: e.q, solution: e.solution, ...(e.level ? { level: e.level } : {}) }));

const LANGS = ["fr", "ar", "en"];

export const validAnimation = (id) => (typeof id === "string" && /^[a-z0-9-]+$/.test(id) ? id : "");

export function trackHasQuiz(trackId) {
  const track = getTrack(trackId);
  return Boolean(track) && track.courses.some((slug) => getCourse(slug)?.lessons.some((l) => l.quizCount > 0));
}

function buildCourse(raw) {
  const chapters = raw.chapters.map((c) => {
    const lessons = c.lessons
      .filter((l) => raw.content[l.id] && typeof raw.content[l.id].body === "string")
      .map((l) => ({ ...l, quizCount: validQuiz(raw.content[l.id].quiz).length, exerciseCount: withMore(l.id, validExercises(raw.content[l.id].exercises)).length }));
    return { id: c.id, title: c.title, part: c.part, lessons };
  });
  const lessons = chapters.flatMap((c) => c.lessons.map((l) => ({ ...l, chapter: c.id })));
  return { slug: raw.slug, subject: raw.subject, year: raw.year, lang: raw.lang, dir: raw.lang === "ar" ? "rtl" : "ltr", chapters, lessons, content: raw.content };
}

const COURSES = new Map(RAW_COURSES.map((r) => [r.slug, buildCourse(r)]));

export const SLUG_RE = /^[a-z0-9-]{1,80}$/;

export function getTrack(id) {
  return TRACKS.find((t) => t.id === id) ?? null;
}

export function fallbackTrackId() {
  return OPEN_TRACKS[0];
}

export function defaultTrackId(user) {
  return filiereTrack(user) ?? fallbackTrackId(user);
}

export function courseSummary(course) {
  const { content, ...rest } = course;
  return {
    ...rest,
    color: SUBJECTS[course.subject].color,
    icon: SUBJECTS[course.subject].icon,
  };
}

export function getCourse(slug) {
  if (typeof slug !== "string" || !SLUG_RE.test(slug)) return null;
  return COURSES.get(slug) ?? null;
}

export function lessonKey(courseSlug, lessonId) {
  return `${courseSlug}/${lessonId}`;
}

export function findLesson(courseSlug, lessonId) {
  const course = getCourse(courseSlug);
  if (!course || typeof lessonId !== "string" || !SLUG_RE.test(lessonId)) return null;
  const index = course.lessons.findIndex((l) => l.id === lessonId);
  if (index === -1) return null;
  const meta = course.lessons[index];
  const chapter = course.chapters.find((c) => c.id === meta.chapter);
  const body = course.content[lessonId];
  const translations = {};
  for (const code of LANGS) {
    const t = body[code];
    if (code !== course.lang && t && typeof t.body === "string") translations[code] = { title: typeof t.title === "string" ? t.title : meta.title, body: t.body, quiz: validQuiz(t.quiz), exercises: validExercises(t.exercises) };
  }
  return {
    course,
    chapter,
    lesson: { ...meta, body: body.body, quiz: validQuiz(body.quiz), exercises: withMore(lessonId, validExercises(body.exercises)), source: typeof body.source === "string" ? body.source : "", translations, animation: validAnimation(body.animation) },
    prev: index > 0 ? course.lessons[index - 1] : null,
    next: index < course.lessons.length - 1 ? course.lessons[index + 1] : null,
  };
}

export function allCourses() {
  return [...COURSES.values()];
}
