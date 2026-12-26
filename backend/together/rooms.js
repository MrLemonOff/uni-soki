import { randomBytes, randomUUID } from "node:crypto";
import { mutate, readAll } from "../db/jsonStore.js";
import { cleanLine, cleanText, personOf } from "../social/shared.js";
import { friendIdsOf } from "../social/friends.js";
import { blockState } from "../messages/privacy.js";
import { addRoomMember, createRoomConversation, dropRoomConversation, removeRoomMember } from "../messages/roomChat.js";
import { ROOM_COLORS as COLORS } from "../live/colors.js";
import { leave, membersOf, toChannel, toUser } from "../live/hub.js";
import { dropSpace } from "../live/spaces.js";
import { describe, publicPlace } from "../live/places.js";

const STORE = "together";
const SAVE_MS = 1200;
export const MAX_MEMBERS = 24;
const MAX_ROOMS = 12;
const MAX_QUEUE = 60;
const MAX_MARKS = 400;
const NOTES_MAX = 20_000;
export const COVERS = ["read", "think", "code", "draw", "coffee", "night"];

const G = (globalThis.__sokiTogether ??= { rooms: null, loading: null, timer: null });

const ID = /^[a-f0-9-]{36}$/;
const CODE = /^[A-HJ-NP-Z2-9]{6}$/;
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const newCode = () => [...randomBytes(6)].map((b) => ALPHABET[b % ALPHABET.length]).join("");
export const cleanCode = (v) => String(v ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");

async function load() {
  if (G.rooms) return G.rooms;
  G.loading ??= readAll(STORE).then((rows) => {
    G.rooms = new Map(rows.map((r) => [r.id, r]));
    G.loading = null;
  });
  await G.loading;
  return G.rooms;
}

function save() {
  clearTimeout(G.timer);
  G.timer = setTimeout(() => {
    mutate(STORE, () => ({ rows: [...G.rooms.values()], result: true })).catch(() => {});
  }, SAVE_MS);
}

export const channelOf = (id) => `room:${id}`;
const people = async () => new Map((await readAll("users")).map((u) => [u.id, u]));
const present = (room) => new Set(membersOf(channelOf(room.id)).map(({ conn }) => conn.userId));
export const memberOf = (room, userId) => room?.members.find((m) => m.id === userId) ?? null;
export const canLead = (room, userId) => room.ownerId === userId || room.lead !== "owner";

export async function getRoom(id) {
  if (!ID.test(String(id))) return null;
  return (await load()).get(id) ?? null;
}

function nextColor(room) {
  const used = new Set(room.members.map((m) => m.color));
  return COLORS.find((c) => !used.has(c)) ?? COLORS[room.members.length % COLORS.length];
}

export function shapeRoom(room, userId, users) {
  const here = present(room);
  return {
    id: room.id,
    code: room.code,
    name: room.name,
    cover: room.cover,
    open: room.open,
    lead: room.lead,
    talk: room.talk,
    owner: room.ownerId === userId,
    ownerName: users.get(room.ownerId)?.displayName ?? "",
    convId: room.convId,
    me: memberOf(room, userId)?.color ?? null,
    members: room.members.filter((m) => users.has(m.id)).map((m) => ({ ...personOf(users.get(m.id)), color: m.color, owner: m.id === room.ownerId, here: here.has(m.id), me: m.id === userId })),
    activity: room.activity,
    stage: room.stage,
    queue: room.queue,
    notes: room.notes,
    timer: room.timer,
    marks: room.marks,
    now: Date.now(),
  };
}

export const roomCard = (room, userId, users) => {
  const here = present(room);
  const live = room.members.filter((m) => here.has(m.id) && users.has(m.id));
  return {
    id: room.id,
    code: room.code,
    name: room.name,
    cover: room.cover,
    owner: room.ownerId === userId,
    member: Boolean(memberOf(room, userId)),
    here: live.map((m) => ({ ...personOf(users.get(m.id)), color: m.color })),
    count: room.members.length,
    activity: room.activity ? publicPlace(describe(room.activity.path)) : null,
    lastAt: room.lastAt,
  };
};

export async function listRooms(user) {
  const [rooms, users, friends] = await Promise.all([load(), people(), friendIdsOf(user.id)]);
  const all = [...rooms.values()];
  const mine = all.filter((r) => memberOf(r, user.id)).sort((a, b) => b.lastAt.localeCompare(a.lastAt));
  const open = all.filter((r) => r.open && !memberOf(r, user.id) && !r.banned.includes(user.id) && friends.has(r.ownerId) && present(r).size > 0);
  return { mine: mine.map((r) => roomCard(r, user.id, users)), friends: open.map((r) => roomCard(r, user.id, users)) };
}

export async function createRoom(user, body = {}) {
  const rooms = await load();
  if ([...rooms.values()].filter((r) => r.ownerId === user.id).length >= MAX_ROOMS) return { error: "limit", status: 400 };
  const name = cleanLine(body.name).slice(0, 40) || user.displayName;
  let code = newCode();
  while ([...rooms.values()].some((r) => r.code === code)) code = newCode();
  const id = randomUUID();
  const now = new Date().toISOString();
  const convId = await createRoomConversation(id, user, name);
  const activity = body.path ? describe(body.path) : null;
  const room = {
    id,
    code,
    name,
    cover: COVERS.includes(body.cover) ? body.cover : "read",
    ownerId: user.id,
    open: body.open !== false,
    boardId: null,
    lead: "all",
    talk: "open",
    convId,
    members: [{ id: user.id, color: COLORS[0], at: now }],
    banned: [],
    activity: activity && !activity.private ? { path: activity.path, by: user.username, at: Date.now() } : null,
    stage: null,
    queue: [],
    notes: { text: "", rev: 0 },
    timer: null,
    marks: [],
    createdAt: now,
    lastAt: now,
  };
  rooms.set(id, room);
  save();
  return { ok: true, id, code };
}

export async function roomByCode(code) {
  const clean = cleanCode(code);
  if (!CODE.test(clean)) return null;
  return [...(await load()).values()].find((r) => r.code === clean) ?? null;
}

export async function joinRoom(user, room, { friend = false } = {}) {
  if (!room) return { error: "notFound", status: 404 };
  if (friend && !memberOf(room, user.id) && !room.invited?.includes(user.id) && !(room.open && (await friendIdsOf(user.id)).has(room.ownerId))) return { error: "notFound", status: 404 };
  if (memberOf(room, user.id)) return { ok: true, id: room.id };
  if (room.banned.includes(user.id)) return { error: "banned", status: 403 };
  if (!room.open && !room.invited?.includes(user.id)) return { error: "closed", status: 403 };
  const block = await blockState(user.id, room.ownerId);
  if (block.iBlocked || block.blockedMe) return { error: "closed", status: 403 };
  if (room.members.length >= MAX_MEMBERS) return { error: "full", status: 403 };
  room.members.push({ id: user.id, color: nextColor(room), at: new Date().toISOString() });
  room.lastAt = new Date().toISOString();
  await addRoomMember(room.convId, user);
  if (room.boardId) {
    const { shareBoard } = await import("./extras.js");
    const board = (await readAll("boards")).find((b) => b.id === room.boardId);
    if (board) await shareBoard(board.id, board.userId, [user.id]);
  }
  save();
  refresh(room);
  return { ok: true, id: room.id };
}

export const refresh = (room) => toChannel(channelOf(room.id), "refresh", {});

export async function invited(room, ids) {
  room.invited = [...new Set([...(room.invited ?? []), ...ids])].slice(-100);
  room.banned = room.banned.filter((b) => !ids.includes(b));
  save();
}

export async function editRoom(user, room, body = {}) {
  if (room.ownerId !== user.id) return { error: "forbidden", status: 403 };
  if (typeof body.name === "string" && cleanLine(body.name)) room.name = cleanLine(body.name).slice(0, 40);
  if (COVERS.includes(body.cover)) room.cover = body.cover;
  if (typeof body.open === "boolean") room.open = body.open;
  if (["all", "owner"].includes(body.lead)) room.lead = body.lead;
  if (["open", "ptt"].includes(body.talk)) room.talk = body.talk;
  if (body.newCode === true) room.code = newCode();
  if (body.kick) {
    const target = (await readAll("users")).find((u) => u.username === String(body.kick).toLowerCase());
    if (target && target.id !== user.id) await dropMember(room, target.id, true);
  }
  save();
  refresh(room);
  return { ok: true };
}

async function dropMember(room, userId, ban) {
  room.members = room.members.filter((m) => m.id !== userId);
  room.invited = (room.invited ?? []).filter((x) => x !== userId);
  if (ban && !room.banned.includes(userId)) room.banned.push(userId);
  await removeRoomMember(room.convId, userId);
  for (const { conn } of [...membersOf(channelOf(room.id))]) if (conn.userId === userId) leave(conn, channelOf(room.id));
  if (ban) toUser(userId, "room-out", { id: room.id });
}

export async function leaveRoom(user, room) {
  if (!memberOf(room, user.id)) return { error: "notFound", status: 404 };
  if (room.ownerId === user.id) {
    const next = room.members.find((m) => m.id !== user.id);
    if (!next) return endRoom(user, room);
    room.ownerId = next.id;
  }
  await dropMember(room, user.id, false);
  save();
  refresh(room);
  return { ok: true };
}

export async function endRoom(user, room) {
  if (room.ownerId !== user.id) return { error: "forbidden", status: 403 };
  for (const m of room.members) toUser(m.id, "room-out", { id: room.id });
  (await load()).delete(room.id);
  await dropRoomConversation(room.convId);
  dropSpace(channelOf(room.id));
  save();
  return { ok: true };
}

export async function deleteUserRooms(userId) {
  for (const room of [...(await load()).values()]) if (memberOf(room, userId)) await leaveRoom({ id: userId }, room);
}

export async function exportUserRooms(userId) {
  return [...(await load()).values()].filter((r) => memberOf(r, userId)).map((r) => ({ name: r.name, owner: r.ownerId === userId, joinedAt: memberOf(r, userId).at }));
}

const num = (v, min, max) => Math.min(max, Math.max(min, Number(v) || 0));
const VIDEO = /^[A-Za-z0-9_-]{11}$/;

function stageOp(room, conn, d) {
  const by = conn.me.username;
  if (d.op === "add") {
    if (room.queue.length >= MAX_QUEUE || !VIDEO.test(String(d.video))) return false;
    const item = { id: randomUUID().slice(0, 8), video: d.video, title: cleanLine(d.title).slice(0, 140) || d.video, by };
    if (room.stage?.type === "video") room.queue.push(item);
    else room.stage = { type: "video", item, playing: true, pos: 0, at: Date.now(), by };
    return true;
  }
  if (d.op === "drop") {
    room.queue = room.queue.filter((q) => q.id !== d.id);
    return true;
  }
  if (d.op === "up") {
    const i = room.queue.findIndex((q) => q.id === d.id);
    if (i > 0) room.queue.splice(i - 1, 0, ...room.queue.splice(i, 1));
    return i > 0;
  }
  if (d.op === "next" || d.op === "play") {
    if (d.op === "next" && d.after && room.stage?.item?.id !== d.after) return false;
    const i = d.op === "play" ? room.queue.findIndex((q) => q.id === d.id) : 0;
    const [item] = i >= 0 ? room.queue.splice(i, 1) : [];
    if (d.op === "play" && !item) return false;
    room.stage = item ? { type: "video", item, playing: true, pos: 0, at: Date.now(), by } : null;
    return true;
  }
  if (d.op === "sync" && room.stage?.type === "video") {
    room.stage = { ...room.stage, playing: Boolean(d.playing), pos: num(d.pos, 0, 86_400), at: Date.now(), by };
    return true;
  }
  if (d.op === "web") {
    let url;
    try {
      url = new URL(String(d.url));
    } catch {
      return false;
    }
    if (url.protocol !== "https:" || url.username || url.href.length > 1500) return false;
    room.stage = { type: "web", url: url.href, title: cleanLine(d.title).slice(0, 140) || url.host, by };
    return true;
  }
  if (d.op === "close") {
    room.stage = null;
    return true;
  }
  return false;
}

export function roomSay(room, conn, type, d) {
  const ch = channelOf(room.id);
  const me = memberOf(room, conn.userId);
  if (!me) return;
  room.lastAt = new Date().toISOString();
  const lead = canLead(room, conn.userId);
  if (type === "activity") {
    if (!lead) return;
    const place = d.path ? describe(d.path) : null;
    if (d.path && (!place || place.private || place.kind === "together")) return;
    room.activity = place ? { path: place.path, by: conn.me.username, at: Date.now() } : null;
    toChannel(ch, "activity", room.activity);
  } else if (type === "stage") {
    if (!lead && d.op !== "add") return;
    if (!stageOp(room, conn, d)) return;
    toChannel(ch, "stage", { stage: room.stage, queue: room.queue, now: Date.now() });
  } else if (type === "notes") {
    if (typeof d.text !== "string") return;
    room.notes = { text: cleanText(d.text).slice(0, NOTES_MAX), rev: room.notes.rev + 1, by: conn.me.username };
    toChannel(ch, "notes", room.notes, { from: conn.tab });
  } else if (type === "timer") {
    const now = Date.now();
    const t = room.timer;
    if (d.op === "start") room.timer = { kind: d.kind === "break" ? "break" : "focus", total: num(d.minutes, 1, 180) * 60_000, endsAt: now + num(d.minutes, 1, 180) * 60_000, left: null };
    else if (d.op === "pause" && t?.endsAt) room.timer = { ...t, left: Math.max(0, t.endsAt - now), endsAt: null };
    else if (d.op === "resume" && t && !t.endsAt) room.timer = { ...t, endsAt: now + t.left, left: null };
    else if (d.op === "stop") room.timer = null;
    else return;
    toChannel(ch, "timer", { timer: room.timer, now });
  } else if (type === "mark") {
    if (d.op === "add" && d.mark && JSON.stringify(d.mark).length < 2500) {
      const mark = { id: randomUUID().slice(0, 12), by: conn.me.username, color: me.color, path: String(d.mark.path ?? "").slice(0, 300), a: d.mark.a, b: d.mark.b, text: cleanLine(d.mark.text).slice(0, 400), at: Date.now() };
      room.marks = [...room.marks, mark].slice(-MAX_MARKS);
      toChannel(ch, "mark", { op: "add", mark });
    } else if (d.op === "drop") {
      const mark = room.marks.find((m) => m.id === d.id);
      if (!mark || (mark.by !== conn.me.username && room.ownerId !== conn.userId)) return;
      room.marks = room.marks.filter((m) => m !== mark);
      toChannel(ch, "mark", { op: "drop", ids: [mark.id] });
    } else if (d.op === "clear") {
      const gone = room.marks.filter((m) => m.path === d.path && m.by === conn.me.username).map((m) => m.id);
      room.marks = room.marks.filter((m) => !gone.includes(m.id));
      toChannel(ch, "mark", { op: "drop", ids: gone });
    } else return;
  } else return;
  save();
}
