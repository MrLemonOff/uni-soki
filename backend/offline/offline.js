import { promises as fs } from "node:fs";
import path from "node:path";
import { courseSummary, findLesson, getCourse, getTrack, OPEN_TRACKS, validQuiz } from "../courses/catalog.js";
import { getLessonView, getTrackChoice } from "../courses/progress.js";

const PUBLIC_DIR = path.join(process.cwd(), "public");

const sizeOf = (value) => Buffer.byteLength(JSON.stringify(value) ?? "");

async function subjectArt(subject) {
  const name = subject;
  try {
    await fs.access(path.join(PUBLIC_DIR, "subjects", `${name}.png`));
    return [{ url: `/subjects/${name}.png?v=1` }];
  } catch {
    return [];
  }
}

export async function appVersion() {
  if (process.env.NODE_ENV !== "production") return "dev";
  try {
    return (await fs.readFile(path.join(process.cwd(), ".next", "BUILD_ID"), "utf8")).trim();
  } catch {
    return "prod";
  }
}

async function courseGroups(user) {
  const { trackId } = await getTrackChoice(user);
  if (!OPEN_TRACKS.includes(trackId)) return [];
  return (getTrack(trackId)?.courses ?? [])
    .map(getCourse)
    .filter(Boolean)
    .map((c) => ({
      id: c.slug,
      subject: c.subject,
      lang: c.lang,
      color: courseSummary(c).color,
      items: c.lessons.map((l) => {
        const found = findLesson(c.slug, l.id);
        return { id: `lesson/${c.slug}/${l.id}`, title: l.title, bytes: sizeOf(found.lesson) };
      }),
    }));
}

async function quizSources(user) {
  const { trackId } = await getTrackChoice(user);
  return (getTrack(trackId)?.courses ?? [])
    .map(getCourse)
    .filter(Boolean)
    .map((course) => ({
      kind: "c",
      slug: course.slug,
      subject: course.subject,
      title: null,
      lang: course.lang,
      questions: course.lessons.flatMap((l) => validQuiz(course.content[l.id]?.quiz).map((q) => ({ q: q.q, choices: q.choices, answer: q.answer, why: q.why ?? "" }))),
    }))
    .filter((s) => s.questions.length);
}

export async function offlineCatalog(user) {
  const [courses, version] = await Promise.all([courseGroups(user), appVersion()]);
  const quiz = sizeOf({ sources: await quizSources(user) });
  return { version, lessons: courses, tools: { quiz } };
}

export async function offlineItem(user, kind, a, b) {
  if (kind === "lesson") {
    const view = await getLessonView(user, a, b);
    return view && { title: view.lesson.title, group: view.course.subject, data: { view }, files: await subjectArt(view.course.subject) };
  }
  if (kind === "tool" && a === "quiz") return { title: a, group: "tools", data: { sources: await quizSources(user) }, files: [] };
  return null;
}
