import { mutate, readAll } from "../db/jsonStore.js";

const STORE = "studyDays";
const KEEP_DAYS = 400;
const DAY_MS = 86_400_000;
export const RESTORES_PER_MONTH = 5;
const RESTORE_WINDOW = 3;
const TIME_ZONE = "Africa/Casablanca";

const dayFormat = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" });

export function studyDay(date = new Date()) {
  return dayFormat.format(date);
}

function shiftDay(iso, delta) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + delta)).toISOString().slice(0, 10);
}

function weekdayIndex(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
}

const restoredDays = (days) => new Set(Object.entries(days ?? {}).filter(([, v]) => v?.restore && Object.keys(v).length === 1).map(([d]) => d));

function runEndingAt(set, end, kept) {
  let n = 0;
  let day = end;
  while (set.has(day)) {
    if (!kept.has(day)) n += 1;
    day = shiftDay(day, -1);
  }
  return n;
}

function bestRun(set, kept) {
  let best = 0;
  for (const day of set) {
    if (set.has(shiftDay(day, -1))) continue;
    let n = 0;
    let cur = day;
    while (set.has(cur)) {
      if (!kept.has(cur)) n += 1;
      cur = shiftDay(cur, 1);
    }
    best = Math.max(best, n);
  }
  return best;
}

function bestOf(stored, set, kept) {
  const computed = bestRun(set, kept);
  return kept.size ? computed : Math.max(stored ?? 0, computed);
}

const cleanKind = (kind) => (typeof kind === "string" && /^[a-z]{2,20}$/.test(kind) ? kind : "study");

export function recordStudy(userId, kind = "study") {
  if (!userId) return Promise.resolve(null);
  const today = studyDay();
  const k = cleanKind(kind);
  const cutoff = shiftDay(today, -KEEP_DAYS);
  return mutate(STORE, (rows) => {
    const i = rows.findIndex((r) => r.userId === userId);
    const prev = i === -1 ? { userId, days: {}, best: 0 } : rows[i];
    const days = { ...prev.days };
    days[today] = { ...(days[today] ?? {}), [k]: Math.min(10_000, (days[today]?.[k] ?? 0) + 1) };
    for (const d of Object.keys(days)) if (d < cutoff) delete days[d];
    const best = bestOf(prev.best, new Set(Object.keys(days)), restoredDays(days));
    const row = { ...prev, userId, days, best, updatedAt: new Date().toISOString() };
    const next = [...rows];
    if (i === -1) next.push(row);
    else next[i] = row;
    return { rows: next, result: true };
  });
}

function findGap(set, today) {
  const limit = shiftDay(today, -RESTORE_WINDOW);
  let day = set.has(today) ? today : shiftDay(today, -1);
  while (day >= limit && set.has(day)) day = shiftDay(day, -1);
  const missed = [];
  while (day >= limit && !set.has(day)) {
    missed.push(day);
    day = shiftDay(day, -1);
  }
  return set.has(day) ? missed : [];
}

const daysBetween = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);

function restoreState(row, set, today) {
  const month = today.slice(0, 7);
  const left = Math.max(0, RESTORES_PER_MONTH - (row?.restores?.[month] ?? 0));
  const missed = findGap(set, today);
  let value = 0;
  let daysLeft = 0;
  if (missed.length) {
    const filled = new Set([...set, ...missed]);
    const kept = new Set([...restoredDays(row?.days), ...missed]);
    value = runEndingAt(filled, filled.has(today) ? today : shiftDay(today, -1), kept);
    daysLeft = RESTORE_WINDOW + 1 - daysBetween(missed[missed.length - 1], today);
  }
  return { left, limit: RESTORES_PER_MONTH, missed: missed.length, value, daysLeft, available: missed.length > 0 && missed.length <= left };
}

export function restoreStreak(userId) {
  const today = studyDay();
  const month = today.slice(0, 7);
  return mutate(STORE, (rows) => {
    const i = rows.findIndex((r) => r.userId === userId);
    if (i === -1) return { rows: null, result: { error: "nothing_to_restore" } };
    const prev = rows[i];
    const set = new Set(Object.keys(prev.days ?? {}));
    const missed = findGap(set, today);
    if (!missed.length) return { rows: null, result: { error: "nothing_to_restore" } };
    const used = prev.restores?.[month] ?? 0;
    if (used + missed.length > RESTORES_PER_MONTH) return { rows: null, result: { error: "no_restores" } };
    const days = { ...prev.days };
    for (const day of missed) {
      days[day] = { restore: 1 };
      set.add(day);
    }
    const row = { ...prev, days, best: bestOf(prev.best, set, restoredDays(days)), restores: { [month]: used + missed.length }, updatedAt: new Date().toISOString() };
    const next = [...rows];
    next[i] = row;
    return { rows: next, result: { ok: true } };
  });
}

const LOST_SHOW_DAYS = 14;

function lostState(set, kept, today, restore) {
  if (restore.missed || set.has(today) || set.has(shiftDay(today, -1))) return null;
  let last = null;
  for (const d of set) if (!kept.has(d) && d < today && (!last || d > last)) last = d;
  if (!last) return null;
  const gone = daysBetween(last, today);
  if (gone > LOST_SHOW_DAYS) return null;
  const n = runEndingAt(set, last, kept);
  return n >= 2 ? { n, since: last } : null;
}

export async function getStreak(userId) {
  const rows = await readAll(STORE);
  const row = rows.find((r) => r.userId === userId);
  const set = new Set(Object.keys(row?.days ?? {}));
  const today = studyDay();
  const studiedToday = set.has(today);
  const kept = restoredDays(row?.days);
  const current = runEndingAt(set, studiedToday ? today : shiftDay(today, -1), kept);
  const studied = (d) => set.has(d) && !kept.has(d);
  const days = Array.from({ length: 7 }, (_, i) => shiftDay(today, i - 6)).filter(studied);
  const monday = shiftDay(today, -weekdayIndex(today));
  const week = Array.from({ length: 7 }, (_, i) => studied(shiftDay(monday, i)));
  const restored = Array.from({ length: 7 }, (_, i) => kept.has(shiftDay(monday, i)));
  const restore = restoreState(row, set, today);
  return { current, best: Math.max(bestOf(row?.best, set, kept), current), today: studiedToday, todayIndex: weekdayIndex(today), days, week, restored, restore, lost: lostState(set, kept, today, restore) };
}

export async function exportStudyDays(userId) {
  const rows = await readAll(STORE);
  const row = rows.find((r) => r.userId === userId);
  return row ? { days: row.days, best: row.best, streakRestoresUsed: row.restores ?? {} } : { days: {}, best: 0, streakRestoresUsed: {} };
}

export function deleteStudyDays(userId) {
  return mutate(STORE, (rows) => {
    const next = rows.filter((r) => r.userId !== userId);
    return { rows: next.length === rows.length ? null : next, result: true };
  });
}
