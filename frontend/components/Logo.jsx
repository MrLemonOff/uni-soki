import styles from "./Logo.module.css";

export default function Logo({ size = 32, className = "", label }) {
  return (
    <span
      className={`${styles.logo} ${className}`}
      style={{ width: size, height: size }}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
}
