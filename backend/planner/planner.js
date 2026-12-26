import { randomUUID } from "node:crypto";
import { mutate, readAll } from "../db/jsonStore.js";

const STORE = "planner";
const MAX_LISTS = 50;
const MAX_TASKS = 500;
const MAX_COUNTDOWNS = 100;
const MAX_SUBTASKS = 50;

export const COLORS = ["blue", "green", "orange", "red", "purple", "pink", "teal", "yellow"];
export const LIST_ICONS = ["checklist", "book", "school", "star", "flame", "home", "code", "brush", "gamepad", "trophy"];
export const COUNTDOWN_ICONS = ["hourglass", "event", "school", "book", "trophy", "flame", "star", "timer", "gamepad", "home"];

const str = (v, max) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);
const text = (v, max) => String(v ?? "").trim().slice(0, max);
const pick = (v, allowed, fallback) => (allowed.includes(v) ? v : fallback);
const bool = (v) => v === true;
const id = (v) => (typeof v === "string" && /^[a-zA-Z0-9-]{8,40}$/.test(v) ? v : randomUUID());
const day = (v) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);
const time = (v) => (typeof v === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : null);
const iso = (v) => {
  const t = Date.parse(v);
  return Number.isFinite(t) ? new Date(t).toISOString() : null;
};
const int = (v, min, max, fallback) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};

function cleanTask(t) {
  const now = new Date().toISOString();
  return {
    id: id(t.id),
    title: str(t.title, 200) || "-",
    note: text(t.note, 2000),
    due: day(t.due),
    time: day(t.due) ? time(t.time) : null,
    priority: int(t.priority, 0, 3, 0),
    repeat: pick(t.repeat, ["none", "daily", "weekly", "monthly"], "none"),
    done: bool(t.done),
    doneAt: bool(t.done) ? iso(t.doneAt) ?? now : null,
    pinned: bool(t.pinned),
    subtasks: (Array.isArray(t.subtasks) ? t.subtasks : []).slice(0, MAX_SUBTASKS).map((x) => ({ id: id(x?.id), title: str(x?.title, 200) || "-", done: bool(x?.done) })),
    createdAt: iso(t.createdAt) ?? now,
  };
}

function cleanList(l) {
  return {
    id: id(l.id),
    name: str(l.name, 60) || "-",
    color: pick(l.color, COLORS, "blue"),
    icon: pick(l.icon, LIST_ICONS, "checklist"),
    pinned: bool(l.pinned),
    sort: pick(l.sort, ["manual", "due", "priority"], "manual"),
    createdAt: iso(l.createdAt) ?? new Date().toISOString(),
    tasks: (Array.isArray(l.tasks) ? l.tasks : []).slice(0, MAX_TASKS).map(cleanTask),
  };
}

function cleanCountdown(c) {
  const kind = pick(c.kind, ["date", "timer"], "date");
  const base = {
    id: id(c.id),
    kind,
    title: str(c.title, 80) || "-",
    color: pick(c.color, COLORS, "blue"),
    icon: pick(c.icon, COUNTDOWN_ICONS, kind === "timer" ? "timer" : "hourglass"),
    pinned: bool(c.pinned),
    notify: c.notify !== false,
    showSeconds: bool(c.showSeconds),
    createdAt: iso(c.createdAt) ?? new Date().toISOString(),
  };
  if (kind === "date") {
    return { ...base, target: iso(c.target) ?? new Date(Date.now() + 86_400_000).toISOString(), repeat: pick(c.repeat, ["none", "weekly", "monthly", "yearly"], "none") };
  }
  const duration = int(c.duration, 1, 30 * 86_400, 1500);
  return {
    ...base,
    duration,
    endsAt: iso(c.endsAt),
    remaining: c.endsAt ? null : int(c.remaining ?? duration, 0, duration, duration),
    autoRestart: bool(c.autoRestart),
  };
}

export function cleanPlanner(body = {}) {
  return {
    lists: (Array.isArray(body.lists) ? body.lists : []).slice(0, MAX_LISTS).map(cleanList),
    countdowns: (Array.isArray(body.countdowns) ? body.countdowns : []).slice(0, MAX_COUNTDOWNS).map(cleanCountdown),
  };
}

export async function getPlanner(userId) {
  const rows = await readAll(STORE);
  const row = rows.find((r) => r.userId === userId);
  return row ? { lists: row.lists, countdowns: row.countdowns, updatedAt: row.updatedAt } : { lists: [], countdowns: [], updatedAt: null };
}

export function savePlanner(userId, body) {
  const clean = cleanPlanner(body);
  if (JSON.stringify(clean).length > 2_000_000) return Promise.resolve({ error: "too_big" });
  const updatedAt = new Date().toISOString();
  return mutate(STORE, (rows) => {
    const next = rows.filter((r) => r.userId !== userId);
    next.push({ userId, ...clean, updatedAt });
    return { rows: next, result: { planner: { ...clean, updatedAt } } };
  });
}

export function deletePlanner(userId) {
  return mutate(STORE, (rows) => ({ rows: rows.filter((r) => r.userId !== userId), result: true }));
}

export function addCountdown(userId, shared) {
  return mutate(STORE, (rows) => {
    const row = rows.find((r) => r.userId === userId) ?? { userId, ...cleanPlanner({}) };
    const countdowns = row.countdowns ?? [];
    if (countdowns.some((c) => c.kind === "date" && c.title === shared.title && c.target === shared.target)) return { rows: null, result: { ok: true, had: true } };
    if (countdowns.length >= MAX_COUNTDOWNS) return { rows: null, result: { error: "full" } };
    const next = { ...row, countdowns: [cleanCountdown({ ...shared, kind: "date" }), ...countdowns], updatedAt: new Date().toISOString() };
    return { rows: [...rows.filter((r) => r.userId !== userId), next], result: { ok: true } };
  });
}
