"use client";

import { useEffect, useRef, useState } from "react";
import { loadMathLive, useMathKeyboard } from "./MathKeyboard";
import styles from "./MathAnswer.module.css";

const textToLatex = (s) => `\\text{${s.replace(/\\/g, "\\backslash ").replace(/([{}])/g, "\\$1")}}`;

export function answerLines(value) {
  if (value && Array.isArray(value.lines) && value.lines.length) return value.lines;
  if (typeof value === "string" && value.trim()) return value.split(/\r?\n/).map(textToLatex);
  return [""];
}

function MathLine({ latex, placeholder, label, handlers, register, index, context, subject }) {
  const ref = useRef(null);
  const kb = useMathKeyboard();
  const live = useRef(handlers);
  live.current = handlers;

  useEffect(() => {
    const mf = ref.current;
    if (!mf) return;
    register(index, mf);
    mf.mathVirtualKeyboardPolicy = "manual";
    mf.menuItems = [];
    mf.popoverPolicy = "off";
    mf.mathModeSpace = "\\:";
    mf.smartFence = true;
    if (mf.value !== latex) mf.value = latex;
    const onInput = () => live.current.onInput(mf.value);
    const onKey = (e) => {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        e.stopPropagation();
        live.current.onEnter();
      } else if (e.key === "Backspace" && mf.value === "") {
        e.preventDefault();
        e.stopPropagation();
        live.current.onRemove();
      }
    };
    const onMoveOut = (e) => {
      const dir = e.detail?.direction;
      if (dir === "upward" || dir === "backward") {
        if (live.current.onMove(-1)) e.preventDefault();
      } else if (dir === "downward" || dir === "forward") {
        if (live.current.onMove(1)) e.preventDefault();
      }
    };
    const onFocus = () => kb?.focus({ mf, onEnter: () => live.current.onEnter(), context, subject });
    const onBlur = () => kb?.blur();
    mf.addEventListener("input", onInput);
    mf.addEventListener("keydown", onKey, true);
    mf.addEventListener("move-out", onMoveOut);
    mf.addEventListener("focus", onFocus);
    mf.addEventListener("blur", onBlur);
    return () => {
      mf.removeEventListener("input", onInput);
      mf.removeEventListener("keydown", onKey, true);
      mf.removeEventListener("move-out", onMoveOut);
      mf.removeEventListener("focus", onFocus);
      mf.removeEventListener("blur", onBlur);
      register(index, null);
    };
  }, [kb, register, index, context?.q, context?.ctx, subject]);

  useEffect(() => {
    const mf = ref.current;
    if (mf && mf.value !== latex) mf.value = latex;
  }, [latex]);

  return (
    <div className={styles.wrap}>
      <math-field ref={ref} className={styles.line} aria-label={label} />
      {!latex && placeholder && (
        <span className={styles.ph} aria-hidden="true">
          {placeholder}
        </span>
      )}
    </div>
  );
}

export default function MathAnswer({ value, onChange, lang, t, context, subject }) {
  const [ready, setReady] = useState(false);
  const lines = answerLines(value);
  const fields = useRef([]);
  const pending = useRef(null);
  const linesRef = useRef(lines);
  linesRef.current = lines;

  useEffect(() => {
    let alive = true;
    loadMathLive().then(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (pending.current == null) return;
    const mf = fields.current[pending.current];
    pending.current = null;
    if (mf) requestAnimationFrame(() => mf.focus());
  });

  const register = useRef((i, mf) => {
    fields.current[i] = mf;
  }).current;

  const commit = (next) => onChange(next.length === 1 && next[0] === "" ? null : { lines: next });

  const handlersFor = (i) => ({
    onInput: (latex) => {
      const next = [...linesRef.current];
      next[i] = latex;
      commit(next);
    },
    onEnter: () => {
      const next = [...linesRef.current];
      next.splice(i + 1, 0, "");
      pending.current = i + 1;
      commit(next);
    },
    onRemove: () => {
      if (linesRef.current.length < 2 || i === 0) return;
      const next = linesRef.current.filter((_, j) => j !== i);
      pending.current = i - 1;
      commit(next);
    },
    onMove: (d) => {
      const mf = fields.current[i + d];
      if (!mf) return false;
      mf.focus();
      return true;
    },
  });

  if (!ready)
    return (
      <div className={styles.box}>
        <div className={`${styles.line} ${styles.skeleton}`} />
      </div>
    );

  return (
    <div className={styles.box} lang={lang} onClick={(e) => e.target === e.currentTarget && fields.current[lines.length - 1]?.focus()}>
      {lines.map((latex, i) => (
        <MathLine key={i} context={context} subject={subject} index={i} latex={latex} register={register} handlers={handlersFor(i)} placeholder={i === 0 ? t("exams.page.mathPlaceholder") : ""} label={t("exams.page.answerLabel")} />
      ))}
    </div>
  );
}
