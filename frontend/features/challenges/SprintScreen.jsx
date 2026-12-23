"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import { getJSON, patchJSON, postJSON } from "../../lib/api";
import { formatDate } from "../../lib/format";
import { useClientReady } from "../messages/msgUtils";
import { riseItem, stagger } from "../../motion/springs";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import Icon from "../../components/Icon";
import SegmentedButton from "../../components/SegmentedButton";
import { ChoiceQuestion } from "../courses/parts";
import { EmptyNote, PageHead, ReviewItem, ScoreRing, SubjectDot, fmtTime, subjectLabel, useNow, useQuizKeys } from "./parts";
import styles from "./Challenges.module.css";

function Setup({ data, onStart, busy, onOpen }) {
  const { t, locale } = useI18n();
  const [choice, setChoice] = useState("");
  const ready = useClientReady();
  const options = [{ slug: "", label: t("challenges.sprint.mixedAll"), icon: "shuffle" }, ...data.subjects.map((s) => ({ slug: s.slug, label: subjectLabel(t, s), s }))];
  return (
    <motion.div className={styles.stack} initial="initial" animate="animate" exit={{ opacity: 0 }} variants={stagger(0.05, 0.02)}>
      {data.open && (
        <motion.button type="button" variants={riseItem} className={styles.resumeBanner} onClick={() => onOpen(data.open.id)}>
          <Icon name="timer" size={22} />
          <span className={styles.resumeBannerText}>
            <span className="title-small">{t("challenges.sprint.resumeTitle")}</span>
            <span className="body-small muted">{t("challenges.sprint.resumeBody")}</span>
          </span>
          <Icon name="arrowForward" size={20} flipRtl />
        </motion.button>
      )}
      <motion.section variants={riseItem} className={styles.introCard} data-align="start">
        <div className={styles.sprintFacts}>
          <span className={styles.fact}>
            <b>{data.size}</b>
            <span>{t("challenges.sprint.factQuestions")}</span>
          </span>
          <span className={styles.fact}>
            <b>{Math.round(data.limitMs / 60000)}</b>
            <span>{t("challenges.sprint.factMinutes")}</span>
          </span>
          <span className={styles.fact}>
            <Icon name="flag" size={22} />
            <span>{t("challenges.sprint.factFlag")}</span>
          </span>
        </div>
        <h2 className={styles.sectionTitle} style={{ margin: 0 }}>
          {t("challenges.sprint.pick")}
        </h2>
        <ul className={styles.optionGrid} role="radiogroup" aria-label={t("challenges.sprint.pick")}>
          {options.map((o) => (
            <li key={o.slug || "mixed"}>
              <button type="button" role="radio" aria-checked={choice === o.slug} className={styles.optionChip} data-on={choice === o.slug || undefined} onClick={() => setChoice(o.slug)} style={{ "--c": o.s?.color ?? "var(--md-sys-color-primary)" }}>
                {o.s ? <SubjectDot s={o.s} size={28} /> : <SubjectDot s={{ icon: "shuffle" }} size={28} />}
                <span>{o.label}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="body-small muted" style={{ margin: 0 }}>
          {t("challenges.sprint.rules")}
        </p>
        <Button icon="play" onClick={() => onStart(choice)} loading={busy} disabled={!data.subjects.length}>
          {t("challenges.sprint.start")}
        </Button>
      </motion.section>
      <motion.section variants={riseItem}>
        <h2 className={styles.sectionTitle}>{t("challenges.sprint.history")}</h2>
        {data.history.length === 0 ? (
          <EmptyNote icon="timer" title={t("challenges.sprint.historyEmpty")} body={t("challenges.sprint.historyEmptyBody")} />
        ) : (
          <ul className={styles.historyList}>
            {data.history.map((h) => (
              <li key={h.id}>
                <button type="button" className={styles.historyItem} onClick={() => onOpen(h.id)}>
                  <SubjectDot s={h.source ?? { icon: "shuffle" }} size={36} />
                  <span className={styles.historyText}>
                    <span className="title-small">{subjectLabel(t, h.source)}</span>
                    <span className="body-small muted">
                      {ready ? formatDate(h.startedAt, locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : null}
                      <span className={styles.dot}>{t(`challenges.sprint.status.${h.status}`)}</span>
                    </span>
                  </span>
                  <span className={styles.historyScore} data-good={h.total && h.score / h.total >= 0.8 ? true : undefined}>
                    {h.score}
                    <small>/{h.total}</small>
                  </span>
                  <span className="body-small muted" dir="ltr">
                    {fmtTime(h.timeMs)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </motion.section>
    </motion.div>
  );
}

function Test({ sprint, onDone }) {
  const { t } = useI18n();
  const toast = useToast();
  const [index, setIndex] = useState(() => Math.max(0, sprint.questions.findIndex((q) => q.picked === null)));
  const [answers, setAnswers] = useState(() => sprint.questions.map((q) => q.picked));
  const [flags, setFlags] = useState(() => new Set(sprint.questions.filter((q) => q.flagged).map((q) => q.index)));
  const [confirm, setConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [saveState, setSaveState] = useState("saved");
  const offset = useRef(Date.parse(sprint.now) - Date.now());
  const dirty = useRef(false);
  const latest = useRef({ answers, flags });
  latest.current = { answers, flags };
  const now = useNow(500);
  const left = now === null ? sprint.limitMs : Math.max(0, Date.parse(sprint.deadline) - (now + offset.current));
  const q = sprint.questions[index].question;
  const answeredCount = answers.filter((a) => a !== null).length;

  const payload = () => ({ answers: Object.fromEntries(latest.current.answers.map((a, i) => [i, a])), flags: [...latest.current.flags] });

  const submit = useCallback(async () => {
    setSubmitting(true);
    const res = await postJSON(`/api/challenges/sprint/${sprint.id}`, payload());
    setSubmitting(false);
    setConfirm(false);
    if (res.sprint && res.sprint.status !== "open") return onDone(res.sprint, res.errors?.sprint === "time_up");
    toast(t("challenges.errors.generic"), { icon: "error" });
  }, [sprint.id]);

  useEffect(() => {
    if (!dirty.current) return;
    setSaveState("saving");
    const id = setTimeout(async () => {
      const res = await patchJSON(`/api/challenges/sprint/${sprint.id}`, payload());
      if (res.ok) {
        dirty.current = false;
        setSaveState("saved");
      } else if (res.sprint && res.sprint.status !== "open") onDone(res.sprint, true);
      else setSaveState("error");
    }, 450);
    return () => clearTimeout(id);
  }, [answers, flags]);

  const timedOut = useRef(false);
  useEffect(() => {
    if (left === 0 && !timedOut.current) {
      timedOut.current = true;
      submit();
    }
  }, [left, submit]);

  const pick = (i) => {
    if (submitting || left === 0) return;
    dirty.current = true;
    setAnswers((a) => a.map((v, k) => (k === index ? (v === i ? null : i) : v)));
  };
  const go = (i) => setIndex(Math.max(0, Math.min(sprint.questions.length - 1, i)));
  const toggleFlag = () => {
    dirty.current = true;
    setFlags((f) => {
      const n = new Set(f);
      if (n.has(index)) n.delete(index);
      else n.add(index);
      return n;
    });
  };

  useQuizKeys({ count: q.missing ? 0 : q.choices.length, onPick: pick, onNext: () => go(index + 1), enabled: !confirm });

  const low = left < 2 * 60_000;

  return (
    <div className={styles.sprint}>
      <div className={styles.sprintBar}>
        <span className={styles.sprintClock} data-low={low || undefined} role="timer" aria-label={t("challenges.sprint.timeLeft")}>
          <Icon name="timer" size={20} />
          <span dir="ltr">{fmtTime(left)}</span>
        </span>
        <span className={styles.sprintProgress}>
          <span className="label-large">{t("challenges.sprint.answered", { n: answeredCount, total: sprint.questions.length })}</span>
          <span className={styles.saveState} data-state={saveState}>
            {t(`challenges.sprint.save.${saveState}`)}
          </span>
        </span>
        <Button icon="send" size="small" onClick={() => (answeredCount < sprint.questions.length ? setConfirm(true) : submit())} loading={submitting} className={styles.flipIcon}>
          {t("challenges.sprint.submit")}
        </Button>
      </div>

      <div className={styles.sprintBody}>
        <div className={styles.sprintMain}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={index} className={styles.qCard} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }} style={{ "--c": q.color ?? "var(--md-sys-color-primary)" }}>
              <div className={styles.qMeta}>
                <span className={styles.qNum}>{t("challenges.questionOf", { n: index + 1, total: sprint.questions.length })}</span>
                {!q.missing && (
                  <>
                    <SubjectDot s={q} size={26} />
                    <span className="label-large">{subjectLabel(t, q)}</span>
                  </>
                )}
                <button type="button" className={styles.flagBtn} data-on={flags.has(index) || undefined} onClick={toggleFlag} aria-pressed={flags.has(index)}>
                  <Icon name="flag" size={18} />
                  <span>{flags.has(index) ? t("challenges.sprint.flagged") : t("challenges.sprint.flag")}</span>
                </button>
              </div>
              {q.missing ? (
                <div className={styles.missing}>
                  <Icon name="info" size={22} />
                  <span className="body-medium">{t("challenges.questionGone")}</span>
                </div>
              ) : (
                <div lang={q.lang} dir={q.dir} className={styles.qBody}>
                  <ChoiceQuestion q={q.q} choices={q.choices} picked={answers[index]} onPick={pick} labels={{ right: "", wrong: "" }} disabled={submitting || left === 0} />
                </div>
              )}
            </motion.div>
          </AnimatePresence>
          <div className={styles.sprintNav}>
            <Button variant="tonal" icon="arrowBack" onClick={() => go(index - 1)} disabled={index === 0} className={styles.flipIcon}>
              {t("challenges.sprint.prev")}
            </Button>
            {index + 1 < sprint.questions.length ? (
              <Button variant={answers[index] === null ? "tonal" : "filled"} icon={answers[index] === null ? "skipNext" : "arrowForward"} onClick={() => go(index + 1)} className={styles.flipIcon}>
                {answers[index] === null ? t("challenges.sprint.skip") : t("challenges.next")}
              </Button>
            ) : (
              <Button icon="send" onClick={() => (answeredCount < sprint.questions.length ? setConfirm(true) : submit())} className={styles.flipIcon}>
                {t("challenges.sprint.submit")}
              </Button>
            )}
          </div>
          <span className={`${styles.sprintHint} body-small muted`}>{t("challenges.sprint.keys")}</span>
        </div>
        <aside className={styles.navigator} aria-label={t("challenges.sprint.navigator")}>
          <span className="label-large muted">{t("challenges.sprint.navigator")}</span>
          <div className={styles.navGrid}>
            {sprint.questions.map((_, i) => (
              <button key={i} type="button" className={styles.navCell} data-current={i === index || undefined} data-answered={answers[i] !== null || undefined} data-flagged={flags.has(i) || undefined} onClick={() => go(i)} aria-label={t("challenges.sprint.goTo", { n: i + 1 })}>
                {i + 1}
                {flags.has(i) && <span className={styles.navFlag} />}
              </button>
            ))}
          </div>
          <div className={styles.navLegend}>
            <span>
              <i data-k="answered" />
              {t("challenges.sprint.legendAnswered")}
            </span>
            <span>
              <i data-k="flagged" />
              {t("challenges.sprint.legendFlagged")}
            </span>
            <span>
              <i />
              {t("challenges.sprint.legendEmpty")}
            </span>
          </div>
        </aside>
      </div>

      <Dialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title={t("challenges.sprint.confirmTitle")}
        icon="send"
        actions={
          <>
            <Button variant="text" onClick={() => setConfirm(false)}>
              {t("challenges.sprint.keepGoing")}
            </Button>
            <Button onClick={submit} loading={submitting}>
              {t("challenges.sprint.submitNow")}
            </Button>
          </>
        }
      >
        <p className="body-medium" style={{ margin: 0 }}>
          {t("challenges.sprint.confirmBody", { n: sprint.questions.length - answeredCount })}
        </p>
      </Dialog>
    </div>
  );
}

function Review({ sprint, timedOut, onAgain, onBack, busy }) {
  const { t } = useI18n();
  const [filter, setFilter] = useState("all");
  const items = useMemo(
    () =>
      sprint.review.filter((r) => {
        if (filter === "wrong") return r.correct !== true && !r.missing;
        if (filter === "flagged") return r.flagged;
        return true;
      }),
    [sprint, filter],
  );
  const pct = sprint.total ? sprint.score / sprint.total : 0;
  return (
    <motion.div className={styles.result} initial="initial" animate="animate" variants={stagger(0.06, 0.04)}>
      <motion.section className={styles.resultCard} variants={riseItem}>
        {timedOut && (
          <span className={styles.timeUp}>
            <Icon name="hourglass" size={18} />
            {t("challenges.sprint.timeUp")}
          </span>
        )}
        <ScoreRing score={sprint.score} total={sprint.total} good={pct >= 0.8} />
        <h2 className={styles.resultTitle}>{pct >= 0.8 ? t("challenges.sprint.great") : pct >= 0.5 ? t("challenges.sprint.ok") : t("challenges.sprint.low")}</h2>
        <div className={styles.resultStats}>
          <span className={styles.stat}>
            <Icon name="timer" size={18} />
            <span>
              {t("challenges.sprint.used")} <b dir="ltr">{fmtTime(sprint.timeMs)}</b> / <span dir="ltr">{fmtTime(sprint.limitMs)}</span>
            </span>
          </span>
          <span className={styles.stat}>
            <Icon name="flag" size={18} />
            <span>{t("challenges.sprint.flaggedCount", { n: sprint.review.filter((r) => r.flagged).length })}</span>
          </span>
        </div>
        <div className={styles.resultActions}>
          <Button icon="restart" onClick={onAgain} loading={busy}>
            {t("challenges.sprint.again")}
          </Button>
          <Button variant="tonal" onClick={onBack}>
            {t("challenges.sprint.backSetup")}
          </Button>
        </div>
      </motion.section>
      <motion.section variants={riseItem}>
        <div className={styles.reviewHeadRow}>
          <h2 className={styles.sectionTitle} style={{ margin: 0 }}>
            {t("challenges.result.review")}
          </h2>
          <SegmentedButton
            label={t("challenges.result.review")}
            value={filter}
            onChange={setFilter}
            check={false}
            options={[
              { value: "all", label: t("challenges.sprint.filterAll") },
              { value: "wrong", label: t("challenges.sprint.filterWrong") },
              { value: "flagged", label: t("challenges.sprint.filterFlagged") },
            ]}
          />
        </div>
        {items.length === 0 ? (
          <EmptyNote icon="checkCircle" title={t("challenges.sprint.filterEmpty")} />
        ) : (
          <ol className={styles.reviewList}>
            {items.map((r) => (
              <ReviewItem key={r.index} item={r} index={r.index} t={t} />
            ))}
          </ol>
        )}
      </motion.section>
    </motion.div>
  );
}

export default function SprintScreen({ data: initial, initialSprint }) {
  const { t } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const [data, setData] = useState(initial);
  const [sprint, setSprint] = useState(initialSprint ?? null);
  const [timedOut, setTimedOut] = useState(initialSprint?.status === "timeout");
  const [busy, setBusy] = useState(false);
  const lastChoice = useRef(initialSprint?.source?.slug ?? "");

  const phase = !sprint ? "setup" : sprint.status === "open" ? "test" : "review";

  const reload = async () => {
    const res = await getJSON("/api/challenges/sprint");
    if (res.ok) setData(res);
  };

  const start = async (slug) => {
    lastChoice.current = slug;
    setBusy(true);
    const res = await postJSON("/api/challenges/sprint", { slug: slug || null });
    setBusy(false);
    if (!res.ok) return toast(t("challenges.errors.generic"), { icon: "error" });
    setTimedOut(false);
    setSprint(res.sprint);
    router.replace(`/challenges/sprint?id=${res.sprint.id}`, { scroll: false });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const open = async (id) => {
    const res = await getJSON(`/api/challenges/sprint/${id}`);
    if (!res.ok) return toast(t("challenges.errors.generic"), { icon: "error" });
    setTimedOut(res.sprint.status === "timeout");
    setSprint(res.sprint);
    router.replace(`/challenges/sprint?id=${id}`, { scroll: false });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const done = (s, late) => {
    setTimedOut(late || s.status === "timeout");
    setSprint(s);
    reload();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const backToSetup = () => {
    setSprint(null);
    reload();
    router.replace("/challenges/sprint", { scroll: false });
  };

  return (
    <motion.div className={styles.page} initial="initial" animate="animate" variants={stagger(0.06, 0.04)}>
      {phase !== "test" && (
        <motion.div variants={riseItem}>
          <PageHead title={t("challenges.sprint.title")} sub={phase === "setup" ? t("challenges.sprint.sub") : subjectLabel(t, sprint.source)} backLabel={t("challenges.title")} />
        </motion.div>
      )}
      <AnimatePresence mode="wait" initial={false}>
        {phase === "setup" && (
          <motion.div key="setup" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <Setup data={data} onStart={start} busy={busy} onOpen={open} />
          </motion.div>
        )}
        {phase === "test" && (
          <motion.div key={`test-${sprint.id}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <Test sprint={sprint} onDone={done} />
          </motion.div>
        )}
        {phase === "review" && (
          <motion.div key={`review-${sprint.id}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <Review sprint={sprint} timedOut={timedOut} onAgain={() => start(lastChoice.current)} onBack={backToSetup} busy={busy} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
