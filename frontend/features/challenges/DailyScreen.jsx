"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import { getJSON, postJSON } from "../../lib/api";
import { formatDate } from "../../lib/format";
import { riseItem, stagger } from "../../motion/springs";
import Button from "../../components/Button";
import Icon from "../../components/Icon";
import RunPlayer from "./RunPlayer";
import RunResult from "./RunResult";
import { Countdown, PageHead, StreakPill } from "./parts";
import styles from "./Challenges.module.css";

export default function DailyScreen({ daily: initial }) {
  const { t, locale } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const [daily, setDaily] = useState(initial);
  const [attempt, setAttempt] = useState(null);
  const [phase, setPhase] = useState(initial.status === "new" ? "intro" : "loading");
  const [fresh, setFresh] = useState(false);
  const [busy, setBusy] = useState(false);

  const open = async () => {
    setBusy(true);
    const res = await postJSON("/api/challenges/daily");
    setBusy(false);
    if (!res.ok) {
      setPhase("intro");
      return toast(t(res.errors?.daily === "empty" ? "challenges.errors.empty" : "challenges.errors.generic"), { icon: "error" });
    }
    setAttempt(res.attempt);
    setPhase(res.attempt.run.done ? "result" : "play");
  };

  useEffect(() => {
    if (initial.status !== "new") open();
  }, []);

  const finished = async (run) => {
    setAttempt((a) => ({ ...a, run }));
    setFresh(true);
    setPhase("result");
    const res = await getJSON("/api/challenges/daily");
    if (res.ok) setDaily(res.daily);
    router.refresh();
  };

  const dateLabel = formatDate(`${daily.date}T12:00:00Z`, locale, { weekday: "long", day: "numeric", month: "long" });

  return (
    <motion.div className={styles.page} initial="initial" animate="animate" variants={stagger(0.06, 0.04)}>
      <motion.div variants={riseItem}>
        <PageHead title={t("challenges.daily.title")} sub={dateLabel} backLabel={t("challenges.title")}>
          <StreakPill streak={daily.streak} t={t} />
        </PageHead>
      </motion.div>
      <AnimatePresence mode="wait" initial={false}>
        {phase === "intro" && (
          <motion.section key="intro" className={styles.introCard} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22 }}>
            <span className={styles.introBadge}>
              <Icon name="event" size={30} />
            </span>
            <h2 className={styles.introTitle}>{t("challenges.daily.introTitle")}</h2>
            <p className="body-large muted" style={{ margin: 0 }}>
              {t("challenges.daily.introBody", { track: t(`courses.tracks.${daily.track}.name`) })}
            </p>
            <ul className={styles.rules}>
              <li>
                <Icon name="help" size={18} />
                {t("challenges.daily.rule1")}
              </li>
              <li>
                <Icon name="lock" size={18} />
                {t("challenges.daily.rule2")}
              </li>
              <li>
                <Icon name="timer" size={18} />
                {t("challenges.daily.rule3")}
              </li>
            </ul>
            <Button icon="play" onClick={open} loading={busy}>
              {t("challenges.daily.start")}
            </Button>
          </motion.section>
        )}
        {phase === "loading" && (
          <motion.div key="loading" className={styles.skeletonCard} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <span className={styles.skel} style={{ width: "40%" }} />
            <span className={styles.skel} style={{ width: "90%", height: 22 }} />
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={styles.skel} style={{ height: 52 }} />
            ))}
          </motion.div>
        )}
        {phase === "play" && attempt && (
          <motion.div key="play" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <RunPlayer run={attempt.run} answerUrl={`/api/challenges/attempts/${attempt.id}/answer`} pickRun={(res) => res.attempt.run} onFinished={finished} />
          </motion.div>
        )}
        {phase === "result" && attempt && (
          <motion.div key="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <RunResult
              run={attempt.run}
              celebrate={fresh}
              note={
                <div className={styles.comeBack}>
                  <Icon name="hourglass" size={20} />
                  <span>
                    {t("challenges.daily.comeBack")} <Countdown to={daily.nextResetAt} className={styles.countdownText} onDone={() => router.refresh()} />
                  </span>
                </div>
              }
            >
              <Link href="/challenges/practice" className={styles.linkBtn}>
                <Icon name="target" size={18} />
                {t("challenges.daily.practiceMore")}
              </Link>
              <Link href="/challenges" className={styles.linkBtnTonal}>
                {t("challenges.backHome")}
              </Link>
            </RunResult>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
