"use client";

import { motion } from "motion/react";
import { spring } from "../motion/springs";
import styles from "./Celebration.module.css";

const DOTS = Array.from({ length: 16 }, (_, i) => {
  const angle = (i / 16) * Math.PI * 2;
  const dist = 70 + (i % 3) * 20;
  return {
    x: Math.cos(angle) * dist,
    y: Math.sin(angle) * dist,
    size: 7 + (i % 4) * 3,
    color: ["var(--app-success)", "var(--md-sys-color-tertiary)", "var(--md-sys-color-primary)", "var(--app-success)"][i % 4],
    delay: 0.3 + (i % 5) * 0.02,
  };
});

export default function Celebration({ title, subtitle }) {
  return (
    <div className={styles.wrap}>
      <div className={styles.stage}>
        {DOTS.map((d, i) => (
          <motion.span
            key={i}
            className={styles.dot}
            style={{ width: d.size, height: d.size, background: d.color }}
            initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
            animate={{ x: d.x, y: d.y, scale: [0, 1.2, 0], opacity: [1, 1, 0] }}
            transition={{ duration: 0.9, delay: d.delay, ease: [0.2, 0.7, 0.3, 1] }}
          />
        ))}
        <motion.svg
          viewBox="0 0 52 52"
          width="120"
          height="120"
          className={styles.check}
          initial={{ scale: 0.6 }}
          animate={{ scale: [0.6, 1.15, 1] }}
          transition={{ duration: 0.6, times: [0, 0.6, 1], ease: "easeOut", delay: 0.05 }}
        >
          <motion.path
            d="M12 27 L22 37 L41 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.4, delay: 0.05, ease: [0.65, 0, 0.35, 1] }}
          />
        </motion.svg>
      </div>
      <motion.h2
        className="headline-small"
        initial={{ y: 14, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ ...spring.iosSoft, delay: 0.3 }}
      >
        {title}
      </motion.h2>
      {subtitle && (
        <motion.p
          className="body-large muted"
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ ...spring.iosSoft, delay: 0.38 }}
        >
          {subtitle}
        </motion.p>
      )}
    </div>
  );
}
