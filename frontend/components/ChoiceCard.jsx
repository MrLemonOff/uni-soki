"use client";

import { motion } from "motion/react";
import { spring } from "../motion/springs";
import useRipple from "./useRipple";
import Icon from "./Icon";
import styles from "./ChoiceCard.module.css";

export default function ChoiceCard({ selected, onSelect, badge, title, subtitle, disabled, tag }) {
  const ripple = useRipple();
  return (
    <motion.button
      type="button"
      role="radio"
      aria-checked={selected}
      className={styles.card}
      data-selected={selected || undefined}
      disabled={disabled}
      onPointerDown={disabled ? undefined : ripple}
      onClick={onSelect}
      animate={selected ? { scale: [1, 1.035, 1] } : { scale: 1 }}
      transition={spring.bouncy}
      whileTap={disabled ? undefined : { scale: 0.97 }}
    >
      <span className={styles.badge} data-word={(typeof badge === "string" && badge.length > 3) || undefined}>{badge}</span>
      <span className={styles.text}>
        <span className={styles.title}>{title}</span>
        {subtitle && <span className={styles.subtitle}>{subtitle}</span>}
      </span>
      {tag && <span className={styles.tag}>{tag}</span>}
      <motion.span
        className={styles.check}
        initial={false}
        animate={selected ? { scale: 1, opacity: 1, rotate: 0 } : { scale: 0, opacity: 0, rotate: -45 }}
        transition={spring.pop}
      >
        <Icon name="check" size={18} />
      </motion.span>
    </motion.button>
  );
}
