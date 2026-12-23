"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { spring } from "../motion/springs";
import Icon from "./Icon";
import IconButton from "./IconButton";
import styles from "./MoreMenu.module.css";

export default function MoreMenu({ label, items, icon = "moreVert", className = "" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const latest = useRef(items);
  latest.current = items;

  useEffect(() => {
    const host = ref.current?.closest("[data-menu-item], article, li, header") ?? ref.current?.parentElement;
    if (!host) return;
    const add = (e) => {
      const have = new Set((e.__sokiMenu ?? []).map((i) => i.label));
      const list = latest.current.filter((i) => i && !have.has(i.label));
      e.__sokiMenu = [...(e.__sokiMenu ?? []), ...list.map((i) => ({ icon: i.icon, label: i.label, danger: i.danger, onSelect: i.onSelect }))];
    };
    host.addEventListener("contextmenu", add);
    return () => host.removeEventListener("contextmenu", add);
  }, []);

  useEffect(() => {
    if (!open) return;
    const away = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div className={`${styles.more} ${className}`} ref={ref} data-open={open || undefined} onClick={(e) => e.stopPropagation()}>
      <IconButton icon={icon} label={label} onClick={() => setOpen((v) => !v)} aria-haspopup="menu" aria-expanded={open} />
      <AnimatePresence>
        {open && (
          <motion.div
            className={styles.menu}
            role="menu"
            initial={{ opacity: 0, scale: 0.9, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -4 }}
            transition={spring.ios}
          >
            {items.filter(Boolean).map((it) => (
              <button
                key={it.label}
                type="button"
                role="menuitem"
                className={`${styles.item} ${it.danger ? styles.danger : ""}`}
                onClick={() => {
                  setOpen(false);
                  it.onSelect();
                }}
              >
                <Icon name={it.icon} size={20} />
                {it.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
