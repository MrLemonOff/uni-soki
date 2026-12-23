"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { spring } from "../../motion/springs";
import Avatar from "../../components/Avatar";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import Icon from "../../components/Icon";
import styles from "./Messages.module.css";

export function ConvAvatar({ conv, size = 44 }) {
  if (conv.kind === "group") {
    const [a, b] = conv.members ?? [];
    if (a && b) {
      const small = Math.round(size * 0.68);
      return (
        <span className={styles.groupAvatar} style={{ width: size, height: size }} aria-hidden="true">
          <Avatar avatar={b.avatar} name={b.displayName} size={small} className={styles.groupBack} />
          <Avatar avatar={a.avatar} name={a.displayName} size={small} className={styles.groupFront} />
        </span>
      );
    }
    return (
      <span className={styles.groupTile} style={{ width: size, height: size }} aria-hidden="true">
        <Icon name="groups" size={size * 0.52} />
      </span>
    );
  }
  if (!conv.other) {
    return (
      <span className={styles.ghostAvatar} style={{ width: size, height: size }} aria-hidden="true">
        <Icon name="person" size={size * 0.56} />
      </span>
    );
  }
  return <Avatar avatar={conv.other.avatar} name={conv.other.displayName} size={size} />;
}

export function Confirm({ open, onClose, title, body, confirm, onConfirm, busy, icon = "delete", tone = "danger" }) {
  const { t } = useI18n();
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      icon={icon}
      actions={
        <>
          <Button variant="text" onClick={onClose}>
            {t("messages.cancel")}
          </Button>
          <Button variant={tone === "danger" ? "danger" : "filled"} onClick={onConfirm} loading={busy}>
            {confirm}
          </Button>
        </>
      }
    >
      <p className="body-medium" style={{ margin: 0 }}>
        {body}
      </p>
    </Dialog>
  );
}

const fold = (s) =>
  String(s ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export function PeoplePicker({ selected, onChange, people = [], max = 19, exclude = [], autoFocus = true }) {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);

  const has = (u) => selected.some((s) => s.username === u.username);
  const toggle = (u) => {
    if (has(u)) onChange(selected.filter((s) => s.username !== u.username));
    else if (selected.length < max) {
      onChange([...selected, u]);
      setQuery("");
      inputRef.current?.focus();
    }
  };
  const q = fold(query.trim().replace(/^@/, ""));
  const visible = people.filter((u) => !exclude.includes(u.username) && (!q || fold(u.displayName).includes(q) || u.username.includes(q)));

  return (
    <div className={styles.picker}>
      <div className={styles.pickerField}>
        <AnimatePresence initial={false}>
          {selected.map((u) => (
            <motion.button key={u.username} type="button" className={styles.chip} onClick={() => toggle(u)} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}>
              <Avatar avatar={u.avatar} name={u.displayName} size={22} />
              <span dir="auto">{u.displayName}</span>
              <Icon name="close" size={16} />
            </motion.button>
          ))}
        </AnimatePresence>
        <input
          ref={inputRef}
          className={styles.pickerInput}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !query && selected.length) onChange(selected.slice(0, -1));
            if (e.key === "Enter" && visible[0]) {
              e.preventDefault();
              toggle(visible[0]);
            }
          }}
          placeholder={t("chat.friends.pickSearch")}
          aria-label={t("chat.friends.pickSearch")}
          autoFocus={autoFocus}
          autoComplete="off"
          spellCheck={false}
        />
      </div>
      <div className={styles.pickerResults} aria-live="polite">
        {visible.length === 0 && <p className={styles.pickerHint}>{people.length === 0 ? t("chat.friends.pickEmpty") : t("messages.newDialog.none")}</p>}
        {visible.map((u) => (
          <button key={u.username} type="button" className={styles.person} data-on={has(u) || undefined} onClick={() => toggle(u)} aria-pressed={has(u)}>
            <Avatar avatar={u.avatar} name={u.displayName} size={40} />
            <span className={styles.personText}>
              <span className={styles.personName} dir="auto">
                {u.displayName}
              </span>
              <span className={styles.personUser} dir="ltr">
                @{u.username}
              </span>
            </span>
            <span className={styles.check}>{has(u) && <Icon name="check" size={16} />}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function Lightbox({ image, onClose }) {
  const { t } = useI18n();
  useEffect(() => {
    if (!image) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [image, onClose]);
  if (typeof document === "undefined") return null;
  return createPortal(
    <AnimatePresence>
      {image && (
        <motion.div className={styles.lightbox} onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true">
          <motion.img src={image.url} alt="" initial={{ scale: 0.94 }} animate={{ scale: 1 }} exit={{ scale: 0.96 }} transition={spring.iosSoft} onClick={(e) => e.stopPropagation()} draggable={false} />
          <button type="button" className={styles.lightboxClose} onClick={onClose} aria-label={t("messages.cancel")}>
            <Icon name="close" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
