"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useI18n, useErrorText } from "../i18n/I18nProvider";
import { DEFAULT_COLORS, checkImageFile, defaultColors, isDefault, randomDefault } from "../lib/avatar";
import { spring } from "../motion/springs";
import Avatar from "./Avatar";
import Button from "./Button";
import Icon from "./Icon";
import PhotoCropper from "./PhotoCropper";
import styles from "./AvatarPicker.module.css";

export default function AvatarPicker({ value, onChange, name, defaultValue }) {
  const { t } = useI18n();
  const errorText = useErrorText();
  const fileRef = useRef(null);
  const fallback = useRef(defaultValue ?? (isDefault(value) ? value : randomDefault()));
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(null);

  const key = isDefault(value) ? `default-${value.id}` : value?.dataUrl?.slice(-24) ?? value?.file ?? "none";

  function onFile(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const problem = checkImageFile(file);
    setError(problem);
    if (!problem) setEditing(file);
  }

  return (
    <div className={styles.picker}>
      <div className={styles.preview}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={key}
            initial={{ scale: 0.4, opacity: 0, rotate: -12 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0.6, opacity: 0 }}
            transition={spring.bouncy}
          >
            <Avatar avatar={value} name={name} size={128} />
          </motion.div>
        </AnimatePresence>
      </div>

      <p className={`body-medium muted ${styles.hint}`}>{t(isDefault(value) ? "avatar.defaultHint" : "avatar.photoHint")}</p>

      {isDefault(value) && (
        <div className={styles.colors} role="radiogroup" aria-label={t("avatar.color")}>
          {DEFAULT_COLORS.map((c, i) => {
            const selected = defaultColors(value) === c;
            return (
              <motion.button
                key={c.bg}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={t("avatar.colorN", { n: i + 1 })}
                className={styles.color}
                style={{ background: c.bg, color: c.ink }}
                data-selected={selected || undefined}
                whileTap={{ scale: 0.85 }}
                transition={spring.bouncy}
                onClick={() => onChange({ type: "default", id: i + 1 })}
              >
                {selected && <Icon name="check" size={16} />}
              </motion.button>
            );
          })}
        </div>
      )}

      <div className={styles.actions}>
        <Button type="button" variant="tonal" size="small" icon="upload" onClick={() => fileRef.current?.click()}>
          {t(isDefault(value) ? "avatar.upload" : "avatar.replace")}
        </Button>
        {!isDefault(value) && (
          <Button type="button" variant="outlined" size="small" icon="delete" onClick={() => onChange(fallback.current)}>
            {t("avatar.useDefault")}
          </Button>
        )}
        <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={onFile} />
      </div>
      <AnimatePresence>
        {error && (
          <motion.p
            className={styles.error}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            <Icon name="error" size={16} /> {errorText(error)}
          </motion.p>
        )}
      </AnimatePresence>

      <PhotoCropper
        file={editing}
        onCancel={() => setEditing(null)}
        onDone={(dataUrl) => {
          setEditing(null);
          onChange({ type: "upload", dataUrl });
        }}
      />
    </div>
  );
}
