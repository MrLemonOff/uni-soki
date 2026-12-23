"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import "katex/dist/katex.min.css";
import { useI18n } from "../../i18n/I18nProvider";
import { getJSON } from "../../lib/api";
import ar from "../../i18n/dictionaries/ar";
import fr from "../../i18n/dictionaries/fr";
import en from "../../i18n/dictionaries/en";
import Icon from "../../components/Icon";
import IconButton from "../../components/IconButton";
import { LessonBody, parseBody } from "../courses/parts";
import courseStyles from "../courses/Courses.module.css";
import styles from "./SokiAi.module.css";

const DICTS = { ar, fr, en };
const cache = new Map();

export default function LessonPanel({ lesson, open, onClose }) {
  const { t } = useI18n();
  const [data, setData] = useState(() => cache.get(lesson.ref) ?? null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const hit = cache.get(lesson.ref);
    setFailed(false);
    if (hit) {
      setData(hit);
      return undefined;
    }
    setData(null);
    let live = true;
    getJSON(`/api/ai/lesson?ref=${encodeURIComponent(lesson.ref)}`).then((res) => {
      if (!live) return;
      if (!res.ok) return setFailed(true);
      cache.set(lesson.ref, res.lesson);
      setData(res.lesson);
    });
    return () => {
      live = false;
    };
  }, [lesson.ref]);

  const lang = data?.lang ?? lesson.lang ?? "fr";
  const dict = DICTS[lang] ?? DICTS.en;
  const labels = useMemo(() => ({ ...dict.courses.blocks, ...dict.courses.parts }), [dict]);
  const blocks = useMemo(() => (data ? parseBody(data.body) : []), [data]);

  return (
    <aside className={styles.lessonPanel} aria-label={t("sokiAi.lessonPanel")} inert={!open || undefined}>
      <header className={styles.lessonHead}>
        <span className={styles.lessonHeadIcon}>
          <Icon name="book" size={18} />
        </span>
        <span className={styles.lessonHeadText} lang={lang} dir="auto">
          {lesson.title}
        </span>
        <Link href={lesson.href} className={styles.lessonOpen} aria-label={t("sokiAi.openLesson")} title={t("sokiAi.openLesson")}>
          <Icon name="openNew" size={18} />
        </Link>
        <IconButton icon="close" label={t("sokiAi.closeLesson")} onClick={onClose} />
      </header>
      <div className={styles.lessonScroll}>
        {failed ? (
          <p className={styles.listEmpty}>{t("sokiAi.lessonFailed")}</p>
        ) : !data ? (
          <div className={styles.skeletons} aria-busy="true">
            <span className={styles.skelLine} />
            <span className={styles.skelLine} data-short="" />
            <span className={styles.skelLine} />
          </div>
        ) : (
          <div className={`${styles.lessonBody} ${courseStyles.lessonFlow ?? ""}`} lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
            <LessonBody blocks={blocks} labels={labels} />
          </div>
        )}
      </div>
    </aside>
  );
}
