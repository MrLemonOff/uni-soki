import { randomUUID } from "node:crypto";
import { mutate, readAll } from "../db/jsonStore.js";
import { allBlocks, canContact, privacyMap } from "../messages/privacy.js";
import { isOnline } from "./presence.js";
import { isAdmin } from "../admin/admins.js";
import { placeOf, toUser } from "../live/hub.js";
import { publicPlace } from "../live/places.js";
import { personOf } from "./shared.js";

const FRIENDS = "friends";
const LIMIT = 24;
const LIST_MAX = 500;
const PENDING_MAX = 50;
const PER_HOUR = 20;
const HOUR = 3_600_000;
const USERNAME = /^[a-z0-9._]{3,30}$/;

const rate = (globalThis.__sokiFriendRate ??= new Map());
let migrating = null;

async function legacyPairs() {
  const [convs, duels] = await Promise.all([readAll("conversations"), readAll("duels")]);
  const pairs = new Map();
  const add = (a, b) => a && b && a !== b && pairs.set([a, b].sort().join("|"), [a, b]);
  for (const d of duels) if (d.status === "active" || d.status === "done") add(d.a?.id, d.b?.id);
  for (const c of convs) {
    if (c.kind !== "dm" || !(c.lastSeq > 0) || c.members.length !== 2) continue;
    const authors = new Set((await readAll(`messages/${c.id}`)).map((m) => m.authorId));
    if (c.members.every((m) => authors.has(m))) add(c.members[0], c.members[1]);
  }
  return [...pairs.values()];
}

async function ready() {
  const rows = await readAll(FRIENDS);
  if (rows.some((r) => r.meta)) return;
  migrating ??= (async () => {
    const pairs = await legacyPairs();
    const now = new Date().toISOString();
    await mutate(FRIENDS, async (current) => {
      if (current.some((r) => r.meta)) return { rows: null, result: true };
      const have = new Set(current.map((r) => [r.from, r.to].sort().join("|")));
      const added = pairs.filter(([a, b]) => !have.has([a, b].sort().join("|"))).map(([a, b]) => ({ id: randomUUID(), from: a, to: b, status: "accepted", createdAt: now, respondedAt: now, legacy: true }));
      return { rows: [...current, ...added, { id: "meta", meta: true, createdAt: now }], result: true };
    });
  })().finally(() => (migrating = null));
  await migrating;
}

async function becameFriends(fromId, toId) {
  const { friendsNow } = await import("../messages/messages.js");
  const conv = await friendsNow(fromId, toId).catch(() => null);
  for (const id of [fromId, toId]) toUser(id, "friends", { conv });
  return conv;
}

export const whereabouts = (id, prefs) => {
  if (!prefs?.showOnline) return { online: false, place: null };
  const online = isOnline(id);
  const conn = online && prefs.showPage ? placeOf(id) : null;
  return { online, place: conn ? publicPlace(conn.place) : null, joinable: Boolean(conn && prefs.joinWho !== "nobody" && !conn.place.private) };
};

async function rowsOf() {
  await ready();
  return (await readAll(FRIENDS)).filter((r) => !r.meta);
}

const pairKey = (a, b) => [a, b].sort().join("|");

export async function friendIdsOf(userId) {
  const ids = new Set();
  for (const r of await rowsOf()) {
    if (r.status !== "accepted") continue;
    if (r.from === userId) ids.add(r.to);
    else if (r.to === userId) ids.add(r.from);
  }
  return ids;
}

export async function areFriends(a, b) {
  if (!a || !b || a === b) return false;
  return (await rowsOf()).some((r) => r.status === "accepted" && pairKey(r.from, r.to) === pairKey(a, b));
}

export async function friendIdsAmong(userId, ids) {
  const mine = await friendIdsOf(userId);
  return new Set(ids.filter((id) => mine.has(id)));
}

export async function friendPairsAmong(ids) {
  const set = new Set(ids);
  const out = new Set();
  for (const r of await rowsOf()) if (r.status === "accepted" && set.has(r.from) && set.has(r.to)) out.add(pairKey(r.from, r.to));
  return out;
}

export const pairOf = pairKey;

export async function getFriends(user) {
  const ids = await friendIdsOf(user.id);
  ids.delete(user.id);
  if (!ids.size) return [];
  const [users, blocks, privacy] = await Promise.all([readAll("users"), allBlocks(), privacyMap([...ids])]);
  for (const b of blocks) {
    if (b.userId === user.id) ids.delete(b.blockedId);
    if (b.blockedId === user.id) ids.delete(b.userId);
  }
  return users
    .filter((u) => ids.has(u.id) && !u.blocked)
    .map((u) => ({ ...personOf(u), ...whereabouts(u.id, privacy.get(u.id)) }))
    .sort((a, b) => Number(b.online) - Number(a.online) || a.displayName.localeCompare(b.displayName))
    .slice(0, LIMIT);
}

export async function friendsOverview(user) {
  const [rows, users, blocks] = await Promise.all([rowsOf(), readAll("users"), allBlocks()]);
  const byId = new Map(users.filter((u) => !u.blocked).map((u) => [u.id, u]));
  const hidden = new Set();
  for (const b of blocks) {
    if (b.userId === user.id) hidden.add(b.blockedId);
    if (b.blockedId === user.id) hidden.add(b.userId);
  }
  const mine = rows.filter((r) => (r.from === user.id || r.to === user.id) && byId.has(r.from === user.id ? r.to : r.from) && !hidden.has(r.from === user.id ? r.to : r.from));
  const otherOf = (r) => (r.from === user.id ? r.to : r.from);
  const privacy = await privacyMap(mine.map(otherOf));
  const shape = (r, extra = {}) => ({ id: r.id, at: r.respondedAt ?? r.createdAt, user: personOf(byId.get(otherOf(r))), ...extra });
  const friends = mine
    .filter((r) => r.status === "accepted")
    .map((r) => shape(r, whereabouts(otherOf(r), privacy.get(otherOf(r)))))
    .sort((a, b) => Number(b.online) - Number(a.online) || a.user.displayName.localeCompare(b.user.displayName))
    .slice(0, LIST_MAX);
  const incoming = mine.filter((r) => r.status === "pending" && r.to === user.id).map((r) => shape(r)).sort((a, b) => b.at.localeCompare(a.at));
  const outgoing = mine.filter((r) => r.status === "pending" && r.from === user.id).map((r) => shape(r)).sort((a, b) => b.at.localeCompare(a.at));
  return { friends, incoming, outgoing };
}

export async function requestCount(userId) {
  return (await rowsOf()).filter((r) => r.status === "pending" && r.to === userId).length;
}

export async function relationOf(userId, otherId) {
  const r = (await rowsOf()).find((x) => pairKey(x.from, x.to) === pairKey(userId, otherId));
  if (!r) return { state: "none" };
  if (r.status === "accepted") return { state: "friends", id: r.id };
  return { state: r.from === userId ? "outgoing" : "incoming", id: r.id };
}

export async function requestFriend(user, username) {
  const name = String(username ?? "").trim().toLowerCase().replace(/^@/, "");
  if (!USERNAME.test(name)) return { error: "user", status: 404 };
  const target = (await readAll("users")).find((u) => u.username === name && !u.blocked);
  if (!target) return { error: "user", status: 404 };
  if (target.id === user.id) return { error: "self", status: 400 };
  await ready();
  const key = `req:${user.id}`;
  const recent = (rate.get(key) ?? []).filter((t) => Date.now() - t < HOUR);
  const result = await mutate(FRIENDS, async (rows) => {
    const existing = rows.find((r) => !r.meta && pairKey(r.from, r.to) === pairKey(user.id, target.id));
    if (existing?.status === "accepted") return { rows: null, result: { error: "already", status: 409 } };
    if (existing && existing.from === user.id) return { rows: null, result: { error: "pending", status: 409 } };
    const now = new Date().toISOString();
    if (existing || isAdmin(user)) {
      if (!existing) {
        const row = { id: randomUUID(), from: user.id, to: target.id, status: "accepted", createdAt: now, respondedAt: now };
        return { rows: [...rows, row], result: { ok: true, state: "friends", id: row.id } };
      }
      const next = rows.map((r) => (r.id === existing.id ? { ...r, status: "accepted", respondedAt: now } : r));
      return { rows: next, result: { ok: true, state: "friends", id: existing.id } };
    }
    if (recent.length >= PER_HOUR) return { rows: null, result: { error: "rate", status: 429 } };
    if (rows.filter((r) => !r.meta && r.status === "pending" && r.from === user.id).length >= PENDING_MAX) return { rows: null, result: { error: "tooMany", status: 429 } };
    const blocked = await canContact(user.id, target.id);
    if (blocked.error) return { rows: null, result: { error: blocked.error, status: 403 } };
    const row = { id: randomUUID(), from: user.id, to: target.id, status: "pending", createdAt: now };
    return { rows: [...rows, row], result: { ok: true, state: "outgoing", id: row.id } };
  });
  if (result.ok && result.state === "outgoing") {
    recent.push(Date.now());
    rate.set(key, recent);
    toUser(target.id, "friends", {});
  }
  if (result.ok && result.state === "friends") result.conv = await becameFriends(user.id, target.id);
  return result;
}

export async function answerRequest(user, id, action) {
  await ready();
  const asked = (await readAll(FRIENDS)).find((x) => x.id === id);
  const result = await mutate(FRIENDS, async (rows) => {
    const r = rows.find((x) => x.id === id && !x.meta && x.status === "pending");
    if (!r) return { rows: null, result: { error: "notFound", status: 404 } };
    if (action === "accept" && r.to === user.id) return { rows: rows.map((x) => (x.id === id ? { ...x, status: "accepted", respondedAt: new Date().toISOString() } : x)), result: { ok: true, state: "friends" } };
    if (action === "decline" && r.to === user.id) return { rows: rows.filter((x) => x.id !== id), result: { ok: true, state: "none" } };
    if (action === "cancel" && r.from === user.id) return { rows: rows.filter((x) => x.id !== id), result: { ok: true, state: "none" } };
    return { rows: null, result: { error: "forbidden", status: 403 } };
  });
  if (result.ok && result.state === "friends") result.conv = await becameFriends(user.id, asked.from);
  else if (result.ok && asked) toUser(asked.from === user.id ? asked.to : asked.from, "friends", {});
  return result;
}

export async function removeFriend(user, otherId) {
  await ready();
  return mutate(FRIENDS, async (rows) => {
    const next = rows.filter((r) => r.meta || pairKey(r.from, r.to) !== pairKey(user.id, otherId));
    return { rows: next.length === rows.length ? null : next, result: { ok: true, state: "none" } };
  });
}

export async function dropFriendship(a, b) {
  await removeFriend({ id: a }, b);
}

export async function deleteUserFriends(userId) {
  await mutate(FRIENDS, async (rows) => {
    const next = rows.filter((r) => r.from !== userId && r.to !== userId);
    return { rows: next.length === rows.length ? null : next, result: true };
  });
}

export async function exportUserFriends(userId) {
  const rows = await rowsOf();
  const users = new Map((await readAll("users")).map((u) => [u.id, u]));
  return rows
    .filter((r) => r.from === userId || r.to === userId)
    .map((r) => ({ username: users.get(r.from === userId ? r.to : r.from)?.username ?? null, status: r.status, direction: r.from === userId ? "sent" : "received", createdAt: r.createdAt, respondedAt: r.respondedAt ?? null }));
}

export async function removeRow(user, id) {
  await ready();
  return mutate(FRIENDS, async (rows) => {
    const next = rows.filter((r) => r.meta || r.id !== id || (r.from !== user.id && r.to !== user.id));
    return { rows: next.length === rows.length ? null : next, result: next.length === rows.length ? { error: "notFound", status: 404 } : { ok: true, state: "none" } };
  });
}
