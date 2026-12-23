"use client";

import { useEffect } from "react";

const URL = "/api/user/screen-time";
const TICK = 5000;

export function localDay(d = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

const SECTIONS = new Set(["courses", "exams", "soki-ai", "planner", "whiteboard", "challenges", "community", "messages", "rooms", "arena", "discover", "skills", "studio", "tawjih", "grades", "profile", "settings", "admin"]);

export function sectionOf(pathname) {
  const first = pathname.split("/")[1] ?? "";
  if (!first) return "home";
  return SECTIONS.has(first) ? first : "other";
}

export default function useScreenTime() {
  useEffect(() => {
    let pending = 0;
    let parts = {};
    let last = Date.now();
    const visible = () => document.visibilityState === "visible";

    const tick = () => {
      const now = Date.now();
      if (visible()) {
        const step = Math.min(TICK * 2, now - last) / 1000;
        const section = sectionOf(window.location.pathname);
        pending += step;
        parts[section] = (parts[section] ?? 0) + step;
      }
      last = now;
    };

    const flush = (beacon) => {
      tick();
      const seconds = Math.round(Math.min(pending, 120));
      if (seconds < 1) return;
      const body = JSON.stringify({ seconds, date: localDay(), hour: new Date().getHours(), parts });
      pending = 0;
      parts = {};
      if (beacon && navigator.sendBeacon) navigator.sendBeacon(URL, new Blob([body], { type: "application/json" }));
      else fetch(URL, { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
    };

    const onVisibility = () => {
      if (visible()) last = Date.now();
      else flush(true);
    };
    const onHide = () => flush(true);

    const tickId = setInterval(tick, TICK);
    const flushId = setInterval(() => flush(false), 60_000);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onHide);
    return () => {
      clearInterval(tickId);
      clearInterval(flushId);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onHide);
      flush(true);
    };
  }, []);
}
