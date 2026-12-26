"use client";

import { useEffect, useState } from "react";
import useNear from "../nearby/useNear";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { riseItem, spring, stagger } from "../../motion/springs";
import { localDay } from "../../lib/useScreenTime";
import Button from "../../components/Button";
import Icon from "../../components/Icon";
import StreakRestore from "../../components/StreakRestore";
import SokiMascot from "../../mascot/SokiMascot";
import { ProgressRing, SubjectBadge } from "../courses/parts";
import FriendsNow from "./FriendsNow";
import styles from "./Home.module.css";

const QUICK = [
  { key: "together", href: "/together", icon: "groups", name: "nav.together", color: "#2f6fd6" },
  { key: "tds", href: "/tds", icon: "exam", name: "nav.tds", color: "#ec4899" },
  { key: "finals", href: "/finals", icon: "history", name: "nav.finals", color: "#7c5cd6" },
  { key: "editor", href: "/lab/programmation", icon: "code", name: "lab.editor", color: "#1f9a78" },
  { key: "ai", href: "/soki-ai", icon: "sparkle", name: "nav.sokiAi", color: "#d946ef" },
];

export default function HomeScreen({ stats, subjects = [], next, friends = [], questions = 0 }) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const [today, setToday] = useState(null);
  useEffect(() => setToday(new Date()), []);

  const seconds = today ? stats.screenTime[localDay(today)] ?? 0 : 0;
  const minutes = Math.floor(seconds / 60);
  const time = minutes >= 60 ? t("profile.screen.hm", { h: Math.floor(minutes / 60), m: minutes % 60 }) : t("profile.screen.m", { m: minutes });
  const week = Array.from({ length: 7 }, (_, i) => {
    const day = today ? new Date(today.getFullYear(), today.getMonth(), today.getDate() - (6 - i)) : null;
    return { key: i, seconds: day ? stats.screenTime[localDay(day)] ?? 0 : 0 };
  });
  const weekMax = Math.max(3600, ...week.map((d) => d.seconds));
  const ratio = stats.overall ? stats.overall.done / stats.overall.total : 0;
  const percent = Math.round(ratio * 100);
  const letter = new Intl.DateTimeFormat(locale, { weekday: "narrow", timeZone: "UTC" });

  const studyDone = Boolean(stats.streak.today);
  const dailyDone = stats.daily.status === "done";
  const streaks = [
    { key: "streak", href: "/profile", icon: "flame", title: t("home.stats.streak"), value: stats.streak.current, week: stats.streak.week, restored: stats.streak.restored, best: stats.streak.best, done: studyDone, status: t(studyDone ? "home.stats.streak_done" : "home.stats.streak_new") },
    { key: "daily", href: "/challenges", icon: "bolt", title: t("home.stats.daily"), value: stats.daily.streak, week: stats.daily.week, best: stats.daily.best, done: dailyDone, status: t(`home.stats.daily_${stats.daily.status}`) },
  ];
  const near = useNear();
  const nearby = new Set(near.peers.map((p) => p.username));

  return (
    <motion.div className={styles.page} initial="initial" animate="animate" variants={stagger(0.07, 0.05)}>
      <motion.section className={styles.hero} variants={riseItem}>
        <div className={styles.text}>
          <h1 className={styles.title}>
            {t("home.title1")}
            <br />
            <span className={styles.accent}>{t("home.title2")}</span>
          </h1>
          <p className={`body-large muted ${styles.subtitle}`}>{t("home.subtitle")}</p>
          <div className={styles.buttons}>
            <Button onClick={() => router.push(next ? `/courses/${next.course}/${next.lesson}` : "/courses")}>
              {t(next?.resume ? "home.resume" : "home.start")}
              <Icon name="arrowForward" size={20} flipRtl />
            </Button>
            <Button variant="tonal" icon="history" data-part="finals" onClick={() => router.push("/finals")}>
              {t("home.takeFinal")}
            </Button>
          </div>
        </div>
        <motion.div className={styles.art} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ ...spring.bouncy, delay: 0.15 }}>
          <SokiMascot variant="full" className={styles.mascot} title="Soki" />
        </motion.div>
      </motion.section>

      <motion.section variants={riseItem}>
        <div className={styles.quick}>
          {QUICK.map((q) => (
            <Link key={q.key} href={q.href} data-part={q.key === "editor" ? "lab" : q.key} className={styles.quickItem} style={{ "--h": q.color }}>
              <span className={styles.quickIcon}>
                <Icon name={q.icon} size={24} />
              </span>
              <span className={styles.rowText}>
                <span className="title-small">{t(q.name)}</span>
                <span className="body-small muted">{t(`home.tiles.${q.key}`, { n: questions })}</span>
              </span>
            </Link>
          ))}
        </div>
      </motion.section>

      <motion.section className={styles.board} variants={riseItem} aria-label={t("home.stats.title")}>
        {streaks.map((s) => (
          <Link key={s.key} href={s.href} data-part={s.key === "daily" ? "challenges" : undefined} className={`${styles.card} ${styles[s.key]}`}>
            <span className={styles.cardHead}>
              <span className={styles.chip}>
                <Icon name={s.icon} size={22} />
              </span>
              <span className="title-small">{s.title}</span>
            </span>
            <span className={styles.big}>{s.value}</span>
            <span className={styles.week}>
              {Array.from({ length: 7 }, (_, i) => (
                <span key={i} className={styles.day} data-done={s.week?.[i] || undefined} data-restored={s.restored?.[i] || undefined} data-today={i === stats.streak.todayIndex || undefined}>
                  <span className={styles.dot}>{(s.week?.[i] || s.restored?.[i]) && <Icon name="check" size={13} />}</span>
                  <small>{letter.format(new Date(Date.UTC(2024, 0, 1 + i)))}</small>
                </span>
              ))}
            </span>
            <span className={styles.status}>
              <Icon name={s.done ? "check" : "timer"} size={16} />
              {s.status}
            </span>
            <span className="body-small muted">{t("home.stats.best", { n: s.best })}</span>
          </Link>
        ))}

        <Link href="/courses" className={`${styles.card} ${styles.program}`}>
          <span className={styles.cardHead}>
            <span className={styles.chip}>
              <Icon name="book" size={22} />
            </span>
            <span className="title-small">{stats.overall ? t("home.ring") : t("home.stats.lessons")}</span>
          </span>
          <ProgressRing value={ratio} size={148} stroke={14} label={t("home.stats.program", { n: percent })}>
            <span className={styles.big}>{stats.overall ? `${percent}%` : stats.lessonsDone}</span>
          </ProgressRing>
          <span className="body-small muted">{stats.overall ? t("home.ringDone", { done: stats.overall.done, total: stats.overall.total }) : t("home.stats.lessons")}</span>
        </Link>

        <Link href="/profile/screen-time" className={`${styles.card} ${styles.screen}`}>
          <span className={styles.cardHead}>
            <span className={styles.chip}>
              <Icon name="timer" size={22} />
            </span>
            <span className="title-small">{t("home.stats.screen")}</span>
          </span>
          <span className={styles.big}>{time}</span>
          <span className={styles.bars} aria-hidden="true">
            {week.map((d, i) => (
              <span key={d.key} className={styles.bar} data-today={i === 6 || undefined} style={{ height: `${Math.max(8, (d.seconds / weekMax) * 100)}%` }} />
            ))}
          </span>
        </Link>
      </motion.section>

      {(stats.streak.restore?.missed > 0 || stats.streak.lost) && (
        <motion.section variants={riseItem}>
          <StreakRestore restore={stats.streak.restore} lost={stats.streak.lost} compact />
        </motion.section>
      )}

      {subjects.length > 0 && (
        <motion.section variants={riseItem}>
          <h2 className={styles.heading}>{t("home.subjects")}</h2>
          <div className={styles.subjects}>
            {subjects.map((s) => (
              <Link key={s.slug} href={`/courses/${s.slug}`} className={styles.subject} style={{ "--h": s.color }}>
                <ProgressRing value={s.total ? s.done / s.total : 0} size={96} stroke={8} color={s.color} label={t("home.ringDone", { done: s.done, total: s.total })}>
                  <SubjectBadge icon={s.icon} color={s.color} subject={s.subject} size={56} artSize={60} />
                </ProgressRing>
                <span className="title-small">{t(`courses.subjects.${s.subject}`)}</span>
                <span className="body-small muted">
                  {s.done}/{s.total}
                </span>
              </Link>
            ))}
          </div>
        </motion.section>
      )}

      <motion.section variants={riseItem}>
        <h2 className={styles.heading}>{t("home.friends.title")}</h2>
        <FriendsNow initial={friends} nearby={nearby} />
      </motion.section>
    </motion.div>
  );
}
