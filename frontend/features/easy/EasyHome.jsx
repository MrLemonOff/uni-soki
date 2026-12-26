"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import Icon from "../../components/Icon";
import { useI18n } from "../../i18n/I18nProvider";
import { riseItem, stagger } from "../../motion/springs";
import SokiMascot from "../../mascot/SokiMascot";
import { readEasy } from "./easyStore";
import styles from "./Easy.module.css";

export default function EasyHome({ groups }) {
  const { t } = useI18n();
  const [done, setDone] = useState({});
  useEffect(() => setDone(readEasy()), []);
  return (
    <motion.div className={styles.page} initial="initial" animate="animate" variants={stagger(0.04, 0.02)}>
      <motion.header className={styles.hero} variants={riseItem}>
        <div>
          <h1 className="headline-medium">{t("easy.title")}</h1>
          <p className="body-large muted">{t("easy.lead")}</p>
        </div>
        <SokiMascot variant="full" className={styles.cat} />
      </motion.header>
      {groups.map((g) => (
        <motion.section key={g.subject} variants={riseItem} style={{ "--c": g.color }}>
          <h2 className={styles.subject}>
            <img src={`/subjects/${g.subject}.png?v=1`} alt="" width="40" height="40" />
            {t(`courses.subjects.${g.subject}`)}
          </h2>
          <div className={styles.grid}>
            {g.lessons.map((l) => (
              <Link key={l.id} href={`/easy/${l.id}`} className={styles.tile} lang="fr" dir="ltr">
                <b>{l.title}</b>
                <small>{l.name}</small>
                {done[l.id] && <Icon name="checkCircle" size={22} />}
              </Link>
            ))}
          </div>
        </motion.section>
      ))}
    </motion.div>
  );
}
