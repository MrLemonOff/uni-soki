"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { riseItem, stagger } from "../../motion/springs";
import Dialog from "../../components/Dialog";
import Button from "../../components/Button";
import styles from "./Challenges.module.css";

const COLORS = {
  first_daily: "#e0912f",
  streak_7: "#d9622b",
  streak_30: "#b8452a",
  perfect_daily: "#c9a227",
  sprint_16: "#3f7dd1",
  first_win: "#7a5bc7",
  duels_10: "#5b45a8",
  all_subjects: "#2f9663",
  practice_100: "#1f8f8a",
  streak_3: "#e07a3a",
  daily_10: "#3a8f5f",
  perfect_5: "#b8962a",
  speedy: "#d14b7a",
  streak_14: "#cf6a2c",
  daily_30: "#2f7f55",
  duels_3: "#8a63d2",
  duels_25: "#6a4bb8",
};

function Glyph({ id }) {
  const w = { fill: "none", stroke: "#fff", strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round" };
  switch (id) {
    case "first_daily":
      return (
        <g {...w}>
          <path d="M20 38h24" />
          <path d="M24 38a8 8 0 0 1 16 0" fill="#fff" fillOpacity="0.95" />
          <path d="M32 22v4M21.5 26.5l2.8 2.8M42.5 26.5l-2.8 2.8M17 33h3.5M47 33h-3.5" />
          <path d="M24 43h16" strokeOpacity="0.7" />
        </g>
      );
    case "streak_7":
    case "streak_30":
      return (
        <g>
          <path d="M32 17c1.5 5 7.5 8 7.5 15.5a7.5 7.5 0 0 1-15 0c0-3.6 2-5.8 3.6-7.4.3 2.4 1.5 3.6 2.7 4.1C30.4 25 30.8 20.5 32 17z" fill="#fff" />
          <text x="32" y="47.5" textAnchor="middle" fontSize={id === "streak_7" ? "11" : "10"} fontWeight="800" fill="#fff" fontFamily="inherit">
            {id === "streak_7" ? "7" : "30"}
          </text>
        </g>
      );
    case "perfect_daily":
      return <path d="M32 18.5l4.1 8.4 9.2 1.3-6.7 6.5 1.6 9.2-8.2-4.3-8.2 4.3 1.6-9.2-6.7-6.5 9.2-1.3z" fill="#fff" stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />;
    case "sprint_16":
      return (
        <g {...w}>
          <circle cx="32" cy="34.5" r="10.5" />
          <path d="M32 34.5l4.5-4.5M29 20h6M32 20v3.5M42 25.5l1.8-1.8" />
        </g>
      );
    case "first_win":
      return (
        <g {...w}>
          <path d="M22 42l14-14M36 28l3-7-7 3M20 38l6 6M19 45l3-3" />
          <path d="M43 39.5l1.2 2.5 2.8.4-2 2 .5 2.8-2.5-1.3-2.5 1.3.5-2.8-2-2 2.8-.4z" fill="#fff" strokeWidth="1" />
        </g>
      );
    case "duels_10":
      return (
        <g {...w}>
          <path d="M20 40l-2-14 8 6 6-10 6 10 8-6-2 14z" fill="#fff" fillOpacity="0.95" />
          <path d="M20 45h24" />
        </g>
      );
    case "all_subjects":
      return (
        <g>
          <circle cx="32" cy="32" r="12" fill="none" stroke="#fff" strokeWidth="2.4" />
          <path d="M32 32V20a12 12 0 0 1 11.4 8.3z" fill="#fff" />
          <path d="M32 32l11.4-3.7a12 12 0 0 1-4.4 13.4z" fill="#fff" fillOpacity="0.7" />
          <path d="M32 32l7 9.7a12 12 0 0 1-14 0z" fill="#fff" fillOpacity="0.45" />
        </g>
      );
    case "practice_100":
      return (
        <g {...w}>
          <circle cx="30" cy="34" r="11" />
          <circle cx="30" cy="34" r="5.5" />
          <path d="M30 34l14-14M39 20h5v5" />
        </g>
      );
    case "streak_3":
      return (
        <g>
          <path d="M32 19c1.3 4.4 6.6 7 6.6 13.7a6.6 6.6 0 0 1-13.2 0c0-3.2 1.8-5.1 3.2-6.5.3 2.1 1.3 3.2 2.4 3.6C30.6 27 31 23 32 19z" fill="#fff" />
          <text x="32" y="46.5" textAnchor="middle" fontSize="11" fontWeight="800" fill="#fff" fontFamily="inherit">
            3
          </text>
        </g>
      );
    case "daily_10":
      return (
        <g {...w}>
          <rect x="19" y="21" width="26" height="23" rx="4" />
          <path d="M19 28h26M26 18v6M38 18v6" />
          <path d="M26 35l4 4 8-8" />
        </g>
      );
    case "perfect_5":
      return (
        <g fill="#fff">
          <path d="M32 19l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3-5.8 3 1.1-6.5-4.7-4.6 6.5-.9z" />
          <path d="M20 41h24" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
          <text x="32" y="50" textAnchor="middle" fontSize="9" fontWeight="800" fontFamily="inherit">
            x5
          </text>
        </g>
      );
    case "speedy":
      return <path d="M35 17L22 35h8l-2 12 13-18h-8z" fill="#fff" />;
    case "streak_14":
      return (
        <g>
          <path d="M32 19c1.3 4.4 6.6 7 6.6 13.7a6.6 6.6 0 0 1-13.2 0c0-3.2 1.8-5.1 3.2-6.5.3 2.1 1.3 3.2 2.4 3.6C30.6 27 31 23 32 19z" fill="#fff" />
          <text x="32" y="46.5" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff" fontFamily="inherit">
            14
          </text>
        </g>
      );
    case "daily_30":
      return (
        <g {...w}>
          <rect x="19" y="21" width="26" height="23" rx="4" />
          <path d="M19 28h26M26 18v6M38 18v6" />
          <path d="M26 36h12M26 40h8" />
        </g>
      );
    case "duels_3":
      return (
        <g {...w}>
          <path d="M21 42l16-16M43 42L27 26" />
          <path d="M37 26l3-6-6 3M27 26l-3-6 6 3" />
        </g>
      );
    case "duels_25":
      return (
        <g>
          <path d="M20 40l-2-14 8 6 6-10 6 10 8-6-2 14z" fill="#fff" />
          <path d="M20 45h24" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="32" cy="22" r="2.4" fill="#fff" />
        </g>
      );
    default:
      return null;
  }
}

export function BadgeArt({ id, earned, size = 64 }) {
  const c = COLORS[id] ?? "#888";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={styles.badgeArt} data-earned={earned || undefined} aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill={c} fillOpacity={earned ? 0.22 : 0.12} />
      <circle cx="32" cy="32" r="25" fill={c} />
      <circle cx="32" cy="32" r="25" fill="none" stroke="#fff" strokeOpacity="0.28" strokeWidth="1.5" strokeDasharray="2 3" />
      <path d="M12 26a21 21 0 0 1 33-13" fill="none" stroke="#fff" strokeOpacity="0.22" strokeWidth="3" strokeLinecap="round" />
      <Glyph id={id} />
    </svg>
  );
}

export default function BadgeStrip({ badges, compact = false }) {
  const { t, locale } = useI18n();
  const [open, setOpen] = useState(null);
  const earned = badges.filter((b) => b.earned).length;
  const sorted = compact ? [...badges].sort((a, b) => Number(b.earned) - Number(a.earned)) : badges;
  const fmt = (n) => Number(n).toLocaleString(locale);
  return (
    <>
      <div className={styles.badgeHead}>
        <span className="label-large muted">{t("challenges.badges.count", { n: fmt(earned), total: fmt(badges.length) })}</span>
      </div>
      <motion.ul className={styles.badgeStrip} initial="initial" animate="animate" variants={stagger(0.04, 0.05)}>
        {sorted.map((b) => (
          <motion.li key={b.id} variants={riseItem}>
            <button type="button" className={styles.badge} data-earned={b.earned || undefined} onClick={() => setOpen(b)}>
              <BadgeArt id={b.id} earned={b.earned} size={60} />
              <span className={styles.badgeName}>{t(`challenges.badges.${b.id}.name`)}</span>
              {!b.earned && (
                <span className={styles.badgeBar}>
                  <span style={{ width: `${(b.value / b.goal) * 100}%` }} />
                </span>
              )}
            </button>
          </motion.li>
        ))}
      </motion.ul>
      <Dialog
        open={Boolean(open)}
        onClose={() => setOpen(null)}
        title={open ? t(`challenges.badges.${open.id}.name`) : ""}
        actions={
          <Button variant="text" onClick={() => setOpen(null)}>
            {t("challenges.close")}
          </Button>
        }
      >
        {open && (
          <div className={styles.badgeDialog}>
            <BadgeArt id={open.id} earned={open.earned} size={96} />
            <p className="body-large" style={{ margin: 0 }}>
              {t(`challenges.badges.${open.id}.desc`, { n: fmt(open.goal) })}
            </p>
            <p className={styles.badgeState} data-earned={open.earned || undefined}>
              {open.earned ? t("challenges.badges.earned") : t("challenges.badges.progress", { value: fmt(open.value), goal: fmt(open.goal) })}
            </p>
          </div>
        )}
      </Dialog>
    </>
  );
}
