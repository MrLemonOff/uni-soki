"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "../i18n/I18nProvider";
import { LANGUAGES, getLanguage } from "../i18n/languages";
import { spring } from "../motion/springs";
import Flag from "./Flag";
import Icon from "./Icon";
import styles from "./LanguageMenu.module.css";

export default function LanguageMenu({ align = "end", up = false, codes, value, onSelect, label }) {
  const { lang: siteLang, setLang: setSiteLang, t } = useI18n();
  const lang = value ?? siteLang;
  const setLang = onSelect ?? setSiteLang;
  const list = codes ? LANGUAGES.filter((l) => codes.includes(l.code)) : LANGUAGES;
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const current = getLanguage(lang);

  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (e.type === "keydown" ? e.key === "Escape" : !ref.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div className={styles.anchor} ref={ref}>
      <motion.button
        type="button"
        className={styles.trigger}
        onClick={() => setOpen((o) => !o)}
        whileTap={{ scale: 0.95 }}
        transition={spring.bouncy}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={label ?? t("common.language")}
      >
        <Flag code={current.flag} width={24} />
        <span>{current.name}</span>
        <motion.span
          className={styles.chevron}
          animate={{ rotate: open ? 180 : 0 }}
          transition={spring.ios}
        >
          <Icon name="expand" size={20} />
        </motion.span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            className={`${styles.menu} ${styles[align]} ${up ? styles.up : ""}`}
            initial={{ opacity: 0, scale: 0.85, y: up ? 8 : -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: up ? 6 : -6, transition: { duration: 0.15 } }}
            transition={spring.ios}
          >
            {list.map((l, i) => (
              <motion.button
                key={l.code}
                role="menuitemradio"
                aria-checked={l.code === lang}
                type="button"
                className={styles.item}
                lang={l.code}
                dir={l.dir}
                onClick={() => {
                  setOpen(false);
                  if (l.code !== lang) setLang(l.code);
                }}
                initial={{ opacity: 0, x: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...spring.iosSoft, delay: 0.03 * i }}
                whileTap={{ scale: 0.97 }}
              >
                <Flag code={l.flag} width={30} />
                <span className={styles.name}>{l.name}</span>
                <span className={styles.check}>
                  {l.code === lang && (
                    <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={spring.pop}>
                      <Icon name="check" size={20} />
                    </motion.span>
                  )}
                </span>
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
