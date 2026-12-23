import { promises as fs } from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";

export const ATTACH = {
  fileBytes: 5 * 1024 * 1024,
  voiceBytes: 5 * 1024 * 1024,
  voiceSeconds: 300,
  nameMax: 120,
  peaks: 64,
};

const DIR = path.join(process.cwd(), "data", "messages", "files");
const FILE = /^([a-f0-9-]{36})-[a-f0-9]{12}\.[a-z0-9]{1,8}$/;
const BLOCKED = new Set(["exe", "msi", "bat", "cmd", "com", "scr", "pif", "lnk", "js", "mjs", "vbs", "vbe", "wsf", "ps1", "psm1", "jar", "apk", "dmg", "app", "sh", "reg", "dll", "hta", "cpl", "iso", "appx", "msix", "scf", "url", "inf", "gadget"]);
const PACKS = { mochi: 24, doodle: 40, dummy: 29 };

export const isAttachmentFile = (name) => FILE.test(String(name ?? ""));
export const attachmentConv = (name) => FILE.exec(String(name ?? ""))?.[1] ?? null;

export function validSticker(value) {
  const m = /^([a-z]+)\/(\d{2})$/.exec(String(value ?? ""));
  if (!m || !PACKS[m[1]]) return null;
  const n = Number(m[2]);
  return n >= 1 && n <= PACKS[m[1]] ? value : null;
}

export function cleanFileName(raw) {
  const base = String(raw ?? "")
    .normalize("NFC")
    .replace(/[\\/\u0000-\u001f\u007f<>:"|?*‪-‮⁦-⁩]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^\.+/, "");
  if (!base) return "file";
  if (base.length <= ATTACH.nameMax) return base;
  const dot = base.lastIndexOf(".");
  const ext = dot > 0 && base.length - dot <= 10 ? base.slice(dot) : "";
  return base.slice(0, ATTACH.nameMax - ext.length) + ext;
}

export const extOf = (name) => {
  const dot = String(name).lastIndexOf(".");
  return dot > 0 ? String(name).slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 8) : "";
};

export function sniffAudio(buf) {
  if (buf.length < 12) return null;
  if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) return { ext: "webm", type: "audio/webm" };
  if (buf.toString("latin1", 0, 4) === "OggS") return { ext: "ogg", type: "audio/ogg" };
  if (buf.toString("latin1", 4, 8) === "ftyp") return { ext: "m4a", type: "audio/mp4" };
  if (buf.toString("latin1", 0, 4) === "RIFF" && buf.toString("latin1", 8, 12) === "WAVE") return { ext: "wav", type: "audio/wav" };
  return null;
}

const VOICE_TYPES = { webm: "audio/webm", ogg: "audio/ogg", m4a: "audio/mp4", wav: "audio/wav" };

function peaksOf(raw) {
  const list = Array.isArray(raw) ? raw : typeof raw === "string" ? raw.split(",") : [];
  const out = list.slice(0, ATTACH.peaks).map((v) => Math.max(0, Math.min(100, Math.round(Number(v) || 0))));
  return out.length >= 8 ? out : null;
}

async function put(convId, ext, buf) {
  await fs.mkdir(DIR, { recursive: true });
  const file = `${convId}-${randomBytes(6).toString("hex")}.${ext}`;
  await fs.writeFile(path.join(DIR, file), buf);
  return file;
}

export async function saveUpload(convId, upload) {
  const buf = upload?.bytes;
  if (!Buffer.isBuffer(buf) || !buf.length) return { error: "fileEmpty" };
  if (upload.kind === "voice") {
    if (buf.length > ATTACH.voiceBytes) return { error: "fileSize" };
    const sniffed = sniffAudio(buf);
    if (!sniffed) return { error: "voiceType" };
    const duration = Math.round(Number(upload.duration) * 10) / 10;
    if (!(duration >= 0.3) || duration > ATTACH.voiceSeconds + 1) return { error: "voiceLength" };
    const peaks = peaksOf(upload.peaks);
    const file = await put(convId, sniffed.ext, buf);
    return { voice: { file, duration, peaks: peaks ?? new Array(32).fill(30), mime: sniffed.type, size: buf.length } };
  }
  if (buf.length > ATTACH.fileBytes) return { error: "fileSize" };
  const name = cleanFileName(upload.name);
  const ext = extOf(name);
  if (BLOCKED.has(ext)) return { error: "fileType" };
  const file = await put(convId, ext || "bin", buf);
  return { file: { file, name, size: buf.length, mime: "application/octet-stream" } };
}

export async function removeAttachment(att) {
  if (att?.file && FILE.test(att.file)) await fs.rm(path.join(DIR, att.file), { force: true });
}

export async function readAttachment(file) {
  if (!FILE.test(file)) return null;
  try {
    return await fs.readFile(path.join(DIR, file));
  } catch {
    return null;
  }
}

export const voiceType = (file) => VOICE_TYPES[extOf(file)] ?? "application/octet-stream";
