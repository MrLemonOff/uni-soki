const CURVE = "P-256";
const SIGN = { name: "ECDSA", hash: "SHA-256" };
const text = new TextEncoder();
const plain = new TextDecoder();

export const b64 = (data) => {
  const bytes = new Uint8Array(data);
  let out = "";
  for (let i = 0; i < bytes.length; i += 32768) out += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return btoa(out);
};
export const unb64 = (value) => Uint8Array.from(atob(value), (c) => c.charCodeAt(0));

export async function deviceKey() {
  const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: CURVE }, false, ["sign", "verify"]);
  return { private: pair.privateKey, pub: b64(await crypto.subtle.exportKey("raw", pair.publicKey)) };
}

const publicKey = (raw) => crypto.subtle.importKey("raw", unb64(raw), { name: "ECDSA", namedCurve: CURVE }, false, ["verify"]);

export async function hello() {
  const pair = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: CURVE }, false, ["deriveBits"]);
  return { private: pair.privateKey, e: b64(await crypto.subtle.exportKey("raw", pair.publicKey)), n: b64(crypto.getRandomValues(new Uint8Array(16))) };
}

export async function channel(mine, theirs) {
  const other = await crypto.subtle.importKey("raw", unb64(theirs.e), { name: "ECDH", namedCurve: CURVE }, false, []);
  const shared = await crypto.subtle.deriveBits({ name: "ECDH", public: other }, mine.private, 256);
  const base = await crypto.subtle.importKey("raw", shared, "HKDF", false, ["deriveKey"]);
  const transcript = [`${mine.e}.${mine.n}`, `${theirs.e}.${theirs.n}`].sort().join("|");
  const key = (sender) =>
    crypto.subtle.deriveKey({ name: "HKDF", hash: "SHA-256", salt: text.encode(transcript), info: text.encode(`soki-near:${sender}`) }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  const [out, back] = await Promise.all([key(mine.e), key(theirs.e)]);
  const nonce = (count) => {
    const iv = new Uint8Array(12);
    new DataView(iv.buffer).setUint32(8, count);
    return iv;
  };
  let sent = 0;
  let got = 0;
  return {
    transcript,
    async seal(value) {
      const iv = nonce(sent);
      sent += 1;
      return b64(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, out, text.encode(JSON.stringify(value))));
    },
    async open(line) {
      const value = await crypto.subtle.decrypt({ name: "AES-GCM", iv: nonce(got) }, back, unb64(line));
      got += 1;
      return JSON.parse(plain.decode(value));
    },
  };
}

export async function identify(device, mine, chan, me) {
  const sig = await crypto.subtle.sign(SIGN, device.private, text.encode(`${chan.transcript}|${mine.e}`));
  return { t: "me", card: me.card, sig: me.sig, proof: b64(sig) };
}

export async function verify(message, theirs, chan, server) {
  const issuer = await crypto.subtle.importKey("jwk", server, { name: "ECDSA", namedCurve: CURVE }, false, ["verify"]);
  if (!(await crypto.subtle.verify(SIGN, issuer, unb64(message.sig), text.encode(message.card)))) return null;
  const card = JSON.parse(message.card);
  if (card.exp < Date.now()) return null;
  const key = await publicKey(card.pub);
  const proven = await crypto.subtle.verify(SIGN, key, unb64(message.proof), text.encode(`${chan.transcript}|${theirs.e}`));
  return proven ? card : null;
}
