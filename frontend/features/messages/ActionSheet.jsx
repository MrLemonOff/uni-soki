"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { spring } from "../../motion/springs";
import Icon from "../../components/Icon";
import { ReactionPanel } from "./Reactions";
import { LIMITS } from "./msgUtils";
import styles from "./Chat.module.css";

export default function ActionSheet({ m, readOnly, onClose, onReact, onReply, onCopy, onEdit, onDelete, onReport }) {
  const { t } = useI18n();

  useEffect(() => {
    if (!m) return undefined;
    const esc = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [m, onClose]);

  if (typeof document === "undefined") return null;

  const canEdit = m && m.mine && !readOnly && !m.sticker && !m.voice && Date.now() - Date.parse(m.createdAt) <= LIMITS.editMs;
  const items = m
    ? [
        !readOnly && { icon: "reply", label: t("messages.actions.reply"), run: onReply },
        canEdit && { icon: "edit", label: t("messages.actions.edit"), run: onEdit },
        m.body && { icon: "copy", label: t("messages.actions.copy"), run: onCopy },
        m.mine && { icon: "delete", label: t("messages.actions.delete"), run: onDelete, danger: true },
        !m.mine && { icon: "flag", label: t("messages.actions.report"), run: onReport, danger: true },
      ].filter(Boolean)
    : [];

  const pick = (fn) => () => {
    onClose();
    fn(m);
  };

  return createPortal(
    <AnimatePresence>
      {m && (
        <motion.div key="scrim" className={styles.scrim} onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      )}
      {m && (
        <motion.div key="sheet" className={styles.sheet} role="menu" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={spring.ios}>
          <span className={styles.grip} aria-hidden="true" />
          {!readOnly && (
            <ReactionPanel
              sheet
              mine={m.reactions.find((r) => r.mine)?.key ?? null}
              onPick={(key) => {
                onClose();
                onReact(m, key);
              }}
            />
          )}
          {items.map((it) => (
            <button key={it.label} type="button" role="menuitem" className={styles.sheetItem} data-danger={it.danger || undefined} onClick={pick(it.run)}>
              <Icon name={it.icon} size={22} flipRtl={it.icon === "reply"} />
              {it.label}
            </button>
          ))}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
