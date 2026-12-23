import { webcrypto } from "node:crypto";
import { mutate, readAll } from "../db/jsonStore";
import { allBlocks } from "../messages/privacy";

async function blockedWith(id) {
  const rows = await allBlocks();
  return rows.flatMap((r) => (r.userId === id ? [r.blockedId] : r.blockedId === id ? [r.userId] : []));
}

const KEYS = "nearbyKey";
const DAYS = 30;
const ALGO = { name: "ECDSA", namedCurve: "P-256" };
const SIGN = { name: "ECDSA", hash: "SHA-256" };
const b64 = (data) => Buffer.from(data).toString("base64");

async function serverKey() {
  const [stored] = await readAll(KEYS);
  if (stored) return stored;
  const pair = await webcrypto.subtle.generateKey(ALGO, true, ["sign", "verify"]);
  const made = { private: await webcrypto.subtle.exportKey("jwk", pair.privateKey), public: await webcrypto.subtle.exportKey("jwk", pair.publicKey) };
  return mutate(KEYS, async (rows) => (rows.length ? { rows, result: rows[0] } : { rows: [made], result: made }));
}

const validPublic = (pub) => typeof pub === "string" && /^[A-Za-z0-9+/]{86,90}=?=?$/.test(pub);

export async function issueCard(user, body) {
  if (!validPublic(body?.pub)) return null;
  const keys = await serverKey();
  const signer = await webcrypto.subtle.importKey("jwk", keys.private, ALGO, false, ["sign"]);
  const card = JSON.stringify({ uid: user.id, username: user.username, name: user.displayName, avatar: user.avatar ?? null, pub: body.pub, exp: Date.now() + DAYS * 86400000 });
  const sig = b64(await webcrypto.subtle.sign(SIGN, signer, new TextEncoder().encode(card)));
  return { card, sig, server: keys.public, blocked: await blockedWith(user.id) };
}
