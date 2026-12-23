"use client";

import { useI18n } from "../../i18n/I18nProvider";
import { formatDate } from "../../lib/format";
import { logDetail, logLabel } from "./logText";
import styles from "./Admin.module.css";

export default function LogList({ entries }) {
  const { t, lang } = useI18n();
  if (!entries.length) return <p className="muted">{t("admin.empty")}</p>;
  return (
    <ul className={styles.log}>
      {entries.map((entry, i) => (
        <li key={`${entry.at}-${i}`}>
          <span>
            <strong>{logLabel(t, entry.action)}</strong> {entry.target && <bdi>{entry.target}</bdi>}
          </span>
          {entry.detail && <span className="body-small muted">{logDetail(t, entry.detail)}</span>}
          <span className="body-small muted">
            <bdi dir="ltr">@{entry.admin}</bdi> · <time suppressHydrationWarning>{formatDate(entry.at, lang, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</time>
          </span>
        </li>
      ))}
    </ul>
  );
}
