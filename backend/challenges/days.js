import { studyDay } from "../activity/studyDays.js";

const DAY_MS = 86_400_000;
const TIME_ZONE = "Africa/Casablanca";

const wallFormat = new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" });

export const todayIso = (now = new Date()) => studyDay(now);

export const isIsoDay = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);

export function shiftDay(iso, delta) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + delta)).toISOString().slice(0, 10);
}

export function weekdayIndex(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
}

export const weekStart = (iso) => shiftDay(iso, -weekdayIndex(iso));

export function dayNumber(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(2026, 0, 1)) / DAY_MS);
}

export function nextMidnight(now = new Date()) {
  const p = Object.fromEntries(wallFormat.formatToParts(now).map((x) => [x.type, x.value]));
  const wall = Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day), Number(p.hour), Number(p.minute), Number(p.second));
  const offset = wall - Math.floor(now.getTime() / 1000) * 1000;
  return new Date(Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day) + 1) - offset).toISOString();
}

export function runEndingAt(set, end) {
  let n = 0;
  let day = end;
  while (set.has(day)) {
    n += 1;
    day = shiftDay(day, -1);
  }
  return n;
}

export function bestRun(set) {
  let best = 0;
  for (const day of set) {
    if (set.has(shiftDay(day, -1))) continue;
    let n = 0;
    let cur = day;
    while (set.has(cur)) {
      n += 1;
      cur = shiftDay(cur, 1);
    }
    best = Math.max(best, n);
  }
  return best;
}

export function streakOf(days, today) {
  const set = days instanceof Set ? days : new Set(days);
  const doneToday = set.has(today);
  const current = runEndingAt(set, doneToday ? today : shiftDay(today, -1));
  return { current, best: Math.max(current, bestRun(set)), today: doneToday };
}
