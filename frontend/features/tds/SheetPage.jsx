"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import { riseItem, spring, stagger } from "../../motion/springs";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import Icon from "../../components/Icon";
import ShareSheet from "../../components/ShareSheet";
import SokiMascot from "../../mascot/SokiMascot";
import { Inline } from "../courses/Inline";
import { autoScore, isComplete, QcmInput } from "./ChoiceInputs";
import { ExamFigure, FigureContext, FigureViewer } from "./FigureViewer";
import { HighlightBar, useHighlighter } from "./Highlighter";
import Rich from "./Rich";
import MathAnswer from "./MathAnswer";
import { MathKeyboardProvider } from "./MathKeyboard";
import TextAnswer from "./TextAnswer";
import { scriptOf } from "./script";
import SubjectPicture from "./SubjectPicture";
import { DONE_KEY, formatClock, formatDuration, formatNumber, OUT_OF, readJson, scoreOf, sheetKey, writeJson } from "./tdStore";
import { useRoomProgress, useSharedState, useSpace } from "../../live/shared";
import { openAi, quoted } from "../soki-ai/aiWindow";
import PageLinks from "../embeds/PageLinks";
import styles from "./SheetPage.module.css";

const SHARED = ["answers", "marks", "shown", "drawings"];
const EMPTY = { answers: {}, marks: {}, shown: {}, highlights: [], drawings: {}, timer: { mode: "stopwatch", base: 0, startedAt: null } };
const MiniIde = dynamic(() => import("../lab/ide/MiniIde"), { ssr: false, loading: () => <div className={styles.answerWait} /> });
const TEXT_SUBJECTS = new Set(["programmation", "architecture"]);
const GRADES = [
  { f: 1, key: "right", icon: "check" },
  { f: 0.5, key: "half", icon: "circle" },
  { f: 0, key: "wrong", icon: "close" },
];

const qid = (ei, ii) => `${ei}-${ii}`;

function useSheetState(sheet) {
  const key = sheetKey(sheet.id);
  const start = useMemo(() => (sheet.mock ? { ...EMPTY, timer: { ...EMPTY.timer, mode: "countdown" } } : EMPTY), [sheet.mock]);
  const [state, setState] = useState(start);
  const space = useSpace();
  const away = Boolean(space && !space.mine);
  useEffect(() => {
    const saved = away ? null : readJson(key);
    setState(saved ? { ...start, ...saved, timer: { ...start.timer, ...saved.timer } } : start);
  }, [key, start, away, space?.view]);
  const replace = useCallback(
    (fn) =>
      setState((prev) => {
        const next = fn(prev);
        if (!away) writeJson(key, next);
        return next;
      }),
    [key, away],
  );
  const update = useCallback((fn) => replace((prev) => ({ ...fn(prev), at: Date.now() })), [replace]);
  const clear = useCallback(() => {
    if (!away) writeJson(key, null);
    setState(start);
  }, [key, start, away]);
  useSharedState(state, replace, { maps: SHARED });
  return { state, update, clear, inRoom: Boolean(space) };
}

function Timer({ timer, duration, onChange, t }) {
  const [now, setNow] = useState(() => Date.now());
  const running = timer.startedAt != null;
  useEffect(() => {
    if (!running) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [running]);
  const elapsed = timer.base + (running ? Math.max(0, now - timer.startedAt) / 1000 : 0);
  const limit = duration * 60;
  const countdown = timer.mode === "countdown";
  const over = countdown && elapsed >= limit;

  useEffect(() => {
    if (over && running) onChange({ ...timer, base: limit, startedAt: null });
  }, [over, running, timer, limit, onChange]);

  const toggle = () => onChange(running ? { ...timer, base: elapsed, startedAt: null } : { ...timer, startedAt: Date.now() });
  const label = t(running ? "exams.page.pause" : "exams.page.start");
  return (
    <div className={styles.timer} data-over={over || undefined}>
      <div className={styles.timerModes} role="radiogroup" aria-label={t("exams.page.timer")}>
        {["stopwatch", "countdown"].map((m) => (
          <button key={m} type="button" role="radio" aria-checked={timer.mode === m} data-on={timer.mode === m || undefined} onClick={() => onChange({ mode: m, base: 0, startedAt: null })}>
            {t(`exams.page.${m}`)}
          </button>
        ))}
      </div>
      <div className={styles.clockRow}>
        <span className={styles.clock} aria-live="off" dir="ltr">
          {formatClock(countdown ? Math.max(0, limit - elapsed) : elapsed)}
        </span>
        <button type="button" className={styles.round} onClick={toggle} disabled={over} title={label} aria-label={label}>
          <Icon name={running ? "pause" : "play"} size={22} />
        </button>
        <button type="button" className={`${styles.round} ${styles.roundSoft}`} onClick={() => onChange({ ...timer, base: 0, startedAt: null })} title={t("exams.page.reset")} aria-label={t("exams.page.reset")}>
          <Icon name="restart" size={20} />
        </button>
      </div>
      {over && <span className={`label-medium ${styles.timeUp}`}>{t("exams.page.timeUp")}</span>}
      {countdown && !over && (
        <span className={styles.timerBar} aria-hidden="true">
          <i style={{ width: `${Math.min(100, (elapsed / limit) * 100)}%` }} />
        </span>
      )}
    </div>
  );
}

function PdfDialog({ open, onClose, sheet, t }) {
  const toast = useToast();
  const [kind, setKind] = useState("full");
  const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true);
    try {
      const res = await fetch(`/api/tds/print?${new URLSearchParams({ id: sheet.id, with: kind })}`, { credentials: "same-origin" });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        toast(t(body.error === "chrome_missing" ? "exams.page.pdfUnavailable" : "exams.page.pdfFailed"), { icon: "error" });
        return;
      }
      const url = URL.createObjectURL(await res.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = `Soki-${sheet.id}${kind === "full" ? "-correction" : ""}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      onClose();
    } catch {
      toast(t("exams.page.pdfFailed"), { icon: "error" });
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog
      open={open}
      onClose={onClose}
      icon="download"
      title={t("exams.page.pdfTitle")}
      actions={
        <>
          <Button variant="text" onClick={onClose} disabled={busy}>
            {t("exams.page.cancel")}
          </Button>
          <Button onClick={go} loading={busy}>
            {busy ? t("exams.page.pdfBusy") : t("exams.page.pdfGo")}
          </Button>
        </>
      }
    >
      <p className="body-medium" style={{ margin: "0 0 12px", color: "var(--md-sys-color-on-surface-variant)" }}>
        {t("exams.page.pdfBody")}
      </p>
      <div className={styles.pdfChoices} role="radiogroup" aria-label={t("exams.page.pdfTitle")}>
        {[
          { value: "subject", icon: "description", label: t("exams.page.pdfSubject") },
          { value: "full", icon: "checkCircle", label: t("exams.page.pdfFull") },
        ].map((o) => (
          <button key={o.value} type="button" role="radio" aria-checked={kind === o.value} data-on={kind === o.value || undefined} onClick={() => setKind(o.value)}>
            <Icon name={o.icon} size={22} />
            <span className="label-large">{o.label}</span>
            {kind === o.value && <Icon name="check" size={18} />}
          </button>
        ))}
      </div>
    </Dialog>
  );
}

function Question({ item, id, single, subject, context, answer, mark, shown, onAnswer, onToggle, onGrade, onCheck, onRetry, onAsk, t }) {
  const auto = item.type === "qcm";
  const checked = auto && !!mark?.auto;
  const script = auto ? null : scriptOf(item);
  return (
    <motion.div className={styles.question} id={`q-${id}`} data-graded={mark?.f} variants={riseItem}>
      <div className={styles.qHead}>
        {!single && (
          <span className={styles.qNum} dir="ltr">
            {item.n}
          </span>
        )}
        <div className={styles.qText} lang="fr" dir="ltr" data-hl={`q-${id}`}>
          <Rich text={item.q} />
          {item.img && <ExamFigure b={{ fig: item.img, alt: item.title ?? "Figure" }} />}
        </div>
      </div>
      {auto ? (
        <QcmInput item={item} value={answer} checked={checked} onChange={onAnswer} lang="fr" t={t} hl={`q-${id}`} />
      ) : (
        <div className={styles.answer}>
          {script ? <MiniIde value={answer} lang={script} onChange={onAnswer} label={t("exams.page.answerLabel")} /> : TEXT_SUBJECTS.has(subject) ? <TextAnswer value={answer} onChange={onAnswer} lang="fr" t={t} rows={3} /> : <MathAnswer value={answer} onChange={onAnswer} lang="fr" t={t} context={context} subject={subject} />}
        </div>
      )}
      <div className={styles.qActions}>
        <div className={styles.qButtons}>
          {auto && !checked && (
            <button type="button" className={styles.check} onClick={onCheck} disabled={!isComplete(item, answer)}>
              <Icon name="check" size={18} />
              {t("exams.page.check")}
            </button>
          )}
          {checked && (
            <button type="button" className={styles.reveal} onClick={onRetry}>
              <Icon name="restart" size={18} />
              {t("exams.page.retry")}
            </button>
          )}
          <button type="button" className={styles.reveal} aria-expanded={!!shown} onClick={onToggle}>
            <Icon name={shown ? "visibilityOff" : "visibility"} size={18} />
            {t(shown ? "exams.page.hideCorrection" : "exams.page.showCorrection")}
          </button>
          <button type="button" className={styles.reveal} data-needs-net="" data-part="ai" onClick={onAsk}>
            <Icon name="lightbulb" size={18} />
            {t("tds.hint")}
          </button>
        </div>
        {mark && (
          <span className={styles.markBadge} data-f={mark.f}>
            <Icon name={mark.f === 1 ? "check" : mark.f === 0 ? "close" : "circle"} size={16} />
            {t(`exams.page.${mark.f === 1 ? "right" : mark.f === 0 ? "wrong" : "half"}`)}
          </span>
        )}
      </div>
      <AnimatePresence initial={false}>
        {shown && (
          <motion.div className={styles.solWrap} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={spring.ios}>
            <div className={styles.sol}>
              <span className={styles.solTag}>
                <Icon name="checkCircle" size={16} />
                {t("exams.page.correction")}
              </span>
              <div className={styles.solBody} lang="fr" dir="ltr" data-hl={`a-${id}`}>
                <Rich text={item.a} />
              </div>
              {!auto && (
                <div className={styles.grade}>
                  <span className="label-large">{t("exams.page.grade")}</span>
                  <div className={styles.gradeBtns} role="radiogroup" aria-label={t("exams.page.grade")}>
                    {GRADES.map((g) => (
                      <button key={g.key} type="button" role="radio" data-f={g.f} aria-checked={mark?.f === g.f} data-on={mark?.f === g.f || undefined} onClick={() => onGrade(mark?.f === g.f ? null : g.f)}>
                        <Icon name={g.icon} size={16} />
                        {t(`exams.page.${g.key}`)}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function SheetPage({ sheet }) {
  const { t } = useI18n();
  return (
    <MathKeyboardProvider t={t}>
      <Sheet sheet={sheet} />
    </MathKeyboardProvider>
  );
}

function Sheet({ sheet }) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const { state, update, clear, inRoom } = useSheetState(sheet);
  useRoomProgress(new Set([...Object.keys(state.marks), ...Object.keys(state.answers).filter((id) => state.answers[id]?.length)]).size, sheet.total);
  const [pdfOpen, setPdfOpen] = useState(false);
  const [clearOpen, setClearOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [figure, setFigure] = useState(null);
  const [done, setDone] = useState(false);
  const root = useRef(null);
  const setHighlights = useCallback((highlights) => update((s) => ({ ...s, highlights })), [update]);
  const hl = useHighlighter(root, state.highlights || [], setHighlights);
  const saveDrawing = useCallback((fig, d) => update((s) => ({ ...s, drawings: { ...s.drawings, [fig]: d.s.length ? d : undefined } })), [update]);
  const figures = useMemo(() => ({ open: setFigure, drawings: state.drawings || {}, openLabel: t("exams.viewer.open") }), [state.drawings, t]);
  const setTimer = useCallback((timer) => update((s) => ({ ...s, timer })), [update]);

  useEffect(() => setDone(!!(readJson(DONE_KEY) || {})[sheet.id]), [sheet.id]);

  const ids = useMemo(() => sheet.exercises.flatMap((ex, ei) => ex.items.map((_, ii) => qid(ei, ii))), [sheet]);
  const { note, graded } = scoreOf(state.marks, sheet.total);
  const allShown = ids.every((id) => state.shown[id]);
  const subjectName = t(`courses.subjects.${sheet.subject}`);

  const setMark = (id, mark) =>
    update((s) => {
      const marks = { ...s.marks };
      if (mark) marks[id] = mark;
      else delete marks[id];
      return { ...s, marks };
    });
  const check = (id, item) => update((s) => ({ ...s, marks: { ...s.marks, [id]: { f: autoScore(item, s.answers[id]), auto: true } }, shown: { ...s.shown, [id]: true } }));
  const retry = (id) =>
    update((s) => {
      const marks = { ...s.marks };
      const answers = { ...s.answers };
      delete marks[id];
      delete answers[id];
      return { ...s, marks, answers, shown: { ...s.shown, [id]: false } };
    });
  const toggleDone = () => {
    const all = readJson(DONE_KEY) || {};
    if (all[sheet.id]) delete all[sheet.id];
    else all[sheet.id] = 1;
    writeJson(DONE_KEY, all);
    setDone(!!all[sheet.id]);
  };
  const ask = (ex, item) => {
    const choices = item.choices ? `\n${item.choices.map(([k, c]) => `${k}. ${c}`).join("\n")}` : "";
    openAi({ text: `${quoted(`${ex.intro ? `${ex.intro}\n` : ""}${item.q}${choices}`)}\n\n${t("tds.askPrompt")}`, send: true });
  };

  return (
    <FigureContext.Provider value={figures}>
      <motion.div ref={root} className={styles.page} initial="initial" animate="animate" variants={stagger(0.04, 0.02)}>
        <motion.div variants={riseItem}>
          <Link href="/tds" className={styles.back}>
            <Icon name="arrowBack" size={20} flipRtl />
            {t("exams.page.back")}
          </Link>
        </motion.div>

        <motion.header className={styles.hero} variants={riseItem}>
          <span className={styles.heroIcon}>
            <SubjectPicture subject={sheet.subject} size={52} />
          </span>
          <div className={styles.heroText}>
            <div className={styles.chips}>
              <span className={styles.chip}>{subjectName}</span>
              <span className={styles.chip} data-tone={sheet.kind === "td" ? "normale" : "rattrapage"}>
                {t(`tds.kind.${sheet.kind}`)}
              </span>
            </div>
            <h1 className="headline-medium" style={{ margin: 0 }}>
              <bdi lang="fr">{sheet.title}</bdi>
            </h1>
            <p className="body-medium" style={{ margin: 0, color: "var(--md-sys-color-on-surface-variant)" }}>
              {t(sheet.kind === "mock" ? "tds.mockNote" : "tds.note")}
            </p>
            <PageLinks title={sheet.title} />
            <ul className={styles.heroMeta}>
              <li>
                <Icon name="timer" size={18} />
                <span>
                  {t("exams.page.duration")} <b>{formatDuration(sheet.duration, t)}</b>
                </span>
              </li>
              <li>
                <Icon name="toc" size={18} />
                <b>{t("exams.exercises", { n: sheet.exercises.length })}</b>
              </li>
              <li>
                <Icon name="check" size={18} />
                <b>{t("tds.questions", { n: sheet.total })}</b>
              </li>
            </ul>
          </div>
          <SokiMascot variant="full" className={styles.heroCat} />
          <button type="button" className={styles.heroShare} onClick={() => setShareOpen(true)} aria-label={t("exams.page.share")} title={t("exams.page.share")}>
            <Icon name="share" size={20} />
          </button>
        </motion.header>

        <div className={styles.layout}>
          <aside className={styles.side}>
            <motion.div className={styles.panel} variants={riseItem}>
              <Timer timer={state.timer} duration={sheet.duration} onChange={setTimer} t={t} />
            </motion.div>
            <motion.div className={styles.panel} variants={riseItem}>
              <span className="label-large" style={{ color: "var(--md-sys-color-on-surface-variant)" }}>
                {t("exams.page.score")}
              </span>
              <p className={styles.score}>
                <b>{formatNumber(note, locale)}</b>
                <span>/ {OUT_OF}</span>
              </p>
              <span className={styles.scoreBar} aria-hidden="true">
                <i style={{ width: `${(note / OUT_OF) * 100}%` }} />
              </span>
              <span className="body-small" style={{ color: "var(--md-sys-color-on-surface-variant)" }}>
                {graded ? t("exams.page.graded", { done: graded, total: sheet.total }) : t("exams.page.scoreHint", { total: OUT_OF })}
              </span>
              <nav className={styles.jump} aria-label={t("exams.page.jump")}>
                {sheet.exercises.map((ex, ei) => {
                  const n = ex.items.filter((_, ii) => state.marks[qid(ei, ii)]).length;
                  return (
                    <a key={ei} href={`#ex-${ei + 1}`} data-full={n === ex.items.length || undefined}>
                      <span className={styles.jumpN}>{ei + 1}</span>
                      <span className={styles.jumpT} lang="fr">
                        <Inline text={ex.title} />
                      </span>
                      <span className={styles.jumpP} dir="ltr">
                        {n}/{ex.items.length}
                      </span>
                    </a>
                  );
                })}
              </nav>
            </motion.div>
            <motion.div className={styles.tools} variants={riseItem}>
              <button type="button" onClick={() => update((s) => ({ ...s, shown: allShown ? {} : Object.fromEntries(ids.map((id) => [id, true])) }))}>
                <Icon name={allShown ? "visibilityOff" : "visibility"} size={18} />
                {t(allShown ? "exams.page.hideAll" : "exams.page.showAll")}
              </button>
              <button type="button" data-needs-net="" onClick={() => setPdfOpen(true)}>
                <Icon name="download" size={18} />
                {t("exams.page.download")}
              </button>
              {hl.supported && state.highlights?.length > 0 && (
                <button type="button" onClick={() => setHighlights([])}>
                  <Icon name="highlight" size={18} />
                  {t("exams.hl.clearAll")}
                </button>
              )}
              <button type="button" onClick={() => setClearOpen(true)}>
                <Icon name="delete" size={18} />
                {t("exams.page.clear")}
              </button>
              <p className="body-small">
                <Icon name="lock" size={14} />
                {t("exams.page.saved")}
              </p>
            </motion.div>
          </aside>

          <div className={styles.main}>
            {sheet.exercises.map((ex, ei) => (
              <motion.section key={ei} id={`ex-${ei + 1}`} className={styles.exercise} variants={riseItem}>
                <header className={styles.exHead}>
                  <span className={styles.exNum}>{ei + 1}</span>
                  <div>
                    <span className="label-large" style={{ color: "var(--md-sys-color-primary)" }}>
                      {t("exams.page.exercise", { n: ei + 1 })}
                    </span>
                    <h2 className="title-large" style={{ margin: 0 }} lang="fr">
                      <Inline text={ex.title} />
                    </h2>
                  </div>
                </header>
                {(ex.intro || ex.img) && (
                  <div className={styles.intro} lang="fr" dir="ltr" data-hl={`i-${ei}`}>
                    {ex.intro && <Rich text={ex.intro} />}
                    {ex.img && <ExamFigure b={{ fig: ex.img, alt: ex.title }} />}
                  </div>
                )}
                {ex.items.map((it, ii) => {
                  const id = qid(ei, ii);
                  return (
                    <Question
                      key={id}
                      item={it}
                      id={id}
                      single={ex.items.length === 1}
                      subject={sheet.subject}
                      context={{ q: it.q, ctx: `${ex.title} ${ex.intro ?? ""} ${sheet.title}` }}
                      answer={state.answers[id]}
                      mark={state.marks[id]}
                      shown={!!state.shown[id]}
                      onAnswer={(v) => update((s) => ({ ...s, answers: { ...s.answers, [id]: v } }))}
                      onToggle={() => update((s) => ({ ...s, shown: { ...s.shown, [id]: !s.shown[id] } }))}
                      onGrade={(f) => setMark(id, f == null ? null : { f })}
                      onCheck={() => check(id, it)}
                      onRetry={() => retry(id)}
                      onAsk={() => ask(ex, it)}
                      t={t}
                    />
                  );
                })}
              </motion.section>
            ))}

            <motion.footer className={styles.end} variants={riseItem}>
              <SokiMascot variant="full" className={styles.endCat} />
              <p className="title-medium" style={{ margin: 0 }}>
                {t("exams.page.end")}
              </p>
              {graded > 0 && (
                <p className="body-large" style={{ margin: 0 }}>
                  {t("exams.scored", { score: formatNumber(note, locale), total: OUT_OF })}
                </p>
              )}
              {sheet.mock ? (
                <Button icon="restart" onClick={() => router.push(`/tds/blanc-${sheet.subject}-${1 + Math.floor(Math.random() * 9999)}`)}>
                  {t("tds.mockAgain")}
                </Button>
              ) : (
                <Button variant={done ? "tonal" : "filled"} icon={done ? "checkCircle" : "check"} onClick={toggleDone}>
                  {t(done ? "exams.page.isDone" : "exams.page.markDone")}
                </Button>
              )}
            </motion.footer>
          </div>
        </div>

        <PdfDialog open={pdfOpen} onClose={() => setPdfOpen(false)} sheet={sheet} t={t} />
        <Dialog
          open={clearOpen}
          onClose={() => setClearOpen(false)}
          icon="delete"
          title={t("exams.page.clearTitle")}
          actions={
            <>
              <Button variant="text" onClick={() => setClearOpen(false)}>
                {t("exams.page.cancel")}
              </Button>
              <Button
                onClick={() => {
                  clear();
                  setClearOpen(false);
                }}
              >
                {t("exams.page.clearConfirm")}
              </Button>
            </>
          }
        >
          <p className="body-medium" style={{ margin: 0 }}>
            {t("exams.page.clearBody")}
          </p>
        </Dialog>
        <ShareSheet open={shareOpen} onClose={() => setShareOpen(false)} url={`/tds/${sheet.id}`} title={sheet.title} subtitle={subjectName} />
        {figure && <FigureViewer key={figure.fig} fig={figure} drawing={state.drawings?.[figure.fig]} onSave={(d) => saveDrawing(figure.fig, d)} onClose={() => setFigure(null)} t={t} />}
        {!inRoom && <HighlightBar hl={hl} t={t} />}
      </motion.div>
    </FigureContext.Provider>
  );
}
