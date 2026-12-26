import { isAdmin } from "../admin/admins.js";
import { canEdit, findBoardAccess } from "../boards/boards.js";
import { blockState, getPrivacy } from "../messages/privacy.js";
import { areFriends } from "../social/friends.js";
import { cleanLine } from "../social/shared.js";
import { channelOf, getRoom, memberOf, roomSay, shapeRoom } from "../together/rooms.js";
import { readAll } from "../db/jsonStore.js";
import { canCode } from "./code.js";
import { connOf, connsOf, join, leave, membersOf, peersOf, placeOf, setPlace, setState, toChannel, toTab, toUser } from "./hub.js";
import { cleanPath, describe, openPath } from "./places.js";
import { clearView, editDoc, openDoc, setValue, snapshot } from "./spaces.js";

const STATE_MAX = 4000;
const CUR_MAX = 1200;
const SAY_MAX = 200;
const ROOM_OPS = new Set(["activity", "stage", "notes", "timer", "mark"]);
const BUCKET = 240;
const REFILL = 80;

function spend(conn, cost) {
  const now = Date.now();
  conn.tokens = Math.min(BUCKET, (conn.tokens ?? BUCKET) + ((now - (conn.spentAt ?? now)) / 1000) * REFILL);
  conn.spentAt = now;
  if (conn.tokens < cost) return false;
  conn.tokens -= cost;
  return true;
}

async function access(conn, user, ch) {
  const [kind, id] = String(ch).split(":");
  if (kind === "with") {
    if (id === user.id) return { ok: true };
    return (await mayJoin(user, id)).ok ? { ok: true } : null;
  }
  if (kind === "room") {
    const room = await getRoom(id);
    return memberOf(room, user.id) ? { ok: true, room } : null;
  }
  if (kind === "board") {
    const hit = await findBoardAccess(user.id, id);
    return hit ? { ok: true, edit: canEdit(hit.role) } : null;
  }
  if (kind === "code") {
    const hit = await canCode(user, id);
    return hit ? { ok: true } : null;
  }
  return null;
}

export async function mayJoin(user, targetId) {
  if (targetId === user.id) return { error: "self", status: 400 };
  const conn = placeOf(targetId);
  if (!conn?.place) return { error: "offline", status: 404 };
  if ((alone.get(targetId) ?? 0) > Date.now()) return { error: "alone", status: 403 };
  const block = await blockState(user.id, targetId);
  if (block.iBlocked || block.blockedMe) return { error: "forbidden", status: 403 };
  if (!isAdmin(user)) {
    const prefs = await getPrivacy(targetId);
    if (!prefs.showOnline || !prefs.showPage || prefs.joinWho === "nobody" || !(await areFriends(user.id, targetId))) return { error: "forbidden", status: 403 };
  }
  return { ok: true, conn };
}

export async function joinPerson(user, username) {
  const target = (await readAll("users")).find((u) => u.username === String(username ?? "").toLowerCase() && !u.blocked);
  if (!target) return { error: "user", status: 404 };
  const may = await mayJoin(user, target.id);
  if (may.error) return may;
  const path = openPath(may.conn.place);
  if (!path) return { error: "private", status: 409 };
  return { ok: true, id: target.id, name: target.displayName, path };
}

const alone = (globalThis.__sokiAlone ??= new Map());
const ALONE_MS = 10 * 60_000;

function samePair(a, b) {
  for (const ch of a.chans.keys()) if (b.chans.has(ch) && ch.startsWith("room:")) return ch;
  return null;
}

async function enter(conn, user, m, out) {
  const ch = String(m.ch ?? "");
  const hit = await access(conn, user, ch);
  if (!hit) {
    out.push({ ch, error: "forbidden" });
    return;
  }
  const again = conn.chans.has(ch);
  const state = JSON.stringify(m.d ?? {}).length < STATE_MAX ? (m.d ?? {}) : {};
  if (ch.startsWith("board:")) state.edit = Boolean(hit.edit);
  const peers = again ? (setState(conn, ch, state), peersOf(ch)) : join(conn, ch, state);
  const entry = { ch, peers: peers.filter((p) => p.tab !== conn.tab) };
  if (hit.room) {
    const users = new Map((await readAll("users")).map((u) => [u.id, u]));
    entry.room = shapeRoom(hit.room, user.id, users);
  }
  out.push(entry);
  if (ch.startsWith("with:") && ch !== `with:${user.id}`) {
    const host = ch.slice(5);
    const best = placeOf(host);
    if (best && !best.chans.has(ch)) toTab(best.tab, "visit", { ch, by: conn.me });
  }
}

export async function act(conn, user, list) {
  const out = [];
  for (const m of list.slice(0, 60)) {
    if (!m || typeof m.t !== "string") continue;
    if (!spend(conn, m.t === "cur" ? 0.5 : 1)) {
      out.push({ t: m.t, error: "rate" });
      continue;
    }
    if (m.t === "place") {
      const place = describe(cleanPath(m.d?.path) ?? "/");
      const next = { ...place, visible: m.d?.visible !== false };
      const old = conn.place;
      setPlace(conn, next);
      if (!old || old.path !== next.path) for (const c of connsOf(user.id)) if (c !== conn) toTab(c.tab, "self-place", { kind: next.kind });
      continue;
    }
    if (m.t === "join") {
      await enter(conn, user, m, out);
      continue;
    }
    const ch = String(m.ch ?? "");
    if (m.t === "rtc") {
      const other = connOf(String(m.to ?? ""));
      const via = other && samePair(conn, other);
      if (via && JSON.stringify(m.d ?? {}).length < 60_000) toTab(other.tab, "rtc", m.d, { ch: via, from: conn.tab });
      continue;
    }
    if (!conn.chans.has(ch)) {
      out.push({ t: m.t, ch, error: "outside" });
      continue;
    }
    if (m.t === "end" && ch === `with:${user.id}`) {
      alone.set(user.id, Date.now() + ALONE_MS);
      toChannel(ch, "ended", {});
      for (const { conn: c } of [...membersOf(ch)]) leave(c, ch);
    } else if (m.t === "leave") leave(conn, ch);
    else if (m.t === "state") {
      if (JSON.stringify(m.d ?? {}).length < STATE_MAX) setState(conn, ch, ch.startsWith("board:") ? { ...m.d, edit: conn.chans.get(ch).edit } : m.d);
    } else if (m.t === "cur") {
      if (JSON.stringify(m.d ?? {}).length < CUR_MAX) toChannel(ch, "cur", m.d, { from: conn.tab, volatile: true });
    } else if (m.t === "say") {
      const text = cleanLine(m.d?.text).slice(0, SAY_MAX);
      toChannel(ch, "say", { text, k: String(m.d?.k ?? "").slice(0, 300) }, { from: conn.tab });
    } else if (m.t === "wave") toChannel(ch, "wave", { r: String(m.d?.r ?? "").slice(0, 20) }, { from: conn.tab });
    else if (m.t === "view") out.push({ t: "view", ch, view: m.d?.view, ...snapshot(ch, m.d?.view) });
    else if (m.t === "set") {
      if (setValue(ch, m.d?.view, m.d?.key, m.d?.value)) toChannel(ch, "set", { view: m.d.view, key: m.d.key, value: m.d.value ?? null }, { from: conn.tab });
    } else if (m.t === "wipe") {
      clearView(ch, m.d?.view);
      toChannel(ch, "wipe", { view: m.d?.view });
    } else if (m.t === "doc") {
      out.push({ t: "doc", ch, view: m.d?.view, name: m.d?.name, ...openDoc(ch, m.d?.view, m.d?.name, m.d?.text) });
    } else if (m.t === "edit") {
      const { view, name, rev, ops } = m.d ?? {};
      const res = editDoc(ch, view, name, rev, ops);
      if (res.error) out.push({ t: "edit", ch, view, name, ...res, ...openDoc(ch, view, name, "") });
      else {
        out.push({ t: "edit", ch, view, name, rev: res.rev });
        toChannel(ch, "edit", { view, name, rev: res.rev, ops: res.ops }, { from: conn.tab });
      }
    } else if (m.t === "draw") {
      if (conn.chans.get(ch).edit) toChannel(ch, "draw", m.d, { from: conn.tab });
    } else if (ROOM_OPS.has(m.t) && ch.startsWith("room:")) {
      const room = await getRoom(ch.slice(5));
      if (room) roomSay(room, conn, m.t, m.d ?? {});
    }
  }
  return out;
}

export async function callFriend(user, username, room) {
  const target = (await readAll("users")).find((u) => u.username === String(username ?? "").toLowerCase());
  if (!target || !(await areFriends(user.id, target.id))) return { error: "notFriends", status: 403 };
  toUser(target.id, "ring", { by: { username: user.username, displayName: user.displayName, avatar: user.avatar }, room: { id: room.id, name: room.name, code: room.code } });
  return { ok: true, target };
}
