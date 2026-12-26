"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import Button from "../../components/Button";
import Icon from "../../components/Icon";
import { useI18n } from "../../i18n/I18nProvider";
import { spring } from "../../motion/springs";
import SokiMascot from "../../mascot/SokiMascot";
import { useRoomProgress, useSharedState } from "../../live/shared";
import { Inline } from "../courses/parts";
import { SendToButton } from "../embeds/SendTo";
import { openAi } from "../soki-ai/aiWindow";
import { markEasy } from "./easyStore";
import styles from "./Easy.module.css";

const speech = (text) =>
  text
    .replace(/\$([^$]*)\$/g, (_, m) => ` ${m.replace(/\\frac\{?(\w+)\}?\{?(\w+)\}?/g, "$1 sur $2").replace(/\\approx/g, "à peu près").replace(/\\to/g, "tend vers").replace(/\\times/g, "fois").replace(/\\equiv/g, "congru à").replace(/\\pmod\{?\s*(\w+)\}?/g, "modulo $1").replace(/\\[a-zA-Z]+/g, " ").replace(/[{}_]/g, " ").replace(/=/g, " égale ").replace(/\^/g, " puissance ")} `)
    .replace(/\s+/g, " ");

export default function EasyLesson({ lesson }) {
  const { t } = useI18n();
  const router = useRouter();
  const cards = [{ kind: "picture", text: lesson.picture }, ...lesson.steps.map((text) => ({ kind: "step", text })), { kind: "keep", text: lesson.keep }, { kind: "check" }];
  const [state, setState] = useState({ at: 0, picked: null });
  const [talking, setTalking] = useState(false);
  useSharedState(state, setState);
  const { at, picked } = state;
  const card = cards[Math.min(at, cards.length - 1)];
  const right = picked === lesson.check.right;
  useRoomProgress(at + (right ? 1 : 0), cards.length);
  useEffect(() => {
    if (right) markEasy(lesson.id);
  }, [right, lesson.id]);
  const hush = () => {
    window.speechSynthesis?.cancel();
    setTalking(false);
  };
  useEffect(() => hush, []);
  const go = (n) => {
    hush();
    setState({ at: Math.max(0, Math.min(cards.length - 1, at + n)), picked: null });
  };
  const read = () => {
    if (talking) return hush();
    const say = new SpeechSynthesisUtterance(speech(card.text ?? lesson.check.q));
    say.lang = "fr-FR";
    say.rate = 0.92;
    say.onend = () => setTalking(false);
    setTalking(true);
    return window.speechSynthesis.speak(say);
  };
  useEffect(() => {
    const key = (e) => {
      if (e.target.closest?.("input,textarea,[role=dialog]") || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  return (
    <div className={styles.lesson} style={{ "--c": lesson.color }}>
      <header className={styles.top}>
        <Link href="/easy" className={styles.round} aria-label={t("common.back")}>
          <Icon name="arrowBack" size={22} flipRtl />
        </Link>
        <h1 className="title-large" lang="fr">
          {lesson.title}
        </h1>
        <SendToButton url={() => `${window.location.origin}/easy/${lesson.id}`} className={styles.round} />
      </header>
      <div className={styles.bar} aria-hidden="true">
        {cards.map((_, i) => (
          <i key={i} data-on={i <= at || undefined} />
        ))}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.section key={at} className={styles.card} data-kind={card.kind} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.18 }} lang="fr" dir="ltr">
          {card.kind === "picture" && <SokiMascot variant="full" className={styles.catBig} />}
          {card.kind === "keep" && (
            <span className={styles.label} lang={undefined}>
              <Icon name="star" size={20} />
              {t("easy.keep")}
            </span>
          )}
          {card.kind === "check" ? (
            <>
              <p className={styles.text}>
                <Inline text={lesson.check.q} />
              </p>
              <div className={styles.choices}>
                {lesson.check.choices.map((c) => (
                  <button key={c} type="button" data-state={picked === c ? (right ? "right" : "wrong") : undefined} onClick={() => setState((s) => ({ ...s, picked: c }))}>
                    <Inline text={c} />
                  </button>
                ))}
              </div>
              {picked && (
                <motion.p className={styles.verdict} data-right={right || undefined} initial={{ scale: 0.8 }} animate={{ scale: 1 }} transition={spring.pop}>
                  {t(right ? "easy.right" : "easy.wrong")}
                </motion.p>
              )}
            </>
          ) : (
            <p className={styles.text}>
              <Inline text={card.text} />
            </p>
          )}
        </motion.section>
      </AnimatePresence>
      <div className={styles.foot}>
        <button type="button" className={styles.round} onClick={() => go(-1)} disabled={at === 0} aria-label={t("easy.prev")}>
          <Icon name="arrowBack" size={24} flipRtl />
        </button>
        <button type="button" className={styles.round} onClick={read} aria-pressed={talking} aria-label={t("easy.listen")} title={t("easy.listen")}>
          <Icon name={talking ? "stop" : "volumeUp"} size={24} />
        </button>
        {at < cards.length - 1 ? (
          <Button icon="arrowForward" onClick={() => go(1)}>
            {t("easy.next")}
          </Button>
        ) : (
          <Button icon="arrowForward" onClick={() => router.push(lesson.next ? `/easy/${lesson.next}` : "/easy")} disabled={!right}>
            {t("easy.nextLesson")}
          </Button>
        )}
      </div>
      <div className={styles.links}>
        <button type="button" data-part="ai" data-needs-net="" onClick={() => openAi({ text: t("easy.ask", { title: lesson.title }), send: true })}>
          <Icon name="sparkle" size={18} />
          {t("easy.lost")}
        </button>
        <Link href={lesson.path}>
          <Icon name="book" size={18} />
          {t("easy.full")}
        </Link>
      </div>
    </div>
  );
}
