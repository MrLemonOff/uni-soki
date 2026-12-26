import { randomBytes } from "node:crypto";
import { mutate, readAll } from "../db/jsonStore.js";
import { personOf } from "../social/shared.js";
import { pushSocial } from "../notifications/notifications.js";
import { friendIdsOf } from "../social/friends.js";
import { sendTo } from "../messages/messages.js";
import { leave, membersOf, toUser } from "../live/hub.js";
import { isBoardId, roleOf } from "./boards.js";

const META = "boards";
const MAX_MEMBERS = 30;
const ONLINE_MS = 12_000;
export const PRIVACY = ["link", "private"];
export const ROLES = ["editor", "viewer"];
const CODE = /^[A-Za-z0-9_-]{16,40}$/;

const presence = (globalThis.__sokiBoardPresence ??= new Map());

export function touchPresence(boardId, userId) {
  let map = presence.get(boardId);
  if (!map) presence.set(boardId, (map = new Map()));
  map.set(userId, Date.now());
}

const isOnline = (boardId, userId) => membersOf(`board:${boardId}`).some(({ conn }) => conn.userId === userId) || Date.now() - (presence.get(boardId)?.get(userId) ?? 0) < ONLINE_MS;

const newCode = () => randomBytes(18).toString("base64url");

const blank = () => ({ code: newCode(), open: true, privacy: "link", members: [], banned: [], invited: [] });

const inviteOf = (row) => row.invite ?? blank();

export const inviteLink = (code) => `/invite/board/${code}`;

async function usersMap() {
  return new Map((await readAll("users")).map((u) => [u.id, u]));
}

async function contactsOf(userId, users) {
  const convs = await readAll("conversations");
  const ids = await friendIdsOf(userId);
  for (const c of convs) {
    if (c.kind !== "dm" || !c.members.includes(userId) || !c.state?.[userId]) continue;
    for (const m of c.members) if (m !== userId) ids.add(m);
  }
  return [...ids].map((id) => users.get(id)).filter(Boolean);
}

export async function getInviteState(userId, boardId) {
  if (!isBoardId(boardId)) return null;
  const rows = await readAll(META);
  const row = rows.find((b) => b.id === boardId);
  const role = roleOf(row, userId);
  if (!role) return null;
  const users = await usersMap();
  const inv = inviteOf(row);
  const owner = users.get(row.userId);
  const member = (id, extra) => ({ ...personOf(users.get(id)), ...extra, online: isOnline(boardId, id) });
  const out = {
    role,
    name: row.name,
    owner: owner ? member(row.userId, { role: "owner" }) : null,
    members: inv.members.filter((m) => users.has(m.userId)).map((m) => member(m.userId, { role: m.role })),
    open: inv.open,
    privacy: inv.privacy,
  };
  if (role === "owner") {
    const contacts = await contactsOf(userId, users);
    const inBoard = new Set([userId, ...inv.members.map((m) => m.userId), ...inv.banned]);
    out.code = inv.code;
    out.link = inviteLink(inv.code);
    out.banned = inv.banned.filter((id) => users.has(id)).map((id) => personOf(users.get(id)));
    out.invited = inv.invited.filter((id) => users.has(id)).map((id) => users.get(id).username);
    out.contacts = contacts.filter((u) => !inBoard.has(u.id)).map((u) => personOf(u));
  }
  return out;
}

export async function ownerAction(user, boardId, body) {
  if (!isBoardId(boardId)) return { error: "not_found" };
  const action = String(body.action ?? "");
  const target = body.username ? String(body.username).toLowerCase() : null;
  const users = await readAll("users");
  const targetUser = target ? users.find((u) => u.username === target) : null;
  let notify = null;
  const res = await mutate(META, (rows) => {
    const i = rows.findIndex((b) => b.id === boardId && b.userId === user.id);
    if (i === -1) return { rows: null, result: { error: "not_found" } };
    const inv = { ...inviteOf(rows[i]), members: [...inviteOf(rows[i]).members], banned: [...inviteOf(rows[i]).banned], invited: [...inviteOf(rows[i]).invited] };
    if (action === "open") inv.open = Boolean(body.value);
    else if (action === "privacy") {
      if (!PRIVACY.includes(body.value)) return { rows: null, result: { error: "invalid" } };
      inv.privacy = body.value;
    } else if (action === "regenerate") inv.code = newCode();
    else if (["invite", "kick", "ban", "unban", "role"].includes(action)) {
      if (!targetUser || targetUser.id === user.id) return { rows: null, result: { error: "invalid" } };
      const id = targetUser.id;
      if (action === "invite") {
        if (inv.banned.includes(id)) return { rows: null, result: { error: "banned" } };
        if (!inv.invited.includes(id)) inv.invited.push(id);
        notify = { to: id, title: rows[i].name, code: inv.code };
      } else if (action === "kick") {
        inv.members = inv.members.filter((m) => m.userId !== id);
        inv.invited = inv.invited.filter((x) => x !== id);
      } else if (action === "ban") {
        inv.members = inv.members.filter((m) => m.userId !== id);
        inv.invited = inv.invited.filter((x) => x !== id);
        if (!inv.banned.includes(id)) inv.banned.push(id);
      } else if (action === "unban") inv.banned = inv.banned.filter((x) => x !== id);
      else if (action === "role") {
        if (!ROLES.includes(body.value)) return { rows: null, result: { error: "invalid" } };
        inv.members = inv.members.map((m) => (m.userId === id ? { ...m, role: body.value } : m));
      }
    } else return { rows: null, result: { error: "invalid" } };
    const next = [...rows];
    next[i] = { ...rows[i], invite: inv };
    return { rows: next, result: { ok: true } };
  });
  if (res.ok && notify) await sendTo(user, notify.to, inviteLink(notify.code)).catch(() => {});
  if (res.ok && ["kick", "ban", "role"].includes(action)) for (const { conn } of membersOf(`board:${boardId}`)) if (conn.userId === targetUser.id) {
    leave(conn, `board:${boardId}`);
    toUser(targetUser.id, "board-role", { id: boardId });
  }
  if (res.ok && notify) await pushSocial(notify.to, { kind: "board_invite", title: notify.title, body: "board_invite", href: inviteLink(notify.code), actorId: user.id, name: user.displayName });
  return res;
}

export async function leaveBoard(userId, boardId) {
  return mutate(META, (rows) => {
    const i = rows.findIndex((b) => b.id === boardId && b.invite?.members.some((m) => m.userId === userId));
    if (i === -1) return { rows: null, result: false };
    const next = [...rows];
    next[i] = { ...rows[i], invite: { ...rows[i].invite, members: rows[i].invite.members.filter((m) => m.userId !== userId) } };
    return { rows: next, result: true };
  });
}

export async function previewInvite(userId, code) {
  if (!CODE.test(String(code))) return { state: "invalid" };
  const rows = await readAll(META);
  const row = rows.find((b) => b.invite?.code === code);
  if (!row) return { state: "invalid" };
  const inv = row.invite;
  const owner = (await readAll("users")).find((u) => u.id === row.userId);
  const base = { name: row.name, owner: owner?.displayName ?? "", boardId: row.id };
  if (row.userId === userId || inv.members.some((m) => m.userId === userId)) return { ...base, state: "member" };
  if (inv.banned.includes(userId)) return { ...base, state: "banned" };
  if (!inv.open) return { ...base, state: "closed" };
  if (inv.privacy === "private" && !inv.invited.includes(userId)) return { ...base, state: "private" };
  if (inv.members.length >= MAX_MEMBERS) return { ...base, state: "full" };
  return { ...base, state: "ok" };
}

export async function joinBoard(userId, code) {
  const pre = await previewInvite(userId, code);
  if (pre.state === "member") return { boardId: pre.boardId };
  if (pre.state !== "ok") return { error: pre.state };
  const res = await mutate(META, (rows) => {
    const i = rows.findIndex((b) => b.id === pre.boardId);
    if (i === -1) return { rows: null, result: { error: "invalid" } };
    const inv = rows[i].invite;
    const next = [...rows];
    next[i] = { ...rows[i], invite: { ...inv, members: [...inv.members, { userId, role: "editor", joinedAt: new Date().toISOString() }], invited: inv.invited.filter((x) => x !== userId) } };
    return { rows: next, result: { boardId: pre.boardId } };
  });
  return res;
}

export async function ensureInvite(userId, boardId) {
  return mutate(META, (rows) => {
    const i = rows.findIndex((b) => b.id === boardId && b.userId === userId);
    if (i === -1 || rows[i].invite) return { rows: null, result: false };
    const next = [...rows];
    next[i] = { ...rows[i], invite: blank() };
    return { rows: next, result: true };
  });
}
