import { mutate, readAll } from "../db/jsonStore.js";
import { createBoard } from "../boards/boards.js";
import { ensureInvite } from "../boards/invites.js";
import { sendTo } from "../messages/messages.js";
import { pushSocial } from "../notifications/notifications.js";
import { callFriend } from "../live/actions.js";
import { fetchSafe } from "../embeds/fetchSafe.js";
import { invited, memberOf } from "./rooms.js";

export const joinLink = (room) => `/together/join/${room.code}`;

export async function inviteFriend(user, room, username) {
  if (!memberOf(room, user.id)) return { error: "notFound", status: 404 };
  const hit = await callFriend(user, username, room);
  if (hit.error) return hit;
  await invited(room, [hit.target.id]);
  const sent = await sendTo(user, hit.target.id, joinLink(room));
  if (sent.error) return sent;
  await pushSocial(hit.target.id, { group: `room:${room.id}`, kind: "room_invite", title: room.name, body: "room_invite", href: joinLink(room), actorId: user.id, name: user.displayName });
  return { ok: true };
}

export async function shareBoard(boardId, ownerId, ids) {
  await ensureInvite(ownerId, boardId);
  await mutate("boards", (rows) => {
    const i = rows.findIndex((b) => b.id === boardId);
    if (i === -1) return { rows: null, result: false };
    const inv = rows[i].invite;
    const have = new Set([rows[i].userId, ...inv.members.map((m) => m.userId), ...inv.banned]);
    const fresh = ids.filter((id) => !have.has(id)).map((userId) => ({ userId, role: "editor", joinedAt: new Date().toISOString() }));
    if (!fresh.length) return { rows: null, result: true };
    const next = [...rows];
    next[i] = { ...rows[i], invite: { ...inv, members: [...inv.members, ...fresh] } };
    return { rows: next, result: true };
  });
}

export async function roomBoard(user, room) {
  if (!memberOf(room, user.id)) return { error: "notFound", status: 404 };
  const boards = await readAll("boards");
  const old = room.boardId && boards.find((b) => b.id === room.boardId);
  let id = old?.id;
  let owner = old?.userId;
  if (!old) {
    const made = await createBoard(user.id, { name: room.name, theme: "light" });
    if (made.error) return { error: made.error, status: 400 };
    id = made.board.id;
    owner = user.id;
    room.boardId = id;
  }
  await shareBoard(id, owner, room.members.map((m) => m.id));
  return { ok: true, id };
}

export function iceServers() {
  const list = [{ urls: ["stun:stun.l.google.com:19302", "stun:stun.cloudflare.com:3478"] }];
  const urls = String(process.env.TURN_URL ?? "").split(",").map((u) => u.trim()).filter(Boolean);
  if (urls.length) list.push({ urls, username: process.env.TURN_USERNAME ?? "", credential: process.env.TURN_PASSWORD ?? "" });
  return list;
}

const clean = (s) => String(s ?? "").replace(/<[^>]*>/g, "").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

export const canSearchVideos = () => Boolean(String(process.env.YOUTUBE_API_KEY ?? "").trim());

export async function searchVideos(q) {
  if (!canSearchVideos()) return { off: true, items: [] };
  const url = new URL("https://www.googleapis.com/youtube/v3/search");
  url.search = new URLSearchParams({ part: "snippet", type: "video", videoEmbeddable: "true", safeSearch: "strict", maxResults: "16", q: q.slice(0, 120), key: process.env.YOUTUBE_API_KEY.trim() });
  const res = await fetch(url, { signal: AbortSignal.timeout(7000) }).catch(() => null);
  if (!res?.ok) return { off: false, failed: true, items: [] };
  const data = await res.json();
  return { items: (data.items ?? []).filter((i) => i.id?.videoId).map((i) => ({ video: i.id.videoId, title: clean(i.snippet.title), by: clean(i.snippet.channelTitle), image: `https://i.ytimg.com/vi/${i.id.videoId}/mqdefault.jpg` })) };
}

export async function searchWeb(q, lang) {
  const site = ["fr", "en", "ar"].includes(lang) ? lang : "fr";
  const ask = async (host, label) => {
    const params = new URLSearchParams({ action: "query", list: "search", srsearch: q.slice(0, 120), srlimit: "8", format: "json" });
    const res = await fetchSafe(`https://${site}.${host}/w/api.php?${params}`, { accept: "application/json" }).catch(() => null);
    if (res?.status !== 200) return [];
    return (JSON.parse(res.body.toString("utf8")).query?.search ?? []).map((r) => ({ title: clean(r.title), text: clean(r.snippet), site: label, url: `https://${site}.${host}/wiki/${encodeURIComponent(r.title.replace(/ /g, "_"))}` }));
  };
  const [wiki, more] = await Promise.all([ask("wikipedia.org", "Wikipedia"), ask("wikiversity.org", "Wikiversity").catch(() => [])]);
  return { items: [...wiki, ...more.slice(0, 4)] };
}
