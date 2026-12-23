"use client";

import { useImperativeHandle, useLayoutEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { spring } from "../../motion/springs";
import Icon from "../../components/Icon";
import { LIMITS } from "./aiUtils";
import ModelPicker from "./ModelPicker";
import UsageMeter from "./UsageMeter";
import styles from "./SokiAi.module.css";
import panels from "./AiPanels.module.css";

const MAX_HEIGHT = 220;
const QUICK = [
  { id: "explain", icon: "lightbulb" },
  { id: "quiz", icon: "help" },
  { id: "check", icon: "checkCircle" },
  { id: "plan", icon: "calendar" },
];

export default function Composer({ ref, value, onChange, onSend, onStop, streaming, sendBlocked, model, onModel, models, usage, onRefresh, quick }) {
  const { t } = useI18n();
  const area = useRef(null);

  useImperativeHandle(ref, () => ({ focus: () => area.current?.focus() }), []);

  useLayoutEffect(() => {
    const el = area.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(MAX_HEIGHT, el.scrollHeight)}px`;
    el.style.overflowY = el.scrollHeight > MAX_HEIGHT ? "auto" : "hidden";
  }, [value]);

  const tooLong = value.length > LIMITS.text;
  const ready = !tooLong && !sendBlocked && Boolean(value.trim());

  const submit = () => {
    if (streaming || !ready) return;
    onSend();
  };

  const onKeyDown = (e) => {
    if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
    if (window.matchMedia("(pointer: coarse)").matches && !e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    submit();
  };

  const start = (id) => {
    onChange(t(`sokiAi.quick.${id}.prompt`));
    requestAnimationFrame(() => {
      const el = area.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    });
  };

  const showCount = value.length > LIMITS.text - 400;

  return (
    <div className={styles.composer}>
      {quick && !value && !streaming && (
        <div className={panels.quick}>
          {QUICK.map((q) => (
            <button key={q.id} type="button" className={panels.quickBtn} onClick={() => start(q.id)}>
              <Icon name={q.icon} size={16} />
              {t(`sokiAi.quick.${q.id}.label`)}
            </button>
          ))}
        </div>
      )}
      <div className={styles.inputBox} data-error={tooLong || undefined}>
        <textarea
          ref={area}
          rows={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={t("sokiAi.placeholder")}
          aria-label={t("sokiAi.placeholder")}
          dir="auto"
          maxLength={LIMITS.text + 500}
          className={styles.textarea}
        />
        <div className={styles.inputTools}>
          <ModelPicker model={model} onModel={onModel} states={models} onKeys={onRefresh} />
          <span className={styles.toolsSpacer} />
          {usage && <UsageMeter usage={usage} onOpen={onRefresh} />}
          {showCount && (
            <span className={styles.counter} data-over={tooLong || undefined} aria-live="polite">
              {value.length}/{LIMITS.text}
            </span>
          )}
          <AnimatePresence mode="popLayout" initial={false}>
            {streaming ? (
              <motion.button key="stop" type="button" className={styles.sendBtn} data-stop="" onClick={onStop} aria-label={t("sokiAi.stop")} title={t("sokiAi.stop")} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={spring.ios}>
                <Icon name="stop" size={20} />
              </motion.button>
            ) : (
              <motion.button key="send" type="button" className={styles.sendBtn} onClick={submit} disabled={!ready} aria-label={t("sokiAi.send")} title={t("sokiAi.send")} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} whileTap={{ scale: 0.9 }} transition={spring.ios}>
                <Icon name="arrowUp" size={22} />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
