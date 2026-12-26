import { mutate, readAll } from "../db/jsonStore.js";

const STORE = "screenTime";
const KEEP_DAYS = 400;
const MAX_STEP = 120;
const DAY_MS = 86_400_000;

export const SCREEN_SECTIONS = ["home", "courses", "tds", "finals", "soki-ai", "planner", "whiteboard", "challenges", "messages", "arena", "together", "easy", "lab", "profile", "settings", "admin", "other"];

const isoDay = (ms) => new Date(ms).toISOString().slice(0, 10);

function validDay(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date))) return false;
  const now = Date.now();
  return date >= isoDay(now - DAY_MS) && date <= isoDay(now + DAY_MS);
}

const findRow = async (userId) => (await readAll(STORE)).find((r) => r.userId === userId);

export async function getScreenTime(userId) {
  return (await findRow(userId))?.days ?? {};
}

export async function getScreenDetail(userId) {
  const row = await findRow(userId);
  return { days: row?.days ?? {}, parts: row?.parts ?? {}, hours: row?.hours ?? {} };
}

export function addScreenTime(userId, date, seconds, parts, hour) {
  const step = Math.min(MAX_STEP, Math.round(Number(seconds)));
  if (!validDay(date) || !Number.isFinite(step) || step < 1) return Promise.resolve(false);
  const h = Number.isInteger(hour) && hour >= 0 && hour < 24 ? hour : null;
  const cutoff = isoDay(Date.now() - KEEP_DAYS * DAY_MS);
  return mutate(STORE, (rows) => {
    const i = rows.findIndex((r) => r.userId === userId);
    const prev = i === -1 ? { userId } : rows[i];
    const days = { ...(prev.days ?? {}) };
    const allParts = { ...(prev.parts ?? {}) };
    const allHours = { ...(prev.hours ?? {}) };
    days[date] = Math.min(86_400, (days[date] ?? 0) + step);
    let room = step;
    const dayParts = { ...(allParts[date] ?? {}) };
    for (const [section, value] of Object.entries(parts && typeof parts === "object" ? parts : {})) {
      const n = Math.min(room, Math.round(Number(value)));
      if (!SCREEN_SECTIONS.includes(section) || !Number.isFinite(n) || n < 1) continue;
      dayParts[section] = Math.min(86_400, (dayParts[section] ?? 0) + n);
      room -= n;
    }
    allParts[date] = dayParts;
    if (h !== null) allHours[date] = { ...(allHours[date] ?? {}), [h]: Math.min(3600, (allHours[date]?.[h] ?? 0) + step) };
    for (const map of [days, allParts, allHours]) for (const d of Object.keys(map)) if (d < cutoff) delete map[d];
    const row = { userId, days, parts: allParts, hours: allHours };
    const next = [...rows];
    if (i === -1) next.push(row);
    else next[i] = row;
    return { rows: next, result: true };
  });
}

export function deleteScreenTime(userId) {
  return mutate(STORE, (rows) => {
    const next = rows.filter((r) => r.userId !== userId);
    return { rows: next.length === rows.length ? null : next, result: true };
  });
}
