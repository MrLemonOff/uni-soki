"use client";

import { useEffect, useState } from "react";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import { deleteJSON, getJSON, postJSON, putJSON } from "../../lib/api";
import { PROVIDER_INFO } from "../../../backend/ai/providers/models";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import Icon from "../../components/Icon";
import TextField from "../../components/TextField";
import styles from "./AiPanels.module.css";

const CODES = ["bad_key", "no_credit", "busy", "provider_down", "model_unavailable", "failed", "format", "no_key", "too_many", "not_configured", "network"];

export default function KeyDialog({ provider, onClose, onSaved, onRemoved }) {
  const { t } = useI18n();
  const toast = useToast();
  const [shown, setShown] = useState(provider);
  const [saved, setSaved] = useState(null);
  const [value, setValue] = useState("");
  const [adult, setAdult] = useState(false);
  const [busy, setBusy] = useState("");
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!provider) return undefined;
    let alive = true;
    setShown(provider);
    setSaved(null);
    setValue("");
    setAdult(false);
    setResult(null);
    getJSON("/api/ai/keys").then((res) => {
      if (alive && res.ok) setSaved(res.keys[provider] ?? null);
    });
    return () => {
      alive = false;
    };
  }, [provider]);

  const info = shown ? PROVIDER_INFO[shown] : null;
  const message = (code) => t(`sokiAi.keys.codes.${CODES.includes(code) ? code : "failed"}`);
  const needsAge = Boolean(info?.adult) && !saved;
  const canSave = Boolean(value.trim()) && !busy && (!needsAge || adult);

  const test = async () => {
    setBusy("test");
    setResult(null);
    const res = await postJSON("/api/ai/keys/test", { provider: shown, key: value.trim() || undefined });
    setBusy("");
    if (!res.ok) return setResult({ ok: false, text: message(res.message) });
    setResult({ ok: res.valid, text: res.valid ? t("sokiAi.keys.works") : message(res.code) });
  };

  const save = async (e) => {
    e?.preventDefault();
    if (!canSave) return;
    setBusy("save");
    const res = await putJSON("/api/ai/keys", { provider: shown, key: value.trim() });
    setBusy("");
    if (!res.ok) return setResult({ ok: false, text: message(res.message) });
    setValue("");
    toast(t("sokiAi.keys.savedToast"), { icon: "check" });
    onSaved?.(shown, res.key);
  };

  const remove = async () => {
    setBusy("remove");
    const res = await deleteJSON("/api/ai/keys", { provider: shown });
    setBusy("");
    if (!res.ok) return setResult({ ok: false, text: message(res.message) });
    toast(t("sokiAi.keys.removedToast"), { icon: "delete" });
    onRemoved?.(shown);
  };

  return (
    <Dialog
      open={Boolean(provider)}
      onClose={() => !busy && onClose()}
      icon="lock"
      wide
      title={info ? t("sokiAi.keys.dialogTitle", { name: info.name }) : ""}
      actions={
        <>
          {saved && (
            <Button variant="text" onClick={remove} loading={busy === "remove"} disabled={Boolean(busy)}>
              {t("sokiAi.keys.remove")}
            </Button>
          )}
          <Button variant="text" onClick={test} loading={busy === "test"} disabled={Boolean(busy) || (!value.trim() && !saved)}>
            {t("sokiAi.keys.test")}
          </Button>
          <Button size="small" onClick={save} loading={busy === "save"} disabled={!canSave}>
            {t("sokiAi.keys.save")}
          </Button>
        </>
      }
    >
      {info && (
        <>
          <ol className={`body-medium ${styles.steps}`}>
            <li>
              <a href={info.keyUrl} target="_blank" rel="noopener noreferrer" className={styles.link}>
                {t("sokiAi.keys.steps.open", { name: info.name })}
                <Icon name="openNew" size={16} />
              </a>
            </li>
            <li>{shown === "google" ? t("sokiAi.keys.steps.signGoogle") : t("sokiAi.keys.steps.sign")}</li>
            <li>{t("sokiAi.keys.steps.create")}</li>
          </ol>
          <p className={`body-small ${styles.note}`}>{t(`sokiAi.keys.notes.${shown}`)}</p>
          <form onSubmit={save} noValidate>
            <TextField label={t("sokiAi.keys.field")} type="password" dir="ltr" autoComplete="off" spellCheck={false} maxLength={400} value={value} onChange={(e) => { setValue(e.target.value); setResult(null); }} />
          </form>
          {saved && <p className="body-small muted" style={{ margin: 0 }}>{t("sokiAi.keys.replace", { last4: saved.last4 })}</p>}
          {needsAge && (
            <label className={`body-medium ${styles.check}`}>
              <input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} />
              <span>{t("sokiAi.keys.adult")}</span>
            </label>
          )}
          {result && (
            <p className="body-medium" role="status" style={{ margin: 0, color: result.ok ? "var(--md-sys-color-primary)" : "var(--md-sys-color-error)" }}>
              {result.text}
            </p>
          )}
        </>
      )}
    </Dialog>
  );
}
