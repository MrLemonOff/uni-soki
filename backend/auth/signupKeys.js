import { randomInt, randomUUID } from "node:crypto";
import { mutate, readAll } from "../db/jsonStore.js";

const STORE = "signupKeys";
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const KEY_RE = /^SOKI(-[A-HJ-NP-Z2-9]{5}){3}$/;
export const MAX_BATCH = 50;

const block = () => Array.from({ length: 5 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

export const cleanKey = (value) => String(value ?? "").toUpperCase().replace(/[^A-Z0-9-]/g, "");

export function createKeys(count, adminName) {
  const now = new Date().toISOString();
  const fresh = Array.from({ length: Math.min(MAX_BATCH, Math.max(1, Math.trunc(count) || 1)) }, () => ({
    id: randomUUID(),
    key: `SOKI-${block()}-${block()}-${block()}`,
    createdAt: now,
    createdBy: adminName,
    usedAt: null,
    usedBy: null,
  }));
  return mutate(STORE, (rows) => ({ rows: [...rows, ...fresh], result: fresh }));
}

export async function listKeys() {
  const rows = await readAll(STORE);
  return rows.slice().sort((a, b) => Number(Boolean(a.usedAt)) - Number(Boolean(b.usedAt)) || b.createdAt.localeCompare(a.createdAt));
}

export function claimKey(key) {
  return mutate(STORE, (rows) => {
    const found = rows.find((r) => r.key === key && !r.usedAt);
    if (!found) return { rows: null, result: null };
    const usedAt = new Date().toISOString();
    return { rows: rows.map((r) => (r.id === found.id ? { ...r, usedAt } : r)), result: found.id };
  });
}

export function settleKey(id, username, userId = null) {
  return mutate(STORE, (rows) => ({
    rows: rows.map((r) => (r.id === id ? { ...r, usedAt: username ? r.usedAt : null, usedBy: username || null, userId } : r)),
    result: true,
  }));
}

export function removeKey(id) {
  return mutate(STORE, (rows) => {
    const found = rows.find((r) => r.id === id && !r.usedAt);
    return { rows: found ? rows.filter((r) => r.id !== id) : null, result: Boolean(found) };
  });
}
