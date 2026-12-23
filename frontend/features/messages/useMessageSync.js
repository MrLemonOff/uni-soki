"use client";

import { useEffect } from "react";
import { postJSON } from "../../lib/api";
import { framed } from "../offline/store";
import * as local from "./local";
import { UNREAD_EVENT } from "./msgUtils";

const EVERY = 30_000;

let running = null;

async function pull() {
  const device = local.deviceId();
  if (!device) return false;
  const res = await postJSON("/api/messages/sync", { device, cursors: await local.cursors() });
  if (!res.ok) return false;
  await local.saveList(res.conversations);
  let advanced = false;
  for (const change of res.changes) {
    try {
      await local.trim(change.id, change.floor);
      await local.saveMessages(change.id, change.messages);
      await local.saveThread(change.id, { cursor: change.rev, conversation: change.conversation, people: res.people });
      advanced = true;
    } catch {}
  }
  return advanced;
}

export function syncMessages() {
  running ??= pull()
    .then((advanced) => advanced && pull())
    .catch(() => {})
    .finally(() => (running = null));
  return running;
}

export default function useMessageSync(userId, online) {
  local.bindStore(userId);

  useEffect(() => {
    if (!online || framed()) return undefined;
    let soon = null;
    const later = () => {
      clearTimeout(soon);
      soon = setTimeout(syncMessages, 2000);
    };
    const timer = setInterval(() => document.visibilityState === "visible" && syncMessages(), EVERY);
    later();
    window.addEventListener(UNREAD_EVENT, later);
    return () => {
      clearInterval(timer);
      clearTimeout(soon);
      window.removeEventListener(UNREAD_EVENT, later);
    };
  }, [userId, online]);
}
