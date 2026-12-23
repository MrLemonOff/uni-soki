"use client";

import { AnimatePresence, motion } from "motion/react";
import useRipple from "./useRipple";
import Icon from "./Icon";
import styles from "./Button.module.css";

export default function Button({
  variant = "filled",
  loading = false,
  success = false,
  disabled = false,
  fullWidth = false,
  size,
  icon,
  children,
  className = "",
  onPointerDown,
  ...rest
}) {
  const ripple = useRipple();
  const ripples = variant === "text";

  return (
    <button
      className={`${styles.btn} ${styles[variant]} ${fullWidth ? styles.full : ""} ${
        size === "small" ? styles.small : ""
      } ${className}`}
      disabled={disabled || loading || success}
      data-loading={loading || undefined}
      data-success={success || undefined}
      data-menu={icon || undefined}
      onPointerDown={(e) => {
        if (ripples) ripple(e);
        onPointerDown?.(e);
      }}
      {...rest}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {success ? (
          <motion.span
            key="ok"
            className={styles.content}
            initial={{ scale: 0.3, opacity: 0, rotate: -20 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 600, damping: 15 }}
          >
            <Icon name="check" size={28} />
          </motion.span>
        ) : loading ? (
          <motion.span
            key="load"
            className={styles.content}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
          >
            <span className={styles.dots}>
              <i />
              <i />
              <i />
            </span>
          </motion.span>
        ) : (
          <motion.span
            key="label"
            className={styles.content}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
          >
            {icon && <Icon name={icon} size={20} />}
            {children}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}
