"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import { postJSON } from "../../lib/api";
import { spring } from "../../motion/springs";
import Button from "../../components/Button";
import Icon from "../../components/Icon";
import { ChoiceQuestion } from "../courses/parts";
import { SubjectDot, fmtTime, subjectLabel, useNow, useQuizKeys } from "./parts";
import styles from "./Challenges.module.css";

export default function RunPlayer({ run: initialRun, answerUrl, pickRun, onFinished, color, label }) {
  const { t } = useI18n();
  const toast = useToast();
  const [run, setRun] = useState(initialRun);
  const [reveal, setReveal] = useState(null);
  const [busy, setBusy] = useState(false);
  const [shownAt, setShownAt] = useState(null);
  const now = useNow(250);
  const current = run.current;
  const q = reveal ? reveal.question : current?.question;
  const index = reveal ? reveal.index : current?.index ?? run.count;
  const answeredCount = run.answered.length + (reveal ? 1 : 0);
  const okCount = run.answered.filter((a) => a.correct).length + (reveal?.feedback.correct ? 1 : 0);

  useEffect(() => {
    if (!reveal && current) setShownAt(Date.now());
  }, [current?.index, reveal]);

  const elapsed = reveal ? reveal.feedback.ms ?? 0 : shownAt && now ? Math.max(0, now - shownAt) : 0;

  const pick = async (i) => {
    if (busy || reveal || !current) return;
    setBusy(true);
    const res = await postJSON(answerUrl, { index: current.index, picked: i });
    setBusy(false);
    if (!res.ok) {
      toast(t("challenges.errors.generic"), { icon: "error" });
      return;
    }
    const nextRun = pickRun(res);
    const ms = nextRun.answered.find((a) => a.index === current.index)?.ms ?? null;
    setReveal({ index: current.index, question: current.question, picked: res.feedback.picked, feedback: { ...res.feedback, ms }, nextRun, res });
  };

  const next = () => {
    if (!reveal) return;
    const { nextRun, res } = reveal;
    if (nextRun.done) {
      onFinished?.(nextRun, res);
      return;
    }
    setRun(nextRun);
    setReveal(null);
  };

  useQuizKeys({ count: q?.choices?.length ?? 0, onPick: pick, onNext: next, enabled: Boolean(q) });

  if (!q) return null;
  const last = index + 1 >= run.count;

  return (
    <div className={styles.player} style={{ "--c": q.color ?? color ?? "var(--md-sys-color-primary)" }}>
      <div className={styles.playerTop}>
        <span className={styles.playerCount}>{t("challenges.questionOf", { n: index + 1, total: run.count })}</span>
        <span className={styles.playerTimer} data-paused={Boolean(reveal) || undefined} aria-label={t("challenges.questionTime")}>
          <Icon name="timer" size={16} />
          <span dir="ltr">{fmtTime(elapsed)}</span>
        </span>
      </div>
      <div className={styles.dots} aria-hidden="true">
        {Array.from({ length: run.count }, (_, i) => {
          const done = run.answered.find((a) => a.index === i) ?? (reveal && reveal.index === i ? { correct: reveal.feedback.correct } : null);
          return <span key={i} className={styles.dotStep} data-state={done ? (done.correct ? "right" : "wrong") : i === index ? "current" : undefined} />;
        })}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={index} className={styles.qCard} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
          {q.missing ? (
            <div className={styles.missing}>
              <Icon name="info" size={22} />
              <span className="body-medium">{t("challenges.questionGone")}</span>
              {!reveal && (
                <Button variant="tonal" icon="skipNext" onClick={() => pick(0)} loading={busy}>
                  {t("challenges.skip")}
                </Button>
              )}
            </div>
          ) : (
            <>
              <div className={styles.qMeta}>
                <SubjectDot s={q} size={28} />
                <span className="label-large">{subjectLabel(t, q)}</span>
                {q.chapter && (
                  <span className={`${styles.qChapter} body-small muted`} lang={q.lang} dir="auto">
                    {q.chapter}
                  </span>
                )}
              </div>
              <div lang={q.lang} dir={q.dir} className={styles.qBody}>
                <ChoiceQuestion
                  q={q.q}
                  choices={q.choices}
                  picked={reveal ? reveal.picked : null}
                  answer={reveal ? reveal.feedback.answer : null}
                  why={reveal ? reveal.feedback.why : ""}
                  reveal={Boolean(reveal)}
                  onPick={pick}
                  disabled={busy}
                  labels={{ right: t("challenges.right"), wrong: t("challenges.wrong") }}
                />
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>
      <div className={styles.playerFoot}>
        <span className={`${styles.keysHint} body-small muted`}>{reveal ? t("challenges.keysNext") : t("challenges.keysPick")}</span>
        <span className={styles.playerScore} aria-live="polite">
          {label}
          <span className="label-large">{t("challenges.correctSoFar", { n: okCount, total: answeredCount })}</span>
        </span>
        <motion.span animate={{ opacity: reveal ? 1 : 0.5 }} transition={spring.ios}>
          <Button onClick={next} disabled={!reveal} icon={last ? "flag" : "arrowForward"} className={styles.flipIcon}>
            {last ? t("challenges.seeResult") : t("challenges.next")}
          </Button>
        </motion.span>
      </div>
    </div>
  );
}
