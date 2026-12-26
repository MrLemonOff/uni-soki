import { findLesson } from "../courses/catalog.js";
import { LESSON_CHARS } from "./claude.js";

const REF = /^(courses):([a-z0-9-]{1,80}):([a-z0-9-]{1,80})$/;

const COURSE_SUBJECTS = {
  analyse: "Real analysis",
  algebre: "Linear and general algebra",
  electrostatique: "Electrostatics and geometrical optics",
  mecanique: "Thermodynamics",
  architecture: "Computer architecture",
  programmation: "Algorithms and programming",
};

export function cleanLessonRef(value) {
  const ref = String(value ?? "").trim();
  return REF.test(ref) ? ref : null;
}

function find(ref) {
  const m = REF.exec(String(ref ?? ""));
  if (!m) return null;
  const [, area, slug, lessonId] = m;
  const found = findLesson(slug, lessonId);
  if (!found) return null;
  return { area, slug, lessonId, title: found.lesson.title, lang: found.course.lang, subject: COURSE_SUBJECTS[found.course.subject] ?? found.course.subject, body: found.lesson.body };
}

export function compactLesson(body, max = LESSON_CHARS) {
  const out = [];
  let inCode = false;
  for (const raw of String(body ?? "").split("\n")) {
    const line = raw.trim();
    if (inCode) {
      if (line === ":end") {
        out.push("```");
        inCode = false;
      } else out.push(raw.replace(/\s+$/, ""));
      continue;
    }
    if (!line) {
      if (out.length && out[out.length - 1] !== "") out.push("");
      continue;
    }
    if (line === ":code" || line.startsWith(":code ")) {
      out.push("```" + line.slice(5).trim());
      inCode = true;
      continue;
    }
    if (line.startsWith(":try ")) continue;
    if (line.startsWith(":def ") || line.startsWith(":thm ")) {
      const [title, ...rest] = line.slice(5).split(" | ");
      const label = line.startsWith(":def") ? "Definition" : "Property";
      out.push(rest.length ? `${label} (${title}): ${rest.join(" | ")}` : `${label}: ${title}`);
    } else if (line.startsWith(":warn ")) out.push(`Common mistake: ${line.slice(6)}`);
    else if (line.startsWith(":tip ")) out.push(`Tip: ${line.slice(5)}`);
    else if (line.startsWith(":ex ")) out.push(`Worked example: ${line.slice(4)}`);
    else if (line.startsWith("= ")) out.push(`  Solution step: ${line.slice(2)}`);
    else out.push(line);
  }
  if (inCode) out.push("```");
  let text = out.join("\n").trim();
  if (text.length > max) {
    const cut = text.lastIndexOf("\n", max);
    text = `${text.slice(0, cut > max * 0.6 ? cut : max).trimEnd()}\n[The rest of the lesson is not included.]`;
  }
  return text;
}

export function lessonContext(ref) {
  const found = find(ref);
  if (!found) return null;
  return { title: found.title, lang: found.lang, subject: found.subject, text: compactLesson(found.body) };
}

export function lessonInfo(ref) {
  const found = find(ref);
  if (!found) return null;
  return { ref: `${found.area}:${found.slug}:${found.lessonId}`, area: found.area, title: found.title, lang: found.lang, href: `/${found.area}/${found.slug}/${found.lessonId}` };
}
export function lessonView(ref) {
  const found = find(ref);
  if (!found) return null;
  return { ref: `${found.area}:${found.slug}:${found.lessonId}`, title: found.title, lang: found.lang, body: found.body, href: `/${found.area}/${found.slug}/${found.lessonId}` };
}
