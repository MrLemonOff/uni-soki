"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "../../components/Button";
import Icon from "../../components/Icon";
import { useToast } from "../../components/Providers";
import { useI18n } from "../../i18n/I18nProvider";
import { postJSON } from "../../lib/api";
import { formatDate } from "../../lib/format";
import SokiMascot from "../../mascot/SokiMascot";
import { COLORS, dateTarget, splitMs } from "./plannerUtils";
import styles from "./AddCountdown.module.css";

export default function AddCountdown({ shared, token }) {
  const { t, lang } = useI18n();
  const router = useRouter();
  const toast = useToast();
  const [now, setNow] = useState(null);
  const [busy, setBusy] = useState(false);
  const [added, setAdded] = useState(false);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  if (!shared)
    return (
      <div className={styles.card}>
        <SokiMascot variant="full" className={styles.cat} />
        <p className="title-medium">{t("embed.gone")}</p>
        <Button onClick={() => router.push("/planner")}>{t("nav.planner")}</Button>
      </div>
    );
  const left = now === null ? null : splitMs(Math.max(0, dateTarget({ ...shared, kind: "date" }, now) - now));
  const add = async () => {
    setBusy(true);
    const res = await postJSON("/api/planner/add", { token });
    setBusy(false);
    if (!res.ok) return toast(t("planner.share.failed"), { icon: "error" });
    setAdded(true);
    return toast(t(res.had ? "planner.share.had" : "planner.share.added"), { icon: "check" });
  };
  return (
    <div className={styles.card} style={{ "--c": COLORS[shared.color] ?? undefined }}>
      <span className={styles.icon}>
        <Icon name={shared.icon} size={36} />
      </span>
      <h1 className="headline-medium" dir="auto">
        {shared.title}
      </h1>
      <p className="muted" suppressHydrationWarning>
        {formatDate(shared.target, lang, { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}
      </p>
      {left && (
        <p className={styles.left} dir="ltr">
          <b>{left.d}</b>
          <b>{String(left.h).padStart(2, "0")}</b>
          <b>{String(left.m).padStart(2, "0")}</b>
          <b>{String(left.s).padStart(2, "0")}</b>
        </p>
      )}
      <div className={styles.actions}>
        {!added && (
          <Button icon="add" onClick={add} loading={busy}>
            {t("embed.go.addCountdown")}
          </Button>
        )}
        <Button variant={added ? "filled" : "text"} onClick={() => router.push("/planner")}>
          {t("nav.planner")}
        </Button>
      </div>
    </div>
  );
}
