"use client";

import { useI18n } from "../../i18n/I18nProvider";
import styles from "./Status.module.css";

export default function SiteLinks({ links }) {
  const { t } = useI18n();
  const shown = Object.entries(links ?? {}).filter(([, url]) => url);
  if (!shown.length) return null;
  return (
    <ul className={styles.links}>
      {shown.map(([key, url]) => (
        <li key={key}>
          <a href={url} target="_blank" rel="noopener noreferrer">
            {t(`siteStatus.links.${key}`)}
          </a>
        </li>
      ))}
    </ul>
  );
}
