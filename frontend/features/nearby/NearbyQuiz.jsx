"use client";

import { useEffect, useState } from "react";
import { useI18n } from "../../i18n/I18nProvider";
import Button from "../../components/Button";
import { ChoiceQuestion } from "../courses/parts";
import { fmtTime, useNow } from "../challenges/parts";
import courses from "../courses/Courses.module.css";
import { loadQuizSources } from "./quizSources";
import { answerQuiz, closeQuiz, hostQuiz, joinQuiz, nextQuestion, reveal } from "./session";
import styles from "./Nearby.module.css";

const COUNTS = [5, 10, 20];

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function Setup({ name }) {
  const { t } = useI18n();
  const [sources, setSources] = useState(null);
  const [index, setIndex] = useState(0);
  const [count, setCount] = useState(10);

  useEffect(() => {
    loadQuizSources().then(setSources);
  }, []);

  if (!sources) return null;
  if (!sources.length) return <p className="body-medium muted">{t("nearby.quiz.none")}</p>;
  const source = sources[index];

  return (
    <div className={styles.row}>
      <select value={index} onChange={(e) => setIndex(Number(e.target.value))} aria-label={t("nearby.quiz.subject")}>
        {sources.map((s, i) => (
          <option key={`${s.kind}:${s.slug}`} value={i}>
            {name(s)}
          </option>
        ))}
      </select>
      <select value={count} onChange={(e) => setCount(Number(e.target.value))} aria-label={t("nearby.quiz.count")}>
        {COUNTS.map((n) => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
      </select>
      <Button icon="play" onClick={() => hostQuiz({ title: name(source), lang: source.lang, questions: shuffle(source.questions).slice(0, count) })}>
        {t("nearby.quiz.host")}
      </Button>
    </div>
  );
}

function Scores({ scores }) {
  return (
    <ol className={styles.scores}>
      {scores.map((s, i) => (
        <li key={`${i}${s.name}`}>
          <span dir="auto">{s.name}</span>
          <strong>{s.score}</strong>
        </li>
      ))}
    </ol>
  );
}

export default function NearbyQuiz({ near }) {
  const { t } = useI18n();
  const now = useNow(500);
  const quiz = near.quiz;
  const host = quiz?.role === "host";
  const labels = { right: t("courses.quiz.right"), wrong: t("courses.quiz.wrong") };
  const name = (s) => (s.kind === "c" ? t(`courses.subjects.${s.subject}`) : s.title);

  if (!quiz) {
    if (!near.peers.length) return null;
    return (
      <div className={styles.card}>
        <span className="title-medium">{t("nearby.quiz.title")}</span>
        <Setup name={name} />
      </div>
    );
  }

  const players = host ? Object.values(quiz.players) : [];
  const question = host ? quiz.questions[quiz.n] : quiz;
  const playing = quiz.phase === "question" || quiz.phase === "result";
  const left = quiz.phase === "question" ? Math.max(0, quiz.deadline - (now ?? Date.now())) : 0;
  const scores = host ? players.map((p) => ({ name: p.name, score: p.score })).sort((a, b) => b.score - a.score) : quiz.scores;

  return (
    <div className={styles.card}>
      <div className={styles.toggle}>
        <span className="title-medium" dir="auto">
          {quiz.title}
        </span>
        <Button variant="text" icon="close" onClick={closeQuiz}>
          {t("nearby.quiz.close")}
        </Button>
      </div>
      {quiz.phase === "invite" && (
        <>
          <p className="body-medium">{t("nearby.quiz.invite", { name: quiz.hostName, n: quiz.total })}</p>
          <Button icon="play" onClick={joinQuiz}>
            {t("nearby.quiz.join")}
          </Button>
        </>
      )}
      {quiz.phase === "lobby" &&
        (host ? (
          <>
            <p className="body-medium">{t("nearby.quiz.players", { n: players.length })}</p>
            <p className="body-small muted" dir="auto">
              {players.map((p) => p.name).join(", ")}
            </p>
            <Button icon="play" onClick={nextQuestion} disabled={!players.length}>
              {t("nearby.quiz.start")}
            </Button>
          </>
        ) : (
          <p className="body-medium muted">{t("nearby.quiz.wait")}</p>
        ))}
      {playing && (
        <>
          <p className="body-small muted">
            {quiz.n + 1}/{host ? quiz.questions.length : quiz.total}
            {quiz.phase === "question" && ` · ${fmtTime(left)}`}
            {host && quiz.phase === "question" && ` · ${t("nearby.quiz.answered", { done: players.filter((p) => p.choice !== null).length, total: players.length })}`}
          </p>
          <div className={courses.quizCard} lang={quiz.lang ?? undefined} dir="auto">
            <ChoiceQuestion
              q={question.q}
              choices={question.choices}
              picked={host ? (quiz.phase === "result" ? question.answer : null) : quiz.picked}
              answer={quiz.phase === "result" ? question.answer : null}
              why={question.why}
              reveal={quiz.phase === "result"}
              disabled={host || quiz.picked !== null}
              onPick={answerQuiz}
              labels={host ? { right: t("nearby.quiz.answer"), wrong: "" } : labels}
            />
          </div>
          {host && (
            <Button icon="arrowForward" onClick={quiz.phase === "question" ? reveal : nextQuestion}>
              {quiz.phase === "question" ? t("nearby.quiz.reveal") : t("nearby.quiz.next")}
            </Button>
          )}
        </>
      )}
      {(quiz.phase === "result" || quiz.phase === "end") && <Scores scores={scores} />}
    </div>
  );
}
