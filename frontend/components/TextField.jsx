"use client";

import { useEffect, useId } from "react";
import { AnimatePresence, motion, useAnimate } from "motion/react";
import { shake } from "../motion/springs";
import Icon from "./Icon";
import styles from "./TextField.module.css";

export default function TextField({
  label,
  error,
  hint,
  trailing,
  dir,
  shakeKey,
  multiline = false,
  rows = 3,
  className = "",
  ...inputProps
}) {
  const id = useId();
  const [scope, animate] = useAnimate();

  useEffect(() => {
    if (error && scope.current) animate(scope.current, { x: shake.x }, shake.transition);
  }, [error, shakeKey, animate, scope]);

  const message = error || hint;
  const Input = multiline ? "textarea" : "input";

  return (
    <div className={`${styles.wrap} ${className}`}>
      <div
        ref={scope}
        className={`${styles.field} ${multiline ? styles.multiline : ""}`}
        data-error={error ? "" : undefined}
      >
        <Input
          id={id}
          className={styles.input}
          placeholder=" "
          dir={dir}
          rows={multiline ? rows : undefined}
          aria-invalid={Boolean(error)}
          aria-describedby={message ? `${id}-msg` : undefined}
          {...inputProps}
        />
        <label htmlFor={id} className={styles.label}>
          <span className={styles.labelText}>{label}</span>
        </label>
        <span className={styles.outline} aria-hidden="true" />
        {trailing && <div className={styles.trailing}>{trailing}</div>}
      </div>

      <AnimatePresence initial={false} mode="wait">
        {message && (
          <motion.p
            key={message}
            id={`${id}-msg`}
            className={`${styles.support} ${error ? styles.supportError : ""}`}
            initial={{ opacity: 0, y: -6, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -4, height: 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 36 }}
          >
            {error && <Icon name="error" size={16} />}
            <span>{message}</span>
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
