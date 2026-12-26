import { promises as fs } from "node:fs";
import path from "node:path";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { mutate, readAll } from "../db/jsonStore.js";
import { cleanLine, cleanText, decodeImage, imageSide, isModerator, personOf } from "../social/shared.js";
import { allBlocks, blockState, canContact, privacyMap } from "./privacy.js";
import { sendPush } from "../notifications/webpush.js";
import { languageOf, translate } from "../notifications/deliver.js";
import { findByUsername } from "./people.js";
import { areFriends, friendIdsOf, friendPairsAmong, pairOf, relationOf, requestCount } from "../social/friends.js";
import { connsOf, toUser } from "../live/hub.js";
import { ATTACH, cleanFileName, removeAttachment, saveUpload, validSticker, isAttachmentFile, readAttachment, voiceType } from "./attachments.js";

const CONVS = "conversations";
const REPORTS = "messageReports";
const DEVICES = "messageDevices";
const DIR = path.join(process.cwd(), "data", "messages");
const IMG_DIR = path.join(DIR, "images");

export const LIMITS = {
  body: 2000,
  groupName: 60,
  groupMax: 20,
  page: 40,
  perMinute: 90,
  newPerDay: 100,
  editMs: 15 * 60_000,
  typingMs: 5000,
  note: 500,
  reportDays: 90,
  keepDays: 30,
  deviceDays: 7,
};
export const REACTIONS = ["heart", "like", "laugh", "wow", "sad", "check", "flame", "star", "trophy", "lightbulb", "sparkle", "bolt", "handshake", "target"];
const FROM_EMOJI = { "\u2764\uFE0F": "heart", "\u{1F44D}": "like", "\u{1F602}": "laugh", "\u{1F62E}": "wow", "\u{1F622}": "sad", "\u2705": "check" };
export const reactionOf = (value) => (REACTIONS.includes(value) ? value : String(value).startsWith("s:") ? (validSticker(String(value).slice(2)) ? value : null) : FROM_EMOJI[value] ?? null);
export const REASONS = ["spam", "harassment", "cheating", "other"];

const MINUTE = 60_000;
const DAY = 86_400_000;
const ID = /^[a-f0-9-]{36}$/;
const IMG_FILE = /^([a-f0-9-]{36})-[a-f0-9]{12}\.(jpg|webp|png)$/;
const isId = (v) => ID.test(String(v ?? ""));
const fileOf = (convId) => `messages/${convId}`;
const digestOf = (value) => createHash("sha256").update(value).digest("hex");

const rate = (globalThis.__sokiMessagesRate ??= new Map());
const typing = (globalThis.__sokiTyping ??= new Map());
let dirReady = false;

async function ensureDir() {
  if (dirReady) return;
  await fs.mkdir(IMG_DIR, { recursive: true });
  dirReady = true;
}

function hits(key, windowMs) {
  const now = Date.now();
  const list = (rate.get(key) ?? []).filter((t) => now - t < windowMs);
  rate.set(key, list);
  return list;
}

function stamp(key) {
  const list = rate.get(key) ?? [];
  list.push(Date.now());
  rate.set(key, list);
}

async function readMessages(convId) {
  if (!isId(convId)) return [];
  return readAll(fileOf(convId));
}

async function mutateMessages(convId, fn) {
  await ensureDir();
  return mutate(fileOf(convId), fn);
}

async function dropConversationFiles(convId) {
  const rows = await readMessages(convId);
  for (const m of rows) {
    await removeImage(m.image);
    await removeAttachment(m.file);
    await removeAttachment(m.voice);
  }
  await fs.rm(path.join(DIR, `${convId}.json`), { force: true });
}

async function saveImage(convId, dataUrl, w, h) {
  const decoded = decodeImage(dataUrl);
  if (decoded.error) return decoded;
  await ensureDir();
  const file = `${convId}-${randomBytes(6).toString("hex")}.${decoded.ext}`;
  await fs.writeFile(path.join(IMG_DIR, file), decoded.buf);
  return { image: { file, w: imageSide(w) ?? 1200, h: imageSide(h) ?? 800 } };
}

async function removeImage(image) {
  if (image?.file && IMG_FILE.test(image.file)) await fs.rm(path.join(IMG_DIR, image.file), { force: true });
}

const newState = (seq, extra = {}) => ({ readSeq: seq, unread: 0, muted: false, archived: false, hidden: false, clearedSeq: 0, fromSeq: 0, joinedAt: new Date().toISOString(), ...extra });

function floorOf(conv, userId) {
  const s = conv.state?.[userId];
  return s ? Math.max(s.fromSeq ?? 0, s.clearedSeq ?? 0) : Infinity;
}

const isMember = (conv, userId) => Boolean(conv?.members.includes(userId) && conv.state?.[userId]);

function preview(m) {
  if (!m) return null;
  return {
    seq: m.seq,
    authorId: m.authorId,
    kind: m.kind,
    text: m.deleted ? "" : String(m.body ?? "").replace(/\s+/g, " ").slice(0, 120),
    image: Boolean(m.image || m.hadImage) && !m.deleted,
    attach: m.deleted ? null : m.sticker ? "sticker" : m.file || m.hadAttach === "file" ? "file" : m.voice || m.hadAttach === "voice" ? "voice" : null,
    gone: Boolean(m.purged) && !m.deleted,
    deleted: Boolean(m.deleted),
    sys: m.sys ?? null,
    at: m.createdAt,
  };
}

async function loadPeople(ids) {
  const users = await readAll("users");
  const want = new Set(ids);
  return new Map(users.filter((u) => want.has(u.id)).map((u) => [u.id, u]));
}

async function blockPairs(ids) {
  const set = new Set(ids);
  const rows = await allBlocks();
  const out = rows.filter((r) => set.has(r.userId) && set.has(r.blockedId));
  out.friendPairs = await friendPairsAmong([...set]);
  return out;
}

function dmOther(conv, userId) {
  return conv.kind === "dm" ? conv.members.find((m) => m !== userId) ?? null : null;
}

function readOnlyReason(conv, userId, users, blocks) {
  if (conv.kind !== "dm") return null;
  const other = dmOther(conv, userId);
  if (!other || !users.has(other)) return "deleted";
  if (blocks.some((b) => b.userId === userId && b.blockedId === other)) return "youBlocked";
  if (blocks.some((b) => b.userId === other && b.blockedId === userId)) return "blocked";
  if (!blocks.friendPairs?.has(pairOf(userId, other))) return "notFriends";
  return null;
}

function shapeListItem(conv, userId, users, blocks) {
  const s = conv.state[userId];
  const other = dmOther(conv, userId);
  const otherUser = other ? users.get(other) : null;
  const floor = floorOf(conv, userId);
  const last = conv.last && conv.last.seq > floor ? conv.last : null;
  return {
    id: conv.id,
    kind: conv.kind,
    title: conv.kind === "group" ? conv.name : otherUser?.displayName ?? null,
    other: conv.kind === "dm" ? personOf(otherUser) : null,
    members: conv.members.filter((m) => m !== userId && users.has(m)).slice(0, 3).map((m) => personOf(users.get(m))),
    memberCount: conv.members.filter((m) => conv.state[m]).length,
    last: last
      ? { seq: last.seq, gone: Boolean(last.gone), text: last.text, image: last.image, attach: last.attach ?? null, deleted: last.deleted, sys: last.sys ? shapeSys(last.sys, users, userId) : null, mine: last.authorId === userId, by: last.authorId && users.has(last.authorId) ? users.get(last.authorId).displayName : null, at: last.at }
      : null,
    lastAt: conv.lastAt,
    unread: s.unread ?? 0,
    muted: Boolean(s.muted),
    archived: Boolean(s.archived),
    readOnly: readOnlyReason(conv, userId, users, blocks),
  };
}

function shapeSys(sys, users, userId) {
  const who = (id) => (id === userId ? { me: true } : users.has(id) ? { name: users.get(id).displayName } : { gone: true });
  return { type: sys.type, actor: sys.actorId ? who(sys.actorId) : null, targets: (sys.targetIds ?? []).map(who), name: sys.name ?? null, ...(sys.type === "call" ? { result: sys.result, video: Boolean(sys.video), seconds: sys.seconds ?? 0 } : {}) };
}

export async function listConversations(user) {
  const convs = (await readAll(CONVS)).filter((c) => !c.room && isMember(c, user.id) && !c.state[user.id].hidden);
  const ids = new Set();
  for (const c of convs) {
    for (const m of c.members) ids.add(m);
    if (c.last?.authorId) ids.add(c.last.authorId);
    for (const t of c.last?.sys?.targetIds ?? []) ids.add(t);
  }
  const [users, blocks] = await Promise.all([loadPeople([...ids]), blockPairs([...ids, user.id])]);
  return convs.sort((a, b) => b.lastAt.localeCompare(a.lastAt)).map((c) => shapeListItem(c, user.id, users, blocks));
}

export async function unreadSummary(user) {
  const convs = (await readAll(CONVS)).filter((c) => !c.room && isMember(c, user.id));
  let count = 0;
  const items = [];
  const authorIds = new Set();
  for (const c of convs) {
    const s = c.state[user.id];
    if (s.muted || s.hidden || !s.unread) continue;
    if (!s.archived) count += s.unread;
    items.push(c);
    if (c.last?.authorId) authorIds.add(c.last.authorId);
  }
  const users = await loadPeople([...authorIds]);
  return {
    count,
    requests: await requestCount(user.id),
    items: items
      .sort((a, b) => b.lastAt.localeCompare(a.lastAt))
      .slice(0, 10)
      .map((c) => ({
        id: c.id,
        seq: c.lastSeq,
        title: c.kind === "group" ? c.name : users.get(c.last?.authorId)?.displayName ?? "",
        by: users.get(c.last?.authorId)?.displayName ?? "",
        text: c.last?.deleted ? "" : c.last?.text ?? "",
        image: Boolean(c.last?.image),
        group: c.kind === "group",
      })),
  };
}

function shapeReactions(m, userId) {
  const counts = new Map();
  for (const [uid, raw] of Object.entries(m.reactions ?? {})) {
    const key = reactionOf(raw);
    if (!key) continue;
    const e = counts.get(key) ?? { key, count: 0, mine: false };
    e.count += 1;
    if (uid === userId) e.mine = true;
    counts.set(key, e);
  }
  return [...counts.values()].sort((a, b) => b.count - a.count);
}

function shapeMessage(m, userId, users, byId) {
  const replied = m.replyTo ? byId.get(m.replyTo) : null;
  return {
    id: m.id,
    seq: m.seq,
    rev: m.rev,
    kind: m.kind,
    by: m.authorId && users.has(m.authorId) ? users.get(m.authorId).username : null,
    mine: m.authorId === userId,
    cid: m.authorId === userId ? m.cid ?? null : null,
    body: m.deleted ? "" : m.body,
    image: m.image && !m.deleted ? { url: `/api/messages/images/${m.image.file}`, w: m.image.w, h: m.image.h } : null,
    sticker: m.sticker && !m.deleted ? m.sticker : null,
    file: m.file && !m.deleted ? { url: `/api/messages/files/${m.file.file}`, name: m.file.name, size: m.file.size } : null,
    voice: m.voice && !m.deleted ? { url: `/api/messages/files/${m.voice.file}`, duration: m.voice.duration, peaks: m.voice.peaks, size: m.voice.size } : null,
    replyTo:
      replied && !m.deleted
        ? { id: replied.id, by: replied.authorId && users.has(replied.authorId) ? users.get(replied.authorId).displayName : null, mine: replied.authorId === userId, text: replied.deleted ? "" : String(replied.body ?? "").slice(0, 140), image: Boolean(replied.image || replied.hadImage) && !replied.deleted, attach: replied.deleted ? null : replied.sticker ? "sticker" : replied.file || replied.hadAttach === "file" ? "file" : replied.voice || replied.hadAttach === "voice" ? "voice" : null, deleted: Boolean(replied.deleted), gone: Boolean(replied.purged) }
        : null,
    reactions: m.deleted ? [] : shapeReactions(m, userId),
    sys: m.sys ? shapeSys(m.sys, users, userId) : null,
    createdAt: m.createdAt,
    editedAt: m.deleted ? null : m.editedAt ?? null,
    deleted: Boolean(m.deleted),
    gone: Boolean(m.purged) && !m.deleted,
    hadImage: Boolean(m.hadImage) && !m.deleted,
    hadAttach: m.deleted ? null : m.hadAttach ?? null,
  };
}

async function header(conv, userId, users, blocks) {
  const live = conv.members.filter((m) => conv.state[m]);
  const prefs = await privacyMap(live);
  const mine = prefs.get(userId) ?? { readReceipts: true };
  const s = conv.state[userId];
  const others = live.filter((m) => m !== userId);
  const reads = mine.readReceipts ? others.filter((m) => prefs.get(m)?.readReceipts).map((m) => conv.state[m].readSeq ?? 0) : [];
  const other = dmOther(conv, userId);
  return {
    id: conv.id,
    kind: conv.kind,
    title: conv.kind === "group" ? conv.name : users.get(other)?.displayName ?? null,
    other: conv.kind === "dm" ? personOf(users.get(other)) : null,
    members: live.filter((m) => users.has(m)).map((m) => ({ ...personOf(users.get(m)), owner: m === conv.ownerId, me: m === userId })),
    owner: conv.ownerId === userId,
    muted: Boolean(s.muted),
    archived: Boolean(s.archived),
    readOnly: readOnlyReason(conv, userId, users, blocks),
    relation: readOnlyReason(conv, userId, users, blocks) === "notFriends" ? await relationOf(userId, other) : null,
    receipts: mine.readReceipts,
    reads,
    readSeq: s.readSeq ?? 0,
    lastSeq: conv.lastSeq,
    floor: floorOf(conv, userId),
  };
}

async function viewContext(conv, userId, messages) {
  const ids = new Set(conv.members);
  for (const m of messages) {
    if (m.authorId) ids.add(m.authorId);
    for (const t of m.sys?.targetIds ?? []) ids.add(t);
    if (m.sys?.actorId) ids.add(m.sys.actorId);
  }
  const [users, blocks] = await Promise.all([loadPeople([...ids]), blockPairs([...conv.members, userId])]);
  return { users, blocks };
}

export async function getMemberConv(userId, convId) {
  if (!isId(convId)) return null;
  const conv = (await readAll(CONVS)).find((c) => c.id === convId);
  return isMember(conv, userId) ? conv : null;
}

function people(users) {
  const out = {};
  for (const u of users.values()) out[u.username] = personOf(u);
  return out;
}

export async function openConversation(user, convId) {
  const conv = await getMemberConv(user.id, convId);
  if (!conv) return null;
  const all = await readMessages(convId);
  const floor = floorOf(conv, user.id);
  const visible = all.filter((m) => m.seq > floor);
  const page = visible.slice(-LIMITS.page);
  const byId = new Map(all.map((m) => [m.id, m]));
  const { users, blocks } = await viewContext(conv, user.id, page.concat(page.map((m) => byId.get(m.replyTo)).filter(Boolean)));
  return {
    conversation: await header(conv, user.id, users, blocks),
    messages: page.map((m) => shapeMessage(m, user.id, users, byId)),
    people: people(users),
    more: visible.length > page.length,
    rev: all.reduce((r, m) => Math.max(r, m.rev), 0),
  };
}

export async function olderMessages(user, convId, beforeSeq) {
  const conv = await getMemberConv(user.id, convId);
  if (!conv) return null;
  const before = Math.max(0, Math.floor(Number(beforeSeq) || 0));
  const all = await readMessages(convId);
  const floor = floorOf(conv, user.id);
  const visible = all.filter((m) => m.seq > floor && m.seq < before);
  const page = visible.slice(-LIMITS.page);
  const byId = new Map(all.map((m) => [m.id, m]));
  const { users } = await viewContext(conv, user.id, page.concat(page.map((m) => byId.get(m.replyTo)).filter(Boolean)));
  return { messages: page.map((m) => shapeMessage(m, user.id, users, byId)), people: people(users), more: visible.length > page.length };
}

function typingFor(convId, userId, users) {
  const map = typing.get(convId);
  if (!map) return [];
  const now = Date.now();
  const out = [];
  for (const [uid, until] of map) {
    if (until < now) map.delete(uid);
    else if (uid !== userId && users.has(uid)) out.push(personOf(users.get(uid)));
  }
  if (!map.size) typing.delete(convId);
  return out;
}

export async function changesSince(user, convId, revInput) {
  const conv = await getMemberConv(user.id, convId);
  if (!conv) return null;
  const rev = Math.max(0, Math.floor(Number(revInput) || 0));
  const all = await readMessages(convId);
  const floor = floorOf(conv, user.id);
  const changed = all.filter((m) => m.rev > rev && m.seq > floor);
  const byId = new Map(all.map((m) => [m.id, m]));
  const { users, blocks } = await viewContext(conv, user.id, changed.concat(changed.map((m) => byId.get(m.replyTo)).filter(Boolean)));
  const ro = readOnlyReason(conv, user.id, users, blocks);
  return {
    conversation: await header(conv, user.id, users, blocks),
    messages: changed.map((m) => shapeMessage(m, user.id, users, byId)),
    people: people(users),
    typing: ro ? [] : typingFor(convId, user.id, users),
    rev: all.reduce((r, m) => Math.max(r, m.rev), rev),
  };
}

export async function setTyping(user, convId) {
  const conv = await getMemberConv(user.id, convId);
  if (!conv) return { error: "notFound", status: 404 };
  poke(conv, user.id, "typing");
  const map = typing.get(convId) ?? new Map();
  map.set(user.id, Date.now() + LIMITS.typingMs);
  typing.set(convId, map);
  return { ok: true };
}

function clearTyping(convId, userId) {
  typing.get(convId)?.delete(userId);
}

function poke(conv, except, why = "message") {
  for (const id of conv.members) if (id !== except && conv.state[id]) toUser(id, "msg", { conv: conv.id, room: conv.room ?? null, why });
}

async function pokeId(convId, except, why) {
  const conv = (await readAll(CONVS)).find((c) => c.id === convId);
  if (conv) poke(conv, except, why);
}

async function appendMessage(convId, build) {
  return mutateMessages(convId, async (rows) => {
    const seq = rows.reduce((s, m) => Math.max(s, m.seq), 0) + 1;
    const rev = rows.reduce((r, m) => Math.max(r, m.rev), 0) + 1;
    const msg = build(seq, rev, rows);
    if (msg.error) return { rows: null, result: msg };
    return { rows: [...rows, msg], result: msg };
  });
}

async function afterAppend(convId, msg, { countUnread = true } = {}) {
  const p = preview(msg);
  await mutate(CONVS, async (rows) => ({
    rows: rows.map((c) => {
      if (c.id !== convId) return c;
      const state = { ...c.state };
      for (const uid of Object.keys(state)) {
        const s = { ...state[uid], hidden: false };
        if (uid === msg.authorId) {
          s.readSeq = Math.max(s.readSeq ?? 0, msg.seq);
          s.unread = 0;
        } else if (countUnread && msg.kind !== "system" && msg.seq > (s.fromSeq ?? 0)) s.unread = (s.unread ?? 0) + 1;
        state[uid] = s;
      }
      return { ...c, state, lastSeq: Math.max(c.lastSeq, msg.seq), last: msg.seq >= (c.last?.seq ?? 0) ? p : c.last, lastAt: msg.createdAt };
    }),
    result: true,
  }));
}

export async function addSystem(convId, actorId, sys) {
  const now = new Date().toISOString();
  const msg = await appendMessage(convId, (seq, rev) => ({ id: randomUUID(), seq, rev, authorId: null, kind: "system", body: "", image: null, replyTo: null, reactions: {}, sys: { actorId, ...sys }, createdAt: now, editedAt: null, deleted: false }));
  await afterAppend(convId, msg, { countUnread: false });
  await pokeId(convId, null);
  return msg;
}

async function resolveUsers(list) {
  const out = [];
  for (const name of list) {
    const u = await findByUsername(name);
    if (!u) return { error: "user" };
    if (!out.some((x) => x.id === u.id)) out.push(u);
  }
  return { users: out };
}

function createdToday(rows, userId) {
  return rows.filter((c) => c.createdBy === userId && Date.now() - Date.parse(c.createdAt) < DAY).length;
}

export async function createConversation(user, body = {}) {
  const kind = body.kind === "group" ? "group" : "dm";
  if (kind === "dm") {
    const target = await findByUsername(body.username);
    if (!target || target.id === user.id) return { error: "user", status: 404 };
    const pair = [user.id, target.id].sort().join("|");
    const existing = (await readAll(CONVS)).find((c) => c.kind === "dm" && c.pair === pair);
    if (existing && isMember(existing, user.id)) {
      await mutate(CONVS, async (rows) => ({ rows: rows.map((c) => (c.id === existing.id ? { ...c, state: { ...c.state, [user.id]: { ...c.state[user.id], hidden: false, archived: false } } } : c)), result: true }));
      return { ok: true, id: existing.id, existing: true };
    }
    if (!(await areFriends(user.id, target.id))) return { error: "notFriends", status: 403 };
    const allowed = await canContact(user.id, target.id);
    if (allowed.error && allowed.error !== "privacy") return { error: allowed.error, status: 403 };
    const now = new Date().toISOString();
    return mutate(CONVS, async (rows) => {
      if (Math.max(createdToday(rows, user.id), hits(`conv:${user.id}`, DAY).length) >= LIMITS.newPerDay) return { rows: null, result: { error: "dailyLimit", status: 429 } };
      const again = rows.find((c) => c.kind === "dm" && c.pair === pair);
      if (again) return { rows: null, result: { ok: true, id: again.id, existing: true } };
      const conv = { id: randomUUID(), kind: "dm", pair, name: null, ownerId: null, members: [user.id, target.id], createdBy: user.id, createdAt: now, lastAt: now, lastSeq: 0, last: null, state: { [user.id]: newState(0), [target.id]: newState(0, { hidden: true }) } };
      stamp(`conv:${user.id}`);
      return { rows: [...rows, conv], result: { ok: true, id: conv.id } };
    });
  }
  const name = cleanLine(body.name).slice(0, LIMITS.groupName);
  if (!name) return { error: "name", status: 400 };
  const list = Array.isArray(body.usernames) ? body.usernames.slice(0, 40).map(String) : [];
  const resolved = await resolveUsers(list);
  if (resolved.error) return { error: "user", status: 404 };
  const invited = resolved.users.filter((u) => u.id !== user.id);
  if (invited.length < 1) return { error: "members", status: 400 };
  if (invited.length + 1 > LIMITS.groupMax) return { error: "groupFull", status: 400 };
  const mine = await friendIdsOf(user.id);
  for (const u of invited) {
    if (!mine.has(u.id)) return { error: "notFriends", status: 403, username: u.username };
    const allowed = await canContact(user.id, u.id);
    if (allowed.error && allowed.error !== "privacy") return { error: allowed.error, status: 403, username: u.username };
  }
  const now = new Date().toISOString();
  const result = await mutate(CONVS, async (rows) => {
    if (Math.max(createdToday(rows, user.id), hits(`conv:${user.id}`, DAY).length) >= LIMITS.newPerDay) return { rows: null, result: { error: "dailyLimit", status: 429 } };
    const members = [user.id, ...invited.map((u) => u.id)];
    const state = Object.fromEntries(members.map((m) => [m, newState(0)]));
    const conv = { id: randomUUID(), kind: "group", pair: null, name, ownerId: user.id, members, createdBy: user.id, createdAt: now, lastAt: now, lastSeq: 0, last: null, state };
    stamp(`conv:${user.id}`);
    return { rows: [...rows, conv], result: { ok: true, id: conv.id } };
  });
  if (result.error) return result;
  await addSystem(result.id, user.id, { type: "created", name, targetIds: invited.map((u) => u.id) });
  return result;
}

export async function sendMessage(user, convId, body = {}) {
  const conv = await getMemberConv(user.id, convId);
  if (!conv) return { error: "notFound", status: 404 };
  const ids = conv.members;
  const [users, blocks] = await Promise.all([loadPeople(ids), blockPairs([...ids, user.id])]);
  const ro = readOnlyReason(conv, user.id, users, blocks);
  if (ro) return { error: ro, status: 403 };
  const text = cleanText(body.body);
  if (text.length > LIMITS.body) return { error: "bodyLong", status: 400 };
  const sticker = body.sticker ? validSticker(body.sticker) : null;
  if (body.sticker && !sticker) return { error: "sticker", status: 400 };
  if (!text && !body.image && !sticker && !body.upload) return { error: "body", status: 400 };
  if (sticker && (text || body.image || body.upload)) return { error: "sticker", status: 400 };
  const key = `msg:${user.id}`;
  if (hits(key, MINUTE).length >= LIMITS.perMinute) return { error: "rate", status: 429 };
  stamp(key);
  let image = null;
  if (body.image) {
    const saved = await saveImage(convId, body.image, body.imageW, body.imageH);
    if (saved.error) return { error: saved.error, status: 400 };
    image = saved.image;
  }
  let file = null;
  let voice = null;
  if (body.upload) {
    const saved = await saveUpload(convId, body.upload);
    if (saved.error) return { error: saved.error, status: saved.error === "fileSize" ? 413 : 400 };
    file = saved.file ?? null;
    voice = saved.voice ?? null;
  }
  const replyTo = isId(body.replyTo) ? body.replyTo : null;
  const cid = /^[a-z0-9-]{8,40}$/i.test(String(body.clientId ?? "")) ? body.clientId : null;
  const floor = floorOf(conv, user.id);
  const now = new Date().toISOString();
  const msg = await appendMessage(convId, (seq, rev, rows) => {
    const target = replyTo ? rows.find((m) => m.id === replyTo && m.kind === "text" && m.seq > floor) : null;
    return { id: randomUUID(), seq, rev, authorId: user.id, kind: "text", body: text, image, sticker, file, voice, replyTo: target ? target.id : null, reactions: {}, sys: null, cid, createdAt: now, editedAt: null, deleted: false, tmp: true };
  });
  await afterAppend(convId, msg);
  clearTyping(convId, user.id);
  poke(conv, null);
  if (!conv.room) notifyMembers(conv, user, msg).catch(() => {});
  const all = await readMessages(convId);
  const byId = new Map(all.map((m) => [m.id, m]));
  const ctx = await viewContext(conv, user.id, [msg, byId.get(msg.replyTo)].filter(Boolean));
  return { ok: true, message: shapeMessage(msg, user.id, ctx.users, byId) };
}

async function notifyMembers(conv, author, msg) {
  const name = author.displayName || author.username;
  for (const id of conv.members) {
    if (id === author.id || conv.state[id]?.muted) continue;
    const block = await blockState(id, author.id);
    if (block.iBlocked || block.blockedMe) continue;
    if (connsOf(id).some((c) => c.send && c.place?.visible && c.place.path === `/messages/${conv.id}`)) continue;
    const text = /^(https?:\/\/|\/[a-z])\S*$/.test((msg.body ?? "").trim()) ? translate(await languageOf(id), "embed.preview") : msg.body ? msg.body.slice(0, 160) : translate(await languageOf(id), "messages.notifPhoto");
    await sendPush(id, { id: `msg-${conv.id}`, title: conv.kind === "group" ? conv.name : name, body: conv.kind === "group" ? `${name}: ${text}` : text, href: `/messages/${conv.id}` });
  }
}

async function touchLast(convId, msg) {
  await mutate(CONVS, async (rows) => {
    const c = rows.find((r) => r.id === convId);
    if (!c || c.last?.seq !== msg.seq) return { rows: null, result: false };
    return { rows: rows.map((r) => (r.id === convId ? { ...r, last: preview(msg) } : r)), result: true };
  });
}

export async function editMessage(user, convId, messageId, body = {}) {
  const conv = await getMemberConv(user.id, convId);
  if (!conv || !isId(messageId)) return { error: "notFound", status: 404 };
  const floor = floorOf(conv, user.id);
  if (body.reaction !== undefined) {
    const reaction = body.reaction === null ? null : reactionOf(body.reaction) ?? undefined;
    if (reaction === undefined) return { error: "reaction", status: 400 };
    const users = await loadPeople(conv.members);
    const blocks = await blockPairs([...conv.members, user.id]);
    if (readOnlyReason(conv, user.id, users, blocks)) return { error: "readOnly", status: 403 };
    const result = await mutateMessages(convId, async (rows) => {
      const m = rows.find((r) => r.id === messageId);
      if (!m || m.deleted || m.kind !== "text" || m.seq <= floor) return { rows: null, result: { error: "notFound", status: 404 } };
      const reactions = { ...(m.reactions ?? {}) };
      if (reaction && reactionOf(reactions[user.id]) !== reaction) {
        reactions[user.id] = reaction;
      } else delete reactions[user.id];
      const rev = rows.reduce((r, x) => Math.max(r, x.rev), 0) + 1;
      const next = { ...m, reactions, rev };
      return { rows: rows.map((r) => (r.id === messageId ? next : r)), result: { message: next } };
    });
    if (result.error) return result;
    poke(conv, user.id, "change");
    return { ok: true, reactions: shapeReactions(result.message, user.id), rev: result.message.rev };
  }
  const text = cleanText(body.body);
  if (text.length > LIMITS.body) return { error: "bodyLong", status: 400 };
  const result = await mutateMessages(convId, async (rows) => {
    const m = rows.find((r) => r.id === messageId);
    if (!m || m.deleted || m.kind !== "text") return { rows: null, result: { error: "notFound", status: 404 } };
    if (m.authorId !== user.id) return { rows: null, result: { error: "forbidden", status: 403 } };
    if (Date.now() - Date.parse(m.createdAt) > LIMITS.editMs) return { rows: null, result: { error: "editWindow", status: 403 } };
    if (m.sticker || m.voice || m.hadAttach === "sticker" || m.hadAttach === "voice") return { rows: null, result: { error: "forbidden", status: 403 } };
    if (!text && !m.image && !m.hadImage && !m.file && m.hadAttach !== "file") return { rows: null, result: { error: "body", status: 400 } };
    if (text === m.body) return { rows: null, result: { message: m, same: true } };
    const rev = rows.reduce((r, x) => Math.max(r, x.rev), 0) + 1;
    const next = { ...m, body: text, editedAt: new Date().toISOString(), rev, purged: false, digest: null };
    return { rows: rows.map((r) => (r.id === messageId ? next : r)), result: { message: next } };
  });
  if (result.error) return result;
  if (!result.same) await touchLast(convId, result.message);
  if (!result.same) poke(conv, user.id, "change");
  return { ok: true, body: result.message.body, editedAt: result.message.editedAt, rev: result.message.rev };
}

export async function eraseConversation(convId) {
  await dropConversationFiles(convId);
  await mutate(CONVS, async (rows) => ({ rows: rows.filter((c) => c.id !== convId), result: true }));
}

export async function openDirect(fromId, toId) {
  const pair = [fromId, toId].sort().join("|");
  const now = new Date().toISOString();
  const made = await mutate(CONVS, async (rows) => {
    const found = rows.find((c) => c.kind === "dm" && c.pair === pair);
    const state = { ...(found?.state ?? {}) };
    for (const id of [fromId, toId]) state[id] = state[id] ? { ...state[id], hidden: false } : newState(found?.lastSeq ?? 0);
    if (found) return { rows: rows.map((c) => (c === found ? { ...c, state, lastAt: now } : c)), result: { id: found.id, fresh: false } };
    const conv = { id: randomUUID(), kind: "dm", pair, name: null, ownerId: null, members: [fromId, toId], createdBy: fromId, createdAt: now, lastAt: now, lastSeq: 0, last: null, state };
    return { rows: [...rows, conv], result: { id: conv.id, fresh: true } };
  });
  return made;
}

export async function friendsNow(fromId, toId) {
  const { id } = await openDirect(fromId, toId);
  await addSystem(id, fromId, { type: "friends", targetIds: [toId] });
  return id;
}

export async function sendTo(user, targetId, text) {
  if (!(await areFriends(user.id, targetId))) return { error: "notFriends", status: 403 };
  const { id } = await openDirect(user.id, targetId);
  return sendMessage(user, id, { body: text });
}

async function eraseMessage(convId, messageId, check) {
  const result = await mutateMessages(convId, async (rows) => {
    const m = rows.find((r) => r.id === messageId);
    if (!m || m.deleted || m.kind !== "text") return { rows: null, result: { error: "notFound", status: 404 } };
    const denied = check(m);
    if (denied) return { rows: null, result: denied };
    const rev = rows.reduce((r, x) => Math.max(r, x.rev), 0) + 1;
    const next = { ...m, body: "", image: null, sticker: null, file: null, voice: null, reactions: {}, deleted: true, editedAt: null, rev, purged: false, digest: null, imageDigest: null, hadImage: false, hadAttach: null };
    return { rows: rows.map((r) => (r.id === messageId ? next : r)), result: { message: next, image: m.image, file: m.file, voice: m.voice } };
  });
  if (result.error) return result;
  await removeImage(result.image);
  await removeAttachment(result.file);
  await removeAttachment(result.voice);
  await touchLast(convId, result.message);
  await pokeId(convId, null, "change");
  return { ok: true, rev: result.message.rev };
}

export async function deleteMessage(user, convId, messageId) {
  const conv = await getMemberConv(user.id, convId);
  if (!conv || !isId(messageId)) return { error: "notFound", status: 404 };
  const floor = floorOf(conv, user.id);
  const result = await eraseMessage(convId, messageId, (m) => (m.seq <= floor ? { error: "notFound", status: 404 } : m.authorId !== user.id ? { error: "forbidden", status: 403 } : null));
  if (!result.error) await closeReportsFor([messageId], "removed");
  return result;
}

async function recountUnread(convId, userId, readSeq) {
  const rows = await readMessages(convId);
  return rows.filter((m) => m.seq > readSeq && m.kind === "text" && m.authorId !== userId).length;
}

export async function markRead(user, convId, seqInput) {
  const conv = await getMemberConv(user.id, convId);
  if (!conv) return { error: "notFound", status: 404 };
  const seq = Math.min(conv.lastSeq, Math.max(0, Math.floor(Number(seqInput) || 0)));
  const s = conv.state[user.id];
  if (seq <= (s.readSeq ?? 0) && !s.unread) return { ok: true };
  const readSeq = Math.max(s.readSeq ?? 0, seq);
  const unread = readSeq >= conv.lastSeq ? 0 : await recountUnread(convId, user.id, readSeq);
  await mutate(CONVS, async (rows) => ({
    rows: rows.map((c) => (c.id === convId && c.state[user.id] ? { ...c, state: { ...c.state, [user.id]: { ...c.state[user.id], readSeq: Math.max(c.state[user.id].readSeq ?? 0, readSeq), unread } } } : c)),
    result: true,
  }));
  poke(conv, null, "read");
  return { ok: true };
}

function patchState(convId, userId, patch) {
  return mutate(CONVS, async (rows) => {
    const c = rows.find((r) => r.id === convId);
    if (!isMember(c, userId)) return { rows: null, result: { error: "notFound", status: 404 } };
    const s = { ...c.state[userId], ...(typeof patch === "function" ? patch(c) : patch) };
    return { rows: rows.map((r) => (r.id === convId ? { ...r, state: { ...r.state, [userId]: s } } : r)), result: { ok: true } };
  });
}

async function leaveGroup(convId, userId, { quiet = false } = {}) {
  const result = await mutate(CONVS, async (rows) => {
    const c = rows.find((r) => r.id === convId);
    if (!c || c.kind !== "group" || !c.members.includes(userId)) return { rows: null, result: { error: "notFound", status: 404 } };
    const members = c.members.filter((m) => m !== userId);
    const state = { ...c.state };
    delete state[userId];
    const live = members.filter((m) => state[m]);
    if (!live.length) return { rows: rows.filter((r) => r.id !== convId), result: { ok: true, empty: true } };
    const ownerId = c.ownerId === userId ? live.slice().sort((a, b) => String(state[a].joinedAt).localeCompare(String(state[b].joinedAt)))[0] : c.ownerId;
    return { rows: rows.map((r) => (r.id === convId ? { ...r, members, state, ownerId } : r)), result: { ok: true, newOwner: ownerId !== c.ownerId ? ownerId : null } };
  });
  clearTyping(convId, userId);
  if (result.empty) await dropConversationFiles(convId);
  else if (result.ok && !quiet) await addSystem(convId, userId, { type: "left", targetIds: result.newOwner ? [result.newOwner] : [] });
  return result;
}

export async function updateConversation(user, convId, body = {}) {
  const conv = await getMemberConv(user.id, convId);
  if (!conv) return { error: "notFound", status: 404 };
  if (conv.room) return { error: "forbidden", status: 403 };
  if (body.leave) {
    if (conv.kind !== "group") return { error: "notGroup", status: 400 };
    return leaveGroup(convId, user.id);
  }
  if (typeof body.muted === "boolean") await patchState(convId, user.id, { muted: body.muted });
  if (typeof body.archived === "boolean") await patchState(convId, user.id, { archived: body.archived });
  const admin = body.name !== undefined || body.add !== undefined || body.remove !== undefined || body.transfer !== undefined;
  if (!admin) return { ok: true };
  if (conv.kind !== "group") return { error: "notGroup", status: 400 };
  if (conv.ownerId !== user.id) return { error: "forbidden", status: 403 };
  if (body.name !== undefined) {
    const name = cleanLine(body.name).slice(0, LIMITS.groupName);
    if (!name) return { error: "name", status: 400 };
    if (name !== conv.name) {
      await mutate(CONVS, async (rows) => ({ rows: rows.map((c) => (c.id === convId ? { ...c, name } : c)), result: true }));
      await addSystem(convId, user.id, { type: "renamed", name });
    }
  }
  if (Array.isArray(body.add) && body.add.length) {
    const resolved = await resolveUsers(body.add.slice(0, 20).map(String));
    if (resolved.error) return { error: "user", status: 404 };
    const fresh = resolved.users.filter((u) => !conv.members.includes(u.id) || !conv.state[u.id]);
    const mine = await friendIdsOf(user.id);
    for (const u of fresh) {
      if (!mine.has(u.id)) return { error: "notFriends", status: 403, username: u.username };
      const allowed = await canContact(user.id, u.id);
      if (allowed.error && allowed.error !== "privacy") return { error: allowed.error, status: 403, username: u.username };
    }
    if (fresh.length) {
      const result = await mutate(CONVS, async (rows) => {
        const c = rows.find((r) => r.id === convId);
        const live = c.members.filter((m) => c.state[m]);
        if (live.length + fresh.length > LIMITS.groupMax) return { rows: null, result: { error: "groupFull", status: 400 } };
        const state = { ...c.state };
        for (const u of fresh) state[u.id] = newState(c.lastSeq, { fromSeq: c.lastSeq });
        const members = [...c.members.filter((m) => !fresh.some((u) => u.id === m)), ...fresh.map((u) => u.id)];
        return { rows: rows.map((r) => (r.id === convId ? { ...r, members, state } : r)), result: { ok: true } };
      });
      if (result.error) return result;
      await addSystem(convId, user.id, { type: "added", targetIds: fresh.map((u) => u.id) });
    }
  }
  if (body.remove !== undefined) {
    const target = await findByUsername(body.remove);
    if (!target || target.id === user.id || !isMember(conv, target.id)) return { error: "user", status: 404 };
    const result = await mutate(CONVS, async (rows) => {
      const c = rows.find((r) => r.id === convId);
      const state = { ...c.state };
      delete state[target.id];
      return { rows: rows.map((r) => (r.id === convId ? { ...r, members: r.members.filter((m) => m !== target.id), state } : r)), result: { ok: true } };
    });
    clearTyping(convId, target.id);
    if (result.ok) await addSystem(convId, user.id, { type: "removed", targetIds: [target.id] });
  }
  if (body.transfer !== undefined) {
    const target = await findByUsername(body.transfer);
    if (!target || target.id === user.id || !isMember(conv, target.id)) return { error: "user", status: 404 };
    await mutate(CONVS, async (rows) => ({ rows: rows.map((c) => (c.id === convId ? { ...c, ownerId: target.id } : c)), result: true }));
    await addSystem(convId, user.id, { type: "transferred", targetIds: [target.id] });
  }
  return { ok: true };
}

export async function hideConversation(user, convId) {
  const conv = await getMemberConv(user.id, convId);
  if (!conv) return { error: "notFound", status: 404 };
  return patchState(convId, user.id, (c) => ({ hidden: true, clearedSeq: c.lastSeq, readSeq: c.lastSeq, unread: 0, archived: false }));
}

export async function imageAccess(user, file) {
  const match = IMG_FILE.exec(String(file ?? ""));
  if (!match) return null;
  const conv = await getMemberConv(user.id, match[1]);
  let allowed = Boolean(conv);
  if (!allowed && isModerator(user)) allowed = (await readAll(REPORTS)).some((r) => !r.resolved && r.image === file);
  if (!allowed) return null;
  try {
    return await fs.readFile(path.join(IMG_DIR, file));
  } catch {
    return null;
  }
}

export async function attachmentAccess(user, file) {
  if (!isAttachmentFile(file)) return null;
  const convId = file.slice(0, 36);
  const conv = await getMemberConv(user.id, convId);
  if (!conv) return null;
  const rows = await readMessages(convId);
  const m = rows.find((r) => !r.deleted && (r.file?.file === file || r.voice?.file === file));
  if (!m || m.seq <= floorOf(conv, user.id)) return null;
  const buf = await readAttachment(file);
  if (!buf) return null;
  if (m.voice) return { buf, kind: "voice", type: voiceType(file), name: file };
  return { buf, kind: "file", type: "application/octet-stream", name: cleanFileName(m.file.name) };
}

async function closeReportsFor(targetIds, status) {
  const keys = new Set(targetIds);
  const cutoff = Date.now() - LIMITS.reportDays * DAY;
  const closed = [];
  await mutate(REPORTS, async (rows) => ({
    rows: rows
      .map((r) => {
        if (r.resolved || !keys.has(r.targetId)) return r;
        if (r.image) closed.push(r);
        return { ...r, resolved: status, resolvedAt: new Date().toISOString() };
      })
      .filter((r) => !r.resolved || Date.parse(r.resolvedAt ?? r.createdAt) > cutoff),
    result: true,
  }));
  for (const r of closed) {
    if (!(await readMessages(r.convId)).some((m) => m.image?.file === r.image)) await removeImage({ file: r.image });
  }
}

async function copyOf(convId, m, body) {
  if (!m.purged) return { text: m.body, image: m.image?.file ?? null };
  const text = String(body.text ?? "");
  if (digestOf(text) !== m.digest) return null;
  if (!m.imageDigest) return { text, image: null };
  const decoded = decodeImage(body.image);
  if (decoded.error || digestOf(decoded.buf) !== m.imageDigest) return null;
  await ensureDir();
  const file = `${convId}-${randomBytes(6).toString("hex")}.${decoded.ext}`;
  await fs.writeFile(path.join(IMG_DIR, file), decoded.buf);
  return { text, image: file };
}

export async function reportContent(user, body = {}) {
  const reason = REASONS.includes(body.reason) ? body.reason : null;
  if (!reason) return { error: "reason", status: 400 };
  const note = cleanLine(body.note).slice(0, LIMITS.note);
  let entry;
  if (body.type === "user") {
    const target = await findByUsername(body.username);
    if (!target) return { error: "notFound", status: 404 };
    if (target.id === user.id) return { error: "own", status: 400 };
    entry = { type: "user", targetId: target.id, authorId: target.id, convId: null, text: "", image: null };
  } else if (body.type === "message") {
    const conv = await getMemberConv(user.id, body.conversationId);
    if (!conv || !isId(body.id)) return { error: "notFound", status: 404 };
    const m = (await readMessages(conv.id)).find((r) => r.id === body.id);
    if (!m || m.deleted || m.kind !== "text" || m.seq <= floorOf(conv, user.id)) return { error: "notFound", status: 404 };
    if (m.authorId === user.id) return { error: "own", status: 400 };
    const copy = await copyOf(conv.id, m, body);
    if (!copy) return { error: "copy", status: 409 };
    entry = { type: "message", targetId: m.id, authorId: m.authorId, convId: conv.id, ...copy, sentAt: m.createdAt };
  } else return { error: "type", status: 400 };
  return mutate(REPORTS, async (rows) => {
    if (rows.some((r) => r.reporterId === user.id && r.targetId === entry.targetId && !r.resolved)) return { rows: null, result: { error: "already", status: 409 } };
    return { rows: [...rows, { id: randomUUID(), reporterId: user.id, ...entry, reason, note, createdAt: new Date().toISOString(), resolved: null, resolvedAt: null }], result: { ok: true } };
  });
}

export async function getMessageQueue(user) {
  if (!isModerator(user)) return null;
  const rows = (await readAll(REPORTS)).filter((r) => !r.resolved);
  const groups = new Map();
  for (const r of rows) {
    const g = groups.get(r.targetId) ?? { type: r.type, id: r.targetId, convId: r.convId, authorId: r.authorId, text: r.text, image: r.image, sentAt: r.sentAt ?? null, count: 0, reasons: {}, notes: [], firstAt: r.createdAt, lastAt: r.createdAt };
    g.count += 1;
    g.reasons[r.reason] = (g.reasons[r.reason] ?? 0) + 1;
    if (r.note && g.notes.length < 5) g.notes.push(r.note);
    if (r.createdAt > g.lastAt) g.lastAt = r.createdAt;
    groups.set(r.targetId, g);
  }
  const users = await loadPeople([...groups.values()].map((g) => g.authorId).filter(Boolean));
  const items = [...groups.values()].map(({ authorId, image, convId, ...g }) => ({
    ...g,
    convId,
    author: personOf(users.get(authorId)),
    image: image ? `/api/messages/images/${image}` : null,
  }));
  items.sort((a, b) => b.count - a.count || b.lastAt.localeCompare(a.lastAt));
  return { items };
}

export async function moderateMessage(user, body = {}) {
  if (!isModerator(user)) return { error: "forbidden", status: 403 };
  const rows = await readAll(REPORTS);
  const open = rows.filter((r) => !r.resolved && r.targetId === body.id);
  if (!open.length) return { error: "notFound", status: 404 };
  if (body.action === "keep") {
    await closeReportsFor([body.id], "kept");
    return { ok: true };
  }
  if (body.action !== "remove" || open[0].type !== "message") return { error: "action", status: 400 };
  const result = await eraseMessage(open[0].convId, body.id, () => null);
  await closeReportsFor([body.id], "removed");
  return result.error && result.error !== "notFound" ? result : { ok: true };
}

export async function deleteUserMessages(userId) {
  typing.forEach((map) => map.delete(userId));
  await forgetDevices(userId);
  const convs = (await readAll(CONVS)).filter((c) => c.members.includes(userId));
  for (const c of convs) {
    const removedImages = [];
    const exists = await fs
      .access(path.join(DIR, `${c.id}.json`))
      .then(() => true)
      .catch(() => false);
    if (exists) {
      await mutateMessages(c.id, async (rows) => {
        let rev = rows.reduce((r, x) => Math.max(r, x.rev), 0);
        let changed = false;
        const next = rows.map((m) => {
          const mine = m.authorId === userId && !m.deleted && m.kind === "text";
          const reacted = m.reactions && userId in m.reactions;
          if (!mine && !reacted) return m;
          changed = true;
          rev += 1;
          if (mine) {
            if (m.image) removedImages.push(m.image);
            if (m.file) removedImages.push(m.file);
            if (m.voice) removedImages.push(m.voice);
            return { ...m, body: "", image: null, sticker: null, file: null, voice: null, reactions: {}, deleted: true, editedAt: null, rev };
          }
          const reactions = { ...m.reactions };
          delete reactions[userId];
          return { ...m, reactions, rev };
        });
        return { rows: changed ? next : null, result: true };
      });
    }
    for (const img of removedImages) {
      await removeImage(img);
      await removeAttachment(img);
    }
    if (c.kind === "group") {
      await leaveGroup(c.id, userId, { quiet: true });
      continue;
    }
    const users = await loadPeople(c.members);
    const others = c.members.filter((m) => m !== userId && users.has(m));
    if (!others.length) {
      await mutate(CONVS, async (rows) => ({ rows: rows.filter((r) => r.id !== c.id), result: true }));
      await dropConversationFiles(c.id);
      continue;
    }
    const last = (await readMessages(c.id)).slice(-1)[0];
    await mutate(CONVS, async (rows) => ({
      rows: rows.map((r) => {
        if (r.id !== c.id) return r;
        const state = { ...r.state };
        delete state[userId];
        return { ...r, state, last: last ? preview(last) : r.last };
      }),
      result: true,
    }));
  }
  await mutate(CONVS, async (rows) => {
    const next = rows.map((r) => (r.last?.authorId === userId ? { ...r, last: { ...r.last, text: "", image: false, deleted: true } } : r));
    return { rows: next, result: true };
  });
  const own = (await readAll(REPORTS)).filter((r) => r.authorId === userId).map((r) => r.targetId);
  if (own.length) await closeReportsFor(own, "removed");
  await mutate(REPORTS, async (rows) => {
    const next = rows.filter((r) => r.reporterId !== userId && r.authorId !== userId);
    return { rows: next.length === rows.length ? null : next, result: true };
  });
}

export async function exportUserMessages(userId) {
  const convs = (await readAll(CONVS)).filter((c) => isMember(c, userId));
  const ids = new Set();
  for (const c of convs) c.members.forEach((m) => ids.add(m));
  const out = [];
  const all = [];
  for (const c of convs) {
    const rows = await readMessages(c.id);
    all.push([c, rows]);
    rows.forEach((m) => m.authorId && ids.add(m.authorId));
  }
  const users = await loadPeople([...ids]);
  const nameOf = (id) => (id === userId ? "me" : users.has(id) ? `@${users.get(id).username}` : "deleted account");
  for (const [c, rows] of all) {
    const s = c.state[userId];
    const floor = floorOf(c, userId);
    const messages = [];
    for (const m of rows) {
      if (m.seq <= floor || m.kind !== "text") continue;
      let image = null;
      if (m.image && !m.deleted && m.authorId === userId) {
        try {
          const buf = await fs.readFile(path.join(IMG_DIR, m.image.file));
          const ext = m.image.file.split(".").pop();
          image = { width: m.image.w, height: m.image.h, dataUrl: `data:${ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg"};base64,${buf.toString("base64")}` };
        } catch {}
      } else if (m.image && !m.deleted) image = { width: m.image.w, height: m.image.h, sentByOtherMember: true };
      messages.push({ id: m.id, from: nameOf(m.authorId), onDeviceOnly: Boolean(m.purged) && !m.deleted, text: m.deleted || m.purged ? null : m.body, deleted: Boolean(m.deleted), image, sticker: m.sticker ?? null, file: m.file ? { name: m.file.name, size: m.file.size } : null, voice: m.voice ? { seconds: m.voice.duration } : null, replyTo: m.replyTo, myReaction: m.reactions?.[userId] ?? null, sentAt: m.createdAt, editedAt: m.editedAt });
    }
    out.push({ id: c.id, kind: c.kind, name: c.name, members: c.members.filter((m) => c.state[m] || c.kind === "dm").map(nameOf), createdAt: c.createdAt, muted: Boolean(s.muted), archived: Boolean(s.archived), messages });
  }
  const reports = (await readAll(REPORTS)).filter((r) => r.reporterId === userId).map((r) => ({ type: r.type, reason: r.reason, note: r.note, createdAt: r.createdAt, resolved: r.resolved }));
  return { conversations: out, reports };
}

async function strip(m) {
  let imageDigest = null;
  if (m.image?.file && IMG_FILE.test(m.image.file)) {
    imageDigest = await fs.readFile(path.join(IMG_DIR, m.image.file)).then(digestOf, () => null);
  }
  const hadAttach = m.sticker ? "sticker" : m.file ? "file" : m.voice ? "voice" : null;
  return { ...m, purged: true, digest: digestOf(String(m.body ?? "")), imageDigest, hadImage: Boolean(m.image), hadAttach, body: "", image: null, sticker: null, file: null, voice: null };
}

async function purgeConversation(conv, devices) {
  if (!conv.lastSeq) return;
  const people = conv.members.filter((m) => conv.state[m]);
  const active = new Map(people.map((uid) => [uid, devices.filter((d) => d.userId === uid && Date.now() - Date.parse(d.seenAt) < LIMITS.deviceDays * DAY)]));
  const has = (uid, m) => floorOf(conv, uid) >= m.seq || (active.get(uid).length > 0 && active.get(uid).every((d) => (d.acks?.[conv.id] ?? 0) >= m.rev));
  const cutoff = Date.now() - LIMITS.keepDays * DAY;
  const reported = new Set((await readAll(REPORTS)).filter((r) => !r.resolved && r.image).map((r) => r.image));
  const images = [];
  const blobs = [];
  const gone = new Set();
  await mutateMessages(conv.id, async (rows) => {
    const newest = rows.reduce((s, m) => Math.max(s, m.seq), 0);
    let changed = false;
    const next = [];
    for (const m of rows) {
      const old = Date.parse(m.createdAt) < cutoff;
      if (m.tmp && old && m.seq !== newest && (m.purged || m.deleted)) {
        changed = true;
        continue;
      }
      if (m.tmp && !m.purged && !m.deleted && m.kind === "text" && (old || people.every((uid) => has(uid, m)))) {
        changed = true;
        gone.add(m.seq);
        if (m.image && !reported.has(m.image.file)) images.push(m.image);
        if (m.file) blobs.push(m.file);
        if (m.voice) blobs.push(m.voice);
        next.push(await strip(m));
      } else next.push(m);
    }
    return { rows: changed ? next : null, result: true };
  });
  for (const image of images) await removeImage(image);
  for (const blob of blobs) await removeAttachment(blob);
  if (!gone.has(conv.last?.seq)) return;
  await mutate(CONVS, async (rows) => ({
    rows: rows.map((c) => (c.id === conv.id && gone.has(c.last?.seq) ? { ...c, last: { ...c.last, text: "", gone: true } } : c)),
    result: true,
  }));
}

let sweptAt = 0;

export async function syncDevice(user, body = {}) {
  const device = /^[a-z0-9-]{8,40}$/i.test(String(body.device ?? "")) ? body.device : null;
  if (!device) return { error: "device", status: 400 };
  const cursors = body.cursors && typeof body.cursors === "object" ? body.cursors : {};
  const all = await readAll(CONVS);
  const mine = all.filter((c) => !c.room && isMember(c, user.id));
  const cursorOf = (id) => Math.max(0, Math.floor(Number(cursors[id]) || 0));
  const advanced = new Set();
  const devices = await mutate(DEVICES, async (rows) => {
    const prev = rows.find((r) => r.userId === user.id && r.device === device);
    const acks = {};
    for (const c of mine) {
      acks[c.id] = cursorOf(c.id);
      if (acks[c.id] > (prev?.acks?.[c.id] ?? 0)) advanced.add(c.id);
    }
    const next = rows.filter((r) => r !== prev && Date.now() - Date.parse(r.seenAt) < LIMITS.keepDays * DAY);
    next.push({ userId: user.id, device, seenAt: new Date().toISOString(), acks });
    return { rows: next, result: next };
  });
  const changes = [];
  const people_ = {};
  for (const conv of mine) {
    const rows = await readMessages(conv.id);
    const floor = floorOf(conv, user.id);
    const cursor = cursorOf(conv.id);
    const changed = rows.filter((m) => m.rev > cursor && m.seq > floor);
    const rev = rows.reduce((r, m) => Math.max(r, m.rev), 0);
    if (!changed.length) continue;
    const byId = new Map(rows.map((m) => [m.id, m]));
    const { users, blocks } = await viewContext(conv, user.id, changed.concat(changed.map((m) => byId.get(m.replyTo)).filter(Boolean)));
    Object.assign(people_, people(users));
    changes.push({ id: conv.id, rev, floor, conversation: await header(conv, user.id, users, blocks), messages: changed.map((m) => shapeMessage(m, user.id, users, byId)) });
  }
  const sweep = Date.now() - sweptAt > 3_600_000;
  if (sweep) sweptAt = Date.now();
  for (const conv of sweep ? all : mine.filter((c) => advanced.has(c.id))) await purgeConversation(conv, devices);
  return { ok: true, conversations: await listConversations(user), changes, people: people_ };
}

export async function forgetDevices(userId) {
  await mutate(DEVICES, async (rows) => ({ rows: rows.filter((r) => r.userId !== userId), result: true }));
}
