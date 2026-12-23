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
import Avatar from "../../components/Avatar";
import StreakRestore from "../../components/StreakRestore";
import SokiMascot from "../../mascot/SokiMascot";
import { ProgressRing, SubjectBadge } from "../courses/parts";
import styles from "./Home.module.css";

export default function HomeScreen({ stats, subjects = [], next, friends = [] }) {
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
  const online = friends.filter((f) => f.online || nearby.has(f.username));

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
              {t("home.start")}
              <Icon name="arrowForward" size={20} flipRtl />
            </Button>
          </div>
        </div>
        <motion.div className={styles.art} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ ...spring.bouncy, delay: 0.15 }}>
          <SokiMascot variant="full" className={styles.mascot} title="Soki" />
        </motion.div>
      </motion.section>

      <motion.section className={styles.board} variants={riseItem} aria-label={t("home.stats.title")}>
        {streaks.map((s) => (
          <Link key={s.key} href={s.href} className={`${styles.card} ${styles[s.key]}`}>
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

      {next && (
        <motion.section variants={riseItem}>
          <Link href={`/courses/${next.course}/${next.lesson}`} className={styles.next}>
            <span className={styles.play}>
              <Icon name="play" size={24} flipRtl />
            </span>
            <span className={styles.rowText}>
              <span className={styles.nextKicker}>
                {next.resume ? t("courses.continueTitle") : t("courses.startTitle")} · {t(`courses.subjects.${next.subject}`)}
              </span>
              <span className="title-medium" lang={next.lang} dir="auto">
                {next.title}
              </span>
            </span>
            <Icon name="arrowForward" size={22} flipRtl />
          </Link>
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

      {online.length > 0 && (
        <motion.section variants={riseItem}>
          <h2 className={styles.heading}>{t("home.friends.online")}</h2>
          <div className={styles.online}>
            {online.map((f) => (
              <Link key={f.username} href={`/u/${f.username}`} className={styles.onlineItem}>
                <span className={styles.face} data-online data-near={nearby.has(f.username) || undefined}>
                  <Avatar avatar={f.avatar} name={f.displayName} size={64} alt="" />
                </span>
                <span className="title-small" dir="auto">
                  {f.displayName}
                </span>
              </Link>
            ))}
          </div>
        </motion.section>
      )}

      <motion.section variants={riseItem}>
        <h2 className={styles.heading}>{t("home.friends.title")}</h2>
        {friends.length === 0 ? (
          <p className={`body-medium muted ${styles.empty}`}>
            {t("home.friends.empty")} <Link href="/messages">{t("nav.messages")}</Link>
          </p>
        ) : (
          <div className={styles.friends}>
            {friends.map((f) => (
              <Link key={f.username} href={`/u/${f.username}`} className={styles.friend}>
                <span className={styles.face} data-online={f.online || undefined} data-near={nearby.has(f.username) || undefined}>
                  <Avatar avatar={f.avatar} name={f.displayName} size={44} alt="" />
                </span>
                <span className={styles.rowText}>
                  <span className="title-small" dir="auto">
                    {f.displayName}
                  </span>
                  <span className="body-small muted">{f.online ? t("home.friends.now") : <bdi dir="ltr">@{f.username}</bdi>}</span>
                </span>
              </Link>
            ))}
          </div>
        )}
      </motion.section>
    </motion.div>
  );
}
