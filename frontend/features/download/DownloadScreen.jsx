"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { riseItem, stagger } from "../../motion/springs";
import Icon from "../../components/Icon";
import { smoothScrollTo } from "../../lib/smoothScroll";
import SokiMascot from "../../mascot/SokiMascot";
import styles from "./Download.module.css";

const ellipse = (cx, cy, rx, ry) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0z`;

const TUX = [ellipse(12, 12.4, 6.6, 9), ellipse(12, 15.6, 4.1, 5), ellipse(10, 7.4, 1.1, 1.25), ellipse(14, 7.4, 1.1, 1.25), "M10.7 9h2.6L12 10.4z", ellipse(8.4, 21.7, 2.9, 1.3), ellipse(15.6, 21.7, 2.9, 1.3)].join("");

const APPLE =
  "M16.4 12.7c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9-.7 0-1.9-.8-3.1-.8-1.6 0-3.1.9-3.9 2.4-1.7 2.9-.4 7.2 1.2 9.6.8 1.2 1.7 2.5 3 2.4 1.2 0 1.6-.8 3.1-.8s1.8.8 3.1.8c1.3 0 2.1-1.2 2.9-2.4.9-1.3 1.3-2.6 1.3-2.7 0 0-2.6-1-2.7-4.1zM14 5.6c.7-.8 1.1-1.9 1-3-1 0-2.1.6-2.8 1.4-.6.7-1.2 1.8-1 2.9 1 .1 2.1-.5 2.8-1.3z";

const PATHS = {
  windows: "M3 5.6 10.4 4.5v7H3zM11.5 4.3 21 3v8.5h-9.5zM3 12.5h7.4v7L3 18.4zM11.5 12.5H21V21l-9.5-1.3z",
  android:
    "M17.6 9.48l1.84-3.18a.38.38 0 0 0-.66-.38l-1.87 3.23A11.4 11.4 0 0 0 12 8.2c-1.77 0-3.43.37-4.91.95L5.22 5.92a.38.38 0 0 0-.66.38L6.4 9.48A10.8 10.8 0 0 0 1 18h22a10.8 10.8 0 0 0-5.4-8.52zM7 15.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5zm10 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z",
  ios: APPLE,
  linux: TUX,
};

export function Glyph({ id, size = 24 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <path fill="currentColor" fillRule="evenodd" d={PATHS[id]} />
    </svg>
  );
}

const PLATFORMS = [
  { id: "windows", formats: [".exe", "x64"] },
  { id: "android", formats: ["Google Play", ".apk"] },
  { id: "ios", formats: ["App Store"] },
  { id: "linux", formats: [".deb", ".rpm", ".AppImage"] },
];

function detect() {
  const ua = navigator.userAgent || "";
  const touchMac = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  if (/iPhone|iPad|iPod/.test(ua) || touchMac) return "ios";
  if (/Android/.test(ua)) return "android";
  if (/Windows/.test(ua)) return "windows";
  if (/Linux|CrOS/.test(ua) && !/Mac OS X/.test(ua)) return "linux";
  return null;
}

function Mockup() {
  return (
    <div className={styles.art} aria-hidden="true">
      <div className={styles.window}>
        <div className={styles.winBar}>
          <span />
          <span />
          <span />
        </div>
        <div className={styles.winBody}>
          <div className={styles.winSide}>
            {[0, 1, 2, 3, 4].map((i) => (
              <i key={i} data-on={i === 1 || undefined} />
            ))}
          </div>
          <div className={styles.winMain}>
            <b className={styles.lineLg} />
            <b className={styles.lineSm} />
            <div className={styles.winCards}>
              <i />
              <i />
              <i />
            </div>
            <div className={styles.winRows}>
              <i />
              <i />
              <i />
            </div>
          </div>
        </div>
      </div>
      <div className={styles.phone}>
        <div className={styles.notch} />
        <div className={styles.phoneBody}>
          <SokiMascot variant="full" className={styles.phoneCat} />
          <b className={styles.lineSm} />
          <div className={styles.winRows}>
            <i />
            <i />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DownloadScreen({ installers }) {
  const { t } = useI18n();
  const [mine, setMine] = useState(undefined);

  useEffect(() => setMine(detect()), []);

  const scrollToAll = () => smoothScrollTo(document.getElementById("platforms"));
  const ready = (id) => installers[id] ?? null;
  const state = installers.windows && installers.android ? "Both" : installers.windows || installers.android ? "Ready" : "";
  const formats = (p) => (p.id === "android" && installers.android ? [".apk"] : p.formats);

  return (
    <motion.div className={styles.page} initial="initial" animate="animate" variants={stagger(0.07, 0.04)}>
      <motion.section className={styles.hero} variants={riseItem}>
        <div className={styles.heroText}>
          <span className={styles.badge}>{t(`download.badge${state}`)}</span>
          <h1 className={styles.title}>{t("download.title")}</h1>
          <p className={styles.lead}>{t("download.lead")}</p>
          <div className={styles.heroActions}>
            {ready(mine) ? (
              <a className={styles.primary} href={ready(mine).href} download>
                <Glyph id={mine} size={20} />
                {t("download.ctaFor", { device: t(`download.p.${mine}.name`) })}
              </a>
            ) : mine ? (
              <button type="button" className={styles.primary} disabled aria-disabled="true">
                <Glyph id={mine} size={20} />
                {t("download.ctaFor", { device: t(`download.p.${mine}.name`) })}
                <span className={styles.soon}>{t("download.soon")}</span>
              </button>
            ) : (
              <button type="button" className={styles.primary} onClick={scrollToAll}>
                <Icon name="download" size={20} />
                {t("download.pick")}
              </button>
            )}
            {mine && (
              <button type="button" className={styles.textBtn} onClick={scrollToAll}>
                {t("download.others")}
                <Icon name="expand" size={18} />
              </button>
            )}
          </div>
          {mine && <p className={styles.req}>{t(`download.p.${mine}.req`)}</p>}
        </div>
        <Mockup />
      </motion.section>

      <motion.section id="platforms" className={styles.section} variants={riseItem}>
        <h2 className={styles.h2}>{t("download.allTitle")}</h2>
        <p className={styles.sub}>{t("download.allLead")}</p>
        <ul className={styles.grid}>
          {PLATFORMS.map((p) => (
            <li key={p.id} className={styles.card} data-yours={p.id === mine || undefined}>
              <div className={styles.cardHead}>
                <span className={styles.logo}>
                  <Glyph id={p.id} size={30} />
                </span>
                {p.id === mine && <span className={styles.yours}>{t("download.yours")}</span>}
              </div>
              <h3 className={styles.cardName}>{t(`download.p.${p.id}.name`)}</h3>
              <p className={styles.cardText}>{t(`download.p.${p.id}.text`)}</p>
              <p className={styles.cardReq}>{t(`download.p.${p.id}.req`)}</p>
              <div className={styles.formats} dir="ltr">
                {formats(p).map((f) => (
                  <span key={f}>{f}</span>
                ))}
              </div>
              {ready(p.id) ? (
                <a className={styles.cardBtn} href={ready(p.id).href} download>
                  <Icon name="download" size={18} />
                  {t("download.cta")}
                  <span className={styles.soonSm}>{t(`download.${ready(p.id).unit}`, { size: ready(p.id).size })}</span>
                </a>
              ) : (
                <button type="button" className={styles.cardBtn} disabled aria-disabled="true">
                  <Icon name="download" size={18} />
                  {t("download.cta")}
                  <span className={styles.soonSm}>{t("download.soon")}</span>
                </button>
              )}
            </li>
          ))}
        </ul>
      </motion.section>

      <motion.section className={styles.features} variants={riseItem}>
        {[
          ["sync", "devices"],
          ["notify", "notifications"],
          ["free", "star"],
        ].map(([k, icon]) => (
          <div key={k} className={styles.feature}>
            <span className={styles.featureIcon}>
              <Icon name={icon} size={22} />
            </span>
            <h3 className={styles.featureTitle}>{t(`download.perks.${k}.title`)}</h3>
            <p className={styles.featureText}>{t(`download.perks.${k}.text`)}</p>
          </div>
        ))}
      </motion.section>

      <motion.p className={styles.note} variants={riseItem}>
        <Icon name="info" size={16} />
        {t(`download.note${state}`)}
      </motion.p>
    </motion.div>
  );
}
