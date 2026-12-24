"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { riseItem, stagger } from "../../motion/springs";
import { SubjectBadge } from "../courses/parts";
import styles from "./Lab.module.css";

export default function TdsScreen({ groups }) {
  const { t } = useI18n();
  return (
    <motion.div className={styles.page} initial="initial" animate="animate" variants={stagger(0.06, 0.04)}>
      <motion.header variants={riseItem}>
        <h1 className="headline-medium" style={{ margin: 0 }}>
          {t("tds.title")}
        </h1>
        <p className="body-medium muted" style={{ margin: "4px 0 0" }}>
          {t("tds.lead")}
        </p>
      </motion.header>
      {groups.map(({ subject, color, icon, sheets }) => (
        <motion.section key={subject} className={styles.tdGroup} style={{ "--c": color }} variants={riseItem}>
          <h2 className={styles.tdSubject}>
            <SubjectBadge subject={subject} icon={icon} color={color} size={40} />
            {t(`courses.subjects.${subject}`)}
          </h2>
          <div className={styles.tdList}>
            {sheets.map((sheet) => (
              <Link key={sheet.id} href={`/tds/${sheet.id}`} className={styles.tdCard}>
                <strong>
                  <bdi lang="fr">{sheet.title}</bdi>
                </strong>
                <span className="label-medium muted">{t("tds.count", { n: sheet.count })}</span>
              </Link>
            ))}
          </div>
        </motion.section>
      ))}
    </motion.div>
  );
}
