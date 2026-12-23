"use client";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import { spring } from "../motion/springs";
import Icon from "./Icon";
import styles from "./Dialog.module.css";

let openDialogs = 0;
function lockScroll() {
  openDialogs += 1;
  document.body.style.overflow = "hidden";
}
function unlockScroll() {
  openDialogs = Math.max(0, openDialogs - 1);
  if (openDialogs === 0) document.body.style.overflow = "";
}

function Scrim({ onClose, children }) {
  const present = useIsPresent();
  return (
    <motion.div
      className={styles.scrim}
      style={present ? undefined : { pointerEvents: "none" }}
      inert={!present || undefined}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onPointerDown={(e) => e.target === e.currentTarget && onClose?.()}
    >
      {children}
    </motion.div>
  );
}

export default function Dialog({ open, onClose, title, icon, children, actions, wide = false }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      const all = document.querySelectorAll('[role="dialog"]');
      if (all[all.length - 1] === ref.current) onClose?.();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    lockScroll();
    return unlockScroll;
  }, [open]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <Scrim onClose={onClose}>
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className={`${styles.dialog} ${wide ? styles.wide : ""}`}
            initial={{ opacity: 0, scale: 1.12 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.15 } }}
            transition={spring.ios}
          >
            {icon && (
              <span className={styles.icon}>
                <Icon name={icon} />
              </span>
            )}
            {title && <h2 className={`headline-small ${styles.title}`}>{title}</h2>}
            <div className={styles.body}>{children}</div>
            {actions && <div className={styles.actions}>{actions}</div>}
          </motion.div>
        </Scrim>
      )}
    </AnimatePresence>,
    document.body
  );
}
