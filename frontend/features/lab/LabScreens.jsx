"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { riseItem, stagger } from "../../motion/springs";
import Icon from "../../components/Icon";
import SokiMascot from "../../mascot/SokiMascot";
import { LABS, experimentsOfLab } from "./experiments";
import styles from "./Lab.module.css";

export function LabHome() {
  const { t } = useI18n();
  return (
    <motion.div className={styles.page} initial="initial" animate="animate" variants={stagger(0.06, 0.04)}>
      <motion.header variants={riseItem}>
        <h1 className="headline-medium" style={{ margin: 0 }}>
          {t("lab.title")}
        </h1>
        <p className="body-medium muted" style={{ margin: "4px 0 0" }}>
          {t("lab.lead")}
        </p>
      </motion.header>
      <div className={styles.grid}>
        {LABS.map((lab) => {
          const count = experimentsOfLab(lab.id).length;
          return (
            <motion.div key={lab.id} variants={riseItem}>
              <Link href={`/lab/${lab.id}`} className={styles.card} style={{ "--c": lab.color }}>
                <span className={styles.band}>
                  <span className={styles.floor} aria-hidden="true" />
                  <img className={styles.art} src={`/subjects/band/${lab.art}.png?v=1`} alt="" width={180} height={124} />
                  <span className={styles.chip}>{count ? t("lab.count", { n: count }) : t("lab.soon")}</span>
                </span>
                <span className={styles.text}>
                  <span className="title-medium">{t(`lab.labs.${lab.id}.name`)}</span>
                  <span className="body-small muted">{t(`lab.labs.${lab.id}.body`)}</span>
                </span>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

export function LabRoom({ lab }) {
  const { t } = useI18n();
  const list = experimentsOfLab(lab);
  return (
    <motion.div className={styles.page} initial="initial" animate="animate" variants={stagger(0.06, 0.04)}>
      <motion.header variants={riseItem}>
        <Link href="/lab" className={styles.back}>
          <Icon name="arrowBack" size={18} flipRtl />
          {t("lab.title")}
        </Link>
        <h1 className="headline-medium" style={{ margin: "6px 0 0" }}>
          {t(`lab.labs.${lab}.name`)}
        </h1>
      </motion.header>
      {list.length === 0 ? (
        <motion.section className={styles.empty} variants={riseItem}>
          <SokiMascot variant="full" className={styles.cat} />
          <p className="title-medium" style={{ margin: 0 }}>
            {t("lab.emptyTitle")}
          </p>
          <p className="body-medium muted" style={{ margin: 0 }}>
            {t("lab.emptyBody")}
          </p>
        </motion.section>
      ) : (
        <ul className={styles.list}>
          {list.map((e) => (
            <li key={e.id} id={e.id} className={styles.row}>
              {e.title}
            </li>
          ))}
        </ul>
      )}
    </motion.div>
  );
}
