import { randomUUID } from "node:crypto";
import { mutate, readAll } from "../db/jsonStore.js";
import { getPlanner } from "../planner/planner.js";
import { deliver } from "./deliver.js";

const STORE = "notifications";
const KEEP = 100;
const SYNC_EVERY = 2 * 60_000;
const DAY = 86_400_000;
const lastSync = new Map();

export function publicNotification(n) {
  return { id: n.id, kind: n.kind, title: n.title, body: n.body, href: n.href, vars: n.vars ?? null, createdAt: n.createdAt, read: n.read };
}

async function addMany(userId, items) {
  if (!items.length) return 0;
  let added = [];
  const count = await mutate(STORE, (rows) => {
    const keys = new Set(rows.filter((r) => r.userId === userId).map((r) => r.key));
    const fresh = items.filter((n) => !keys.has(n.key)).map((n) => ({ id: randomUUID(), userId, read: false, createdAt: new Date().toISOString(), ...n }));
    if (!fresh.length) return { rows: null, result: 0 };
    added = [...fresh];
    const mine = [...fresh.reverse(), ...rows.filter((r) => r.userId === userId)].slice(0, KEEP);
    return { rows: [...rows.filter((r) => r.userId !== userId), ...mine], result: fresh.length };
  });
  deliver(userId, added).catch(() => {});
  return count;
}

function lastOccurrence(cd, now) {
  let t = Date.parse(cd.target);
  if (!Number.isFinite(t) || t > now) return null;
  if (cd.repeat === "none") return t;
  const d = new Date(t);
  let last = t;
  for (let i = 0; i < 2000; i++) {
    if (cd.repeat === "weekly") d.setDate(d.getDate() + 7);
    else if (cd.repeat === "monthly") d.setMonth(d.getMonth() + 1);
    else d.setFullYear(d.getFullYear() + 1);
    if (d.getTime() > now) break;
    last = d.getTime();
  }
  return last;
}

async function plannerItems(userId, now) {
  const { countdowns } = await getPlanner(userId);
  const out = [];
  for (const c of countdowns) {
    if (!c.notify) continue;
    const at = c.kind === "timer" ? (c.endsAt ? Date.parse(c.endsAt) : null) : lastOccurrence(c, now);
    if (!at || at > now || now - at > 7 * DAY) continue;
    out.push({ key: `cd:${c.id}:${new Date(at).toISOString()}`, kind: "countdown", title: c.title, body: "countdown_done", href: "/planner" });
  }
  return out;
}

export async function syncNotifications(userId, force = false) {
  const now = Date.now();
  if (!force && now - (lastSync.get(userId) ?? 0) < SYNC_EVERY) return 0;
  lastSync.set(userId, now);
  return addMany(userId, await plannerItems(userId, now).catch(() => []));
}

export async function listNotifications(userId) {
  await syncNotifications(userId);
  const rows = await readAll(STORE);
  return rows
    .filter((r) => r.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map(publicNotification);
}

export function markRead(userId, ids) {
  return mutate(STORE, (rows) => ({
    rows: rows.map((r) => (r.userId === userId && (ids === "all" || ids.includes(r.id)) ? { ...r, read: true } : r)),
    result: true,
  }));
}

export function clearNotifications(userId) {
  return mutate(STORE, (rows) => ({ rows: rows.filter((r) => r.userId !== userId), result: true }));
}

export async function exportNotifications(userId) {
  const rows = await readAll(STORE);
  return rows.filter((r) => r.userId === userId).map(publicNotification);
}

export async function pushSocial(userId, { group, kind, title, body, bodyMany, href, actorId, name }) {
  if (!userId || userId === actorId) return false;
  let sent = null;
  const done = await mutate(STORE, (rows) => {
    const now = new Date().toISOString();
    const mine = rows.filter((r) => r.userId === userId);
    const others = rows.filter((r) => r.userId !== userId);
    const open = group ? mine.find((r) => r.group === group && !r.read) : null;
    if (open) {
      const actors = [...new Set([...(open.actors ?? []), actorId])];
      const n = actors.length - 1;
      const updated = { ...open, title, href, actorId, actors, createdAt: now, body: n > 0 && bodyMany ? `${bodyMany}${n === 1 ? "_one" : ""}` : body, vars: { name, n } };
      sent = updated;
      return { rows: [...others, updated, ...mine.filter((r) => r !== open)], result: true };
    }
    const fresh = { id: randomUUID(), userId, key: `${group ?? kind}:${randomUUID()}`, group: group ?? null, kind, title, body, href, vars: { name, n: 0 }, actorId, actors: [actorId], read: false, createdAt: now };
    sent = fresh;
    return { rows: [...others, fresh, ...mine].slice(0, others.length + KEEP), result: true };
  });
  if (sent) deliver(userId, [sent]).catch(() => {});
  return done;
}

export function forgetActor(actorId) {
  return dropSocialFor((r) => r.actorId === actorId || (r.actors ?? []).includes(actorId));
}

export function dropSocialFor(predicate) {
  return mutate(STORE, (rows) => {
    const next = rows.filter((r) => !predicate(r));
    return { rows: next.length === rows.length ? null : next, result: true };
  });
}
