import { touchOnline } from "../social/presence.js";
import { shared } from "./places.js";

const G = (globalThis.__sokiLive ??= { conns: new Map(), chans: new Map(), hooks: new Map() });

const GONE_MS = 12_000;
const QUEUE_MAX = 600;
const encoder = new TextEncoder();

export const connOf = (tab) => G.conns.get(tab) ?? null;
export const connsOf = (userId) => [...G.conns.values()].filter((c) => c.userId === userId);
export const membersOf = (ch) => [...(G.chans.get(ch)?.values() ?? [])];
export const isLive = (userId) => connsOf(userId).some((c) => c.send);
export const onGone = (prefix, fn) => G.hooks.set(prefix, fn);

function write(conn, msg, volatile) {
  if (!conn.send) {
    if (volatile) return;
    conn.queue.push(msg);
    if (conn.queue.length > QUEUE_MAX) {
      conn.queue = [];
      conn.lost = true;
    }
    return;
  }
  if (!conn.send(encoder.encode(`data: ${JSON.stringify(msg)}\n\n`), volatile)) conn.send = null;
}

export function toTab(tab, type, data, { ch = null, from = null, volatile = false } = {}) {
  const conn = G.conns.get(tab);
  if (conn) write(conn, { t: type, ch, from, d: data }, volatile);
  return Boolean(conn);
}

export function toUser(userId, type, data) {
  for (const c of connsOf(userId)) write(c, { t: type, ch: null, from: null, d: data });
}

export function toChannel(ch, type, data, { from = null, volatile = false } = {}) {
  for (const { conn } of membersOf(ch)) if (conn.tab !== from) write(conn, { t: type, ch, from, d: data }, volatile);
}

export function openConn({ tab, userId, hash, me, send }) {
  let conn = G.conns.get(tab);
  if (conn && conn.userId !== userId) {
    closeConn(tab);
    conn = null;
  }
  const back = Boolean(conn);
  if (!conn) {
    conn = { tab, userId, hash, me, queue: [], chans: new Map(), place: null, lost: false, timer: null, seen: Date.now() };
    G.conns.set(tab, conn);
  }
  clearTimeout(conn.timer);
  conn.hash = hash;
  conn.me = me;
  conn.send = send;
  conn.stamp = (conn.stamp ?? 0) + 1;
  touchOnline(userId);
  write(conn, { t: "hello", ch: null, from: null, d: { back: back && !conn.lost, tab } });
  const queued = conn.queue;
  conn.queue = [];
  conn.lost = false;
  for (const m of queued) write(conn, m);
  return conn;
}

export function dropConn(tab, stamp) {
  const conn = G.conns.get(tab);
  if (!conn || conn.stamp !== stamp) return;
  conn.send = null;
  clearTimeout(conn.timer);
  conn.timer = setTimeout(() => closeConn(tab), GONE_MS);
}

export function closeConn(tab) {
  const conn = G.conns.get(tab);
  if (!conn) return;
  clearTimeout(conn.timer);
  for (const ch of [...conn.chans.keys()]) leave(conn, ch);
  G.conns.delete(tab);
}

export const peerOf = (conn, ch) => ({ tab: conn.tab, user: conn.me, place: shared(conn.place), state: conn.chans.get(ch) ?? {} });

export const peersOf = (ch) => membersOf(ch).map(({ conn }) => peerOf(conn, ch));

export function join(conn, ch, state = {}) {
  let members = G.chans.get(ch);
  if (!members) G.chans.set(ch, (members = new Map()));
  conn.chans.set(ch, state);
  members.set(conn.tab, { conn });
  toChannel(ch, "peer", peerOf(conn, ch), { from: conn.tab });
  return peersOf(ch);
}

export function leave(conn, ch) {
  if (!conn.chans.has(ch)) return;
  conn.chans.delete(ch);
  const members = G.chans.get(ch);
  members?.delete(conn.tab);
  if (!members?.size) G.chans.delete(ch);
  toChannel(ch, "gone", { tab: conn.tab }, { from: conn.tab });
  G.hooks.get(ch.split(":")[0])?.(conn, ch);
}

export function setState(conn, ch, patch) {
  if (!conn.chans.has(ch)) return;
  conn.chans.set(ch, { ...conn.chans.get(ch), ...patch });
  toChannel(ch, "state", patch, { from: conn.tab });
}

export function setPlace(conn, place) {
  conn.place = place;
  conn.seen = Date.now();
  touchOnline(conn.userId);
  for (const ch of conn.chans.keys()) toChannel(ch, "place", shared(place), { from: conn.tab });
}

export function placeOf(userId) {
  const mine = connsOf(userId).filter((c) => c.place);
  if (!mine.length) return null;
  return mine.sort((a, b) => Number(b.place.visible) - Number(a.place.visible) || b.seen - a.seen)[0];
}
