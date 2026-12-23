"use client";

import { inApp } from "./native";

const DATA = "soki-data";
const FILES = "soki-files";
const SHELL = "/offline";
const MANIFEST = "/offline-data/manifest";
export const CHANGED = "soki-offline-change";

export const supported = () => typeof window !== "undefined" && inApp() && "serviceWorker" in navigator && "caches" in window;

export async function purgeWeb() {
  if (typeof window === "undefined" || inApp()) return;
  try {
    localStorage.removeItem("soki_offline_queue");
    if ("serviceWorker" in navigator && localStorage.getItem("soki_push") !== "1") for (const reg of await navigator.serviceWorker.getRegistrations()) await reg.unregister();
    if ("caches" in window) for (const name of [DATA, FILES]) await caches.delete(name);
  } catch {}
}
export const framed = () => typeof window !== "undefined" && window.top !== window;

export const itemPath = (id) => {
  const [kind, a, b] = id.split("/");
  return kind === "lesson" ? `/courses/${a}/${b}` : "/offline?p=/challenges";
};

export function pathItem(path) {
  const [, root, a, b] = path.split("/");
  if (root === "courses" && b) return `lesson/${a}/${b}`;
  if (root === "challenges") return "tool/quiz";
  return null;
}

const empty = () => ({ shell: null, items: {}, sizes: {} });

const dataKey = (id) => `/offline-data/${id}`;
const blank = { opened: false, done: false, completedAt: null, best: null, parts: {}, sections: [], exercises: {} };

const putData = (cache, id, value) => cache.put(dataKey(id), new Response(JSON.stringify(value), { headers: { "content-type": "application/json" } }));

export async function keepEntry(id, entry) {
  if (!supported()) return;
  const saved = await readItem(id);
  if (saved?.view) await putData(await caches.open(DATA), id, { ...saved, view: { ...saved.view, entry } });
}

export async function readManifest() {
  if (!supported()) return empty();
  const cache = await caches.open(DATA);
  const res = await cache.match(MANIFEST);
  return res ? res.json() : empty();
}

async function writeManifest(manifest) {
  const cache = await caches.open(DATA);
  await cache.put(MANIFEST, new Response(JSON.stringify(manifest), { headers: { "content-type": "application/json" } }));
  window.dispatchEvent(new Event(CHANGED));
}

let queue = Promise.resolve();
const locked = (fn) => {
  const run = queue.then(fn);
  queue = run.catch(() => {});
  return run;
};

export async function readItem(id) {
  if (!supported()) return null;
  const cache = await caches.open(DATA);
  const res = await cache.match(dataKey(id));
  return res ? res.json() : null;
}

export const sharedBytes = (manifest) => totalBytes(manifest) - Object.values(manifest.items).reduce((n, i) => n + i.dataBytes, 0);

export function totalBytes(manifest) {
  const urls = new Set([...(manifest.shell?.files ?? []), ...Object.values(manifest.items).flatMap((i) => i.files)]);
  let sum = 0;
  for (const url of urls) sum += manifest.sizes[url] ?? 0;
  return sum + Object.values(manifest.items).reduce((n, i) => n + i.dataBytes, 0);
}

async function addFiles(manifest, urls) {
  const cache = await caches.open(FILES);
  const added = [];
  const list = [...new Set(urls)];
  for (let i = 0; i < list.length; i += 6) {
    await Promise.all(
      list.slice(i, i + 6).map(async (url) => {
        if (manifest.sizes[url] != null && (await cache.match(url, { ignoreVary: true }))) return added.push(url);
        const res = await fetch(url);
        if (!res.ok) return null;
        const blob = await res.blob();
        await cache.put(url, new Response(blob, { headers: res.headers }));
        manifest.sizes[url] = blob.size;
        return added.push(url);
      }),
    );
  }
  return added;
}

async function prune(manifest) {
  const used = new Set([...(manifest.shell?.files ?? []), ...Object.values(manifest.items).flatMap((i) => i.files)]);
  const cache = await caches.open(FILES);
  for (const url of Object.keys(manifest.sizes)) {
    if (used.has(url)) continue;
    await cache.delete(url, { ignoreVary: true });
    delete manifest.sizes[url];
  }
}

const relative = (url) => {
  try {
    const u = new URL(url, location.href);
    return u.origin === location.origin ? u.pathname + u.search : null;
  } catch {
    return null;
  }
};

const wanted = (url) => Boolean(url) && /^\/(_next\/static\/|brand\/|subjects\/|icon|apple-icon)/.test(url);

function fontUrls(doc) {
  const out = [];
  for (const sheet of doc.styleSheets) {
    let rules;
    try {
      rules = sheet.cssRules;
    } catch {
      continue;
    }
    for (const rule of rules) {
      const src = rule.style?.getPropertyValue("src");
      const match = src?.match(/url\(["']?([^"')]+\.woff2[^"')]*)["']?\)/);
      if (match) out.push(relative(new URL(match[1], sheet.href ?? location.href)));
    }
  }
  return out;
}

function collect(query) {
  return new Promise((resolve, reject) => {
    const frame = document.createElement("iframe");
    frame.setAttribute("aria-hidden", "true");
    frame.tabIndex = -1;
    frame.style.cssText = "position:fixed;inset-inline-start:-2000px;top:0;width:360px;height:640px;border:0;visibility:hidden";
    const done = (fn, value) => {
      clearTimeout(timer);
      window.removeEventListener("message", onMessage);
      fn(value);
      frame.remove();
    };
    const onMessage = (event) => {
      if (event.source !== frame.contentWindow || event.data?.type !== "soki-prepared") return;
      if (!event.data.ok) return done(reject, new Error("prepare"));
      const doc = frame.contentDocument;
      const urls = [
        ...frame.contentWindow.performance.getEntriesByType("resource").map((e) => e.name),
        ...[...doc.querySelectorAll("script[src]")].map((n) => n.src),
        ...[...doc.querySelectorAll('link[rel="stylesheet"],link[rel="preload"],link[rel="modulepreload"],link[rel="icon"]')].map((n) => n.href),
      ].map(relative);
      done(resolve, [...new Set([...urls, ...fontUrls(doc)])].filter(wanted));
    };
    const timer = setTimeout(() => done(reject, new Error("timeout")), 90000);
    window.addEventListener("message", onMessage);
    frame.src = `${SHELL}?${query}`;
    document.body.appendChild(frame);
  });
}

const getItem = async (id) => {
  const res = await fetch(`/api/offline?item=${encodeURIComponent(id)}`, { cache: "no-store" });
  if (!res.ok) throw new Error("item");
  return (await res.json()).item;
};

export function register() {
  if (!supported()) return Promise.resolve(null);
  return navigator.serviceWorker.register("/sw.js").catch(() => null);
}

async function signature() {
  const res = await fetch("/api/offline?version", { cache: "no-store" });
  if (!res.ok) throw new Error("version");
  const { version, user } = await res.json();
  const html = document.documentElement;
  return { version, key: [user, version, html.lang, html.dataset.theme, html.dataset.palette].join("|") };
}

const reader = async (kind, ids) => {
  if (kind === "tool") return null;
  const decks = [];
  if (kind === "lesson") for (const id of ids) decks.push((await readItem(id))?.view.lesson.animation);
  const list = [...new Set(decks.filter(Boolean))];
  return collect(`prepare=${kind}${list.length ? `&decks=${list.join(",")}` : ""}`);
};

async function rebuild(manifest) {
  const kinds = new Map();
  for (const id of Object.keys(manifest.items)) {
    const kind = id.split("/")[0];
    if (!kinds.has(kind)) kinds.set(kind, []);
    kinds.get(kind).push(id);
  }
  for (const [kind, ids] of kinds) {
    const shared = await reader(kind, ids);
    for (const id of ids) {
      const files = shared ?? (await collect(`prepare=tool&tool=${id.split("/")[1]}`));
      for (const url of files) delete manifest.sizes[url];
      const own = manifest.items[id].files.filter((url) => !url.startsWith("/_next/"));
      manifest.items[id].files = [...new Set([...(await addFiles(manifest, files)), ...own])];
    }
  }
}

export function ensureShell() {
  return locked(async () => {
    const { version, key } = await signature();
    const manifest = await readManifest();
    if (manifest.shell?.signature === key) return;
    await register();
    await navigator.serviceWorker.ready;
    const page = await fetch(SHELL, { cache: "no-store" });
    if (!page.ok || new URL(page.url).pathname !== SHELL) throw new Error("shell");
    const blob = await page.blob();
    const files = await collect("prepare=shell");
    for (const url of files) delete manifest.sizes[url];
    const saved = await addFiles(manifest, files);
    const cache = await caches.open(FILES);
    await cache.put(SHELL, new Response(blob, { headers: { "content-type": "text/html; charset=utf-8" } }));
    manifest.sizes[SHELL] = blob.size;
    const stale = manifest.version && manifest.version !== version;
    manifest.shell = { signature: key, files: [...saved, SHELL] };
    manifest.version = version;
    if (stale) await rebuild(manifest);
    await prune(manifest);
    await writeManifest(manifest);
  });
}

export function download(ids, onStep) {
  return ensureShell().then(() =>
    locked(async () => {
      const items = [];
      for (const id of ids) items.push({ id, ...(await getItem(id)) });
      const manifest = await readManifest();
      const byKind = new Map();
      for (const item of items) {
        const kind = item.id.split("/")[0];
        if (!byKind.has(kind)) byKind.set(kind, []);
        byKind.get(kind).push(item);
      }
      const data = await caches.open(DATA);
      let count = 0;
      for (const [kind, group] of byKind) {
        const readers = new Map();
        if (kind === "tool") for (const item of group) readers.set(item.id, await collect(`prepare=tool&tool=${item.id.split("/")[1]}`));
        else {
          const decks = [...new Set(group.map((i) => i.data.view?.lesson.animation).filter((d) => typeof d === "string" && d))];
          const files = await collect(`prepare=${kind}${decks.length ? `&decks=${decks.join(",")}` : ""}`);
          for (const item of group) readers.set(item.id, files);
        }
        for (const item of group) {
          const files = await addFiles(manifest, [...readers.get(item.id), ...item.files.map((f) => f.url), ...(item.shared ?? []).map((f) => f.url)]);
          const text = JSON.stringify(item.data);
          await putData(data, item.id, item.data);
          manifest.items[item.id] = { title: item.title, group: item.group, files, dataBytes: new Blob([text]).size, savedAt: new Date().toISOString() };
          await writeManifest(manifest);
          onStep?.(++count, items.length);
        }
      }
    }),
  );
}

export function remove(ids) {
  return locked(async () => {
    const manifest = await readManifest();
    const data = await caches.open(DATA);
    for (const id of ids) {
      delete manifest.items[id];
      await data.delete(dataKey(id));
    }
    await prune(manifest);
    await writeManifest(manifest);
  });
}

export function forgetAccount() {
  if (!supported()) return Promise.resolve();
  return locked(async () => {
    const manifest = await readManifest();
    manifest.shell = null;
    const files = await caches.open(FILES);
    await files.delete(SHELL, { ignoreVary: true });
    delete manifest.sizes[SHELL];
    const data = await caches.open(DATA);
    for (const id of Object.keys(manifest.items)) {
      const saved = await readItem(id);
      if (saved?.study) {
        delete manifest.items[id];
        await data.delete(dataKey(id));
      } else if (saved?.view) await putData(data, id, { ...saved, view: { ...saved.view, entry: { ...blank }, stats: undefined } });
    }
    await writeManifest(manifest);
  });
}

export const formatSize = (bytes, locale) => {
  const [value, unit] = bytes >= 1048576 ? [bytes / 1048576, "megabyte"] : [Math.max(1, bytes / 1024), "kilobyte"];
  return new Intl.NumberFormat(locale, { style: "unit", unit, maximumFractionDigits: unit === "megabyte" ? 1 : 0 }).format(value);
};
