import { createHash, randomBytes } from "node:crypto";
import { mutate, readAll } from "../db/jsonStore.js";
import { SESSION_DAYS } from "../config.js";

const SESSIONS = "sessions";

const hashToken = (token) => createHash("sha256").update(String(token)).digest("hex");
const alive = (s, now = Date.now()) => new Date(s.expiresAt).getTime() > now;

export async function createSession(userId, meta = {}) {
  const token = randomBytes(32).toString("base64url");
  const now = Date.now();
  const session = {
    id: randomBytes(8).toString("hex"),
    tokenHash: hashToken(token),
    userId,
    createdAt: new Date(now).toISOString(),
    expiresAt: new Date(now + SESSION_DAYS * 86400000).toISOString(),
    userAgent: String(meta.userAgent ?? "").slice(0, 300),
  };

  await mutate(SESSIONS, (rows) => ({
    rows: [...rows.filter((s) => alive(s, now)), session],
  }));

  return { token, expiresAt: session.expiresAt };
}

export async function getSession(token) {
  if (!token) return null;
  const hash = hashToken(token);
  const rows = await readAll(SESSIONS);
  const session = rows.find((s) => s.tokenHash === hash);
  return session && alive(session) ? session : null;
}

export async function listSessions(userId, currentToken) {
  const current = currentToken ? hashToken(currentToken) : null;
  const rows = await readAll(SESSIONS);
  return rows
    .filter((s) => s.userId === userId && alive(s))
    .map((s) => ({
      id: s.id,
      createdAt: s.createdAt,
      userAgent: s.userAgent,
      current: s.tokenHash === current,
    }))
    .sort((a, b) => Number(b.current) - Number(a.current) || b.createdAt.localeCompare(a.createdAt));
}

export async function deleteSession(token) {
  if (!token) return;
  const hash = hashToken(token);
  await mutate(SESSIONS, (rows) => ({ rows: rows.filter((s) => s.tokenHash !== hash) }));
}

export async function deleteSessionById(userId, id) {
  await mutate(SESSIONS, (rows) => ({ rows: rows.filter((s) => !(s.userId === userId && s.id === id)) }));
}

export async function deleteUserSessions(userId, { exceptToken } = {}) {
  const keep = exceptToken ? hashToken(exceptToken) : null;
  await mutate(SESSIONS, (rows) => ({
    rows: rows.filter((s) => s.userId !== userId || s.tokenHash === keep),
  }));
}
