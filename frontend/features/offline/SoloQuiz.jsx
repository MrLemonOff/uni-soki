"use client";

import { useEffect, useState } from "react";
import { useI18n } from "../../i18n/I18nProvider";
import Button from "../../components/Button";
import Icon from "../../components/Icon";
import { ChoiceQuestion } from "../courses/parts";
import { fmtTime, useNow, useQuizKeys } from "../challenges/parts";
import courses from "../courses/Courses.module.css";
import styles from "./Offline.module.css";

const BEST_KEY = "soki_solo";
const MODES = { practice: { size: 10, ms: 0 }, sprint: { size: 20, ms: 20 * 60_000 } };

const readBest = () => {
  try {
    return JSON.parse(localStorage.getItem(BEST_KEY) ?? "{}");
  } catch {
    return {};
  }
};

const shuffle = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export default function SoloQuiz({ sources }) {
  const { t } = useI18n();
  const [mode, setMode] = useState("practice");
  const [run, setRun] = useState(null);
  const [best, setBest] = useState({});
  const playing = Boolean(run && !run.done);
  const sprint = run?.mode === "sprint";
  const now = useNow(500);
  const left = sprint ? Math.max(0, run.endsAt - (now ?? Date.now())) : 0;
  const q = playing ? run.questions[run.index] : null;

  useEffect(() => setBest(readBest()), []);

  const name = (s) => (s.kind === "c" ? t(`courses.subjects.${s.subject}`) : s.title);

  const start = (source) => {
    const { size, ms } = MODES[mode];
    const pool = source ? source.questions : sources.flatMap((s) => s.questions);
    setRun({ key: source ? `${source.kind}:${source.slug}` : "all", mode, source, questions: shuffle(pool).slice(0, size), index: 0, picked: null, score: 0, done: false, endsAt: Date.now() + ms });
  };

  const finish = (state) => {
    const id = `${state.mode}:${state.key}`;
    const percent = Math.round((state.score / state.questions.length) * 100);
    const next = { ...readBest(), [id]: Math.max(readBest()[id] ?? 0, percent) };
    try {
      localStorage.setItem(BEST_KEY, JSON.stringify(next));
    } catch {}
    setBest(next);
    setRun({ ...state, done: true });
  };

  const advance = (state) => (state.index + 1 < state.questions.length ? setRun({ ...state, index: state.index + 1, picked: null }) : finish(state));

  const pick = (i) => {
    if (!q || run.picked !== null) return;
    const state = { ...run, picked: i, score: run.score + (i === q.answer ? 1 : 0) };
    if (sprint) advance(state);
    else setRun(state);
  };

  useEffect(() => {
    if (playing && sprint && now && now >= run.endsAt) finish(run);
  }, [playing, sprint, now]);

  useQuizKeys({ count: q?.choices.length ?? 0, onPick: pick, onNext: () => run?.picked !== null && advance(run), enabled: playing });

  if (!run)
    return (
      <div className={styles.page}>
        <header className={styles.head}>
          <h1>{t("offline.solo")}</h1>
          <p className="muted">{t("offline.soloHint")}</p>
        </header>
        <div className={styles.modes} role="group" aria-label={t("offline.solo")}>
          {Object.keys(MODES).map((m) => (
            <Button key={m} size="small" variant={mode === m ? "filled" : "outlined"} aria-pressed={mode === m} onClick={() => setMode(m)}>
              {t(`offline.mode_${m}`)}
            </Button>
          ))}
        </div>
        <p className="muted">{t(`offline.hint_${mode}`)}</p>
        <ul className={styles.list}>
          {[null, ...sources].map((s) => {
            const id = `${mode}:${s ? `${s.kind}:${s.slug}` : "all"}`;
            const count = s ? s.questions.length : sources.reduce((n, x) => n + x.questions.length, 0);
            return (
              <li key={id} className={styles.row}>
                <span className={styles.name} dir="auto">
                  <span>{s ? name(s) : t("offline.allSubjects")}</span>
                </span>
                {best[id] != null && <span className={styles.size}>{t("offline.best", { n: best[id] })}</span>}
                <span className={styles.size}>{t("courses.quizCount", { n: count })}</span>
                <Button size="small" variant="tonal" icon="play" onClick={() => start(s)} aria-label={`${t("offline.play")} ${s ? name(s) : t("offline.allSubjects")}`}>
                  {t("offline.play")}
                </Button>
              </li>
            );
          })}
        </ul>
      </div>
    );

  if (run.done)
    return (
      <div className={styles.page}>
        <div className={courses.quizCard}>
          <div className={styles.result}>
            <Icon name="trophy" size={40} />
            <h2>{t("offline.score", { score: run.score, total: run.questions.length })}</h2>
            <div className={styles.modes}>
              <Button icon="play" onClick={() => start(run.source)}>
                {t("offline.again")}
              </Button>
              <Button variant="outlined" onClick={() => setRun(null)}>
                {t("offline.back")}
              </Button>
            </div>
          </div>
        </div>
      </div>
    );

  return (
    <div className={styles.page}>
      <div className={styles.usage}>
        <Button variant="text" size="small" onClick={() => setRun(null)}>
          {t("offline.back")}
        </Button>
        <span className={styles.size}>
          {run.index + 1}/{run.questions.length}
          {sprint && ` · ${fmtTime(left)}`}
        </span>
      </div>
      <div className={courses.quizCard} lang={run.source?.lang} dir="auto">
        <ChoiceQuestion
          q={q.q}
          choices={q.choices}
          picked={run.picked}
          answer={q.answer}
          why={q.why}
          reveal={!sprint && run.picked !== null}
          onPick={pick}
          labels={{ right: t("courses.quiz.right"), wrong: t("courses.quiz.wrong") }}
        />
      </div>
      {!sprint && run.picked !== null && (
        <Button icon="arrowForward" onClick={() => advance(run)}>
          {run.index + 1 < run.questions.length ? t("offline.next") : t("offline.seeScore")}
        </Button>
      )}
    </div>
  );
}
