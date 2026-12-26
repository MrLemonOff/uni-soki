import { isSitePath } from "../embeds/links";
import { useSyncExternalStore } from "react";

const noop = () => () => {};
export const useClientReady = () => useSyncExternalStore(noop, () => true, () => false);

export const LIMITS = { body: 2000, groupName: 60, groupMax: 20, editMs: 15 * 60_000, page: 40 };
export const REACTIONS = ["heart", "like", "laugh", "wow", "sad", "check"];
export const ALL_REACTIONS = [...REACTIONS, "flame", "star", "trophy", "lightbulb", "sparkle", "bolt", "handshake", "target"];
export const FILE_LIMIT = 5 * 1024 * 1024;
export const VOICE_LIMIT = 300;
export const REPORT_REASONS = ["spam", "harassment", "cheating", "other"];
export const UNREAD_EVENT = "soki:messages-unread";

export const dayKey = (iso) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
};

export function dayLabel(iso, locale) {
  const d = new Date(iso);
  const today = new Date();
  const start = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((start(d) - start(today)) / 86_400_000);
  try {
    if (diff >= -1) return new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(diff, "day").replace(/^./, (c) => c.toLocaleUpperCase(locale));
    if (diff > -7) return new Intl.DateTimeFormat(locale, { weekday: "long" }).format(d).replace(/^./, (c) => c.toLocaleUpperCase(locale));
    return new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: d.getFullYear() === today.getFullYear() ? undefined : "numeric" }).format(d);
  } catch {
    return d.toDateString();
  }
}

export function clock(iso, locale) {
  try {
    return new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
  } catch {
    return "";
  }
}

export function listTime(iso, locale) {
  if (!iso) return "";
  const d = new Date(iso);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  try {
    if (sameDay) return clock(iso, locale);
    if (now - d < 6 * 86_400_000) return new Intl.DateTimeFormat(locale, { weekday: "short" }).format(d);
    return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: d.getFullYear() === now.getFullYear() ? undefined : "2-digit" }).format(d);
  } catch {
    return "";
  }
}

function listOf(names, locale) {
  try {
    return new Intl.ListFormat(locale, { style: "long", type: "conjunction" }).format(names);
  } catch {
    return names.join(", ");
  }
}

export function sysText(sys, t, locale) {
  if (!sys) return "";
  const who = (w) => (!w ? t("messages.deletedAccount") : w.me ? t("messages.you") : w.gone ? t("messages.deletedAccount") : w.name);
  const actor = who(sys.actor);
  const targets = listOf((sys.targets ?? []).map(who), locale);
  if (sys.type === "left" && sys.targets?.length) return t("messages.sys.leftOwner", { actor, targets });
  if (sys.type === "call") {
    const kind = sys.video ? "Video" : "Voice";
    if (sys.result === "ended") return t("chat.call.ended" + kind, { time: `${Math.floor(sys.seconds / 60)}:${String(sys.seconds % 60).padStart(2, "0")}` });
    return t(`chat.call.${sys.result}${kind}`, { actor });
  }
  return t(`messages.sys.${sys.type}`, { actor, targets, name: sys.name ?? "" });
}

export function plainPreview(text) {
  return String(text ?? "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/^(##\s+|-\s+|>\s?)/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}

export const attachLabel = (attach, t) => (attach === "sticker" ? t("chat.sticker") : attach === "voice" ? t("chat.voiceMessage") : attach === "file" ? t("chat.fileLabel") : "");

export function formatBytes(n) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / 1024 / 1024).toFixed(n < 10 * 1024 * 1024 ? 1 : 0)} MB`;
}

export function formatDuration(seconds) {
  const s = Math.max(0, Math.round(seconds || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function lastPreview(conv, t, locale) {
  const last = conv.last;
  if (!last) return t("messages.noMessages");
  if (last.sys) return sysText(last.sys, t, locale);
  const body = last.deleted ? t("messages.deleted") : (isSitePath(last.text) ? t("embed.preview") : plainPreview(last.text)) || (last.image ? t("messages.photo") : attachLabel(last.attach, t));
  if (last.deleted) return body;
  if (last.mine) return t("messages.youPrefix", { text: body });
  if (conv.kind === "group" && last.by) return t("messages.byPrefix", { name: last.by, text: body });
  return body;
}

export const newClientId = () => `c${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export function errorKey(code) {
  const map = { blocked: "blocked_err", youBlocked: "youBlocked_err", readOnly: "blocked_err", deleted: "blocked_err" };
  const known = ["editWindow", "rate", "dailyLimit", "imageType", "imageSize", "privacy", "groupFull", "blocked", "youBlocked", "readOnly", "deleted"];
  const chat = ["notFriends", "fileSize", "fileType", "fileEmpty", "voiceType", "voiceLength", "sticker", "reaction", "already", "pending", "tooMany", "self", "user"];
  if (chat.includes(code)) return `chat.errors.${code}`;
  return known.includes(code) ? `messages.toasts.${map[code] ?? code}` : "messages.toasts.error";
}

export const friendErrorKey = (code) => (["already", "pending", "tooMany", "self", "user", "rate", "privacy", "blocked", "youBlocked", "notFriends"].includes(code) ? `chat.errors.${code}` : "messages.toasts.error");

export const reactionIcon = (key) => (key === "like" ? "thumbUp" : key);
export const reactionLabel = (key, t) => (String(key).startsWith("s:") ? t("chat.sticker") : t(`messages.reactions.${key}`));
