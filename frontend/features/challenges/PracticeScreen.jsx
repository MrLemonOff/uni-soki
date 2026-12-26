"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import { getJSON, postJSON } from "../../lib/api";
import { riseItem, spring, stagger } from "../../motion/springs";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import Icon from "../../components/Icon";
import RunPlayer from "./RunPlayer";
import RunResult from "./RunResult";
import { EmptyNote, PageHead, SubjectDot, subjectLabel } from "./parts";
import styles from "./Challenges.module.css";

function Accuracy({ stats, t, locale }) {
  if (!stats || !stats.answered) return <span className="body-small muted">{t("challenges.practice.notYet")}</span>;
  const pct = Math.round((stats.correct / stats.answered) * 100);
  return (
    <span className={styles.accuracy}>
      <span className={styles.accBar}>
        <motion.span initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ ...spring.iosSoft, delay: 0.1 }} />
      </span>
      <span className="body-small muted">{t("challenges.practice.accuracy", { pct: pct.toLocaleString(locale), n: stats.answered.toLocaleString(locale) })}</span>
    </span>
  );
}

function SubjectCard({ s, t, locale, onOpen }) {
  return (
    <motion.li variants={riseItem}>
      <button type="button" className={styles.subjectCard} style={{ "--c": s.color }} onClick={() => onOpen(s)}>
        <span className={styles.subjectCardTop}>
          <SubjectDot s={s} size={44} />
          <span className={styles.subjectCount}>{t("challenges.practice.questions", { n: s.count.toLocaleString(locale) })}</span>
        </span>
        <span className={styles.subjectName}>{subjectLabel(t, s)}</span>
        <Accuracy stats={s.stats} t={t} locale={locale} />
      </button>
    </motion.li>
  );
}

export default function PracticeScreen({ data: initial }) {
  const { t, locale } = useI18n();
  const toast = useToast();
  const [data, setData] = useState(initial);
  const [picker, setPicker] = useState(null);
  const [chapter, setChapter] = useState("");
  const [session, setSession] = useState(null);
  const [phase, setPhase] = useState("pick");
  const [busy, setBusy] = useState(false);
  const [showSkills, setShowSkills] = useState(false);

  const start = async (source, chap) => {
    setBusy(true);
    const res = await postJSON("/api/challenges/practice", { kind: source.kind, slug: source.slug, chapter: chap || null });
    setBusy(false);
    if (!res.ok) return toast(t("challenges.errors.generic"), { icon: "error" });
    setPicker(null);
    setSession({ source, chapter: chap, attempt: res.attempt });
    setPhase("play");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const finished = async (run) => {
    setSession((s) => ({ ...s, attempt: { ...s.attempt, run } }));
    setPhase("result");
    const res = await getJSON("/api/challenges/practice");
    if (res.ok) setData(res);
  };

  const back = () => {
    setPhase("pick");
    setSession(null);
  };

  const sessionTitle = session ? subjectLabel(t, session.source) : "";

  return (
    <motion.div className={styles.page} initial="initial" animate="animate" variants={stagger(0.06, 0.04)}>
      <motion.div variants={riseItem}>
        <PageHead title={t("challenges.practice.title")} sub={phase === "pick" ? t("challenges.practice.sub") : sessionTitle} backLabel={t("challenges.title")}>
          {phase !== "pick" && (
            <Button variant="tonal" icon="apps" onClick={back}>
              {t("challenges.practice.subjects")}
            </Button>
          )}
        </PageHead>
      </motion.div>

      <AnimatePresence mode="wait" initial={false}>
        {phase === "pick" && (
          <motion.div key="pick" className={styles.stack} initial="initial" animate="animate" exit={{ opacity: 0 }} variants={stagger(0.05, 0.02)}>
            <motion.h2 variants={riseItem} className={styles.sectionTitle}>
              {t("challenges.practice.yourTrack", { track: t(`courses.tracks.${data.track}.name`) })}
            </motion.h2>
            <motion.div variants={riseItem}>
              <Link href="/challenges/sprint" className={styles.emptyRow} data-link="">
                <Icon name="timer" size={26} />
                <span className={styles.emptyText}>
                  <span className="title-small">{t("challenges.home.sprint")}</span>
                  <span className="body-medium muted">{t("challenges.home.sprintSub")}</span>
                </span>
                <Icon name="chevronRight" size={20} flipRtl />
              </Link>
            </motion.div>
            {data.subjects.length === 0 ? (
              <EmptyNote icon="book" title={t("challenges.practice.emptyTitle")} body={t("challenges.practice.emptyBody")} />
            ) : (
              <motion.ul className={styles.subjectGrid} initial="initial" animate="animate" variants={stagger(0.04, 0.04)}>
                {data.subjects.map((s) => (
                  <SubjectCard
                    key={s.slug}
                    s={s}
                    t={t}
                    locale={locale}
                    onOpen={(x) => {
                      setChapter("");
                      setPicker(x);
                    }}
                  />
                ))}
              </motion.ul>
            )}
          </motion.div>
        )}
        {phase === "play" && session && (
          <motion.div key={`play-${session.attempt.id}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <RunPlayer run={session.attempt.run} answerUrl={`/api/challenges/attempts/${session.attempt.id}/answer`} pickRun={(res) => res.attempt.run} onFinished={finished} color={session.source.color} />
          </motion.div>
        )}
        {phase === "result" && session && (
          <motion.div key={`result-${session.attempt.id}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <RunResult run={session.attempt.run}>
              <Button icon="restart" onClick={() => start(session.source, session.chapter)} loading={busy}>
                {t("challenges.practice.again")}
              </Button>
              <Button variant="tonal" icon="apps" onClick={back}>
                {t("challenges.practice.other")}
              </Button>
            </RunResult>
          </motion.div>
        )}
      </AnimatePresence>

      <Dialog
        open={Boolean(picker)}
        onClose={() => setPicker(null)}
        title={picker ? subjectLabel(t, picker) : ""}
        icon="target"
        actions={
          <>
            <Button variant="text" onClick={() => setPicker(null)}>
              {t("challenges.cancel")}
            </Button>
            <Button icon="play" onClick={() => start(picker, chapter)} loading={busy}>
              {t("challenges.practice.start")}
            </Button>
          </>
        }
      >
        {picker && (
          <div className={styles.chapterPick}>
            <p className="body-medium muted" style={{ margin: 0 }}>
              {t("challenges.practice.pickChapter")}
            </p>
            <ul className={styles.chapterList} role="radiogroup" aria-label={t("challenges.practice.pickChapter")}>
              {[{ id: "", title: t("challenges.practice.allChapters"), count: picker.count }, ...picker.chapters].map((c) => (
                <li key={c.id || "all"}>
                  <button type="button" role="radio" aria-checked={chapter === c.id} className={styles.chapterItem} data-on={chapter === c.id || undefined} onClick={() => setChapter(c.id)}>
                    <span className={styles.radio} />
                    <span className={styles.chapterTitle} lang={c.id ? picker.lang : undefined} dir="auto">
                      {c.title}
                    </span>
                    <span className="body-small muted">{c.count.toLocaleString(locale)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Dialog>
    </motion.div>
  );
}
