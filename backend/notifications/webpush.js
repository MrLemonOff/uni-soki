import { promises as fs } from "node:fs";
import path from "node:path";
import { createCipheriv, createECDH, createPrivateKey, generateKeyPairSync, hkdfSync, randomBytes, sign } from "node:crypto";
import { mutate, readAll } from "../db/jsonStore.js";
import { ring } from "./bell.js";

const STORE = "pushSubs";
const FILE = path.join(process.cwd(), "data", "vapid.json");
const PER_USER = 10;
const HOSTS = /^(fcm\.googleapis\.com|android\.googleapis\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*notify\.windows\.com|([a-z0-9-]+\.)*push\.apple\.com)$/;

const b64 = (value) => Buffer.from(value).toString("base64url");
const raw = (value) => Buffer.from(String(value ?? ""), "base64url");

async function keys() {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch (err) {
    if (err.code !== "ENOENT") throw err;
  }
  const jwk = generateKeyPairSync("ec", { namedCurve: "prime256v1" }).privateKey.export({ format: "jwk" });
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  try {
    await fs.writeFile(FILE, JSON.stringify(jwk), { flag: "wx", mode: 0o600 });
  } catch (err) {
    if (err.code !== "EEXIST") throw err;
  }
  return JSON.parse(await fs.readFile(FILE, "utf8"));
}

const publicBytes = (jwk) => Buffer.concat([Buffer.from([4]), raw(jwk.x), raw(jwk.y)]);

export const publicKey = async () => b64(publicBytes(await keys()));

export function validEndpoint(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.port && HOSTS.test(url.hostname) && String(value).length <= 1000;
  } catch {
    return false;
  }
}

export function encrypt(sub, payload) {
  const client = raw(sub.p256dh);
  const ecdh = createECDH("prime256v1");
  const server = ecdh.generateKeys();
  const salt = randomBytes(16);
  const ikm = Buffer.from(hkdfSync("sha256", ecdh.computeSecret(client), raw(sub.auth), Buffer.concat([Buffer.from("WebPush: info\0"), client, server]), 32));
  const key = Buffer.from(hkdfSync("sha256", ikm, salt, "Content-Encoding: aes128gcm\0", 16));
  const nonce = Buffer.from(hkdfSync("sha256", ikm, salt, "Content-Encoding: nonce\0", 12));
  const cipher = createCipheriv("aes-128-gcm", key, nonce);
  const body = Buffer.concat([cipher.update(Buffer.concat([Buffer.from(payload), Buffer.from([2])])), cipher.final(), cipher.getAuthTag()]);
  const size = Buffer.alloc(4);
  size.writeUInt32BE(4096);
  return Buffer.concat([salt, size, Buffer.from([server.length]), server, body]);
}

async function authorization(endpoint) {
  const jwk = await keys();
  const subject = /^https:/.test(process.env.SITE_URL ?? "") ? process.env.SITE_URL : "mailto:notifications@soki.app";
  const data = `${b64(JSON.stringify({ typ: "JWT", alg: "ES256" }))}.${b64(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: subject }))}`;
  const signature = sign("sha256", Buffer.from(data), { key: createPrivateKey({ key: jwk, format: "jwk" }), dsaEncoding: "ieee-p1363" });
  return `vapid t=${data}.${b64(signature)}, k=${b64(publicBytes(jwk))}`;
}

export function subscribe(userId, sessionId, sub = {}) {
  const endpoint = String(sub.endpoint ?? "");
  const p256dh = String(sub.keys?.p256dh ?? "");
  const auth = String(sub.keys?.auth ?? "");
  if (!validEndpoint(endpoint) || raw(p256dh).length !== 65 || raw(auth).length !== 16) return Promise.resolve(false);
  return mutate(STORE, (rows) => {
    const others = rows.filter((r) => r.endpoint !== endpoint);
    const mine = others.filter((r) => r.userId === userId).slice(-(PER_USER - 1));
    return { rows: [...others.filter((r) => r.userId !== userId), ...mine, { userId, sessionId, endpoint, p256dh, auth, at: new Date().toISOString() }], result: true };
  });
}

export function unsubscribe(userId, endpoint) {
  return mutate(STORE, (rows) => {
    const next = rows.filter((r) => !(r.userId === userId && r.endpoint === endpoint));
    return { rows: next.length === rows.length ? null : next, result: true };
  });
}

export function deleteUserPush(userId) {
  return mutate(STORE, (rows) => {
    const next = rows.filter((r) => r.userId !== userId);
    return { rows: next.length === rows.length ? null : next, result: true };
  });
}

async function liveSubs() {
  const [subs, sessions] = await Promise.all([readAll(STORE), readAll("sessions")]);
  const now = new Date().toISOString();
  const alive = new Set(sessions.filter((s) => s.expiresAt > now).map((s) => s.id));
  return subs.filter((s) => alive.has(s.sessionId));
}

export const subscribedUsers = async () => [...new Set((await liveSubs()).map((s) => s.userId))];

export async function sendPush(userId, message) {
  ring(userId);
  const mine = (await liveSubs()).filter((s) => s.userId === userId);
  const payload = JSON.stringify(message);
  await Promise.all(
    mine.map(async (sub) => {
      try {
        const res = await fetch(sub.endpoint, {
          method: "POST",
          headers: { authorization: await authorization(sub.endpoint), "content-encoding": "aes128gcm", "content-type": "application/octet-stream", ttl: "86400", urgency: "high" },
          body: encrypt(sub, payload),
          redirect: "error",
          signal: AbortSignal.timeout(8000),
        });
        if (res.status === 404 || res.status === 410) await unsubscribe(userId, sub.endpoint);
        else if (!res.ok) console.warn(`[push] ${new URL(sub.endpoint).hostname} answered ${res.status}`);
      } catch (err) {
        console.warn("[push] Send failed:", err?.message ?? "unknown");
      }
    }),
  );
}
