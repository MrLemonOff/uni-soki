"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useI18n } from "../i18n/I18nProvider";
import { spring } from "../motion/springs";
import Icon from "./Icon";
import { useToast } from "./Providers";
import { confirmLeave } from "./Unsaved";
import styles from "./ContextMenu.module.css";

export function ctx(getItems) {
  return {
    onContextMenu(e) {
      const list = typeof getItems === "function" ? getItems(e) : getItems;
      if (!list) return;
      const native = e.nativeEvent;
      native.__sokiMenu = [...(native.__sokiMenu ?? []), ...list.filter(Boolean)];
    },
  };
}

function isEditable(el) {
  if (!el || el.nodeType !== 1) return false;
  if (el.closest("input, textarea, select, [contenteditable=''], [contenteditable='true'], [data-native-menu]")) return true;
  return false;
}

const PAGE_LINKS = {
  "": [["courses", "school"], ["tds", "exam"], ["planner", "checklist"], ["challenges", "trophy"]],
  finals: [["tds", "exam"], ["courses", "school"], ["planner", "checklist"]],
  courses: [["tds", "exam"], ["soki-ai", "sparkle"], ["lab", "science"]],
  tds: [["finals", "history"], ["courses", "school"], ["planner", "checklist"]],
  "soki-ai": [["courses", "school"], ["tds", "exam"]],
  planner: [["whiteboard", "whiteboard"], ["courses", "school"]],
  whiteboard: [["lab", "science"], ["planner", "checklist"]],
  challenges: [["courses", "school"], ["messages", "chat"]],
  messages: [["planner", "checklist"], ["arena", "swords"]],
  arena: [["challenges", "trophy"], ["messages", "chat"]],
  lab: [["courses", "school"], ["whiteboard", "whiteboard"]],
  profile: [["settings", "settings"]],
  settings: [["profile", "person"]],
};

const NAV_KEY = { "soki-ai": "sokiAi" };

const nameOf = (el) => (el.dataset.menuLabel || el.getAttribute("aria-label") || el.textContent || el.getAttribute("title") || "").replace(/\s+/g, " ").trim().slice(0, 48);

const shown = (el) => el.getClientRects().length > 0;

function actionsOf(nodes) {
  const seen = new Set();
  const out = [];
  for (const el of nodes) {
    const label = nameOf(el);
    if (!label || seen.has(label) || !shown(el)) continue;
    seen.add(label);
    out.push({ icon: el.dataset.menu, label, disabled: el.disabled, onSelect: () => el.click() });
  }
  return out;
}

function trimItems(items) {
  const out = [];
  for (const it of items) {
    if (it === "-") {
      if (out.length && out[out.length - 1] !== "-") out.push(it);
    } else out.push(it);
  }
  while (out[out.length - 1] === "-") out.pop();
  return out;
}

export default function ContextMenuHost() {
  const { t } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const [menu, setMenu] = useState(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [cursor, setCursor] = useState(-1);
  const box = useRef(null);

  const copy = useCallback(
    async (text, message) => {
      try {
        await navigator.clipboard.writeText(text);
        toast(message ?? t("ctx.copied"));
      } catch {
        toast(t("ctx.copyFailed"), { icon: "error" });
      }
    },
    [toast, t]
  );

  useEffect(() => {
    const onMenu = (e) => {
      if (e.defaultPrevented || e.shiftKey || e.ctrlKey) return;
      const target = e.target instanceof Element ? e.target : null;
      if (!target || isEditable(target)) return;
      if (target.closest("canvas, video, iframe, [data-own-menu]")) return;

      const items = [...(e.__sokiMenu ?? [])];
      const thing = target.closest("[data-menu-item]");
      if (thing) {
        const have = new Set(items.map((i) => i.label));
        const nodes = [...(thing.matches("[data-menu]") ? [thing] : []), ...thing.querySelectorAll("[data-menu]")];
        items.push(...actionsOf(nodes).filter((a) => !have.has(a.label)));
      }
      const selection = window.getSelection()?.toString().trim();
      const link = target.closest("a[href]");
      const img = target.closest("img");
      const extra = [];

      if (selection) {
        extra.push({ icon: "copy", label: t("ctx.copy"), onSelect: () => copy(selection) });
      }
      if (link) {
        const href = link.getAttribute("href") ?? "";
        const url = new URL(link.href, location.href);
        const same = url.origin === location.origin;
        if (extra.length) extra.push("-");
        extra.push({ icon: "openNew", label: t("ctx.openLink"), onSelect: () => (same ? confirmLeave(() => router.push(url.pathname + url.search + url.hash)) : window.open(url.href, "_blank", "noopener")) });
        extra.push({ icon: "openNew", label: t("ctx.openNewTab"), onSelect: () => window.open(url.href, "_blank", "noopener") });
        if (!href.startsWith("#")) extra.push({ icon: "link", label: t("ctx.copyLink"), onSelect: () => copy(url.href) });
      }
      if (img && img.currentSrc) {
        if (extra.length) extra.push("-");
        extra.push({ icon: "image", label: t("ctx.openImage"), onSelect: () => window.open(img.currentSrc, "_blank", "noopener") });
        extra.push({ icon: "link", label: t("ctx.copyImageLink"), onSelect: () => copy(new URL(img.currentSrc, location.href).href) });
      }

      const [, first = "", second] = location.pathname.split("/");
      const buttons = actionsOf([...document.querySelectorAll("main [data-menu]")].filter((el) => !el.closest("[data-menu-item], li, article, [role=dialog]") && !el.disabled)).slice(0, 5);
      const links = [
        ...(second ? [{ icon: "arrowBack", label: t("ctx.up", { name: t(`nav.${NAV_KEY[first] ?? first}`) }), onSelect: () => confirmLeave(() => router.push(`/${first}`)) }] : []),
        ...(PAGE_LINKS[first] ?? []).map(([key, icon]) => ({ icon, label: t("ctx.goTo", { name: t(`nav.${NAV_KEY[key] ?? key}`) }), onSelect: () => confirmLeave(() => router.push(`/${key}`)) })),
        { icon: "link", label: t("ctx.copyPage"), onSelect: () => copy(location.href) },
      ];
      const page = [...buttons, ...(buttons.length ? ["-"] : []), ...links];

      const specific = [...items, ...(items.length && extra.length ? ["-"] : []), ...extra];
      const final = trimItems(specific.length ? specific : page);
      e.preventDefault();
      setCursor(-1);
      setPos({ x: e.clientX, y: e.clientY });
      setMenu(final);
    };
    document.addEventListener("contextmenu", onMenu);
    return () => document.removeEventListener("contextmenu", onMenu);
  }, [t, copy, router]);

  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    const away = (e) => !box.current?.contains(e.target) && close();
    const key = (e) => {
      if (e.key === "Escape") return close();
      const acts = menu.map((m, i) => (m === "-" || m.disabled ? -1 : i)).filter((i) => i >= 0);
      if (!acts.length) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        setCursor((c) => {
          const at = acts.indexOf(c);
          const next = e.key === "ArrowDown" ? (at + 1) % acts.length : (at - 1 + acts.length) % acts.length;
          return acts[at < 0 ? (e.key === "ArrowDown" ? 0 : acts.length - 1) : next];
        });
      } else if (e.key === "Enter") {
        setCursor((c) => {
          if (c >= 0) {
            const it = menu[c];
            setMenu(null);
            it.onSelect?.();
          }
          return -1;
        });
      }
    };
    document.addEventListener("pointerdown", away, true);
    document.addEventListener("keydown", key);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    window.addEventListener("blur", close);
    return () => {
      document.removeEventListener("pointerdown", away, true);
      document.removeEventListener("keydown", key);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
      window.removeEventListener("blur", close);
    };
  }, [menu]);

  useLayoutEffect(() => {
    if (!menu || !box.current) return;
    const w = box.current.offsetWidth;
    const h = box.current.offsetHeight;
    const pad = 8;
    const x = Math.max(pad, Math.min(pos.x, window.innerWidth - w - pad));
    const y = Math.max(pad, Math.min(pos.y, window.innerHeight - h - pad));
    if (x !== pos.x || y !== pos.y) setPos({ x, y });
  }, [menu, pos.x, pos.y]);

  if (typeof document === "undefined") return null;
  return createPortal(
    <AnimatePresence>
      {menu && (
        <motion.div
          ref={box}
          className={styles.menu}
          role="menu"
          style={{ left: pos.x, top: pos.y }}
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.1 } }}
          transition={spring.ios}
          onContextMenu={(e) => e.preventDefault()}
        >
          {menu.map((it, i) =>
            it === "-" ? (
              <hr key={`s${i}`} className={styles.sep} />
            ) : (
              <button
                key={`${it.label}${i}`}
                type="button"
                role="menuitem"
                disabled={it.disabled}
                className={`${styles.item} ${it.danger ? styles.danger : ""}`}
                data-active={cursor === i || undefined}
                onMouseEnter={() => setCursor(i)}
                onClick={() => {
                  setMenu(null);
                  it.onSelect?.();
                }}
              >
                <Icon name={it.icon ?? "circle"} size={19} />
                <span>{it.label}</span>
              </button>
            )
          )}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
