"use client";

import { useI18n } from "../i18n/I18nProvider";
import styles from "./AdminBadge.module.css";

export default function AdminBadge({ size = 16 }) {
  const { t } = useI18n();
  const label = t("admin.adminTag");
  return <span className={styles.badge} style={{ width: Math.round(size * 0.82), height: size }} role="img" aria-label={label} title={label} />;
}
