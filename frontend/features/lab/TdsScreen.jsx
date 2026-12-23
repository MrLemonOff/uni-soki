"use client";

import { motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { riseItem, stagger } from "../../motion/springs";
import SokiMascot from "../../mascot/SokiMascot";
import styles from "./Lab.module.css";

export default function TdsScreen() {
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
      <motion.section className={styles.empty} variants={riseItem}>
        <SokiMascot variant="full" className={styles.cat} />
        <p className="title-medium" style={{ margin: 0 }}>
          {t("tds.emptyTitle")}
        </p>
        <p className="body-medium muted" style={{ margin: 0 }}>
          {t("tds.emptyBody")}
        </p>
      </motion.section>
    </motion.div>
  );
}
