import { promises as fs } from "node:fs";
import path from "node:path";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { mutate, readAll } from "../db/jsonStore.js";
import { PROVIDERS } from "./providers/models.js";

const STORE = "aiKeys";
const SECRET_FILE = path.join(process.cwd(), "data", "secret.key");
const KEY = /^[\x21-\x7e]{16,400}$/;

async function fileSecret() {
  try {
    return (await fs.readFile(SECRET_FILE, "utf8")).trim();
  } catch (err) {
    if (err.code !== "ENOENT") throw err;
  }
  await fs.mkdir(path.dirname(SECRET_FILE), { recursive: true });
  try {
    await fs.writeFile(SECRET_FILE, randomBytes(32).toString("hex"), { flag: "wx", mode: 0o600 });
  } catch (err) {
    if (err.code !== "EEXIST") throw err;
  }
  return (await fs.readFile(SECRET_FILE, "utf8")).trim();
}

async function secret() {
  const env = String(process.env.SOKI_SECRET ?? "").trim();
  const source = env || (await fileSecret());
  return createHash("sha256").update(`soki-ai-keys:${source}`).digest();
}

const aad = (userId, provider) => Buffer.from(`${userId}:${provider}`);

export function cleanKey(value) {
  const key = String(value ?? "").trim();
  return KEY.test(key) ? key : null;
}

export async function listKeys(userId) {
  const rows = await readAll(STORE);
  return Object.fromEntries(rows.filter((r) => r.userId === userId && PROVIDERS.includes(r.provider)).map((r) => [r.provider, { last4: r.last4, updatedAt: r.updatedAt }]));
}

export async function readKey(userId, provider) {
  const rows = await readAll(STORE);
  const row = rows.find((r) => r.userId === userId && r.provider === provider);
  if (!row) return null;
  try {
    const decipher = createDecipheriv("aes-256-gcm", await secret(), Buffer.from(row.iv, "base64"));
    decipher.setAAD(aad(userId, provider));
    decipher.setAuthTag(Buffer.from(row.tag, "base64"));
    return Buffer.concat([decipher.update(Buffer.from(row.data, "base64")), decipher.final()]).toString("utf8");
  } catch {
    console.warn("[soki-ai] A stored API key could not be decrypted. Was SOKI_SECRET or data/secret.key changed?");
    return null;
  }
}

export async function saveKey(userId, provider, key) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", await secret(), iv);
  cipher.setAAD(aad(userId, provider));
  const data = Buffer.concat([cipher.update(key, "utf8"), cipher.final()]);
  const row = { userId, provider, iv: iv.toString("base64"), tag: cipher.getAuthTag().toString("base64"), data: data.toString("base64"), last4: key.slice(-4), updatedAt: new Date().toISOString() };
  await mutate(STORE, (rows) => ({ rows: [...rows.filter((r) => !(r.userId === userId && r.provider === provider)), row], result: true }));
  return { last4: row.last4, updatedAt: row.updatedAt };
}

export function removeKey(userId, provider) {
  return mutate(STORE, (rows) => {
    const next = rows.filter((r) => !(r.userId === userId && r.provider === provider));
    return { rows: next.length === rows.length ? null : next, result: next.length !== rows.length };
  });
}

export function deleteUserKeys(userId) {
  return mutate(STORE, (rows) => {
    const next = rows.filter((r) => r.userId !== userId);
    return { rows: next.length === rows.length ? null : next, result: true };
  });
}
