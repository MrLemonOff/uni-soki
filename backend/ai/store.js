import { promises as fs } from "node:fs";
import path from "node:path";
import { randomBytes, randomUUID } from "node:crypto";
import { mutate, readAll } from "../db/jsonStore.js";
import { getSite } from "../admin/site.js";
import { shiftDay, todayIso } from "../challenges/days.js";
import { cleanLine, cleanText, looksLikeImage } from "../social/shared.js";
import { cleanLessonRef, lessonInfo } from "./lessons.js";

const CONVS = "aiConversations";
const USAGE = "aiUsage";
const DIR = path.join(process.cwd(), "data", "ai");
const IMG_DIR = path.join(DIR, "images");
const ID = /^[a-f0-9-]{36}$/;
const IMAGE_ID = /^[a-f0-9]{24}$/;
const DATA_URL = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/;
const EXT = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };
const KIND = { "image/png": "png", "image/jpeg": "jpeg", "image/webp": "webp" };

export const LIMITS = {
  text: 4000,
  title: 50,
  rename: 80,
  imagesPerMessage: 2,
  imagesPerConversation: 10,
  imageBytes: 5 * 1024 * 1024,
  conversations: 100,
  usageDays: 60,
};

export const dailyLimit = () => {
  const n = Math.floor(Number(process.env.SOKI_AI_DAILY_LIMIT));
  return Number.isFinite(n) && n > 0 ? Math.min(n, 10_000) : 40;
};

export const isConvId = (v) => ID.test(String(v ?? ""));
export const isImageId = (v) => IMAGE_ID.test(String(v ?? ""));
const fileOf = (convId) => `ai/${convId}`;

const active = (globalThis.__sokiAiActive ??= new Set());

export function claimStream(userId) {
  if (active.has(userId)) return false;
  active.add(userId);
  return true;
}

export function releaseStream(userId) {
  active.delete(userId);
}

async function ensureDir(dir = DIR) {
  await fs.mkdir(dir, { recursive: true });
}

export function titleFrom(text) {
  const said = String(text ?? "").split("\n").filter((l) => !l.startsWith("> ")).join(" ").trim();
  const line = cleanLine(said || String(text ?? "").replace(/^> /gm, ""));
  if (!line) return "";
  const chars = [...line];
  if (chars.length <= LIMITS.title) return line;
  const cut = chars.slice(0, LIMITS.title).join("");
  const space = cut.lastIndexOf(" ");
  return `${(space > LIMITS.title * 0.6 ? cut.slice(0, space) : cut).trimEnd()}…`;
}

function publicConv(c) {
  const lesson = c.lessonRef ? lessonInfo(c.lessonRef) : null;
  return { id: c.id, title: c.title, lesson, createdAt: c.createdAt, updatedAt: c.updatedAt, messageCount: c.messageCount };
}

export function publicMessage(convId, m) {
  return {
    id: m.id,
    role: m.role,
    text: m.text,
    images: (m.images ?? []).map((img) => ({ id: img.id, url: `/api/ai/images/${convId}/${img.id}` })),
    createdAt: m.createdAt,
    stop: m.stop ?? null,
  };
}

export async function listConversations(userId) {
  const rows = await readAll(CONVS);
  return rows
    .filter((c) => c.userId === userId)
    .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
    .map(publicConv);
}

export async function findConversation(userId, convId) {
  if (!isConvId(convId)) return null;
  const rows = await readAll(CONVS);
  return rows.find((c) => c.id === convId && c.userId === userId) ?? null;
}

export async function readMessages(convId) {
  if (!isConvId(convId)) return [];
  return readAll(fileOf(convId));
}

export async function getConversation(userId, convId) {
  const conv = await findConversation(userId, convId);
  if (!conv) return null;
  const messages = await readMessages(conv.id);
  return { conversation: publicConv(conv), messages: messages.map((m) => publicMessage(conv.id, m)) };
}

export async function createConversation(userId, rawLessonRef) {
  const ref = rawLessonRef ? cleanLessonRef(rawLessonRef) : null;
  if (rawLessonRef && (!ref || !lessonInfo(ref))) return { error: "lesson", status: 400 };
  const now = new Date().toISOString();
  return mutate(CONVS, (rows) => {
    if (rows.filter((c) => c.userId === userId).length >= LIMITS.conversations) return { rows: null, result: { error: "too_many", status: 409 } };
    const conv = { id: randomUUID(), userId, title: "", lessonRef: ref, createdAt: now, updatedAt: now, messageCount: 0 };
    return { rows: [...rows, conv], result: { conversation: publicConv(conv) } };
  });
}

export async function forkConversation(userId, chat) {
  const made = await createConversation(userId, chat.lesson?.ref ?? null);
  if (made.error) return made;
  const id = made.conversation.id;
  const now = new Date().toISOString();
  await ensureDir();
  const rows = chat.messages.map((m) => ({ id: randomUUID(), role: m.role === "assistant" ? "assistant" : "user", text: m.text, images: [], createdAt: now, ...(m.role === "assistant" ? { stop: "end_turn" } : {}) }));
  await mutate(fileOf(id), () => ({ rows, result: true }));
  return mutate(CONVS, (list) => {
    const conv = list.find((c) => c.id === id);
    const next = { ...conv, title: chat.title, messageCount: rows.length };
    return { rows: list.map((c) => (c.id === id ? next : c)), result: { conversation: publicConv(next) } };
  });
}

export async function renameConversation(userId, convId, rawTitle) {
  const title = [...cleanLine(rawTitle)].slice(0, LIMITS.rename).join("");
  if (!title) return { error: "title", status: 400 };
  if (!isConvId(convId)) return { error: "not_found", status: 404 };
  return mutate(CONVS, (rows) => {
    const i = rows.findIndex((c) => c.id === convId && c.userId === userId);
    if (i === -1) return { rows: null, result: { error: "not_found", status: 404 } };
    const next = [...rows];
    next[i] = { ...rows[i], title };
    return { rows: next, result: { conversation: publicConv(next[i]) } };
  });
}

export async function detachLesson(userId, convId) {
  if (!isConvId(convId)) return { error: "not_found", status: 404 };
  return mutate(CONVS, (rows) => {
    const i = rows.findIndex((c) => c.id === convId && c.userId === userId);
    if (i === -1) return { rows: null, result: { error: "not_found", status: 404 } };
    const next = [...rows];
    next[i] = { ...rows[i], lessonRef: null };
    return { rows: next, result: { conversation: publicConv(next[i]) } };
  });
}

export async function attachLesson(userId, convId, ref) {
  if (!isConvId(convId) || !lessonInfo(ref)) return;
  await mutate(CONVS, (rows) => {
    const i = rows.findIndex((c) => c.id === convId && c.userId === userId && !c.lessonRef);
    if (i === -1) return { rows: null, result: null };
    const next = [...rows];
    next[i] = { ...rows[i], lessonRef: ref };
    return { rows: next, result: null };
  });
}

async function dropFiles(convId) {
  if (!isConvId(convId)) return;
  await fs.rm(path.join(IMG_DIR, convId), { recursive: true, force: true });
  await mutate(fileOf(convId), () => ({ rows: null, result: true }));
  await fs.rm(path.join(DIR, `${convId}.json`), { force: true });
}

export async function deleteConversation(userId, convId) {
  if (!isConvId(convId)) return { error: "not_found", status: 404 };
  const removed = await mutate(CONVS, (rows) => {
    const next = rows.filter((c) => !(c.id === convId && c.userId === userId));
    return { rows: next.length === rows.length ? null : next, result: next.length !== rows.length };
  });
  if (!removed) return { error: "not_found", status: 404 };
  await dropFiles(convId);
  return { ok: true };
}

export async function deleteAllConversations(userId) {
  const ids = await mutate(CONVS, (rows) => {
    const mine = rows.filter((c) => c.userId === userId).map((c) => c.id);
    return { rows: mine.length ? rows.filter((c) => c.userId !== userId) : null, result: mine };
  });
  for (const id of ids) await dropFiles(id);
  return { ok: true, count: ids.length };
}

export function decodeAiImage(dataUrl) {
  const match = DATA_URL.exec(String(dataUrl ?? ""));
  if (!match) return { error: "image_type" };
  const [, kind, b64] = match;
  if (b64.length > Math.ceil((LIMITS.imageBytes * 4) / 3) + 8) return { error: "image_size" };
  const buf = Buffer.from(b64, "base64");
  if (!buf.length) return { error: "image_type" };
  if (buf.length > LIMITS.imageBytes) return { error: "image_size" };
  if (!looksLikeImage(buf, kind)) return { error: "image_type" };
  return { buf, mediaType: `image/${kind}` };
}

export function cleanMessageText(raw) {
  const text = cleanText(raw);
  if (text.length > LIMITS.text) return { error: "too_long" };
  return { text };
}

export async function saveImages(convId, decoded) {
  if (!decoded.length) return [];
  const dir = path.join(IMG_DIR, convId);
  await ensureDir(dir);
  const out = [];
  for (const img of decoded) {
    const id = randomBytes(12).toString("hex");
    await fs.writeFile(path.join(dir, `${id}.${EXT[img.mediaType]}`), img.buf);
    out.push({ id, mediaType: img.mediaType });
  }
  return out;
}

export async function removeImages(convId, images) {
  for (const img of images ?? []) {
    if (isImageId(img.id) && EXT[img.mediaType]) await fs.rm(path.join(IMG_DIR, convId, `${img.id}.${EXT[img.mediaType]}`), { force: true });
  }
}

export async function readImage(convId, image) {
  if (!isConvId(convId) || !isImageId(image?.id) || !EXT[image.mediaType]) return null;
  try {
    const buf = await fs.readFile(path.join(IMG_DIR, convId, `${image.id}.${EXT[image.mediaType]}`));
    return looksLikeImage(buf, KIND[image.mediaType]) ? buf : null;
  } catch {
    return null;
  }
}

export async function imageForOwner(userId, convId, imageId) {
  if (!isImageId(imageId)) return null;
  const conv = await findConversation(userId, convId);
  if (!conv) return null;
  const messages = await readMessages(conv.id);
  const image = messages.flatMap((m) => m.images ?? []).find((img) => img.id === imageId);
  if (!image) return null;
  const buf = await readImage(conv.id, image);
  return buf ? { buf, mediaType: image.mediaType } : null;
}

export const countImages = (messages) => messages.reduce((n, m) => n + (m.images?.length ?? 0), 0);

async function touch(userId, convId, patch) {
  return mutate(CONVS, (rows) => {
    const i = rows.findIndex((c) => c.id === convId && c.userId === userId);
    if (i === -1) return { rows: null, result: null };
    const next = [...rows];
    next[i] = { ...rows[i], ...patch(rows[i]), updatedAt: new Date().toISOString() };
    return { rows: next, result: publicConv(next[i]) };
  });
}

export async function appendUserMessage(userId, convId, text, images) {
  await ensureDir();
  const msg = { id: randomUUID(), role: "user", text, images, createdAt: new Date().toISOString() };
  const count = await mutate(fileOf(convId), (rows) => ({ rows: [...rows, msg], result: rows.length + 1 }));
  const conversation = await touch(userId, convId, (c) => ({ messageCount: count, title: c.title || titleFrom(text) || c.title }));
  return { message: msg, conversation };
}

export async function saveAssistantReply(userId, convId, text, stop) {
  if (!(await findConversation(userId, convId))) return { message: null, conversation: null };
  await ensureDir();
  const msg = { id: randomUUID(), role: "assistant", text, images: [], createdAt: new Date().toISOString(), stop };
  const count = await mutate(fileOf(convId), (rows) => {
    let end = rows.length;
    while (end > 0 && rows[end - 1].role === "assistant") end -= 1;
    const next = [...rows.slice(0, end), msg];
    return { rows: next, result: next.length };
  });
  const conversation = await touch(userId, convId, () => ({ messageCount: count }));
  return { message: msg, conversation };
}

export async function usageToday(userId) {
  const rows = await readAll(USAGE);
  const row = rows.find((r) => r.userId === userId);
  const day = row?.days?.[todayIso()];
  const used = day?.messages ?? 0;
  const set = (await getSite()).limits.aiDaily;
  const limit = set > 0 ? set : dailyLimit();
  return { used, limit, left: Math.max(0, limit - used), tokens: (day?.inputTokens ?? 0) + (day?.outputTokens ?? 0) };
}

export function recordUsage(userId, { messages = 0, usage = null } = {}) {
  const today = todayIso();
  const cutoff = shiftDay(today, -LIMITS.usageDays);
  const n = (v) => (Number.isFinite(v) && v > 0 ? Math.round(v) : 0);
  return mutate(USAGE, (rows) => {
    const i = rows.findIndex((r) => r.userId === userId);
    const prev = i === -1 ? { userId, days: {} } : rows[i];
    const days = {};
    for (const [d, v] of Object.entries(prev.days ?? {})) if (d > cutoff) days[d] = v;
    const cur = days[today] ?? { messages: 0, inputTokens: 0, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0 };
    days[today] = {
      messages: cur.messages + n(messages),
      inputTokens: cur.inputTokens + n(usage?.input),
      outputTokens: cur.outputTokens + n(usage?.output),
      cacheReadTokens: cur.cacheReadTokens + n(usage?.cacheRead),
      cacheWriteTokens: cur.cacheWriteTokens + n(usage?.cacheWrite),
    };
    const row = { userId, days, updatedAt: new Date().toISOString() };
    const next = [...rows];
    if (i === -1) next.push(row);
    else next[i] = row;
    return { rows: next, result: days[today] };
  });
}

export async function exportAiData(userId) {
  const rows = await readAll(CONVS);
  const mine = rows.filter((c) => c.userId === userId);
  const conversations = [];
  for (const c of mine) {
    const messages = await readMessages(c.id);
    conversations.push({
      id: c.id,
      title: c.title,
      lesson: c.lessonRef,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
      messages: messages.map((m) => ({ role: m.role, text: m.text, images: (m.images ?? []).map((img) => ({ id: img.id, type: img.mediaType })), createdAt: m.createdAt, ...(m.stop ? { stop: m.stop } : {}) })),
    });
  }
  const usage = (await readAll(USAGE)).find((r) => r.userId === userId);
  return { conversations, dailyUsage: usage?.days ?? {} };
}

export async function deleteAiData(userId) {
  await deleteAllConversations(userId);
  await mutate(USAGE, (rows) => {
    const next = rows.filter((r) => r.userId !== userId);
    return { rows: next.length === rows.length ? null : next, result: true };
  });
  releaseStream(userId);
}

