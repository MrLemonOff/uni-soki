"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import Avatar from "../../components/Avatar";
import Button from "../../components/Button";
import Icon from "../../components/Icon";
import { useToast } from "../../components/Providers";
import { useI18n } from "../../i18n/I18nProvider";
import { postJSON } from "../../lib/api";
import { useRoomProgress, useSharedState } from "../../live/shared";
import { spring } from "../../motion/springs";
import SokiMascot from "../../mascot/SokiMascot";
import { useQuizKeys } from "../challenges/parts";
import { ChoiceQuestion, Inline } from "../courses/parts";
import { SendToButton } from "../embeds/SendTo";
import { openAi, quoted } from "../soki-ai/aiWindow";
import styles from "./Quiz.module.css";

const EMPTY = { answers: {}, at: 0 };

function Friends({ friends, total, t }) {
  if (!friends.length) return null;
  return (
    <section className={styles.friends}>
      <h2 className="title-small">{t("quiz.friends")}</h2>
      <ul>
        {friends.map((f) => (
          <li key={f.username}>
            <Avatar avatar={f.avatar} name={f.displayName} size={32} />
            <span dir="auto">{f.displayName}</span>
            <b dir="ltr">
              {f.best}/{total}
            </b>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function QuizPlayer({ quiz, saved, friends: known }) {
  const { t } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const [state, setState] = useState(EMPTY);
  const [index, setIndex] = useState(0);
  const [end, setEnd] = useState(null);
  const [hosting, setHosting] = useState(false);
  const [friends, setFriends] = useState(known);
  const [only, setOnly] = useState(null);
  const sent = useRef(false);
  const { questions } = quiz;
  const total = questions.length;
  const { answers } = state;
  const { solo } = useSharedState(state, setState, { maps: ["answers"] });
  const done = Object.keys(answers).length;
  useRoomProgress(done, total);
  const order = only ?? questions.map((_, i) => i);
  const at = order[Math.min(index, order.length - 1)];
  const q = questions[at];
  const picked = answers[at] ?? null;
  const last = index >= order.length - 1;
  const score = questions.reduce((n, x, i) => n + (answers[i] === x.answer ? 1 : 0), 0);

  const pick = (i) => picked === null && setState((s) => ({ ...s, answers: { ...s.answers, [at]: i }, at: Date.now() }));
  const finish = useCallback(async () => {
    setEnd({ score });
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (!solo || sent.current || only) return;
    sent.current = true;
    const res = await postJSON(`/api/arena/quiz/${quiz.id}`, { answers: questions.map((_, i) => answers[i] ?? null) });
    if (res.ok) {
      setEnd({ score, best: res.result.best });
      setFriends(res.friends);
    } else toast(t("quiz.notSaved"), { icon: "error" });
  }, [score, solo, only, quiz.id, questions, answers, toast, t]);
  const go = () => {
    if (picked === null) return;
    if (last) finish();
    else setIndex(index + 1);
  };
  useQuizKeys({ count: q.choices.length, onPick: pick, onNext: go, enabled: !end });

  useEffect(() => {
    if (!done || end || only) return;
    if (index === 0 && done > 1) setIndex(Math.min(total - 1, questions.findIndex((_, i) => answers[i] === undefined) < 0 ? total - 1 : questions.findIndex((_, i) => answers[i] === undefined)));
  }, [done > 1]);

  const restart = (list = null) => {
    sent.current = false;
    setOnly(list);
    setState((s) => ({ answers: list ? Object.fromEntries(Object.entries(s.answers).filter(([k]) => !list.includes(Number(k)))) : {}, at: Date.now() }));
    setIndex(0);
    setEnd(null);
  };
  const host = async () => {
    setHosting(true);
    const res = await postJSON(`/api/arena/quiz/${quiz.id}/live`, {});
    setHosting(false);
    if (!res.ok) return toast(t("quiz.live.cannot"), { icon: "error" });
    return router.push("/arena/live?host=1");
  };
  const wrong = questions.map((x, i) => i).filter((i) => answers[i] !== undefined && answers[i] !== questions[i].answer);
  const follow = quiz.part < quiz.of ? `/arena/quiz/${quiz.lesson.id}-${quiz.part + 1}` : null;
  const link = () => `${window.location.origin}/arena/quiz/${quiz.id}`;
  const tools = (
    <div className={styles.tools}>
      <SendToButton url={link} title={t("quiz.challenge")} className={styles.tool} icon="send">
        {t("quiz.challenge")}
      </SendToButton>
      <Link className={styles.tool} href={`/together?open=${encodeURIComponent(`/arena/quiz/${quiz.id}`)}`} data-part="together">
        <Icon name="groups" size={20} />
        {t("quiz.together")}
      </Link>
      <button type="button" className={styles.tool} onClick={host} disabled={hosting}>
        <Icon name="swords" size={20} />
        {t("quiz.live.play")}
      </button>
    </div>
  );

  return (
    <div className={styles.player} style={{ "--c": quiz.color }}>
      <header className={styles.top}>
        <Link href={`/arena?subject=${quiz.subject}`} className={styles.back} aria-label={t("common.back")}>
          <Icon name="arrowBack" size={22} flipRtl />
        </Link>
        <div>
          <h1 className="title-medium" lang="fr">
            {quiz.lesson.title}
          </h1>
          <p className="body-small muted">
            {quiz.of > 1 ? `${t("quiz.part", { n: quiz.part })} · ` : ""}
            {t("quiz.count", { n: total })}
            {saved ? ` · ${t("quiz.best", { n: saved.best, total })}` : ""}
          </p>
        </div>
        <b className={styles.points} dir="ltr">
          <Icon name="star" size={18} />
          {score}
        </b>
      </header>

      <div className={styles.dots} aria-hidden="true">
        {questions.map((x, i) => (
          <button key={i} type="button" tabIndex={-1} data-state={answers[i] === undefined ? undefined : answers[i] === x.answer ? "right" : "wrong"} data-now={!end && i === at ? "" : undefined} onClick={() => !only && !end && (answers[i] !== undefined || i <= done) && setIndex(i)} />
        ))}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {end ? (
          <motion.section key="end" className={styles.end} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={spring.iosSoft}>
            <SokiMascot variant="full" className={styles.endCat} />
            <p className={styles.big} dir="ltr">
              {score}
              <small>/{total}</small>
            </p>
            <p className="title-medium">{t(score >= 18 ? "quiz.end.top" : score >= 12 ? "quiz.end.good" : "quiz.end.retry")}</p>
            <div className={styles.actions}>
              {wrong.length > 0 && (
                <Button icon="restart" onClick={() => restart(wrong)}>
                  {t("quiz.redoWrong", { n: wrong.length })}
                </Button>
              )}
              {follow && (
                <Button variant={wrong.length ? "tonal" : "filled"} icon="arrowForward" onClick={() => router.push(follow)}>
                  {t("quiz.nextPart")}
                </Button>
              )}
              <Button variant="text" onClick={() => restart()}>
                {t("quiz.again")}
              </Button>
              <Button variant="text" icon="book" onClick={() => router.push(quiz.lesson.path)}>
                {t("quiz.lesson")}
              </Button>
            </div>
            {tools}
            <Friends friends={friends} total={total} t={t} />
            {wrong.length > 0 && (
              <section className={styles.review}>
                <h2 className="title-medium">{t("quiz.review")}</h2>
                <ol>
                  {wrong.map((i) => (
                    <li key={i} value={i + 1} lang="fr" dir="ltr">
                      <p>
                        <Inline text={questions[i].q} />
                      </p>
                      <p className={styles.good}>
                        <Icon name="check" size={18} />
                        <span>
                          <Inline text={questions[i].choices[questions[i].answer]} />
                        </span>
                      </p>
                      {questions[i].why && (
                        <p className="muted">
                          <Inline text={questions[i].why} />
                        </p>
                      )}
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </motion.section>
        ) : (
          <motion.section key={at} className={styles.card} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.16 }} data-chat-key={`q${at}`}>
            <p className="label-large muted">{t("courses.quiz.questionOf", { n: index + 1, total: order.length })}</p>
            <div lang="fr" dir="ltr">
              <ChoiceQuestion q={q.q} choices={q.choices} picked={picked} answer={q.answer} why={q.why} reveal={picked !== null} onPick={pick} labels={{ right: t("courses.quiz.right"), wrong: t("courses.quiz.wrong") }} />
            </div>
            <div className={styles.foot}>
              <button type="button" className={styles.tool} data-part="ai" data-needs-net="" onClick={() => openAi({ text: `${quoted(`${q.q}\n${q.choices.map((c, i) => `${String.fromCharCode(65 + i)}. ${c}`).join("\n")}`)}\n\n${t(picked === null ? "tds.askPrompt" : "quiz.explain")}`, send: true })}>
                <Icon name="lightbulb" size={20} />
                {t(picked === null ? "quiz.hint" : "quiz.why")}
              </button>
              <Button onClick={go} disabled={picked === null} icon={last ? "check" : "arrowForward"}>
                {t(last ? "quiz.finish" : "quiz.next")}
              </Button>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
      {!end && done === 0 && (
        <>
          {tools}
          <Friends friends={friends} total={total} t={t} />
        </>
      )}
    </div>
  );
}
