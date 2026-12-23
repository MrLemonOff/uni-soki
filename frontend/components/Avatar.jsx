import { avatarSrc, defaultColors, isDefault } from "../lib/avatar";
import Logo from "./Logo";
import styles from "./Avatar.module.css";

export default function Avatar({ avatar, name = "", size = 40, alt, className = "" }) {
  const src = avatarSrc(avatar);
  if (isDefault(avatar)) {
    const { bg, ink } = defaultColors(avatar);
    return (
      <span
        className={`${styles.avatar} ${className}`}
        style={{ width: size, height: size, background: bg, color: ink }}
        role="img"
        aria-label={alt ?? name}
      >
        <Logo size={Math.round(size * 0.74)} className={styles.logo} />
      </span>
    );
  }
  return (
    <span className={`${styles.avatar} ${className}`} style={{ width: size, height: size, fontSize: size * 0.42 }}>
      {src ? (
        <img src={src} alt={alt ?? name} draggable={false} />
      ) : (
        <span aria-hidden="true">{name.trim().charAt(0).toUpperCase()}</span>
      )}
    </span>
  );
}
