export const COLORS = {
  blue: "#4c8dff",
  green: "#2fb36f",
  orange: "#ff8a3d",
  red: "#ef4b55",
  purple: "#8f6bff",
  pink: "#f063b0",
  teal: "#1fb5b0",
  yellow: "#e9ad16",
};

export const LIST_ICONS = ["checklist", "book", "school", "star", "flame", "home", "code", "brush", "gamepad", "trophy"];
export const COUNTDOWN_ICONS = ["hourglass", "event", "school", "book", "trophy", "flame", "star", "timer", "gamepad", "home"];

export const uid = () => (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`);

const pad = (n) => String(n).padStart(2, "0");

export function localDay(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function addDays(dayStr, n) {
  const [y, m, d] = dayStr.split("-").map(Number);
  return localDay(new Date(y, m - 1, d + n));
}

export function nextDue(dayStr, repeat) {
  const [y, m, d] = dayStr.split("-").map(Number);
  if (repeat === "daily") return localDay(new Date(y, m - 1, d + 1));
  if (repeat === "weekly") return localDay(new Date(y, m - 1, d + 7));
  if (repeat === "monthly") return localDay(new Date(y, m, d));
  return dayStr;
}

export function dueState(task, today) {
  if (!task.due || task.done || !today) return null;
  if (task.due < today) return "overdue";
  if (task.due === today) return "today";
  if (task.due === addDays(today, 1)) return "tomorrow";
  return "later";
}

export function sortTasks(tasks, sort) {
  const list = [...tasks];
  const byDue = (a, b) => (a.due ?? "9999").localeCompare(b.due ?? "9999") || (a.time ?? "99").localeCompare(b.time ?? "99");
  if (sort === "due") list.sort(byDue);
  else if (sort === "priority") list.sort((a, b) => b.priority - a.priority || byDue(a, b));
  return list.sort((a, b) => Number(b.pinned) - Number(a.pinned));
}

export function dateTarget(cd, now = Date.now()) {
  let t = Date.parse(cd.target);
  if (cd.repeat === "none" || t > now) return t;
  const d = new Date(t);
  for (let i = 0; i < 2000 && d.getTime() <= now; i++) {
    if (cd.repeat === "weekly") d.setDate(d.getDate() + 7);
    else if (cd.repeat === "monthly") d.setMonth(d.getMonth() + 1);
    else d.setFullYear(d.getFullYear() + 1);
  }
  return d.getTime();
}

export function timerLeft(cd, now = Date.now()) {
  if (cd.endsAt) return Math.max(0, Date.parse(cd.endsAt) - now);
  return (cd.remaining ?? cd.duration) * 1000;
}

export function countdownLeft(cd, now = Date.now()) {
  return cd.kind === "timer" ? timerLeft(cd, now) : Math.max(0, dateTarget(cd, now) - now);
}

export function splitMs(ms) {
  const total = Math.ceil(ms / 1000);
  return { d: Math.floor(total / 86400), h: Math.floor((total % 86400) / 3600), m: Math.floor((total % 3600) / 60), s: total % 60 };
}

export function clock(ms) {
  const { d, h, m, s } = splitMs(ms);
  const hours = d * 24 + h;
  return hours ? `${hours}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

export function toLocalInput(isoStr) {
  const d = new Date(isoStr);
  return { date: localDay(d), time: `${pad(d.getHours())}:${pad(d.getMinutes())}` };
}

export function fromLocalInput(date, time) {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = (time || "00:00").split(":").map(Number);
  return new Date(y, m - 1, d, hh, mm).toISOString();
}

export const PRIORITY_COLORS = { 3: "#e5484d", 2: "#f08c2b", 1: "#3e7bfa", 0: null };

export function dayDiff(a, b) {
  const [y1, m1, d1] = a.split("-").map(Number);
  const [y2, m2, d2] = b.split("-").map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000);
}

export function dayDate(dayStr) {
  const [y, m, d] = dayStr.split("-").map(Number);
  return new Date(y, m - 1, d, 12);
}

export function dueInfo(due, today, locale, t) {
  if (!due || !today) return null;
  const diff = dayDiff(today, due);
  const fmt = (o) => new Intl.DateTimeFormat(locale, o).format(dayDate(due));
  if (diff < 0) return { state: "overdue", label: fmt({ day: "numeric", month: "short" }) };
  if (diff === 0) return { state: "today", label: t("planner.today") };
  if (diff === 1) return { state: "tomorrow", label: t("planner.tomorrow") };
  if (diff < 7) return { state: "week", label: fmt({ weekday: "long" }) };
  return { state: "later", label: fmt({ day: "numeric", month: "short", ...(due.slice(0, 4) !== today.slice(0, 4) ? { year: "numeric" } : {}) }) };
}

const NL = [
  { re: /(^|\s)(today|tod|aujourd'hui|auj|اليوم)(?=\s|$)/i, due: 0 },
  { re: /(^|\s)(tomorrow|tmr|demain|غدا|غداً)(?=\s|$)/i, due: 1 },
  { re: /(^|\s)(next week|semaine prochaine|الأسبوع القادم)(?=\s|$)/i, due: 7 },
  { re: /(^|\s)p1(?=\s|$)/i, priority: 3 },
  { re: /(^|\s)p2(?=\s|$)/i, priority: 2 },
  { re: /(^|\s)p3(?=\s|$)/i, priority: 1 },
];

export function parseQuick(text, today) {
  let title = text;
  const out = {};
  for (const rule of NL) {
    if (!rule.re.test(title)) continue;
    title = title.replace(rule.re, " ");
    if (rule.due !== undefined && today && out.due === undefined) out.due = addDays(today, rule.due);
    if (rule.priority !== undefined && out.priority === undefined) out.priority = rule.priority;
  }
  return { title: title.replace(/\s+/g, " ").trim(), ...out };
}

export function newTask(fields = {}) {
  return { id: uid(), title: "", note: "", due: null, time: null, priority: 0, repeat: "none", done: false, doneAt: null, pinned: false, subtasks: [], createdAt: new Date().toISOString(), ...fields };
}
