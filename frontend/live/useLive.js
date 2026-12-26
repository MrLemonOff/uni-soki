"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import { getLive } from "./live";

const none = [];

export function useLiveEvent(type, fn) {
  const latest = useRef(fn);
  latest.current = fn;
  useEffect(() => getLive().on(type, (msg) => latest.current(msg)), [type]);
}

export function useLiveOnline() {
  return useSyncExternalStore(
    useCallback((fn) => getLive().watch(fn), []),
    () => getLive().isOnline(),
    () => false,
  );
}

export function usePeers(id) {
  const subscribe = useCallback(
    (fn) => (id ? getLive().subscribe(id, fn) : () => {}),
    [id],
  );
  return useSyncExternalStore(
    subscribe,
    () => (id && getLive().channel(id)?.list) || none,
    () => none,
  );
}

export function useChannel(id, state) {
  const first = useRef(state);
  first.current = state;
  useEffect(() => (id ? getLive().join(id, first.current ?? {}) : undefined), [id]);
  const key = JSON.stringify(state ?? {});
  useEffect(() => {
    if (id) getLive().setState(id, JSON.parse(key));
  }, [id, key]);
  return usePeers(id);
}
