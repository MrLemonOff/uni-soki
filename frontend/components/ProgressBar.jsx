"use client";

import { motion } from "motion/react";
import { spring } from "../motion/springs";
import styles from "./ProgressBar.module.css";

export default function ProgressBar({ value }) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <div
      className={styles.track}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
    >
      <motion.div
        className={styles.fill}
        initial={false}
        animate={{ width: `${Math.max(pct, 6)}%` }}
        transition={spring.bouncy}
      >
        <span className={styles.shine} />
      </motion.div>
    </div>
  );
}
