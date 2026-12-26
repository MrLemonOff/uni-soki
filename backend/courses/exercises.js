import analyse from "./content/more/analyse.js";
import algebre from "./content/more/algebre.js";
import electrostatique from "./content/more/electrostatique.js";
import mecanique from "./content/more/mecanique.js";
import architecture from "./content/more/architecture.js";
import programmation from "./content/more/programmation.js";

const MORE = { ...analyse, ...algebre, ...electrostatique, ...mecanique, ...architecture, ...programmation };
const LEVELS = [1, 1, 2, 2, 2, 3, 3];

const list = (text) =>
  text
    .trim()
    .split(/^# /m)
    .filter(Boolean)
    .map((part, i) => {
      const [title, q, ...rest] = part.trim().split("\n");
      return { title, q, solution: rest.join("\n").trim(), level: LEVELS[i] ?? 3 };
    });

const READY = new Map(Object.entries(MORE).map(([id, text]) => [id, list(text)]));

export function withMore(id, own) {
  const all = [...own.map((e) => ({ ...e, level: 2 })), ...(READY.get(id) ?? [])];
  return all.map((e, i) => [e, i]).sort((a, b) => a[0].level - b[0].level || a[1] - b[1]).map(([e]) => e);
}
