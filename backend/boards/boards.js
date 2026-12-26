import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { mutate, readAll } from "../db/jsonStore.js";
import { deleteBoardChats } from "../ai/boardChat.js";

const META = "boards";
const DIR = path.join(process.cwd(), "data", "boards");
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const THEMES = ["light", "dark"];

export const MAX_BOARDS = 100;
export const MAX_SCENE_BYTES = 15 * 1024 * 1024;
const MAX_PREVIEW_BYTES = 1024 * 1024;

const scenePath = (id) => path.join(DIR, `${id}.json`);
const previewPath = (id) => path.join(DIR, `${id}.png`);

export const isBoardId = (id) => ID.test(String(id));

export function cleanName(name) {
  return String(name ?? "").replace(/\s+/g, " ").trim().slice(0, 60);
}

export function publicBoard(b, extra = {}) {
  return { id: b.id, name: b.name, theme: b.theme, createdAt: b.createdAt, updatedAt: b.updatedAt, hasPreview: Boolean(b.hasPreview), ...extra };
}

export function roleOf(row, userId) {
  if (!row) return null;
  if (row.userId === userId) return "owner";
  return row.invite?.members?.find((m) => m.userId === userId)?.role ?? null;
}

export const canEdit = (role) => role === "owner" || role === "editor";

export async function listBoards(userId) {
  const rows = await readAll(META);
  return rows.filter((b) => b.userId === userId).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function findBoard(userId, id) {
  if (!isBoardId(id)) return null;
  const rows = await readAll(META);
  return rows.find((b) => b.id === id && b.userId === userId) ?? null;
}

export async function findBoardAccess(userId, id) {
  if (!isBoardId(id)) return null;
  const rows = await readAll(META);
  const board = rows.find((b) => b.id === id);
  const role = roleOf(board, userId);
  return role ? { board, role } : null;
}

export async function listSharedBoards(userId) {
  const rows = await readAll(META);
  const users = await readAll("users");
  return rows
    .filter((b) => b.userId !== userId && b.invite?.members?.some((m) => m.userId === userId))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .map((b) => publicBoard(b, { shared: true, role: roleOf(b, userId), ownerName: users.find((u) => u.id === b.userId)?.displayName ?? "" }));
}

async function writeAtomic(target, data) {
  await fs.mkdir(DIR, { recursive: true });
  const tmp = `${target}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, data);
  await fs.rename(tmp, target);
}

export async function readScene(id) {
  try {
    return JSON.parse(await fs.readFile(scenePath(id), "utf8"));
  } catch {
    return { elements: [], files: {}, background: "#ffffff" };
  }
}

export async function readPreview(id) {
  try {
    return await fs.readFile(previewPath(id));
  } catch {
    return null;
  }
}

export function createBoard(userId, { name, theme, elements = [], files = {} }) {
  const now = new Date().toISOString();
  return mutate(META, async (rows) => {
    if (rows.filter((b) => b.userId === userId).length >= MAX_BOARDS) return { rows: null, result: { error: "limit" } };
    const board = {
      id: randomUUID(),
      userId,
      name: cleanName(name) || "Board",
      theme: THEMES.includes(theme) ? theme : "light",
      createdAt: now,
      updatedAt: now,
      hasPreview: false,
    };
    await writeAtomic(scenePath(board.id), JSON.stringify({ elements, files, background: "#ffffff" }));
    return { rows: [...rows, board], result: { board } };
  });
}

function decodePreview(dataUrl) {
  const m = /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl ?? ""));
  if (!m) return null;
  const buf = Buffer.from(m[1], "base64");
  return buf.length > 0 && buf.length <= MAX_PREVIEW_BYTES ? buf : null;
}

const KEEP_DELETED = 24 * 60 * 60 * 1000;

function mergeElements(old, incoming) {
  const byId = new Map(old.filter((el) => el?.id).map((el) => [el.id, el]));
  for (const el of incoming) {
    if (!el?.id) continue;
    const was = byId.get(el.id);
    if (!was || el.version > was.version || (el.version === was.version && el.versionNonce <= was.versionNonce)) byId.set(el.id, el);
  }
  return [...byId.values()].filter((el) => !el.isDeleted || Date.now() - (el.updated ?? 0) < KEEP_DELETED).sort((a, b) => (a.index && b.index ? (a.index < b.index ? -1 : a.index > b.index ? 1 : 0) : 0));
}

export function saveBoard(userId, id, { elements, files, background, theme, preview }) {
  if (!isBoardId(id) || !Array.isArray(elements)) return Promise.resolve({ error: "invalid" });
  return mutate(META, async (rows) => {
    const i = rows.findIndex((b) => b.id === id && canEdit(roleOf(b, userId)));
    if (i === -1) return { rows: null, result: { error: "not_found" } };
    const old = await readScene(id);
    const merged = mergeElements(old.elements ?? [], elements);
    const used = new Set(merged.filter((el) => !el.isDeleted).map((el) => el.fileId).filter(Boolean));
    const allFiles = { ...(old.files ?? {}), ...(files && typeof files === "object" ? files : {}) };
    const scene = JSON.stringify({
      elements: merged,
      files: Object.fromEntries(Object.entries(allFiles).filter(([key]) => used.has(key))),
      background: /^#[0-9a-fA-F]{3,8}$|^transparent$/.test(String(background)) ? background : "#ffffff",
    });
    if (Buffer.byteLength(scene) > MAX_SCENE_BYTES) return { rows: null, result: { error: "too_big" } };
    await writeAtomic(scenePath(id), scene);
    let hasPreview = rows[i].hasPreview;
    if (preview === null || elements.length === 0) {
      await fs.rm(previewPath(id), { force: true });
      hasPreview = false;
    } else if (preview) {
      const buf = decodePreview(preview);
      if (buf) {
        await writeAtomic(previewPath(id), buf);
        hasPreview = true;
      }
    }
    const board = {
      ...rows[i],
      theme: rows[i].userId === userId && THEMES.includes(theme) ? theme : rows[i].theme,
      hasPreview,
      updatedAt: new Date().toISOString(),
    };
    const next = [...rows];
    next[i] = board;
    return { rows: next, result: { board } };
  });
}

export function saveCover(userId, id, preview) {
  if (!isBoardId(id)) return Promise.resolve({ error: "invalid" });
  const buf = decodePreview(preview);
  if (!buf) return Promise.resolve({ error: "invalid" });
  return mutate(META, async (rows) => {
    const i = rows.findIndex((b) => b.id === id && canEdit(roleOf(b, userId)));
    if (i === -1) return { rows: null, result: { error: "not_found" } };
    await writeAtomic(previewPath(id), buf);
    const next = [...rows];
    next[i] = { ...rows[i], hasPreview: true };
    return { rows: next, result: { board: next[i] } };
  });
}

export function renameBoard(userId, id, name) {
  const clean = cleanName(name);
  if (!clean) return Promise.resolve({ error: "name" });
  return mutate(META, (rows) => {
    const i = rows.findIndex((b) => b.id === id && b.userId === userId);
    if (i === -1) return { rows: null, result: { error: "not_found" } };
    const next = [...rows];
    next[i] = { ...rows[i], name: clean };
    return { rows: next, result: { board: next[i] } };
  });
}

async function removeFiles(id) {
  await fs.rm(scenePath(id), { force: true });
  await fs.rm(previewPath(id), { force: true });
}

export function deleteBoard(userId, id) {
  return mutate(META, async (rows) => {
    const board = rows.find((b) => b.id === id && b.userId === userId);
    if (!board) return { rows: null, result: false };
    await removeFiles(id);
    await deleteBoardChats(id);
    return { rows: rows.filter((b) => b !== board), result: true };
  });
}

export function deleteUserBoards(userId) {
  return mutate(META, async (rows) => {
    const mine = rows.filter((b) => b.userId === userId);
    const joined = rows.some((b) => b.invite && (b.invite.members.some((m) => m.userId === userId) || b.invite.banned.includes(userId) || b.invite.invited.includes(userId)));
    if (!mine.length && !joined) return { rows: null, result: true };
    for (const b of mine) {
      await removeFiles(b.id);
      await deleteBoardChats(b.id);
    }
    const strip = (b) => (b.invite ? { ...b, invite: { ...b.invite, members: b.invite.members.filter((m) => m.userId !== userId), banned: b.invite.banned.filter((x) => x !== userId), invited: b.invite.invited.filter((x) => x !== userId) } } : b);
    return { rows: rows.filter((b) => b.userId !== userId).map(strip), result: true };
  });
}

export async function exportBoards(userId) {
  const mine = await listBoards(userId);
  return Promise.all(mine.map(async (b) => ({ ...publicBoard(b), scene: await readScene(b.id) })));
}
