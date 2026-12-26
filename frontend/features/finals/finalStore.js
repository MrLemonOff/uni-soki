import { OUT_OF, readJson, writeJson } from "../tds/tdStore";

export const finalKey = (id) => `soki_final_${id}`;

export const EMPTY = { mode: null, answers: {}, flags: {}, checked: {}, startedAt: null, spent: 0, only: null, history: [] };

export const readFinal = (id) => ({ ...EMPTY, ...(readJson(finalKey(id)) || {}) });

export const saveFinal = (id, state) => writeJson(finalKey(id), state);

const list = (v) => [].concat(v ?? []).filter(Boolean);

const round = (n) => Math.round(n * 100) / 100;

export const isBlank = (v) => list(v).length === 0;

export function markOf(item, value, rule) {
  const picked = list(value);
  if (!picked.length) return { state: "blank", pts: 0 };
  const good = list(item.answer);
  const loss = -(rule.share ? rule.share * item.pts : rule.wrong);
  if (good.length === 1) return good.includes(picked[0]) || item.also?.includes(picked[0]) ? { state: "right", pts: item.pts } : { state: "wrong", pts: loss };
  if (picked.some((k) => !good.includes(k))) return { state: "wrong", pts: loss };
  return picked.length === good.length ? { state: "right", pts: item.pts } : { state: "partial", pts: 0 };
}

export const shownItem = (item, value) => (item.also?.includes(list(value)[0]) ? { ...item, answer: list(value)[0] } : item);

export function resultOf(items, answers, rule) {
  const marks = {};
  const count = { right: 0, wrong: 0, partial: 0, blank: 0 };
  let points = 0;
  let gained = 0;
  let max = 0;
  for (const i of items) {
    const m = markOf(i, answers[i.n], rule);
    marks[i.n] = m;
    count[m.state] += 1;
    points += m.pts;
    gained += Math.max(0, m.pts);
    max += i.pts;
  }
  const note = (p) => (max ? Math.max(0, round((p / max) * OUT_OF)) : 0);
  return { marks, count, points: round(Math.max(0, points)), max, note: note(points), noteIfBlank: note(gained), lost: round(gained - points) };
}

export function lessonsOf(items, marks) {
  const by = new Map();
  for (const i of items) {
    if (!i.lesson) continue;
    const row = by.get(i.lesson.id) ?? { ...i.lesson, right: 0, total: 0 };
    row.total += 1;
    if (marks[i.n].state === "right") row.right += 1;
    by.set(i.lesson.id, row);
  }
  return [...by.values()].sort((a, b) => a.right / a.total - b.right / b.total || b.total - a.total);
}

export const bestOf = (history) => (history?.length ? Math.max(...history.map((h) => h.note)) : null);
