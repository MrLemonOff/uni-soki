"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { getLive } from "./live";
import { anchorOf, pointOf } from "./anchor";
import { usePeers } from "./useLive";
import { useI18n } from "../i18n/I18nProvider";
import styles from "./Live.module.css";

const SAY_MS = 6500;
const TOUCH_MS = 2600;
const IDLE_MS = 25_000;
const PALETTE = ["#e5484d", "#3e8ef7", "#2fa86a", "#d9730d", "#a259e6", "#0ea5b7", "#d6409f", "#b08800"];

export const colorOf = (peer) => peer.state?.color ?? PALETTE[[...String(peer.user?.username ?? "")].reduce((n, c) => n + c.charCodeAt(0), 0) % PALETTE.length];

const typing = (el) => el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT", "MATH-FIELD"].includes(el.tagName));

export default function LiveCursors({ ch, view, chat = true }) {
  const { t } = useI18n();
  const peers = usePeers(ch);
  const layer = useRef(null);
  const marks = useRef(new Map());
  const last = useRef({ x: 0, y: 0, target: null });
  const viewRef = useRef(view);
  viewRef.current = view;
  const [mounted, setMounted] = useState(false);
  const [draft, setDraft] = useState(null);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const live = getLive();
    const push = (e, click) => {
      const at = anchorOf(e.target, e.clientX, e.clientY);
      last.current = { x: e.clientX, y: e.clientY, target: e.target };
      if (at) live.cursor(ch, { ...at, k: viewRef.current, ...(click ? { c: Date.now() } : {}), ...(e.pointerType === "touch" ? { t: 1 } : {}) });
    };
    const move = (e) => push(e, false);
    const down = (e) => push(e, true);
    const scroll = () => {
      const { x, y } = last.current;
      const el = document.elementFromPoint(x, y);
      const at = el && anchorOf(el, x, y);
      if (at) live.cursor(ch, { ...at, k: viewRef.current });
    };
    const out = (e) => !e.relatedTarget && live.cursor(ch, { k: viewRef.current, off: 1 });
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("scroll", scroll, { passive: true, capture: true });
    document.addEventListener("pointerout", out);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("scroll", scroll, { capture: true });
      document.removeEventListener("pointerout", out);
    };
  }, [ch]);

  useEffect(() => {
    if (!chat) return undefined;
    const key = (e) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || typing(document.activeElement)) return;
      e.preventDefault();
      setDraft("");
    };
    const ask = () => setDraft("");
    window.addEventListener("keydown", key);
    window.addEventListener("soki-say", ask);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("soki-say", ask);
    };
  }, [chat]);

  useEffect(() => {
    if (!mounted) return undefined;
    const live = getLive();
    const box = layer.current;
    const under = window.parent !== window ? 118 : 46;
    let frame = 0;
    const tick = () => {
      const now = Date.now();
      let alive = false;
      for (const m of marks.current.values()) {
        const same = m.at && (m.view === viewRef.current || !m.view);
        const fresh = now - m.seen < (m.touch ? TOUCH_MS : IDLE_MS) || m.sayUntil > now;
        const to = same && fresh ? pointOf(m.at) : null;
        if (!to) {
          m.el.dataset.hidden = "";
          m.x = null;
        } else {
          alive = true;
          const edge = to.y < 0 ? "up" : to.y > window.innerHeight - (under > 46 ? 90 : 8) ? "down" : "";
          const tx = Math.max(6, Math.min(window.innerWidth - 14, to.x));
          const ty = edge === "up" ? 10 : edge === "down" ? window.innerHeight - under : to.y;
          m.x = m.x === null || m.x === undefined ? tx : m.x + (tx - m.x) * 0.35;
          m.y = m.y === null || m.y === undefined ? ty : m.y + (ty - m.y) * 0.35;
          m.el.style.transform = `translate3d(${m.x}px, ${m.y}px, 0)`;
          m.el.dataset.edge = edge;
          m.el.toggleAttribute("data-flip", m.x > window.innerWidth - 170);
          delete m.el.dataset.hidden;
        }
        if (m.sayUntil && m.sayUntil < now) {
          m.say.textContent = "";
          m.sayUntil = 0;
        }
        if (m.sayUntil) alive = true;
        if (m.at && now - m.seen < IDLE_MS) alive = true;
      }
      frame = alive ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const mark = (tab) => {
      let m = marks.current.get(tab);
      if (m) return m;
      const peer = live.channel(ch)?.peers.get(tab);
      if (!peer) return null;
      const el = document.createElement("div");
      el.className = styles.cursor;
      el.dataset.hidden = "";
      el.style.setProperty("--c", colorOf(peer));
      el.innerHTML = '<svg viewBox="0 0 20 22" width="20" height="22" aria-hidden="true"><path d="M2 1.5 17.5 11l-7 1.7L6.8 19z" fill="var(--c)" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
      const tag = document.createElement("span");
      tag.className = styles.tag;
      const name = document.createElement("b");
      name.textContent = peer.user?.displayName ?? "";
      const say = document.createElement("span");
      say.className = styles.say;
      say.dir = "auto";
      tag.append(say, name);
      el.append(tag);
      box.append(el);
      m = { el, say, at: null, view: null, seen: 0, sayUntil: 0, x: null, y: null };
      marks.current.set(tab, m);
      return m;
    };
    const offs = [
      live.on("cur", ({ ch: c, from, d }) => {
        if (c !== ch) return;
        const m = mark(from);
        if (!m) return;
        m.view = d.k ?? null;
        m.at = d.off ? null : d;
        m.touch = Boolean(d.t);
        m.seen = Date.now();
        if (d.c && d.c !== m.click) {
          m.click = d.c;
          m.el.classList.remove(styles.click);
          void m.el.offsetWidth;
          m.el.classList.add(styles.click);
        }
        wake();
      }),
      live.on("say", ({ ch: c, from, d }) => {
        if (c !== ch) return;
        const m = mark(from);
        if (!m) return;
        m.say.textContent = d.text;
        m.sayUntil = Date.now() + SAY_MS;
        wake();
      }),
      live.on("gone", ({ ch: c, d }) => {
        if (c !== ch) return;
        marks.current.get(d.tab)?.el.remove();
        marks.current.delete(d.tab);
      }),
    ];
    return () => {
      cancelAnimationFrame(frame);
      offs.forEach((off) => off());
      for (const m of marks.current.values()) m.el.remove();
      marks.current.clear();
    };
  }, [ch, mounted]);

  useEffect(() => {
    for (const p of peers) marks.current.get(p.tab)?.el.style.setProperty("--c", colorOf(p));
  }, [peers]);

  const say = (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (text) {
      getLive().send("say", ch, { text, k: viewRef.current });
      window.dispatchEvent(new CustomEvent("soki-said", { detail: { ch, text } }));
    }
    setDraft(null);
  };

  if (!mounted) return null;
  const { x, y } = last.current;
  const left = typeof window === "undefined" ? 0 : Math.max(10, Math.min((x || window.innerWidth / 2) + 12, window.innerWidth - 260));
  const top = typeof window === "undefined" ? 0 : Math.max(60, Math.min((y || window.innerHeight / 2) - 48, window.innerHeight - 120));
  return createPortal(
    <>
      <div ref={layer} className={styles.layer} aria-hidden="true" />
      {draft !== null && (
        <form className={styles.sayBox} style={{ left, top }} onSubmit={say}>
          <input autoFocus dir="auto" maxLength={200} value={draft} placeholder={t("live.sayHint")} aria-label={t("live.sayHint")} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Escape" && setDraft(null)} onBlur={() => !draft.trim() && setDraft(null)} />
        </form>
      )}
    </>,
    document.body,
  );
}
