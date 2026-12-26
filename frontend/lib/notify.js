"use client";

import { deleteJSON, getJSON, postJSON } from "./api";

const KEY = "soki_push";

const bridge = () => (typeof window !== "undefined" && window.SokiNotify && window.__sokiNotifyKey ? window.SokiNotify : null);

const desktop = () => Boolean(window.__TAURI_INTERNALS__);

const canPush = () => !bridge() && !desktop() && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

export const notifySupported = () => typeof window !== "undefined" && (Boolean(bridge()) || "Notification" in window);

function store(value) {
  try {
    localStorage.setItem(KEY, value);
  } catch {}
}

export function notifyEnabled() {
  try {
    if (localStorage.getItem(KEY) !== "1") return false;
    if (bridge()) return bridge().allowed(window.__sokiNotifyKey);
    return Notification.permission === "granted";
  } catch {
    return false;
  }
}

const bytes = (value) => Uint8Array.from(atob(value.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

async function subscribe() {
  const reg = await navigator.serviceWorker.register("/sw.js");
  await navigator.serviceWorker.ready;
  const res = await getJSON("/api/notifications/push");
  if (!res.ok) return;
  const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(res.key) }));
  await postJSON("/api/notifications/push", { subscription: sub.toJSON() });
}

export async function refreshNotify() {
  if (!notifyEnabled() || !canPush()) return;
  try {
    await subscribe();
  } catch {}
}

export async function startNotify() {
  try {
    if ((bridge() || desktop()) && localStorage.getItem(KEY) === null) return await enableNotify();
    if (bridge() && notifyEnabled()) return bridge().enable(window.__sokiNotifyKey);
  } catch {}
  return refreshNotify();
}

export async function enableNotify() {
  if (bridge()) {
    store("1");
    bridge().enable(window.__sokiNotifyKey);
    return "ok";
  }
  if (!("Notification" in window)) return "unsupported";
  if ((await Notification.requestPermission()) !== "granted") return "denied";
  store("1");
  await refreshNotify();
  return "ok";
}

export async function disableNotify() {
  store("0");
  if (bridge()) return bridge().disable(window.__sokiNotifyKey);
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    const sub = await reg?.pushManager?.getSubscription();
    if (!sub) return;
    await deleteJSON("/api/notifications/push", { endpoint: sub.endpoint });
    await sub.unsubscribe();
  } catch {}
}

export async function showNotification({ id, seq, title, body, href }, open) {
  if (!notifyEnabled()) return;
  if (bridge()) return bridge().show(window.__sokiNotifyKey, seq ? `${id}-${seq}` : id, title, body, href);
  try {
    const reg = desktop() ? null : await navigator.serviceWorker?.getRegistration();
    if (await reg?.pushManager?.getSubscription()) return;
    if (reg?.showNotification) return reg.showNotification(title, { body, icon: "/icon.png", tag: id, data: { href } });
    const note = new Notification(title, { body, icon: "/icon.png", tag: id });
    note.onclick = () => {
      window.focus();
      open(href);
    };
  } catch {}
}
