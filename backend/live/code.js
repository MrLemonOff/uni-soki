import { randomBytes } from "node:crypto";
import { mutate, readAll } from "../db/jsonStore.js";
import { cleanLine, personOf } from "../social/shared.js";
import { areFriends } from "../social/friends.js";
import { sendTo } from "../messages/messages.js";
import { pushSocial } from "../notifications/notifications.js";
import { membersOf, toTab, toUser } from "./hub.js";
import { dropSpace } from "./spaces.js";

const STORE = "codeshares";
const ID = /^[A-Za-z0-9_-]{12}$/;
const MAX_OWN = 30;
const TEMP_MIN = 60;

const alive = (s) => !s.until || Date.parse(s.until) > Date.now();
export const codeLink = (id) => `/lab/programmation?live=${id}`;

export async function codeSession(id) {
  if (!ID.test(String(id))) return null;
  const row = (await readAll(STORE)).find((s) => s.id === id);
  return row && alive(row) ? row : null;
}

export async function openCode(user, body = {}) {
  const id = randomBytes(9).toString("base64url");
  const name = cleanLine(body.name).slice(0, 60) || "programme";
  const now = new Date().toISOString();
  const row = { id, ownerId: user.id, name, allowed: [], removed: [], link: true, until: body.temporary ? new Date(Date.now() + TEMP_MIN * 60_000).toISOString() : null, createdAt: now };
  await mutate(STORE, (rows) => {
    const live = rows.filter(alive);
    const mine = live.filter((s) => s.ownerId === user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, MAX_OWN - 1);
    return { rows: [...live.filter((s) => s.ownerId !== user.id), ...mine, row], result: true };
  });
  return { ok: true, id };
}

export async function canCode(user, id) {
  const s = await codeSession(id);
  if (!s || s.removed.includes(user.id)) return null;
  if (s.ownerId === user.id) return { row: s, role: "owner" };
  if (s.allowed.includes(user.id)) return { row: s, role: "guest" };
  if (s.link && (await areFriends(user.id, s.ownerId))) return { row: s, role: "guest" };
  return null;
}

export async function codeState(user, id) {
  const access = await canCode(user, id);
  if (!access) return null;
  const users = new Map((await readAll("users")).map((u) => [u.id, u]));
  const { row, role } = access;
  return { id: row.id, name: row.name, role, until: row.until, owner: personOf(users.get(row.ownerId)), invited: row.allowed.map((x) => personOf(users.get(x))).filter(Boolean) };
}

export async function codeAction(user, id, body = {}) {
  const access = await canCode(user, id);
  if (!access || access.role !== "owner") return { error: "forbidden", status: 403 };
  if (body.end) {
    await mutate(STORE, (rows) => ({ rows: rows.filter((s) => s.id !== id), result: true }));
    for (const { conn } of membersOf(`code:${id}`)) toTab(conn.tab, "code-end", { id }, { ch: `code:${id}` });
    dropSpace(`code:${id}`);
    return { ok: true };
  }
  const target = (await readAll("users")).find((u) => u.username === String(body.invite ?? body.remove ?? "").toLowerCase());
  if (!target || target.id === user.id) return { error: "user", status: 404 };
  if (body.remove) {
    await mutate(STORE, (rows) => ({ rows: rows.map((s) => (s.id === id ? { ...s, allowed: s.allowed.filter((x) => x !== target.id), removed: [...new Set([...s.removed, target.id])] } : s)), result: true }));
    toUser(target.id, "code-end", { id });
    return { ok: true };
  }
  const sent = await sendTo(user, target.id, codeLink(id));
  if (sent.error) return sent;
  await mutate(STORE, (rows) => ({ rows: rows.map((s) => (s.id === id ? { ...s, allowed: [...new Set([...s.allowed, target.id])], removed: s.removed.filter((x) => x !== target.id) } : s)), result: true }));
  await pushSocial(target.id, { kind: "code_invite", title: access.row.name, body: "code_invite", href: codeLink(id), actorId: user.id, name: user.displayName });
  return { ok: true };
}

export async function deleteUserCode(userId) {
  await mutate(STORE, (rows) => ({ rows: rows.filter((s) => s.ownerId !== userId).map((s) => ({ ...s, allowed: s.allowed.filter((x) => x !== userId) })), result: true }));
}
