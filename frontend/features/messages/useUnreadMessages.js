"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useI18n } from "../../i18n/I18nProvider";
import { getJSON } from "../../lib/api";
import { UNREAD_EVENT, plainPreview } from "./msgUtils";
import { showNotification } from "../../lib/notify";
import { getLive } from "../../live/live";

const POLL_MS = 30_000;

export default function useUnreadMessages() {
  const { t } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const [count, setCount] = useState(0);
  const seen = useRef(null);
  const where = useRef(pathname);
  const tRef = useRef(t);

  useEffect(() => {
    where.current = pathname;
  }, [pathname]);

  useEffect(() => {
    tRef.current = t;
  }, [t]);

  useEffect(() => {
    let alive = true;
    let timer = null;
    let inflight = false;
    const load = async () => {
      if (inflight) return;
      inflight = true;
      const res = await getJSON("/api/messages/unread");
      inflight = false;
      if (!alive || !res.ok) return;
      setCount(res.count + (res.requests ?? 0));
      if (seen.current === null) {
        seen.current = new Map(res.items.map((i) => [i.id, i.seq]));
        return;
      }
      for (const it of res.items) {
        const prev = seen.current.get(it.id) ?? 0;
        if (it.seq <= prev) continue;
        seen.current.set(it.id, it.seq);
        const viewing = where.current === `/messages/${it.id}` && document.visibilityState === "visible";
        if (viewing) continue;
        const tr = tRef.current;
        const text = (/^(https?:\/\/|\/[a-z])\S*$/.test(String(it.text ?? "").trim()) ? tr("embed.preview") : plainPreview(it.text)) || (it.image ? tr("messages.notifPhoto") : "");
        showNotification({ id: `msg-${it.id}`, seq: it.seq, title: it.title || tr("messages.title"), body: it.group && it.by ? `${it.by}: ${text}` : text, href: `/messages/${it.id}` }, (href) => router.push(href));
      }
    };
    const loop = () => {
      timer = setTimeout(async () => {
        await load();
        if (alive) loop();
      }, POLL_MS);
    };
    load();
    loop();
    const onEvent = () => load();
    let soon = null;
    const offLive = getLive().on("msg", (m) => {
      if (m.d.room || m.d.why !== "message") return;
      clearTimeout(soon);
      soon = setTimeout(load, 350);
    });
    const offFriends = getLive().on("friends", load);
    const onVis = () => document.visibilityState === "visible" && load();
    window.addEventListener(UNREAD_EVENT, onEvent);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      alive = false;
      clearTimeout(timer);
      clearTimeout(soon);
      offLive();
      offFriends();
      window.removeEventListener(UNREAD_EVENT, onEvent);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [router]);

  return count;
}
