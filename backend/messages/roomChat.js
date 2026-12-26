import { randomUUID } from "node:crypto";
import { mutate, readAll } from "../db/jsonStore.js";
import { addSystem, eraseConversation } from "./messages.js";

const CONVS = "conversations";
const stateAt = (seq) => ({ readSeq: seq, unread: 0, muted: true, archived: false, hidden: false, clearedSeq: 0, fromSeq: 0, joinedAt: new Date().toISOString() });

export async function createRoomConversation(roomId, user, name) {
  const now = new Date().toISOString();
  const conv = { id: randomUUID(), kind: "group", room: roomId, pair: null, name, ownerId: user.id, members: [user.id], createdBy: user.id, createdAt: now, lastAt: now, lastSeq: 0, last: null, state: { [user.id]: stateAt(0) } };
  await mutate(CONVS, (rows) => ({ rows: [...rows, conv], result: true }));
  return conv.id;
}

export async function addRoomMember(convId, user) {
  const added = await mutate(CONVS, (rows) => {
    const c = rows.find((r) => r.id === convId);
    if (!c || (c.members.includes(user.id) && c.state[user.id])) return { rows: null, result: false };
    const next = { ...c, members: [...new Set([...c.members, user.id])], state: { ...c.state, [user.id]: stateAt(c.lastSeq) } };
    return { rows: rows.map((r) => (r.id === convId ? next : r)), result: true };
  });
  if (added) await addSystem(convId, user.id, { type: "joined", targetIds: [] }).catch(() => {});
}

export async function removeRoomMember(convId, userId) {
  await mutate(CONVS, (rows) => {
    const c = rows.find((r) => r.id === convId);
    if (!c || !c.state[userId]) return { rows: null, result: false };
    const state = { ...c.state };
    delete state[userId];
    return { rows: rows.map((r) => (r.id === convId ? { ...c, state, members: c.members.filter((m) => m !== userId) } : r)), result: true };
  });
}

export async function dropRoomConversation(convId) {
  if ((await readAll(CONVS)).some((c) => c.id === convId && c.room)) await eraseConversation(convId);
}
