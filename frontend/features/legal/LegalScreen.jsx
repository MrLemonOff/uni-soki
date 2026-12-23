"use client";

import { Fragment, createContext, useContext } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { riseItem, spring, stagger } from "../../motion/springs";
import { LEGAL_DOCS, LEGAL_VERSION, OWNER, legalContent } from "../../legal/docs";
import SiteLinks from "../status/SiteLinks";
import Icon from "../../components/Icon";
import LanguageMenu from "../../components/LanguageMenu";
import Logo from "../../components/Logo";
import styles from "./Legal.module.css";

const DOC_ICON = { terms: "gavel", privacy: "shield", cookies: "cookie", guidelines: "handshake", notice: "info" };

const OwnerContext = createContext(OWNER);

function Fill({ text, ui }) {
  const { lang } = useI18n();
  const owner = useContext(OwnerContext);
  const parts = String(text).split(/\{(\w+)\}/g);
  return parts.map((part, i) => {
    if (i % 2 === 0) return <Fragment key={i}>{part}</Fragment>;
    const value = owner[part];
    if (value != null) return <Fragment key={i}>{value[lang] ?? value}</Fragment>;
    return (
      <mark key={i} className={styles.fill} title={ui.toFill}>
        {ui.placeholders[part] ?? part}
      </mark>
    );
  });
}

const applies = (owner, text) => ![...String(text).matchAll(/\{(\w+)\}/g)].some(([, k]) => owner[k] === "");

export default function LegalScreen({ doc, owner = OWNER, version = LEGAL_VERSION, siteName = "Soki", links }) {
  const { lang, locale } = useI18n();
  const { ui, docs } = legalContent(lang);
  const d = docs[doc];
  const date = new Date(version).toLocaleDateString(locale, { year: "numeric", month: "long", day: "numeric" });

  return (
    <OwnerContext.Provider value={owner}>
    <div className={styles.screen}>
      <header className={styles.topBar}>
        <Link href="/" className={styles.brand}>
          <Logo size={34} />
          <span className="title-large wordmark">{siteName}</span>
        </Link>
        <LanguageMenu />
      </header>

      <nav className={styles.tabs} aria-label={ui.title}>
        {LEGAL_DOCS.map((key) => {
          const active = key === doc;
          return (
            <Link
              key={key}
              href={`/legal/${key}`}
              className={styles.tab}
              aria-current={active ? "page" : undefined}
              replace
              scroll={false}
            >
              {active && <motion.span layoutId="legal-pill" className={styles.tabPill} transition={spring.ios} />}
              <Icon name={DOC_ICON[key]} size={18} />
              <span>{docs[key].short}</span>
            </Link>
          );
        })}
      </nav>

      <motion.article
        key={`${doc}-${lang}`}
        className={styles.article}
        initial="initial"
        animate="animate"
        variants={stagger(0.04, 0)}
      >
        <motion.div variants={riseItem} className={styles.head}>
          <span className={styles.docIcon}>
            <Icon name={DOC_ICON[doc]} size={28} />
          </span>
          <h1 className="headline-medium" style={{ margin: 0 }}>
            {d.title}
          </h1>
          <p className="body-medium muted" style={{ margin: 0 }}>
            {ui.updated.replace("{date}", date)}
          </p>
        </motion.div>

        <motion.section variants={riseItem} className={styles.summary}>
          <h2 className="title-medium" style={{ margin: 0 }}>
            {ui.summary}
          </h2>
          <p className="body-large" style={{ margin: 0 }}>
            <Fill text={d.summary} ui={ui} />
          </p>
        </motion.section>

        {d.sections.length > 4 && (
          <motion.nav variants={riseItem} className={styles.toc} aria-label={ui.contents}>
            <h2 className="label-large" style={{ margin: 0 }}>
              {ui.contents}
            </h2>
            <ol>
              {d.sections.map((s, i) => (
                <li key={i}>
                  <a href={`#s${i + 1}`}>{s.h}</a>
                </li>
              ))}
            </ol>
          </motion.nav>
        )}

        {d.sections.map((s, i) => (
          <motion.section key={i} id={`s${i + 1}`} variants={riseItem} className={styles.section}>
            <h2 className="title-large" style={{ margin: 0 }}>
              {s.h}
            </h2>
            {s.p?.map((p, j) => (
              <p key={j} className="body-large">
                <Fill text={p} ui={ui} />
              </p>
            ))}
            {s.list && (
              <ul>
                {s.list.filter((li) => applies(owner, li)).map((li, j) => (
                  <li key={j} className="body-large">
                    <Fill text={li} ui={ui} />
                  </li>
                ))}
              </ul>
            )}
            {s.table && (
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {s.table.head.map((h) => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {s.table.rows.map((row) => (
                      <tr key={row[0]}>
                        {row.map((cell, j) => (
                          <td key={j} dir={j === 0 ? "ltr" : undefined}>
                            {j === 0 ? <code>{cell}</code> : cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </motion.section>
        ))}

        <motion.div variants={riseItem} className={styles.footer}>
          <Link href="/" className={styles.backLink}>
            <Icon name="arrowBack" size={20} flipRtl />
            {ui.back}
          </Link>
          <SiteLinks links={links} />
          <span className="body-medium muted">© {new Date().getFullYear()} {siteName}</span>
        </motion.div>
      </motion.article>
    </div>
    </OwnerContext.Provider>
  );
}
