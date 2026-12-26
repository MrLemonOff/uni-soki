"use client";

import { useLayoutEffect, useRef } from "react";
import styles from "./MathAnswer.module.css";

const answerText = (value) => (typeof value === "string" ? value : typeof value?.code === "string" ? value.code : (value?.lines ?? []).map((l) => l.replace(/^\\text\{([\s\S]*)\}$/, "$1")).join("\n"));

export default function TextAnswer({ value, onChange, lang, t, rows }) {
  const ref = useRef(null);
  const text = answerText(value);

  useLayoutEffect(() => {
    const el = ref.current;
    if (el && el.scrollHeight > el.clientHeight) el.style.height = `${el.scrollHeight}px`;
  }, [text]);

  return (
    <div className={styles.box}>
      <textarea ref={ref} className={styles.text} lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} rows={rows} value={text} placeholder={t("exams.page.mathPlaceholder")} aria-label={t("exams.page.answerLabel")} onChange={(e) => onChange(e.target.value || null)} />
    </div>
  );
}
