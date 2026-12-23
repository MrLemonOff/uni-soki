"use client";

import useRipple from "./useRipple";
import Icon from "./Icon";
import styles from "./IconButton.module.css";

export default function IconButton({ icon, label, flipRtl, className = "", ...rest }) {
  const ripple = useRipple();
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`${styles.iconBtn} ${className}`}
      onPointerDown={ripple}
      {...rest}
    >
      <Icon name={icon} flipRtl={flipRtl} />
    </button>
  );
}
