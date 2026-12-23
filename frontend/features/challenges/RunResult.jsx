"use client";

import { motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { riseItem, stagger } from "../../motion/springs";
import Celebration from "../../components/Celebration";
import Icon from "../../components/Icon";
import { ReviewList, ScoreRing, fmtTime } from "./parts";
import styles from "./Challenges.module.css";

export default function RunResult({ run, title, note, celebrate = false, children, extra }) {
  const { t } = useI18n();
  const perfect = run.total > 0 && run.score === run.total;
  const avg = run.total ? run.timeMs / run.total : 0;
  return (
    <motion.div className={styles.result} initial="initial" animate="animate" variants={stagger(0.06, 0.04)}>
      <motion.section className={styles.resultCard} variants={riseItem}>
        {celebrate && perfect ? (
          <Celebration title={t("challenges.result.perfect")} subtitle={t("challenges.result.score", { score: run.score, total: run.total })} />
        ) : (
          <>
            <ScoreRing score={run.score} total={run.total} />
            <h2 className={styles.resultTitle}>{title ?? (perfect ? t("challenges.result.perfect") : run.score / Math.max(1, run.total) >= 0.6 ? t("challenges.result.good") : t("challenges.result.keepGoing"))}</h2>
          </>
        )}
        <div className={styles.resultStats}>
          <span className={styles.stat}>
            <Icon name="checkCircle" size={18} />
            <span>{t("challenges.result.correct", { score: run.score, total: run.total })}</span>
          </span>
          <span className={styles.stat}>
            <Icon name="timer" size={18} />
            <span>
              {t("challenges.result.time")} <b dir="ltr">{fmtTime(run.timeMs)}</b>
            </span>
          </span>
          <span className={styles.stat}>
            <Icon name="schedule" size={18} />
            <span>
              {t("challenges.result.avg")} <b dir="ltr">{fmtTime(avg)}</b>
            </span>
          </span>
        </div>
        {note}
        {children && <div className={styles.resultActions}>{children}</div>}
      </motion.section>
      {extra}
      <motion.section variants={riseItem}>
        <h2 className={styles.sectionTitle}>{t("challenges.result.review")}</h2>
        <p className="body-small muted" style={{ margin: "0 0 10px" }}>
          {t("challenges.result.reviewHint")}
        </p>
        <ReviewList items={run.answered} t={t} />
      </motion.section>
    </motion.div>
  );
}
