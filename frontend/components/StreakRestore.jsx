"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "../i18n/I18nProvider";
import { useToast } from "./Providers";
import { postJSON } from "../lib/api";
import Button from "./Button";
import Icon from "./Icon";
import styles from "./StreakRestore.module.css";

export default function StreakRestore({ restore, lost, compact }) {
  const { t } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  if (!restore) return null;

  const run = async () => {
    setBusy(true);
    const res = await postJSON("/api/user/streak", {});
    setBusy(false);
    toast(t(res.ok ? "streak.restored" : "streak.failed"), { icon: res.ok ? "check" : "error" });
    if (res.ok) router.refresh();
  };

  const left = t("streak.left", { n: restore.left, max: restore.limit });
  if (!restore.missed && lost) {
    return (
      <div className={styles.box} data-lost="">
        <Icon name="flame" size={28} />
        <span className={styles.text}>
          <span className="title-small">{t("streak.lost", { n: lost.n })}</span>
          <span className="body-small">{t("streak.lostHint")}</span>
        </span>
      </div>
    );
  }
  if (!restore.missed) return compact ? null : <span className="body-small muted">{left}</span>;

  return (
    <div className={styles.box}>
      <Icon name="flame" size={28} />
      <span className={styles.text}>
        <span className="title-small">{t(restore.available ? "streak.broken" : "streak.lost", { n: restore.value })}</span>
        <span className="body-small">
          {restore.available ? `${t("streak.cost", { n: restore.missed })} · ${left} · ${t("streak.deadline", { n: restore.daysLeft })}` : `${t("streak.noRestore", { n: restore.missed })} · ${left}`}
        </span>
      </span>
      {restore.available && (
        <Button size="small" onClick={run} loading={busy}>
          {t("streak.restore")}
        </Button>
      )}
    </div>
  );
}
