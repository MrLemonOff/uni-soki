"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { MASCOT_EVENT } from "../../mascot/bus";
import SokiMascot from "../../mascot/SokiMascot";
import styles from "./AuthMascot.module.css";

const isPasswordField = (el) => /password/.test(el?.getAttribute?.("autocomplete") ?? "");

function fieldInput(el) {
  if (el?.tagName === "INPUT" || el?.tagName === "TEXTAREA") return el;
  let node = el;
  for (let i = 0; i < 4 && node; i++, node = node.parentElement) {
    const input = node.querySelector?.("input");
    if (input) return input;
  }
  return null;
}

export default function AuthMascot({ cardRef, mode }) {
  const { t } = useI18n();
  const [mood, setMood] = useState("idle");
  const [look, setLook] = useState(0);
  const flash = useRef(null);
  const done = useRef(false);

  const recompute = useCallback(() => {
    if (done.current) return setMood("happy");
    if (flash.current) return setMood(flash.current);
    const card = cardRef.current;
    const el = document.activeElement;
    if (!card || !el || !card.contains(el)) return setMood("idle");
    const input = fieldInput(el);
    if (!input || input.type === "file" || input.type === "range") return setMood("idle");
    if (isPasswordField(input)) return setMood(input.type === "password" ? "hiding" : "peeking");
    if (input.type === "checkbox") {
      const pw = card.querySelector('input[autocomplete$="password"]');
      if (!pw || !pw.value) return setMood("idle");
      return setMood(pw.type === "password" ? "hiding" : "peeking");
    }
    if (el !== input) return setMood("idle");
    const caret = input.selectionEnd ?? input.value.length;
    let x = Math.min(1, caret / 26) * 2 - 1;
    if (getComputedStyle(input).direction === "rtl") x = -x;
    setLook(x);
    setMood("watching");
  }, [cardRef]);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const later = () => requestAnimationFrame(() => requestAnimationFrame(recompute));
    const onBus = (e) => {
      if (e.detail === "happy") done.current = true;
      if (e.detail === "error") {
        flash.current = "error";
        clearTimeout(onBus.timer);
        onBus.timer = setTimeout(() => {
          flash.current = null;
          recompute();
        }, 1300);
      }
      recompute();
    };
    card.addEventListener("focusin", recompute);
    card.addEventListener("focusout", later);
    card.addEventListener("input", recompute);
    card.addEventListener("keyup", recompute);
    card.addEventListener("click", later);
    window.addEventListener(MASCOT_EVENT, onBus);
    return () => {
      card.removeEventListener("focusin", recompute);
      card.removeEventListener("focusout", later);
      card.removeEventListener("input", recompute);
      card.removeEventListener("keyup", recompute);
      card.removeEventListener("click", later);
      window.removeEventListener(MASCOT_EVENT, onBus);
      clearTimeout(onBus.timer);
    };
  }, [cardRef, recompute]);

  useEffect(() => {
    done.current = false;
    flash.current = null;
    requestAnimationFrame(recompute);
  }, [mode, recompute]);

  function hello() {
    if (done.current) return;
    flash.current = "happy";
    recompute();
    setTimeout(() => {
      flash.current = null;
      recompute();
    }, 900);
  }

  const line =
    mood === "idle" ? t(mode === "signup" ? "mascot.idleSignup" : "mascot.idleLogin") : t(`mascot.${mood}`);

  return (
    <div className={styles.wrap}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.p
          key={line}
          className={`label-large ${styles.bubble}`}
          role="status"
          initial={{ opacity: 0, scale: 0.6, y: 6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.12 } }}
          transition={{ type: "spring", stiffness: 520, damping: 22 }}
        >
          {line}
        </motion.p>
      </AnimatePresence>
      <SokiMascot variant="peek" mood={mood} look={look} className={styles.mascot} onClick={hello} title="Soki" />
    </div>
  );
}
