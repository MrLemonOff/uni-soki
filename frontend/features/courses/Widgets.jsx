"use client";

import { useState } from "react";
import { motion } from "motion/react";
import Icon from "../../components/Icon";
import { Inline } from "./Inline";
import styles from "./Widgets.module.css";

export function TrueFalse({ q, answer, why, labels }) {
  const [picked, setPicked] = useState(null);
  const right = picked !== null && picked === answer;
  return (
    <div className={styles.card} data-kind="check">
      <span className={styles.head}>
        <Icon name="help" size={18} />
        {labels.checkTitle}
      </span>
      <p className={styles.checkQ}>
        <Inline text={q} />
      </p>
      <div className={styles.tf}>
        {[true, false].map((v) => (
          <button key={String(v)} type="button" className={styles.tfBtn} data-status={picked === null ? undefined : v === answer ? "right" : picked === v ? "wrong" : "dim"} onClick={() => picked === null && setPicked(v)} disabled={picked !== null}>
            {v ? labels.checkTrue : labels.checkFalse}
          </button>
        ))}
      </div>
      {picked !== null && (
        <motion.p className={styles.explain} data-right={right || undefined} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
          <strong>{right ? labels.checkRight : labels.checkWrong}.</strong> <Inline text={why} />
        </motion.p>
      )}
    </div>
  );
}
