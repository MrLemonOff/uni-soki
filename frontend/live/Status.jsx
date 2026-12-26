"use client";

import { useI18n } from "../i18n/I18nProvider";
import { placeText } from "./where";
import styles from "./Live.module.css";

export default function Status({ online, place, className = "" }) {
  const { t } = useI18n();
  return (
    <span className={`${styles.status} ${className}`}>
      <i className={styles.dot} data-on={online ? "" : undefined} />
      <span dir="auto">{online ? placeText(t, place) ?? t("live.online") : t("live.offline")}</span>
    </span>
  );
}
