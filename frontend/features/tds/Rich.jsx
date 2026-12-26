"use client";

import { useMemo } from "react";
import { useI18n } from "../../i18n/I18nProvider";
import { Inline } from "../courses/Inline";
import { LessonBody, parseBody } from "../courses/parts";
import styles from "./SheetPage.module.css";

export default function Rich({ text, run = true }) {
  const { t } = useI18n();
  const blocks = useMemo(() => (/(^|\n):(code|table)/.test(text) ? parseBody(text) : null), [text]);
  if (blocks) return <LessonBody blocks={blocks} labels={run ? t("courses.blocks") : { ...t("courses.blocks"), openCode: null }} />;
  return text
    .split("\n")
    .filter((l) => l.trim())
    .map((l, i) => (
      <p key={i} className={styles.text}>
        <Inline text={l} />
      </p>
    ));
}
