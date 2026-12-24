"use client";

import Link from "next/link";
import { useI18n } from "../../i18n/I18nProvider";
import { SheetExercises } from "../courses/CourseLesson";
import styles from "./Lab.module.css";

export default function TdSheetScreen({ sheet }) {
  const { t } = useI18n();
  const { color } = sheet;
  return (
    <div className={styles.sheet} style={{ "--c": color }}>
      <header>
        <Link href="/tds" className={styles.back}>
          {t("tds.back")}
        </Link>
        <p className="label-medium muted" style={{ margin: "12px 0 0" }}>
          {t(`courses.subjects.${sheet.subject}`)}
        </p>
        <h1 className="headline-medium" style={{ margin: "2px 0 0" }}>
          <bdi lang="fr">{sheet.title}</bdi>
        </h1>
        <p className="body-medium muted" style={{ margin: "6px 0 0" }}>
          {t("tds.note")}
        </p>
      </header>
      <SheetExercises exercises={sheet.exercises} color={color} />
    </div>
  );
}
