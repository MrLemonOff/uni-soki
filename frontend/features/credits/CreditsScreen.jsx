"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { riseItem, stagger } from "../../motion/springs";
import Icon from "../../components/Icon";
import LanguageMenu from "../../components/LanguageMenu";
import Logo from "../../components/Logo";
import legal from "../legal/Legal.module.css";
import styles from "./Credits.module.css";
import { CREDIT_SECTIONS } from "./credits";

export default function CreditsScreen() {
  const { t } = useI18n();
  return (
    <div className={legal.screen}>
      <header className={legal.topBar}>
        <Link href="/" className={legal.brand}>
          <Logo size={34} />
          <span className="title-large wordmark">Soki</span>
        </Link>
        <LanguageMenu />
      </header>

      <motion.article className={legal.article} initial="initial" animate="animate" variants={stagger(0.04, 0)}>
        <motion.div variants={riseItem} className={legal.head}>
          <span className={legal.docIcon}>
            <Icon name="heart" size={28} />
          </span>
          <h1 className="headline-medium" style={{ margin: 0 }}>
            {t("credits.title")}
          </h1>
          <p className="body-medium muted" style={{ margin: 0 }}>
            {t("credits.lead")}
          </p>
        </motion.div>

        {CREDIT_SECTIONS.map((s) => (
          <motion.section key={s.id} variants={riseItem} className={styles.sec}>
            <h2 className="title-large" style={{ margin: 0 }}>
              {t(`credits.sections.${s.id}`)}
            </h2>
            <ul className={styles.list}>
              {s.items.map((it) => (
                <li key={it.id} className={styles.item}>
                  <span className={styles.name}>
                    {it.url ? (
                      <a href={it.url} target="_blank" rel="noopener noreferrer" dir="ltr">
                        {it.name}
                      </a>
                    ) : (
                      <span dir="ltr">{it.name}</span>
                    )}
                    {it.license && (
                      <span className={styles.license} title={t("credits.licenseLabel")} dir="ltr">
                        {it.license}
                      </span>
                    )}
                  </span>
                  <span className="body-medium muted">{t(`credits.items.${it.id}`)}</span>
                </li>
              ))}
            </ul>
          </motion.section>
        ))}

        <motion.div variants={riseItem} className={legal.footer}>
          <Link href="/" className={legal.backLink}>
            <Icon name="arrowBack" size={20} flipRtl />
            {t("credits.back")}
          </Link>
          <span className="body-medium muted">© {new Date().getFullYear()} Soki</span>
        </motion.div>
      </motion.article>
    </div>
  );
}
