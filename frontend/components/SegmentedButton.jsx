"use client";
import { useId } from "react";
import { motion } from "motion/react";
import { spring } from "../motion/springs";
import Icon from "./Icon";
import styles from "./SegmentedButton.module.css";

export default function SegmentedButton({ options, value, onChange, label, check = true }) {
  const group = useId();
  return (
    <div className={styles.group} role="radiogroup" aria-label={label}>
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={selected}
            className={styles.segment}
            data-selected={selected || undefined}
            disabled={o.disabled}
            onClick={() => onChange(o.value)}
          >
            {selected && <motion.span layoutId={`seg-${group}`} className={styles.highlight} transition={spring.ios} />}
            <span className={styles.content}>
              {selected && check && (
                <motion.span initial={{ scale: 0, width: 0 }} animate={{ scale: 1, width: 18 }} transition={spring.pop}>
                  <Icon name="check" size={18} />
                </motion.span>
              )}
              {o.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
