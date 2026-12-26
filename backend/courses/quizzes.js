import { SUBJECTS, allCourses, validQuiz } from "./catalog.js";
import { seededShuffle, seededRandom } from "../challenges/bank.js";
import { canMake, makeQuestions } from "./quizMaker.js";
import analyse from "./content/quiz/analyse.js";
import algebre from "./content/quiz/algebre.js";
import electrostatique from "./content/quiz/electrostatique.js";
import mecanique from "./content/quiz/mecanique.js";
import architecture from "./content/quiz/architecture.js";
import programmation from "./content/quiz/programmation.js";

export const QUIZ_SIZE = 20;
const EXTRA = { ...analyse, ...algebre, ...electrostatique, ...mecanique, ...architecture, ...programmation };

function mixed({ q, right, wrong, why }, key) {
  const choices = seededShuffle([right, ...wrong], key);
  return { q, choices, answer: choices.indexOf(right), why };
}

function written(id) {
  return (EXTRA[id] ?? "")
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((line, i) => {
      const [q, right, a, b, c, why] = line.trim().split(" ~ ");
      return mixed({ q, right, wrong: [a, b, c], why }, `${id}:${i}`);
    });
}

function trueFalse(body) {
  return [...String(body).matchAll(/^:check (.+?) \| (true|false) \| (.+)$/gm)].map(([, q, v, why]) => ({ q, choices: ["Vrai", "Faux"], answer: v === "true" ? 0 : 1, why }));
}

let made = null;

function build() {
  if (made) return made;
  const quizzes = new Map();
  const subjects = allCourses().map((course) => ({
    subject: course.subject,
    course: course.slug,
    color: SUBJECTS[course.subject].color,
    lessons: course.lessons.map((l) => {
      const raw = course.content[l.id];
      const parts = [{ kind: "lesson", questions: seededShuffle([...validQuiz(raw.quiz), ...written(l.id)], `p1:${l.id}`).slice(0, QUIZ_SIZE) }];
      const checks = trueFalse(raw.body);
      if (canMake(l.id)) {
        const fresh = makeQuestions(l.id, QUIZ_SIZE * 2 - checks.length, seededRandom(`p2:${l.id}`)).map((x, i) => mixed(x, `p2:${l.id}:${i}`));
        const all = seededShuffle([...checks, ...fresh], `p2:${l.id}`);
        for (let i = 0; i + QUIZ_SIZE <= all.length; i += QUIZ_SIZE) parts.push({ kind: "practice", questions: all.slice(i, i + QUIZ_SIZE) });
      }
      return {
        id: l.id,
        title: l.title,
        path: `/courses/${course.slug}/${l.id}`,
        parts: parts.map((p, i) => {
          const id = `${l.id}-${i + 1}`;
          quizzes.set(id, { id, part: i + 1, kind: p.kind, questions: p.questions, subject: course.subject, color: SUBJECTS[course.subject].color, lesson: { id: l.id, title: l.title, path: `/courses/${course.slug}/${l.id}` }, of: parts.length });
          return { id, part: i + 1, kind: p.kind, count: p.questions.length };
        }),
      };
    }),
  }));
  made = { quizzes, subjects };
  return made;
}

export const quizList = () => build().subjects;
export const findQuiz = (id) => build().quizzes.get(id) ?? null;
export const isQuiz = (id) => typeof id === "string" && build().quizzes.has(id);
