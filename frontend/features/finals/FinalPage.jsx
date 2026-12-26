"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { riseItem, spring, stagger } from "../../motion/springs";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import Icon from "../../components/Icon";
import ShareSheet from "../../components/ShareSheet";
import SokiMascot from "../../mascot/SokiMascot";
import { Inline } from "../courses/Inline";
import { QcmInput } from "../tds/ChoiceInputs";
import { ExamFigure, FigureContext, FigureViewer } from "../tds/FigureViewer";
import Rich from "../tds/Rich";
import SubjectPicture from "../tds/SubjectPicture";
import { openAi, quoted } from "../soki-ai/aiWindow";
import PageLinks from "../embeds/PageLinks";
import sheet from "../tds/SheetPage.module.css";
import { formatClock, formatDuration, formatNumber, OUT_OF } from "../tds/tdStore";
import PaperViewer from "./PaperViewer";
import { bestOf, EMPTY, isBlank, lessonsOf, markOf, readFinal, resultOf, saveFinal, shownItem } from "./finalStore";
import { examName, fullName } from "./labels";
import { useRoomProgress, useSharedState, useSpace } from "../../live/shared";
import styles from "./Finals.module.css";

const PASS = 10;

const STATE_ICON = { right: "check", wrong: "close", partial: "circle", blank: "remove" };

const SHARED = ["answers", "flags", "checked"];
const OWN = ["history", "read"];

function useFinal(id) {
  const [state, setState] = useState(EMPTY);
  const [ready, setReady] = useState(false);
  const space = useSpace();
  const away = Boolean(space && !space.mine);
  useEffect(() => {
    setState(away ? EMPTY : readFinal(id));
    setReady(true);
  }, [id, away, space?.view]);
  const replace = useCallback(
    (fn) =>
      setState((prev) => {
        const next = fn(prev);
        if (!away) saveFinal(id, next);
        return next;
      }),
    [id, away],
  );
  const update = useCallback((fn) => replace((prev) => ({ ...fn(prev), at: Date.now() })), [replace]);
  useSharedState(state, replace, { maps: SHARED, skip: OWN });
  return { state, update, ready };
}

function useClock(running) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!running) return undefined;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [running]);
  return now;
}

function AnswerSheet({ items, state, marks, onJump, t }) {
  return (
    <div className={styles.sheet} dir="ltr" role="group" aria-label={t("finals.sheet")}>
      {items.map((i) => {
        const filled = !isBlank(state.answers[i.n]);
        const mark = marks?.[i.n]?.state;
        return (
          <button key={i.n} type="button" data-on={filled || undefined} data-state={mark} data-flag={state.flags[i.n] || undefined} onClick={() => onJump(i.n)} aria-label={`${t("finals.question", { n: i.n })}${mark ? `, ${t(`finals.state.${mark}`)}` : filled ? `, ${t("finals.answered")}` : ""}`}>
            {i.n}
          </button>
        );
      })}
    </div>
  );
}

function Question({ item, state, mode, mark, rule, onAnswer, onFlag, onCheck, onRetry, onAsk, t, locale }) {
  const value = state.answers[item.n];
  const open = mode === "done" || (mode === "train" && state.checked[item.n]);
  const multi = Array.isArray(item.answer);
  const shownMark = open ? (mark ?? markOf(item, value, rule)) : null;
  return (
    <motion.article className={styles.question} id={`q-${item.n}`} data-state={shownMark?.state} variants={riseItem}>
      <header className={styles.qTop}>
        <span className={styles.qNum} dir="ltr">
          {item.n}
        </span>
        <span className={styles.qPts}>
          {t(item.pts === 1 ? "exams.page.pt" : "exams.page.pts", { n: formatNumber(item.pts, locale) })}
        </span>
        {multi && <span className={styles.qMulti}>{t("finals.multi")}</span>}
        {item.out && <span className={styles.qMulti}>{t("finals.out")}</span>}
        {shownMark && (
          <span className={styles.qState} data-state={shownMark.state}>
            <Icon name={STATE_ICON[shownMark.state]} size={16} />
            {t(`finals.state.${shownMark.state}`)}
            {shownMark.pts !== 0 && (
              <b dir="ltr">
                {shownMark.pts > 0 ? "+" : ""}
                {formatNumber(shownMark.pts, locale)}
              </b>
            )}
          </span>
        )}
        {!open && mode === "exam" && (
          <button type="button" className={styles.flag} data-on={state.flags[item.n] || undefined} aria-pressed={!!state.flags[item.n]} onClick={onFlag}>
            <Icon name="flag" size={16} />
            {t("finals.flag")}
          </button>
        )}
      </header>
      <div className={styles.qText} lang="fr" dir="ltr">
        <Rich text={item.q} run={mode !== "exam"} />
        {item.img && <ExamFigure b={{ fig: item.img, alt: t("finals.figure") }} />}
      </div>
      <QcmInput item={open ? shownItem(item, value) : item} value={value} checked={open} onChange={onAnswer} lang="fr" t={t} />
      {!open && (
        <div className={styles.qActions}>
          {mode === "train" && (
            <button type="button" className={sheet.check} onClick={onCheck} disabled={isBlank(value)}>
              <Icon name="check" size={18} />
              {t("exams.page.check")}
            </button>
          )}
          {mode === "train" && (
            <button type="button" className={sheet.reveal} data-needs-net="" data-part="ai" onClick={onAsk}>
              <Icon name="lightbulb" size={18} />
              {t("tds.hint")}
            </button>
          )}
          {!isBlank(value) && (
            <button type="button" className={sheet.reveal} onClick={() => onAnswer(null)}>
              <Icon name="eraser" size={18} />
              {t("finals.leaveBlank")}
            </button>
          )}
        </div>
      )}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={spring.ios} style={{ overflow: "hidden" }}>
            <div className={styles.why}>
              <div lang="fr" dir="ltr">
                <Rich text={item.a} />
              </div>
              {item.note && (
                <p className={styles.erratum} lang="fr" dir="ltr">
                  <Icon name="info" size={18} />
                  <span>
                    <Inline text={item.note} />
                  </span>
                </p>
              )}
              <div className={styles.qActions}>
                {item.lesson && (
                  <Link href={item.lesson.href} className={sheet.reveal}>
                    <Icon name="school" size={18} />
                    <bdi lang="fr">{item.lesson.title}</bdi>
                  </Link>
                )}
                <button type="button" className={sheet.reveal} data-needs-net="" data-part="ai" onClick={onAsk}>
                  <Icon name="sparkle" size={18} />
                  {t("finals.explain")}
                </button>
                {mode === "train" && (
                  <button type="button" className={sheet.reveal} onClick={onRetry}>
                    <Icon name="restart" size={18} />
                    {t("exams.page.retry")}
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}

function StartPanel({ exam, state, onStart, t, locale }) {
  const best = bestOf(state.history);
  const penalty = exam.rule.share ? t("finals.ruleShare", { n: exam.rule.share * 100 }) : exam.rule.wrong ? t("finals.ruleWrong", { n: formatNumber(exam.rule.wrong, locale) }) : t("finals.ruleNone");
  return (
    <section className={styles.start}>
      <div className={styles.modes}>
        <button type="button" className={styles.mode} data-main="" onClick={() => onStart("exam")}>
          <Icon name="timer" size={28} />
          <span className="title-medium">{t("finals.modeExam")}</span>
          <span className="body-medium">{t("finals.modeExamBody", { time: formatDuration(exam.duration, t) })}</span>
        </button>
        <button type="button" className={styles.mode} onClick={() => onStart("train")}>
          <Icon name="lightbulb" size={28} />
          <span className="title-medium">{t("finals.modeTrain")}</span>
          <span className="body-medium">{t("finals.modeTrainBody")}</span>
        </button>
      </div>
      <ul className={styles.rules}>
        <li>
          <Icon name="check" size={18} />
          {exam.points === exam.total ? t("finals.ruleRight") : t("finals.ruleRightVaries")}
        </li>
        <li>
          <Icon name="close" size={18} />
          {penalty}
        </li>
        <li>
          <Icon name="remove" size={18} />
          {t("finals.ruleBlank")}
        </li>
        <li>
          <Icon name="calculate" size={18} />
          {t("finals.ruleScale", { max: formatNumber(exam.points, locale) })}
        </li>
      </ul>
      {best != null && (
        <p className={styles.best}>
          <Icon name="trophy" size={20} />
          {t("finals.best", { note: formatNumber(best, locale), n: state.history.length })}
        </p>
      )}
    </section>
  );
}

function Result({ exam, state, result, items, onRetake, onWrong, t, locale }) {
  const lessons = lessonsOf(items, result.marks);
  const last = state.history[state.history.length - 1];
  const before = state.history.slice(0, -1);
  const previous = bestOf(before);
  const delta = previous == null ? null : Math.round((result.note - previous) * 100) / 100;
  const toRedo = result.count.wrong + result.count.partial + result.count.blank;
  return (
    <section className={styles.result} data-pass={result.note >= PASS || undefined}>
      <div className={styles.resultTop}>
        <div className={styles.note}>
          <b>{formatNumber(result.note, locale)}</b>
          <span>/ {OUT_OF}</span>
        </div>
        <div className={styles.resultText}>
          <h2 className="title-large">{t(result.note >= 16 ? "finals.great" : result.note >= PASS ? "finals.passed" : "finals.failed")}</h2>
          <p className="body-medium">
            {t("finals.resultLine", { points: formatNumber(result.points, locale), max: formatNumber(result.max, locale) })} {last?.spent ? t("finals.resultTime", { time: formatClock(last.spent) }) : ""}
          </p>
          {delta != null && delta !== 0 && (
            <p className="body-medium">
              <Icon name={delta > 0 ? "arrowUp" : "arrowDown"} size={16} /> {t(delta > 0 ? "finals.better" : "finals.lower", { n: formatNumber(Math.abs(delta), locale) })}
            </p>
          )}
        </div>
        <SokiMascot variant="full" className={styles.resultCat} />
      </div>
      <ul className={styles.tally}>
        {["right", "wrong", "partial", "blank"]
          .filter((k) => k !== "partial" || result.count.partial)
          .map((k) => (
            <li key={k} data-state={k}>
              <b>{result.count[k]}</b>
              {t(`finals.state.${k}`)}
            </li>
          ))}
      </ul>
      {result.lost > 0 && (
        <p className={styles.lost}>
          <Icon name="info" size={20} />
          <span>{t("finals.lost", { lost: formatNumber(result.lost, locale), note: formatNumber(result.noteIfBlank, locale) })}</span>
        </p>
      )}
      {lessons.length > 0 && (
        <div className={styles.lessons}>
          <h3 className="title-medium">{t("finals.toReview")}</h3>
          {lessons.map((l) => (
            <Link key={l.id} href={l.href}>
              <span className={styles.lessonTitle}>
                <bdi lang="fr">{l.title}</bdi>
              </span>
              <span className={styles.lessonBar} aria-hidden="true">
                <i style={{ width: `${(l.right / l.total) * 100}%` }} />
              </span>
              <span dir="ltr">
                {l.right}/{l.total}
              </span>
              <Icon name="arrowForward" size={18} flipRtl />
            </Link>
          ))}
        </div>
      )}
      <div className={styles.resultActions}>
        <Button icon="restart" onClick={onRetake}>
          {t("finals.retake")}
        </Button>
        {toRedo > 0 && (
          <Button variant="tonal" icon="target" onClick={onWrong}>
            {t("finals.redoWrong", { n: toRedo })}
          </Button>
        )}
      </div>
    </section>
  );
}

export default function FinalPage({ exam }) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const { state, update, ready } = useFinal(exam.id);
  const [dialog, setDialog] = useState(null);
  const [paper, setPaper] = useState(false);
  const [figure, setFigure] = useState(null);
  const [only, setOnly] = useState("all");
  const top = useRef(null);
  const { mode } = state;
  const running = mode === "exam";
  const now = useClock(running);
  const limit = (exam.duration ?? 90) * 60;
  const elapsed = running && state.startedAt ? Math.max(0, (now - state.startedAt) / 1000) : 0;
  const left = Math.max(0, limit - elapsed);

  const all = useMemo(() => exam.parts.flatMap((p) => p.items), [exam]);
  const items = useMemo(() => (state.only ? all.filter((i) => state.only.includes(i.n)) : all), [all, state.only]);
  const result = useMemo(() => (mode === "done" ? resultOf(items, state.answers, exam.rule) : null), [mode, items, state.answers, exam.rule]);
  const answered = items.filter((i) => !isBlank(state.answers[i.n])).length;
  useRoomProgress(mode ? answered : 0, items.length);
  const trained = mode === "train" ? items.filter((i) => state.checked[i.n]) : [];
  const trainedRight = trained.filter((i) => markOf(i, state.answers[i.n], exam.rule).state === "right").length;
  const figures = useMemo(() => ({ open: setFigure, drawings: state.drawings || {}, openLabel: t("exams.viewer.open") }), [state.drawings, t]);

  const toTop = () => requestAnimationFrame(() => top.current?.scrollIntoView({ block: "start" }));

  const start = (next, onlyItems = null) => {
    update((s) => ({ ...EMPTY, history: s.history, mode: next, only: onlyItems, startedAt: next === "exam" ? Date.now() : null }));
    setOnly("all");
    setPaper(false);
    toTop();
  };

  const finish = useCallback(
    (auto) => {
      update((s) => {
        if (s.mode !== "exam") return s;
        const r = resultOf(all, s.answers, exam.rule);
        const spent = Math.round(Math.min(limit, (Date.now() - s.startedAt) / 1000));
        return { ...s, mode: "done", auto, history: [...s.history, { note: r.note, at: Date.now(), spent }].slice(-20) };
      });
      setDialog(null);
      requestAnimationFrame(() => top.current?.scrollIntoView({ block: "start" }));
    },
    [all, exam.rule, limit, update],
  );

  useEffect(() => {
    if (ready && running && state.startedAt && left <= 0) finish(true);
  }, [ready, running, state.startedAt, left, finish]);

  const quit = () => {
    update((s) => ({ ...EMPTY, history: s.history }));
    setDialog(null);
    toTop();
  };

  const answer = (n, v) => update((s) => ({ ...s, answers: { ...s.answers, [n]: v } }));
  const jump = (n) => {
    setOnly("all");
    requestAnimationFrame(() => document.getElementById(`q-${n}`)?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  const ask = (item, part) => {
    const choices = item.choices.map(([k, c]) => `${k}. ${c}`).join("\n");
    const mine = [].concat(state.answers[item.n] ?? []).join(", ");
    const known = mode === "done" || state.checked[item.n];
    openAi({ text: `${quoted(`${part.intro ? `${part.intro}\n` : ""}${item.q}\n${choices}`)}\n\n${t(known ? "finals.explainPrompt" : "tds.askPrompt")}${known && mine ? ` ${t("finals.myAnswer", { answer: mine })}` : ""}`, send: true });
  };

  const again = () => (exam.mix ? router.push(`/finals/mix-${exam.subject}-${1 + Math.floor(Math.random() * 9999)}`) : start("exam"));
  const redo = () => start("train", items.filter((i) => result.marks[i.n].state !== "right").map((i) => i.n));

  const visible = (i) => (!state.only || state.only.includes(i.n)) && (mode !== "done" || only === "all" || (only === "wrong" ? ["wrong", "partial"].includes(result.marks[i.n].state) : result.marks[i.n].state === "blank"));
  const parts = mode ? exam.parts.map((p) => ({ ...p, items: p.items.filter(visible) })).filter((p) => p.items.length) : [];
  const hasPaper = !!(exam.files.subject || exam.files.correction);
  const paperFiles = running ? { subject: exam.files.subject, correction: null } : exam.files;
  const flagged = Object.values(state.flags).filter(Boolean).length;

  return (
    <FigureContext.Provider value={figures}>
      <motion.div ref={top} className={sheet.page} data-final="" initial="initial" animate="animate" variants={stagger(0.04, 0.02)}>
        <motion.div className={styles.topRow} variants={riseItem}>
          <Link href="/finals" className={sheet.back}>
            <Icon name="arrowBack" size={20} flipRtl />
            {t("finals.back")}
          </Link>
        </motion.div>

        <motion.header className={sheet.hero} data-compact={mode ? "" : undefined} variants={riseItem}>
          <span className={sheet.heroIcon}>
            <SubjectPicture subject={exam.subject} size={52} />
          </span>
          <div className={sheet.heroText}>
            <div className={sheet.chips}>
              <span className={sheet.chip}>{t(`courses.subjects.${exam.subject}`)}</span>
              <span className={sheet.chip} data-tone={exam.session === "retake" ? "rattrapage" : "normale"}>
                {t(`finals.session.${exam.session}`)}
              </span>
            </div>
            <h1 className="headline-medium" style={{ margin: 0 }}>
              <bdi lang="fr">{examName(exam, t)}</bdi> {exam.year && <bdi dir="ltr">{exam.year}</bdi>}
            </h1>
            <PageLinks title={examName(exam, t)} />
            <ul className={sheet.heroMeta}>
              <li>
                <Icon name="timer" size={18} />
                <b>{formatDuration(exam.duration, t)}</b>
              </li>
              <li>
                <Icon name="check" size={18} />
                <b>{t("tds.questions", { n: exam.total })}</b>
              </li>
              {exam.track && (
                <li>
                  <Icon name="groups" size={18} />
                  <bdi>{exam.track}</bdi>
                </li>
              )}
            </ul>
          </div>
          <SokiMascot variant="full" className={sheet.heroCat} />
          <button type="button" className={sheet.heroShare} onClick={() => setDialog("share")} aria-label={t("exams.page.share")} title={t("exams.page.share")}>
            <Icon name="share" size={20} />
          </button>
        </motion.header>

        {!mode && (
          <motion.div className={styles.notes} variants={riseItem}>
            {exam.solvedBySoki && (
              <p>
                <Icon name="info" size={20} />
                {t("finals.solvedBySoki")}
              </p>
            )}
            {exam.mix && (
              <p>
                <Icon name="info" size={20} />
                {t("finals.mixNote")}
              </p>
            )}
          </motion.div>
        )}

        {ready && !mode && (
          <motion.div variants={riseItem}>
            <StartPanel exam={exam} state={state} onStart={start} t={t} locale={locale} />
          </motion.div>
        )}

        {result && (
          <motion.div variants={riseItem}>
            <Result exam={exam} state={state} result={result} items={items} onRetake={again} onWrong={redo} t={t} locale={locale} />
          </motion.div>
        )}

        {hasPaper && (!running || paperFiles.subject) && (
          <motion.div variants={riseItem}>
            <button type="button" className={styles.paperToggle} aria-expanded={paper} onClick={() => setPaper((p) => !p)}>
              <Icon name="description" size={20} />
              <span>{t(paper ? "finals.hidePaper" : "finals.showPaper")}</span>
              <Icon name={paper ? "expandLess" : "expand"} size={20} />
            </button>
            {paper && <PaperViewer key={running ? "run" : "all"} files={paperFiles} />}
          </motion.div>
        )}

        {mode && (
          <div className={sheet.layout}>
            <aside className={`${sheet.side} ${styles.side}`}>
              <div className={sheet.panel}>
                {running && (
                  <div className={styles.clock} data-low={left < 300 || undefined}>
                    <span className="label-large">{t("finals.timeLeft")}</span>
                    <b dir="ltr">{formatClock(left)}</b>
                  </div>
                )}
                {mode === "train" && (
                  <div className={styles.clock}>
                    <span className="label-large">{t(state.only ? "finals.redoTitle" : "finals.modeTrain")}</span>
                    <b dir="ltr">
                      {trainedRight}/{trained.length}
                    </b>
                    <span className="body-small">{t("finals.trainCount", { done: trained.length, total: items.length })}</span>
                  </div>
                )}
                <span className="label-large">{running ? t("finals.answeredOf", { n: answered, total: items.length }) : t("finals.sheet")}</span>
                <AnswerSheet items={items} state={state} marks={result?.marks ?? Object.fromEntries(trained.map((i) => [i.n, markOf(i, state.answers[i.n], exam.rule)]))} onJump={jump} t={t} />
              </div>
              {running && (
                <Button icon="send" onClick={() => setDialog("submit")}>
                  {t("finals.submit")}
                </Button>
              )}
              {mode !== "done" && (
                <Button variant="text" onClick={() => setDialog("quit")}>
                  {t(running ? "finals.quit" : "finals.stopTrain")}
                </Button>
              )}
              {mode === "done" && (
                <div className={styles.filter} role="radiogroup" aria-label={t("finals.filter")}>
                  {[
                    ["all", items.length],
                    ["wrong", result.count.wrong + result.count.partial],
                    ["blank", result.count.blank],
                  ].map(([k, n]) => (
                    <button key={k} type="button" role="radio" aria-checked={only === k} data-on={only === k || undefined} disabled={!n} onClick={() => setOnly(k)}>
                      {t(`finals.show.${k}`)}
                      <b>{n}</b>
                    </button>
                  ))}
                </div>
              )}
            </aside>

            <div className={sheet.main}>
              {parts.map((p) => (
                <section key={p.items[0].n} className={styles.part}>
                  {p.title && (
                    <h2 className="title-large" lang="fr">
                      <Inline text={p.title} />
                    </h2>
                  )}
                  {(p.intro || p.img) && (
                    <div className={styles.intro} lang="fr" dir="ltr">
                      {p.intro && <Rich text={p.intro} />}
                      {p.img && <ExamFigure b={{ fig: p.img, alt: t("finals.figure") }} />}
                    </div>
                  )}
                  {p.items.map((i) => (
                    <Question
                      key={i.n}
                      item={i}
                      state={state}
                      mode={mode}
                      mark={result?.marks[i.n]}
                      rule={exam.rule}
                      onAnswer={(v) => answer(i.n, v)}
                      onFlag={() => update((s) => ({ ...s, flags: { ...s.flags, [i.n]: !s.flags[i.n] } }))}
                      onCheck={() => update((s) => ({ ...s, checked: { ...s.checked, [i.n]: true } }))}
                      onRetry={() => update((s) => ({ ...s, checked: { ...s.checked, [i.n]: false }, answers: { ...s.answers, [i.n]: null } }))}
                      onAsk={() => ask(i, p)}
                      t={t}
                      locale={locale}
                    />
                  ))}
                </section>
              ))}
              {running && (
                <div className={styles.center}>
                  <Button icon="send" onClick={() => setDialog("submit")}>
                    {t("finals.submit")}
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}

        {running && (
          <div className={styles.dock}>
            <span className={styles.dockTime} data-low={left < 300 || undefined} dir="ltr">
              {formatClock(left)}
            </span>
            <button type="button" className={styles.dockSheet} onClick={() => setDialog("sheet")}>
              <Icon name="gridView" size={18} />
              <span dir="ltr">
                {answered}/{items.length}
              </span>
            </button>
            <Button onClick={() => setDialog("submit")}>{t("finals.submit")}</Button>
          </div>
        )}

        <Dialog
          open={dialog === "submit"}
          onClose={() => setDialog(null)}
          icon="send"
          title={t("finals.submitTitle")}
          actions={
            <>
              <Button variant="text" onClick={() => setDialog(null)}>
                {t("finals.keepGoing")}
              </Button>
              <Button onClick={() => finish(false)}>{t("finals.submit")}</Button>
            </>
          }
        >
          <p className="body-medium" style={{ margin: 0 }}>
            {answered === items.length ? t("finals.submitAll") : t("finals.submitBody", { n: items.length - answered })} {flagged ? t("finals.submitFlags", { n: flagged }) : ""}
          </p>
        </Dialog>
        <Dialog
          open={dialog === "quit"}
          onClose={() => setDialog(null)}
          icon="logout"
          title={t(running ? "finals.quitTitle" : "finals.stopTitle")}
          actions={
            <>
              <Button variant="text" onClick={() => setDialog(null)}>
                {t("finals.keepGoing")}
              </Button>
              <Button onClick={quit}>{t(running ? "finals.quit" : "finals.stopTrain")}</Button>
            </>
          }
        >
          <p className="body-medium" style={{ margin: 0 }}>
            {t("finals.quitBody")}
          </p>
        </Dialog>
        <Dialog
          open={dialog === "sheet"}
          onClose={() => setDialog(null)}
          icon="gridView"
          title={t("finals.sheet")}
          actions={
            <Button variant="text" onClick={() => setDialog(null)}>
              {t("finals.keepGoing")}
            </Button>
          }
        >
          <AnswerSheet
            items={items}
            state={state}
            onJump={(n) => {
              setDialog(null);
              setTimeout(() => jump(n), 260);
            }}
            t={t}
          />
        </Dialog>
        <ShareSheet open={dialog === "share"} onClose={() => setDialog(null)} url={`/finals/${exam.id}`} title={fullName(exam, t)} subtitle={t("finals.title")} />
        {figure && <FigureViewer key={figure.fig} fig={figure} drawing={state.drawings?.[figure.fig]} onSave={(d) => update((s) => ({ ...s, drawings: { ...s.drawings, [figure.fig]: d.s.length ? d : undefined } }))} onClose={() => setFigure(null)} t={t} />}
      </motion.div>
    </FigureContext.Provider>
  );
}
