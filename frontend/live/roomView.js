"use client";

import { useSyncExternalStore } from "react";

const own = () => (window.__sokiRoom ??= { view: null, marks: [], subs: new Set(), onPath: null, onQuote: null });
const EMPTY = [];

const framed = () => typeof window !== "undefined" && window.parent !== window;

export function roomStore() {
  if (typeof window === "undefined") return null;
  if (framed()) {
    try {
      if (window.parent.__sokiRoom) return window.parent.__sokiRoom;
    } catch {}
  }
  return own();
}

const tell = (store) => {
  for (const fn of [...store.subs]) {
    try {
      fn();
    } catch {
      store.subs.delete(fn);
    }
  }
};

export function setRoomView(view) {
  const store = own();
  if (JSON.stringify(store.view) === JSON.stringify(view)) return;
  store.view = view;
  tell(store);
}

export function setRoomMarks(marks) {
  const store = own();
  if (store.marks === marks) return;
  store.marks = marks;
  tell(store);
}

const subscribe = (fn) => {
  const store = roomStore();
  store.subs.add(fn);
  const drop = () => store.subs.delete(fn);
  window.addEventListener("pagehide", drop);
  return () => {
    drop();
    window.removeEventListener("pagehide", drop);
  };
};

export const useRoomView = () =>
  useSyncExternalStore(
    subscribe,
    () => (framed() ? roomStore().view : null),
    () => null,
  );

export const useRoomMarks = () =>
  useSyncExternalStore(
    subscribe,
    () => (framed() ? roomStore().marks : EMPTY),
    () => EMPTY,
  );
