"use client";

const DEVICE_KEY = "soki_device";
export const LOCAL_EVENT = "soki-messages-local";

let owner = null;
let opened = null;
const urls = new Map();

export function bindStore(userId) {
  if (owner === userId) return;
  owner = userId;
  opened = null;
  urls.forEach((url) => URL.revokeObjectURL(url));
  urls.clear();
}

export function deviceId() {
  let id = null;
  try {
    id = localStorage.getItem(DEVICE_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(DEVICE_KEY, id);
    }
  } catch {}
  return id;
}

const wait = (request) =>
  new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

function db() {
  if (!owner || typeof indexedDB === "undefined") return Promise.reject(new Error("store"));
  if (!opened) {
    const request = indexedDB.open(`soki-messages-${owner}`, 1);
    request.onupgradeneeded = () => {
      const base = request.result;
      base.createObjectStore("messages", { keyPath: ["conv", "id"] }).createIndex("seq", ["conv", "seq"]);
      base.createObjectStore("threads", { keyPath: "id" });
      base.createObjectStore("images", { keyPath: "url" }).createIndex("conv", "conv");
      base.createObjectStore("meta");
    };
    opened = wait(request);
    opened.catch(() => (opened = null));
  }
  return opened;
}

const store = async (name, mode = "readonly") => (await db()).transaction(name, mode).objectStore(name);
const range = (conv, before = Infinity) => IDBKeyRange.bound([conv, 0], [conv, before], false, true);

async function getMessage(conv, id) {
  return wait((await store("messages")).get([conv, id]));
}

async function getImage(url) {
  return wait((await store("images")).get(url));
}

async function keepImage(conv, url) {
  if (await getImage(url)) return;
  const res = await fetch(url);
  if (res.status === 404) return;
  if (!res.ok) throw new Error("image");
  const blob = await res.blob();
  await wait((await store("images", "readwrite")).put({ url, conv, blob }));
}

async function dropImage(url) {
  await wait((await store("images", "readwrite")).delete(url));
}

const BLOBS = ["image", "file", "voice"];
const blobsOf = (m) => BLOBS.map((k) => m?.[k]).filter((b) => b?.url);

export async function view(message) {
  let out = message;
  for (const key of BLOBS) {
    const item = message[key];
    if (!item?.url) continue;
    const { url } = item;
    if (!urls.has(url)) {
      const saved = await getImage(url).catch(() => null);
      if (saved) urls.set(url, URL.createObjectURL(saved.blob));
    }
    if (urls.has(url)) out = { ...out, [key]: { ...item, url: urls.get(url), source: url } };
  }
  return out;
}

async function merged(conv, incoming) {
  const old = await getMessage(conv, incoming.id);
  if (incoming.deleted) {
    for (const b of blobsOf(old)) await dropImage(b.url);
    return incoming;
  }
  if (incoming.gone) {
    if (!old || old.deleted) return null;
    return { ...old, rev: incoming.rev, reactions: incoming.reactions, editedAt: incoming.editedAt, mine: incoming.mine };
  }
  const next = incoming.hadImage && !incoming.image && old?.image ? { ...incoming, image: old.image } : incoming;
  if (next.replyTo?.gone) {
    const replied = await getMessage(conv, next.replyTo.id);
    if (replied) return { ...next, replyTo: { ...next.replyTo, text: String(replied.body ?? "").slice(0, 140) } };
  }
  return next;
}

export async function saveMessages(conv, list) {
  const out = [];
  for (const incoming of list) {
    const next = await merged(conv, incoming);
    if (!next) continue;
    for (const b of blobsOf(next)) await keepImage(conv, b.url);
    await wait((await store("messages", "readwrite")).put({ ...next, conv }));
    out.push(next);
  }
  return Promise.all(out.map(view));
}

export async function listMessages(conv, { before = Infinity, limit = 40 } = {}) {
  const index = (await store("messages")).index("seq");
  const all = await wait(index.getAll(range(conv, before)));
  return { messages: await Promise.all(all.slice(-limit).map(view)), more: all.length > limit };
}

export async function trim(conv, floor) {
  if (!floor) return;
  const index = (await store("messages")).index("seq");
  const old = await wait(index.getAll(range(conv, floor + 1)));
  for (const m of old) {
    for (const b of blobsOf(m)) await dropImage(b.url);
    await wait((await store("messages", "readwrite")).delete([conv, m.id]));
  }
}

export async function saveThread(id, patch) {
  const target = await store("threads", "readwrite");
  const old = (await wait(target.get(id))) ?? { id, cursor: 0, people: {} };
  await wait((await store("threads", "readwrite")).put({ ...old, ...patch, people: { ...old.people, ...patch.people }, id }));
}

export async function readThread(id) {
  return wait((await store("threads")).get(id));
}

export async function cursors() {
  const all = await wait((await store("threads")).getAll());
  return Object.fromEntries(all.map((t) => [t.id, t.cursor ?? 0]));
}

export async function saveList(list) {
  await wait((await store("meta", "readwrite")).put(list, "list"));
}

export async function readList() {
  return (await wait((await store("meta")).get("list"))) ?? [];
}

export async function fillPreviews(list) {
  return Promise.all(
    list.map(async (c) => {
      if (!c.last?.gone || c.last.text) return c;
      const index = (await store("messages")).index("seq");
      const found = await wait(index.get([c.id, c.last.seq]));
      return found ? { ...c, last: { ...c.last, text: String(found.body ?? "").replace(/\s+/g, " ").slice(0, 120) } } : c;
    }),
  ).catch(() => list);
}

export async function reportCopy(conv, id) {
  const m = await getMessage(conv, id);
  if (!m) return {};
  const saved = m.image ? await getImage(m.image.url) : null;
  if (!saved) return { text: m.body };
  const image = await new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(saved.blob);
  });
  return { text: m.body, image };
}

export async function dropConversation(conv) {
  await trim(conv, Number.MAX_SAFE_INTEGER - 1);
  await wait((await store("threads", "readwrite")).delete(conv));
}

export async function usage() {
  const [messages, images] = await Promise.all([wait((await store("messages")).getAll()), wait((await store("images")).getAll())]);
  return { count: messages.length, bytes: new Blob([JSON.stringify(messages)]).size + images.reduce((n, i) => n + i.blob.size, 0) };
}

export async function wipe() {
  for (const name of ["messages", "images", "threads", "meta"]) await wait((await store(name, "readwrite")).clear());
  window.dispatchEvent(new Event(LOCAL_EVENT));
}

export async function readMeta(key) {
  return wait((await store("meta")).get(key));
}

export async function writeMeta(key, value) {
  await wait((await store("meta", "readwrite")).put(value, key));
}
