"use client";

import { useSyncExternalStore } from "react";

const marked = (w) => Boolean(w.SokiNear || w.__TAURI_INTERNALS__);

export function inApp() {
  if (typeof window === "undefined") return false;
  if (/SokiApp\//.test(navigator.userAgent) || marked(window)) return true;
  try {
    return window.top !== window && marked(window.top);
  } catch {
    return false;
  }
}

const none = () => () => {};

export default function useInApp() {
  return useSyncExternalStore(none, inApp, () => false);
}
