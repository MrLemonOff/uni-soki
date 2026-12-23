"use client";
import { motion } from "motion/react";
import { spring } from "../motion/springs";
import Icon from "./Icon";
import styles from "./Switch.module.css";

export default function Switch({ checked, onChange, label, id }) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={styles.track}
      data-on={checked || undefined}
      onClick={() => onChange(!checked)}
    >
      <motion.span
        className={styles.thumb}
        layout
        transition={spring.bouncy}
        whileTap={{ scale: 1.15 }}
      >
        {checked && <Icon name="check" size={16} />}
      </motion.span>
    </button>
  );
}
