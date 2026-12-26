"use client";

import { useI18n } from "../../i18n/I18nProvider";
import Button from "../../components/Button";
import SokiMascot from "../../mascot/SokiMascot";
import styles from "./NotFound.module.css";

export default function ErrorScreen({ onRetry, full }) {
  const { t } = useI18n();
  const Tag = full ? "main" : "div";
  return (
    <Tag className={styles.broken} data-full={full || undefined} role="alert">
      <SokiMascot variant="full" className={styles.brokenCat} />
      <h1 className="headline-small">{t("crash.title")}</h1>
      <p className="body-large muted">{t("crash.body")}</p>
      <div className={styles.actions}>
        <Button variant="text" onClick={() => window.location.assign("/")}>
          {t("notFound.home")}
        </Button>
        <Button icon="restart" onClick={() => (onRetry ? onRetry() : window.location.reload())}>
          {t("crash.retry")}
        </Button>
      </div>
    </Tag>
  );
}
