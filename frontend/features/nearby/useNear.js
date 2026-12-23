"use client";

import { useEffect, useSyncExternalStore } from "react";
import { framed } from "../offline/store";
import { nearBridge } from "./bridge";
import { EMPTY, initNear, snapshot, subscribe } from "./session";

export function useNearStart(userId) {
  useEffect(() => {
    if (framed()) return;
    if (nearBridge()) document.documentElement.dataset.native = "";
    initNear(userId);
  }, [userId]);
}

export default function useNear() {
  return useSyncExternalStore(subscribe, snapshot, () => EMPTY);
}
