"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { riseItem, stagger } from "../../motion/springs";
import Button from "../../components/Button";
import Icon from "../../components/Icon";
import SokiMascot from "../../mascot/SokiMascot";
import PageLinks from "../embeds/PageLinks";
import SubjectPicture from "../tds/SubjectPicture";
import sheet from "../tds/SheetPage.module.css";
import { formatDuration } from "../tds/tdStore";
import PaperViewer from "./PaperViewer";
import { readFinal, saveFinal } from "./finalStore";
import { examName } from "./labels";
import styles from "./Finals.module.css";

export default function PaperPage({ exam }) {
  const { t } = useI18n();
  const [read, setRead] = useState(false);
  useEffect(() => setRead(!!readFinal(exam.id).read), [exam.id]);
  const toggle = () => {
    const next = !read;
    saveFinal(exam.id, next ? { read: 1, at: Date.now() } : null);
    setRead(next);
  };
  const pages = Object.values(exam.files).reduce((n, f) => n + (f?.pages ?? 0), 0);
  return (
    <motion.div className={sheet.page} initial="initial" animate="animate" variants={stagger(0.04, 0.02)}>
      <motion.div variants={riseItem}>
        <Link href="/finals" className={sheet.back}>
          <Icon name="arrowBack" size={20} flipRtl />
          {t("finals.back")}
        </Link>
      </motion.div>
      <motion.header className={sheet.hero} variants={riseItem}>
        <span className={sheet.heroIcon}>
          <SubjectPicture subject={exam.subject} size={52} />
        </span>
        <div className={sheet.heroText}>
          <div className={sheet.chips}>
            <span className={sheet.chip}>{t(`courses.subjects.${exam.subject}`)}</span>
            <span className={sheet.chip} data-tone={exam.session === "retake" ? "rattrapage" : "normale"}>
              {t(`finals.session.${exam.session}`)}
            </span>
          </div>
          <h1 className="headline-medium" style={{ margin: 0 }}>
            <bdi lang="fr">{examName(exam, t)}</bdi> {exam.year && <bdi dir="ltr">{exam.year}</bdi>}
          </h1>
          <PageLinks title={examName(exam, t)} />
          <ul className={sheet.heroMeta}>
            {exam.duration && (
              <li>
                <Icon name="timer" size={18} />
                <b>{formatDuration(exam.duration, t)}</b>
              </li>
            )}
            <li>
              <Icon name="files" size={18} />
              <b>{t("finals.pages", { n: pages })}</b>
            </li>
            <li>
              <Icon name="groups" size={18} />
              <bdi>{exam.track}</bdi>
            </li>
          </ul>
          <ul className={styles.topics} lang="fr">
            {exam.topics.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
        <SokiMascot variant="full" className={sheet.heroCat} />
      </motion.header>
      <motion.div className={styles.notes} variants={riseItem}>
        {!exam.files.subject && (
          <p>
            <Icon name="visibility" size={20} />
            {t("finals.onlyCorrected")}
          </p>
        )}
        {exam.skip && (
          <p data-tone="warn">
            <Icon name="info" size={20} />
            <span lang="fr">{exam.skip}</span>
          </p>
        )}
      </motion.div>
      <motion.div variants={riseItem}>
        <PaperViewer files={exam.files} />
      </motion.div>
      <motion.div className={styles.center} variants={riseItem}>
        <Button variant={read ? "tonal" : "filled"} icon={read ? "checkCircle" : "check"} onClick={toggle}>
          {t(read ? "finals.isDone" : "finals.markDone")}
        </Button>
      </motion.div>
    </motion.div>
  );
}
