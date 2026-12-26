import { SUBJECTS, allCourses } from "./catalog.js";
import maths from "./content/easy/maths.js";
import sciences from "./content/easy/sciences.js";
import code from "./content/easy/code.js";

const TEXTS = { ...maths, ...sciences, ...code };

function read(text) {
  const [title, ...lines] = text.trim().split("\n");
  const at = (mark) => lines.find((l) => l.startsWith(mark))?.slice(2) ?? "";
  const [q, ...choices] = at("? ").split(" ~ ");
  return { title, picture: at("> "), steps: lines.filter((l) => !/^[>=?] /.test(l) || /^= (met|pose)/.test(l)), keep: lines.findLast((l) => l.startsWith("= "))?.slice(2) ?? "", check: { q, right: choices[0], choices: [...choices].sort((a, b) => a.length - b.length || a.localeCompare(b)) } };
}

let made = null;

export function easyList() {
  made ??= allCourses().map((c) => ({
    subject: c.subject,
    color: SUBJECTS[c.subject].color,
    lessons: c.lessons.filter((l) => TEXTS[l.id]).map((l) => ({ id: l.id, name: l.title, path: `/courses/${c.slug}/${l.id}`, ...read(TEXTS[l.id]) })),
  }));
  return made;
}

export function findEasy(id) {
  for (const group of easyList()) {
    const i = group.lessons.findIndex((l) => l.id === id);
    if (i >= 0) return { ...group.lessons[i], subject: group.subject, color: group.color, next: group.lessons[i + 1]?.id ?? null, prev: group.lessons[i - 1]?.id ?? null };
  }
  return null;
}
