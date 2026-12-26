import { findLesson, getCourse, SUBJECTS } from "../courses/catalog.js";
import { findSheet } from "../courses/tds.js";
import { findFinal } from "../courses/finals.js";
import { findQuiz } from "../courses/quizzes.js";
import { findEasy } from "../courses/easy.js";

const SIMPLE = { "": "home", courses: "courses", tds: "tds", finals: "finals", lab: "lab", planner: "planner", challenges: "challenges", arena: "arena", profile: "profile", settings: "settings", messages: "messages", "soki-ai": "sokiAi", whiteboard: "whiteboard", together: "together", quiz: "quiz", easy: "easy", download: "download", u: "people", keys: "keys", nearby: "nearby" };
const PRIVATE = new Set(["messages", "settings", "profile", "admin", "nearby", "invite", "soki-ai"]);
const color = (subject) => SUBJECTS[subject]?.color ?? null;

export function cleanPath(input) {
  const raw = String(input ?? "").slice(0, 400);
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) return null;
  try {
    const url = new URL(raw, "http://x");
    return url.host === "x" ? url.pathname + url.search : null;
  } catch {
    return null;
  }
}

export function describe(path) {
  const clean = cleanPath(path);
  if (!clean) return { kind: "home", path: "/" };
  const url = new URL(clean, "http://x");
  const [area = "", a, b] = url.pathname.split("/").filter(Boolean).map((p) => decodeURIComponent(p));
  const base = { kind: SIMPLE[area] ?? "site", path: clean, private: PRIVATE.has(area) || !(area in SIMPLE) };
  if (area === "courses" && a && b) {
    const hit = findLesson(a, b);
    if (hit) return { ...base, kind: "lesson", title: hit.lesson.title, subject: hit.course.subject, color: color(hit.course.subject) };
  }
  if (area === "courses" && a) {
    const course = getCourse(a);
    if (course) return { ...base, kind: "subject", subject: course.subject, color: color(course.subject) };
  }
  if (area === "easy" && a) {
    const hit = findEasy(a);
    if (hit) return { ...base, title: hit.title, subject: hit.subject, color: hit.color };
  }
  if (area === "arena" && a === "quiz" && b) {
    const quiz = findQuiz(b);
    if (quiz) return { ...base, kind: "quiz", title: quiz.of > 1 ? `${quiz.lesson.title} (${quiz.part})` : quiz.lesson.title, subject: quiz.subject, color: quiz.color };
  }
  if (area === "tds" && a) {
    const sheet = findSheet(a);
    if (sheet) return { ...base, kind: "sheet", title: sheet.title ?? null, subject: sheet.subject, color: color(sheet.subject), mock: a.startsWith("blanc-") };
  }
  if (area === "finals" && a) {
    const exam = findFinal(a);
    if (exam) return { ...base, kind: "final", title: exam.title ?? null, year: exam.year ?? null, subject: exam.subject, color: color(exam.subject), mix: Boolean(exam.mix) };
  }
  if (area === "lab" && a) return { ...base, kind: a === "programmation" ? "editor" : "lab", subject: SUBJECTS[a] ? a : null, color: color(a) };
  if (area === "whiteboard" && a) return { ...base, kind: "board", board: a };
  if (area === "together" && a) return { ...base, room: a };
  return base;
}

export const openPath = (place) => (place && !place.private && place.kind !== "together" && place.kind !== "board" ? place.path : null);

export const shared = (place) => (openPath(place) ? { ...place, private: false } : { kind: place?.kind ?? "home", path: null, private: true });

export function publicPlace(place) {
  if (!place) return null;
  if (place.private || place.kind === "board" || place.kind === "together") return { kind: place.private && place.kind === "site" ? "home" : place.kind };
  const { kind, title, subject, year, path, mock, mix, color: c } = place;
  return { kind, title: title ?? null, subject: subject ?? null, year: year ?? null, path, mock: Boolean(mock), mix: Boolean(mix), color: c ?? null };
}
