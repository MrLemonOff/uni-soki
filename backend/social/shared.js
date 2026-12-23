import { isAdmin } from "../admin/admins.js";
import { defaultChoice } from "../auth/avatars.js";

export const IMAGE_LIMITS = { bytes: 1.5 * 1024 * 1024, side: 1600 };

const DATA_URL = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/;
const CTRL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F​‪-‮⁦-⁩﻿]/g;

export const cleanLine = (v) => String(v ?? "").replace(CTRL, "").replace(/\s+/g, " ").trim();

export const cleanText = (v) =>
  String(v ?? "")
    .replace(/\r\n?/g, "\n")
    .replace(CTRL, "")
    .replace(/\t/g, "  ")
    .split("\n")
    .map((l) => l.trimEnd())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

export function looksLikeImage(buf, kind) {
  if (kind === "png") return buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (kind === "jpeg") return buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  if (kind === "webp") return buf.length > 12 && buf.subarray(0, 4).toString("latin1") === "RIFF" && buf.subarray(8, 12).toString("latin1") === "WEBP";
  return false;
}

export function decodeImage(dataUrl) {
  const match = DATA_URL.exec(String(dataUrl ?? ""));
  if (!match) return { error: "imageType" };
  const [, kind, b64] = match;
  if (b64.length > Math.ceil((IMAGE_LIMITS.bytes * 4) / 3) + 8) return { error: "imageSize" };
  const buf = Buffer.from(b64, "base64");
  if (buf.length > IMAGE_LIMITS.bytes) return { error: "imageSize" };
  if (!looksLikeImage(buf, kind)) return { error: "imageType" };
  return { buf, ext: kind === "jpeg" ? "jpg" : kind };
}

export function imageSide(v) {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.max(1, Math.min(IMAGE_LIMITS.side, n)) : null;
}

export const IMAGE_TYPES = { png: "image/png", jpg: "image/jpeg", webp: "image/webp" };

export function moderatorNames() {
  return String(process.env.SOKI_MODERATORS ?? "")
    .split(",")
    .map((s) => s.trim().replace(/^@/, "").toLowerCase())
    .filter(Boolean);
}

export function isModerator(user) {
  return Boolean(user?.username) && (isAdmin(user) || moderatorNames().includes(String(user.username).toLowerCase()));
}

export const publicAvatar = (a) => (a?.type === "cat" ? defaultChoice(a) : a ?? null);

export const personOf = (u) => (u ? { username: u.username, displayName: u.displayName, avatar: publicAvatar(u.avatar), ...(isAdmin(u) ? { admin: true } : {}) } : null);
