import { createHmac, randomBytes } from "node:crypto";
import { readAll } from "../db/jsonStore.js";
import { publicAvatar } from "../social/shared.js";
import { describe } from "../live/places.js";
import { codeState } from "../live/code.js";
import { previewInvite } from "../boards/invites.js";
import { getRoom, memberOf, roomByCode } from "../together/rooms.js";
import { membersOf } from "../live/hub.js";
import { fetchSafe, webUrl } from "./fetchSafe.js";

const secret = (globalThis.__sokiEmbedSecret ??= randomBytes(32));
const cache = (globalThis.__sokiEmbeds ??= new Map());
const TTL = 30 * 60_000;
const KEEP = 400;

const sign = (url) => createHmac("sha256", secret).update(url).digest("base64url").slice(0, 32);
export const signed = (url, s) => sign(url) === s;
const proxied = (url) => (url ? `/api/embed/image?u=${encodeURIComponent(url)}&s=${sign(url)}` : null);

const YT = /(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|live\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/;
export const videoId = (url) => YT.exec(String(url))?.[1] ?? null;

const decode = (s) =>
  String(s ?? "")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Math.min(0x10ffff, Number(n))))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(Math.min(0x10ffff, parseInt(n, 16))))
    .replace(/&quot;/g, '"')
    .replace(/&(?:apos|#39);/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

function metaOf(html) {
  const out = {};
  for (const tag of html.match(/<meta\s[^>]{0,2000}>/gi) ?? []) {
    const attrs = Object.fromEntries([...tag.matchAll(/([a-z:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/gi)].map((m) => [m[1].toLowerCase(), m[2] ?? m[3] ?? m[4] ?? ""]));
    const key = (attrs.property ?? attrs.name ?? "").toLowerCase();
    if (key && attrs.content && !(key in out)) out[key] = decode(attrs.content);
  }
  return out;
}

export async function youtubeInfo(id) {
  const key = `yt:${id}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return hit.card;
  let title = null;
  let author = null;
  try {
    const res = await fetchSafe(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`, { accept: "application/json", max: 60_000 });
    if (res?.status === 200) ({ title, author_name: author } = JSON.parse(res.body.toString("utf8")));
  } catch {}
  const card = { type: "video", id, title: title ?? "YouTube", site: author ? `YouTube · ${author}` : "YouTube", image: proxied(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`), href: `https://www.youtube.com/watch?v=${id}` };
  if (title) remember(key, card);
  return card;
}

function remember(key, card) {
  cache.set(key, { at: Date.now(), card });
  if (cache.size > KEEP) cache.delete(cache.keys().next().value);
}

async function outside(url) {
  const id = videoId(url.href);
  if (id) return youtubeInfo(id);
  const hit = cache.get(url.href);
  if (hit && Date.now() - hit.at < (hit.card ? TTL : 60_000)) return hit.card;
  let card = null;
  try {
    const res = await fetchSafe(url.href);
    const type = String(res?.headers["content-type"] ?? "");
    if (res?.status === 200 && type.startsWith("image/")) card = { type: "image", image: proxied(res.url), title: null, site: url.host, href: url.href };
    else if (res?.status === 200 && type.includes("html")) {
      const html = res.body.toString("utf8");
      const m = metaOf(html);
      const title = m["og:title"] || m["twitter:title"] || decode(/<title[^>]*>([^<]{1,400})/i.exec(html)?.[1]);
      const image = m["og:image"] || m["og:image:url"] || m["twitter:image"];
      const src = image ? webUrl(new URL(image, res.url).href) : null;
      if (title) card = { type: "site", title: title.slice(0, 160), text: (m["og:description"] || m.description || "").slice(0, 220), site: (m["og:site_name"] || url.host).slice(0, 60), image: proxied(src?.href), href: url.href };
    }
  } catch {}
  remember(url.href, card);
  return card;
}

const face = (u) => ({ displayName: u.displayName, username: u.username, avatar: publicAvatar(u.avatar) });

async function inside(user, url) {
  const path = `${url.pathname}${url.search}`;
  const parts = url.pathname.split("/").filter(Boolean);
  const base = { type: "soki", href: path };
  if (parts[0] === "invite" && parts[1] === "board" && parts[2]) {
    const inv = await previewInvite(user.id, parts[2]);
    return { ...base, kind: "boardInvite", title: inv.name ?? null, by: inv.owner ?? null, state: inv.state };
  }
  if (parts[0] === "together" && parts[1]) {
    const room = parts[1] === "join" ? await roomByCode(parts[2]) : await getRoom(parts[1]);
    if (!room) return { ...base, kind: "room", title: null, state: "gone" };
    const users = new Map((await readAll("users")).map((u) => [u.id, u]));
    const here = [...new Set(membersOf(`room:${room.id}`).map(({ conn }) => conn.userId))].map((id) => users.get(id)).filter(Boolean);
    const known = memberOf(room, user.id) || parts[1] === "join";
    if (!known) return { ...base, kind: "room", title: null, state: "gone" };
    return { ...base, href: memberOf(room, user.id) ? `/together/${room.id}` : path, kind: "room", title: room.name, cover: room.cover, by: users.get(room.ownerId)?.displayName ?? null, faces: here.slice(0, 5).map(face), count: here.length, members: room.members.length, state: "ok" };
  }
  if (parts[0] === "u" && parts[1]) {
    const u = (await readAll("users")).find((x) => x.username === parts[1].toLowerCase() && !x.blocked);
    return u ? { ...base, kind: "person", title: u.displayName, person: face(u) } : null;
  }
  if (parts[0] === "soki-ai" && parts[1] === "s" && parts[2]) {
    const { sharedChat } = await import("../ai/shares.js");
    const chat = await sharedChat(parts[2]);
    return chat ? { ...base, kind: "chat", title: chat.title, by: chat.by?.displayName ?? null, text: chat.messages.find((m) => m.role === "assistant")?.content?.replace(/[#*$`_]/g, "").replace(/\s+/g, " ").slice(0, 140) ?? "" } : { ...base, kind: "chat", title: null, state: "gone" };
  }
  if (parts[0] === "planner" && parts[1] === "add") {
    const { readCountdown } = await import("../planner/share.js");
    const cd = readCountdown(parts[2]);
    return cd ? { ...base, kind: "countdown", ...cd } : null;
  }
  if (url.searchParams.get("live") && parts[0] === "lab") {
    const s = await codeState(user, url.searchParams.get("live"));
    return s ? { ...base, kind: "code", title: s.name, by: s.owner?.displayName ?? null, faces: membersOf(`code:${s.id}`).map(({ conn }) => conn.me).slice(0, 5) } : { ...base, kind: "code", title: null, state: "gone" };
  }
  if (parts[0] === "arena" && parts[1] === "live") {
    const code = (url.searchParams.get("code") ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
    return { ...base, kind: "game", title: code || "Soki" };
  }
  const place = describe(path);
  if (place.private || place.kind === "site") return null;
  return { ...base, kind: place.kind, title: place.title ?? null, subject: place.subject ?? null, year: place.year ?? null, color: place.color ?? null, mock: place.mock ?? false, mix: place.mix ?? false };
}

export async function cardFor(user, input, host) {
  const raw = String(input ?? "").trim();
  if (raw.startsWith("/") && !raw.startsWith("//")) return inside(user, new URL(raw, "http://x"));
  let url;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  const own = new Set([host, process.env.SITE_URL ? new URL(process.env.SITE_URL).host : null].filter(Boolean));
  if (["http:", "https:"].includes(url.protocol) && own.has(url.host)) return inside(user, url);
  const safe = webUrl(url.href);
  return safe ? outside(safe) : null;
}

const FRAME_TTL = 6 * 3_600_000;
export async function canFrame(input) {
  const url = webUrl(input);
  if (!url || url.protocol !== "https:") return { ok: false };
  const key = `frame:${url.host}${url.pathname}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < FRAME_TTL) return hit.card;
  let out = { ok: false };
  try {
    const res = await fetchSafe(url.href, { max: 200_000 });
    if (res) {
      const xfo = String(res.headers["x-frame-options"] ?? "").toLowerCase();
      const csp = String(res.headers["content-security-policy"] ?? "");
      const fa = /frame-ancestors([^;]*)/i.exec(csp)?.[1]?.trim();
      const open = !xfo.includes("deny") && !xfo.includes("sameorigin") && (fa === undefined || /(^|\s)(\*|https:)(\s|$)/.test(fa));
      const title = decode(/<title[^>]*>([^<]{1,300})/i.exec(res.body.toString("utf8"))?.[1]);
      out = { ok: open && res.status < 400 && res.url.startsWith("https:"), url: res.url, title: title || url.host };
    }
  } catch {}
  remember(key, out);
  return out;
}
