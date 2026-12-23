"use client";

import { useEffect, useRef } from "react";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import { enableNotify, showNotification } from "../../lib/notify";

function askPermission() {
  try {
    if (typeof Notification !== "undefined" && Notification.permission === "default") enableNotify().catch(() => {});
  } catch {}
}

function alertDone(id, title, body) {
  if (window.SokiNotify || document.visibilityState === "visible") return;
  showNotification({ id: `cd-${id}`, title, body, href: "/planner" }, () => window.location.assign("/planner"));
}

export default function useCountdowns({ countdowns, now, update }) {
  const { t } = useI18n();
  const toast = useToast();
  const fired = useRef(new Set());

  const edit = (id, fn) => update((d) => ({ ...d, countdowns: d.countdowns.map((c) => (c.id === id ? fn(c) : c)) }));

  useEffect(() => {
    if (!now) return;
    for (const c of countdowns) {
      if (c.kind !== "timer" || !c.endsAt) continue;
      const end = Date.parse(c.endsAt);
      if (end > now) continue;
      const key = `${c.id}:${c.endsAt}`;
      if (fired.current.has(key)) continue;
      fired.current.add(key);
      if (c.notify) {
        toast(t("planner.cd.finished", { name: c.title }));
        alertDone(c.id, c.title, t("planner.cd.finished", { name: c.title }));
      }
      if (c.autoRestart) {
        const cycles = Math.floor((now - end) / (c.duration * 1000)) + 1;
        edit(c.id, (x) => ({ ...x, endsAt: new Date(end + cycles * x.duration * 1000).toISOString(), remaining: null }));
      } else edit(c.id, (x) => ({ ...x, endsAt: null, remaining: 0 }));
    }
  });

  return {
    edit,
    startPause(c) {
      if (c.endsAt) edit(c.id, (x) => ({ ...x, remaining: Math.ceil((Date.parse(x.endsAt) - Date.now()) / 1000), endsAt: null }));
      else {
        const secs = c.remaining > 0 ? c.remaining : c.duration;
        edit(c.id, (x) => ({ ...x, endsAt: new Date(Date.now() + secs * 1000).toISOString(), remaining: null }));
        if (c.notify) askPermission();
      }
    },
    reset(c) {
      edit(c.id, (x) => ({ ...x, endsAt: null, remaining: x.duration }));
    },
    pin(id) {
      update((d) => {
        const c = d.countdowns.find((x) => x.id === id);
        if (!c) return d;
        const flipped = { ...c, pinned: !c.pinned };
        const rest = d.countdowns.filter((x) => x.id !== id);
        return { ...d, countdowns: flipped.pinned ? [flipped, ...rest] : d.countdowns.map((x) => (x.id === id ? flipped : x)) };
      });
    },
    move(fromId, overId) {
      update((d) => {
        const from = d.countdowns.findIndex((c) => c.id === fromId);
        const to = d.countdowns.findIndex((c) => c.id === overId);
        if (from < 0 || to < 0 || from === to) return d;
        const next = [...d.countdowns];
        const [item] = next.splice(from, 1);
        next.splice(to, 0, item);
        return { ...d, countdowns: next };
      });
    },
    remove(id) {
      update((d) => ({ ...d, countdowns: d.countdowns.filter((x) => x.id !== id) }));
    },
    save(cd) {
      update((d) => {
        const exists = d.countdowns.some((c) => c.id === cd.id);
        return { ...d, countdowns: exists ? d.countdowns.map((c) => (c.id === cd.id ? cd : c)) : [...d.countdowns, cd] };
      });
      if (cd.notify) askPermission();
    },
  };
}
