import { allCourses, SUBJECTS } from "../courses/catalog.js";
import { tdList } from "../courses/tds.js";
import { finalList } from "../courses/finals.js";
import { quizList } from "../courses/quizzes.js";
import { EXPERIMENTS } from "../../frontend/features/lab/experiments.js";

let made = null;

export function pickList() {
  if (made) return made;
  const color = (s) => SUBJECTS[s]?.color ?? null;
  const labs = [...new Set(EXPERIMENTS.map((e) => e.lab))];
  made = {
    lessons: allCourses().map((c) => ({ subject: c.subject, color: color(c.subject), items: c.chapters.flatMap((ch) => ch.lessons).map((l) => ({ title: l.title, path: `/courses/${c.slug}/${l.id}` })) })),
    tds: tdList().map((g) => ({ subject: g.subject, color: g.color, items: g.sheets.map((s) => ({ title: s.title, path: `/tds/${s.id}` })) })),
    finals: finalList().map((g) => ({ subject: g.subject, color: g.color, items: g.exams.map((e) => ({ title: e.title, year: e.year, session: e.session, path: `/finals/${e.id}` })) })),
    quiz: quizList().map((g) => ({ subject: g.subject, color: g.color, items: g.lessons.flatMap((l) => l.parts.map((p) => ({ title: l.title, part: l.parts.length > 1 ? p.part : null, path: `/arena/quiz/${p.id}` }))) })),
    lab: labs.map((lab) => ({ subject: lab, color: color(lab), items: EXPERIMENTS.filter((e) => e.lab === lab).map((e) => ({ exp: e.id, path: `/lab/${lab}?exp=${e.id}` })) })),
  };
  return made;
}
