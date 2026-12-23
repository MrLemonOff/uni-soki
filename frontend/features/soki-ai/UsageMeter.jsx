"use client";

import { useEffect, useState } from "react";
import { useI18n } from "../../i18n/I18nProvider";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import styles from "./AiPanels.module.css";

const R = 9;
const C = 2 * Math.PI * R;
const LOCALES = { ar: "ar-MA", fr: "fr-FR", en: "en-GB" };

export default function UsageMeter({ usage, onOpen }) {
  const { t, lang } = useI18n();
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState(0);

  useEffect(() => {
    if (!open) return undefined;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, [open]);

  const { used, left, total, resetAt, tokens } = usage;
  const percent = total > 0 ? Math.min(100, Math.round((used / total) * 100)) : 0;
  const low = total > 0 && left / total < 0.2;
  const locale = LOCALES[lang] ?? "fr-FR";
  const minutes = resetAt && now ? Math.max(0, Math.ceil((Date.parse(resetAt) - now) / 60_000)) : null;
  const clock = resetAt ? new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(new Date(resetAt)) : "";
  const label = t("sokiAi.usage.label", { percent });

  return (
    <>
      <button type="button" className={styles.meter} data-low={low || undefined} onClick={() => { setOpen(true); onOpen?.(); }} aria-haspopup="dialog" aria-label={label} title={label}>
        <svg width="26" height="26" viewBox="0 0 26 26" className={styles.ring} aria-hidden="true">
          <circle cx="13" cy="13" r={R} className={styles.ringTrack} />
          {percent > 0 && <circle cx="13" cy="13" r={R} className={styles.ringArc} strokeDasharray={`${(C * percent) / 100} ${C}`} transform="rotate(-90 13 13)" />}
        </svg>
        <bdi>{percent}%</bdi>
      </button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={t("sokiAi.usage.title")}
        actions={
          <Button variant="text" onClick={() => setOpen(false)}>
            {t("sokiAi.close")}
          </Button>
        }
      >
        <p className={styles.big}>
          <bdi>{percent}%</bdi>
        </p>
        <div className={styles.bar} data-low={low || undefined} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label={label}>
          <span style={{ width: `${percent}%` }} />
        </div>
        <dl className={`body-medium ${styles.stats}`}>
          <div>
            <dt>{t("sokiAi.usage.used")}</dt>
            <dd>
              <bdi>{used} / {total}</bdi>
            </dd>
          </div>
          <div>
            <dt>{t("sokiAi.usage.left")}</dt>
            <dd>{left}</dd>
          </div>
          <div>
            <dt>{t("sokiAi.usage.reset")}</dt>
            <dd>
              {minutes === null ? clock : t("sokiAi.usage.resetIn", { h: Math.floor(minutes / 60), m: minutes % 60, time: clock })}
            </dd>
          </div>
          <div>
            <dt>{t("sokiAi.usage.tokens")}</dt>
            <dd>{new Intl.NumberFormat(locale).format(tokens ?? 0)}</dd>
          </div>
        </dl>
        <p className="body-small muted" style={{ margin: 0 }}>
          {t("sokiAi.usage.note")}
        </p>
      </Dialog>
    </>
  );
}
