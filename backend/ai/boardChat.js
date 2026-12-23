import { mutate, readAll } from "../db/jsonStore.js";

const STORE = "boardTutor";
const KEEP = 24;

const sameChat = (userId, boardId) => (row) => row.userId === userId && row.boardId === boardId;

export async function readChat(userId, boardId) {
  const rows = await readAll(STORE);
  const row = rows.find(sameChat(userId, boardId));
  return { turn: row?.turn ?? 0, messages: row?.messages ?? [] };
}

function change(userId, boardId, fn) {
  return mutate(STORE, (rows) => {
    const match = sameChat(userId, boardId);
    const current = rows.find(match) ?? { userId, boardId, turn: 0, messages: [] };
    const next = fn(current);
    return { rows: [...rows.filter((r) => !match(r)), { ...next, messages: next.messages.slice(-KEEP), updatedAt: new Date().toISOString() }], result: next.turn };
  });
}

export function startTurn(userId, boardId, message) {
  return change(userId, boardId, (chat) => ({ ...chat, turn: chat.turn + 1, messages: [...chat.messages, { ...message, role: "user", turn: chat.turn + 1 }] }));
}

export function endTurn(userId, boardId, message) {
  return change(userId, boardId, (chat) => (chat.messages.some((m) => m.turn === message.turn && m.role === "user") ? { ...chat, messages: [...chat.messages, { ...message, role: "assistant" }] } : chat));
}

export function clearChat(userId, boardId) {
  return mutate(STORE, (rows) => {
    const match = sameChat(userId, boardId);
    const next = rows.filter((r) => !match(r));
    return { rows: next.length === rows.length ? null : next, result: true };
  });
}

const dropWhere = (match) =>
  mutate(STORE, (rows) => {
    const next = rows.filter((r) => !match(r));
    return { rows: next.length === rows.length ? null : next, result: true };
  });

export const deleteBoardChats = (boardId) => dropWhere((r) => r.boardId === boardId);

export const deleteUserBoardChats = (userId) => dropWhere((r) => r.userId === userId);

export async function exportBoardChats(userId) {
  const rows = await readAll(STORE);
  return rows
    .filter((r) => r.userId === userId)
    .map((r) => ({ boardId: r.boardId, updatedAt: r.updatedAt, messages: r.messages.map((m) => (m.role === "user" ? { role: "user", text: m.text, createdAt: m.createdAt } : { role: "assistant", text: m.text, steps: m.steps, createdAt: m.createdAt })) }));
}
