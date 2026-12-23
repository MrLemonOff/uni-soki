"use client";

import { useEffect, useSyncExternalStore } from "react";

let online = true;
let timer = null;
let users = 0;
const listeners = new Set();

const set = (value) => {
  if (value === online) return;
  online = value;
  listeners.forEach((fn) => fn());
};

export async function probe() {
  try {
    const res = await fetch("/api/ping", { cache: "no-store", signal: AbortSignal.timeout(8000) });
    set(res.status < 500);
  } catch {
    set(false);
  }
  return online;
}

const check = () => document.visibilityState === "visible" && probe();

function start() {
  if (users++) return;
  window.addEventListener("online", check);
  window.addEventListener("offline", check);
  document.addEventListener("visibilitychange", check);
  timer = setInterval(check, 15000);
  probe();
}

function stop() {
  if (--users) return;
  window.removeEventListener("online", check);
  window.removeEventListener("offline", check);
  document.removeEventListener("visibilitychange", check);
  clearInterval(timer);
}

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export default function useOnline() {
  useEffect(() => {
    start();
    return stop;
  }, []);
  return useSyncExternalStore(subscribe, () => online, () => true);
}
