import { SUBJECTS } from "./catalog.js";
import analyse from "./content/tds/analyse.js";
import algebre from "./content/tds/algebre.js";
import electrostatique from "./content/tds/electrostatique.js";
import mecanique from "./content/tds/mecanique.js";
import architecture from "./content/tds/architecture.js";
import programmation from "./content/tds/programmation.js";

const BY_SUBJECT = { analyse, algebre, electrostatique, mecanique, architecture, programmation };

export const tdList = () => Object.entries(BY_SUBJECT).map(([subject, sheets]) => ({ subject, ...SUBJECTS[subject], sheets: sheets.map((s) => ({ id: s.id, title: s.title, count: s.exercises.length })) }));

export function findSheet(id) {
  for (const [subject, sheets] of Object.entries(BY_SUBJECT)) {
    const sheet = sheets.find((s) => s.id === id);
    if (sheet) return { ...sheet, subject, color: SUBJECTS[subject].color };
  }
  return null;
}
