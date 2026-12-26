import { randomBytes } from "node:crypto";
import { mutate, readAll } from "../db/jsonStore.js";
import { personOf } from "../social/shared.js";
import { forkConversation, getConversation } from "./store.js";

const STORE = "aishares";
const ID = /^[A-Za-z0-9_-]{16}$/;
const MAX_OWN = 60;
const MAX_MESSAGES = 200;

export async function shareChat(user, convId) {
  const conv = await getConversation(user.id, convId);
  if (!conv) return { error: "notFound", status: 404 };
  const messages = conv.messages.filter((m) => m.text).slice(-MAX_MESSAGES).map((m) => ({ id: m.id, role: m.role, text: String(m.text).slice(0, 40_000) }));
  if (!messages.length) return { error: "empty", status: 400 };
  const id = await mutate(STORE, (rows) => {
    const old = rows.find((r) => r.convId === convId && r.userId === user.id);
    const row = { id: old?.id ?? randomBytes(12).toString("base64url"), convId, userId: user.id, title: conv.conversation.title, lesson: conv.conversation.lesson ?? null, messages, at: new Date().toISOString() };
    const mine = rows.filter((r) => r.userId === user.id && r !== old).slice(-(MAX_OWN - 1));
    return { rows: [...rows.filter((r) => r.userId !== user.id), ...mine, row], result: row.id };
  });
  return { ok: true, id, url: `/soki-ai/s/${id}` };
}

export async function keepShared(user, id) {
  const chat = await sharedChat(id);
  if (!chat) return { error: "notFound", status: 404 };
  return forkConversation(user.id, chat);
}

export async function unshareChat(user, convId) {
  await mutate(STORE, (rows) => ({ rows: rows.filter((r) => !(r.userId === user.id && r.convId === convId)), result: true }));
  return { ok: true };
}

export async function sharedChat(id) {
  if (!ID.test(String(id))) return null;
  const row = (await readAll(STORE)).find((r) => r.id === id);
  if (!row) return null;
  const owner = (await readAll("users")).find((u) => u.id === row.userId && !u.blocked);
  if (!owner) return null;
  return { id: row.id, title: row.title, lesson: row.lesson, messages: row.messages, at: row.at, by: personOf(owner) };
}

export async function deleteUserShares(userId) {
  await mutate(STORE, (rows) => ({ rows: rows.filter((r) => r.userId !== userId), result: true }));
}

export const exportUserShares = async (userId) => (await readAll(STORE)).filter((r) => r.userId === userId).map((r) => ({ link: `/soki-ai/s/${r.id}`, title: r.title, sharedAt: r.at }));
