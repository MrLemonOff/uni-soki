import { randomBytes } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { DEFAULT_PICTURE_COUNT, MAX_AVATAR_BYTES } from "../config.js";

const AVATAR_DIR = path.join(process.cwd(), "data", "avatars");
const FILE_RE = /^[a-f0-9-]{36}-[a-f0-9]{12}\.(png|jpg|webp)$/;
const DATA_URL_RE = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/;

export function randomDefault() {
  return { type: "default", id: 1 + Math.floor(Math.random() * DEFAULT_PICTURE_COUNT) };
}

export function defaultChoice(input) {
  const id = Number(input?.id);
  return (input?.type === "default" || input?.type === "cat") && Number.isInteger(id) && id >= 1 && id <= 25
    ? { type: "default", id }
    : null;
}

function looksLikeImage(buf, kind) {
  if (kind === "png") return buf.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (kind === "jpeg") return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  if (kind === "webp") return buf.subarray(0, 4).toString() === "RIFF" && buf.subarray(8, 12).toString() === "WEBP";
  return false;
}

export async function saveUpload(userId, dataUrl) {
  const match = DATA_URL_RE.exec(String(dataUrl ?? ""));
  if (!match) return { error: "avatar_type" };
  const [, kind, b64] = match;
  const buf = Buffer.from(b64, "base64");
  if (buf.length > MAX_AVATAR_BYTES) return { error: "avatar_size" };
  if (!looksLikeImage(buf, kind)) return { error: "avatar_type" };

  const ext = kind === "jpeg" ? "jpg" : kind;
  const file = `${userId}-${randomBytes(6).toString("hex")}.${ext}`;
  await fs.mkdir(AVATAR_DIR, { recursive: true });
  await fs.writeFile(path.join(AVATAR_DIR, file), buf);
  return { avatar: { type: "upload", file } };
}

export async function deleteUploadFile(avatar) {
  if (avatar?.type !== "upload" || !FILE_RE.test(avatar.file)) return;
  await fs.unlink(path.join(AVATAR_DIR, avatar.file)).catch(() => {});
}

export async function readUploadFile(file) {
  if (!FILE_RE.test(file)) return null;
  try {
    return await fs.readFile(path.join(AVATAR_DIR, file));
  } catch {
    return null;
  }
}
