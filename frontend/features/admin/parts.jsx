"use client";

import { useState } from "react";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import Icon from "../../components/Icon";
import Switch from "../../components/Switch";
import { useUnsaved } from "../../components/Unsaved";
import { patchJSON } from "../../lib/api";
import styles from "./Admin.module.css";

export function Card({ title, help, children }) {
  return (
    <section className={styles.card}>
      {title && (
        <div className={styles.cardHead}>
          <h2 className="title-medium">{title}</h2>
          {help && <p className="body-small muted">{help}</p>}
        </div>
      )}
      {children}
    </section>
  );
}

export function Toggle({ label, help, icon, checked, onChange }) {
  return (
    <div className={styles.toggle}>
      {icon && <Icon name={icon} size={22} />}
      <span className={styles.toggleText}>
        <span>{label}</span>
        {help && <span className="body-small muted">{help}</span>}
      </span>
      <Switch checked={checked} onChange={onChange} label={label} />
    </div>
  );
}

export function Field({ label, help, error, multiline, ...props }) {
  const Tag = multiline ? "textarea" : "input";
  return (
    <label className={styles.field}>
      <span>{label}</span>
      <Tag className={styles.input} aria-invalid={error ? true : undefined} {...props} />
      {error && <span className={styles.error}>{error}</span>}
      {help && <span className="body-small muted">{help}</span>}
    </label>
  );
}

export function Confirm({ open, text, action, icon = "shield", onCancel, onConfirm }) {
  const { t } = useI18n();
  return (
    <Dialog
      open={open}
      onClose={onCancel}
      icon={icon}
      title={t("admin.confirmTitle")}
      actions={
        <>
          <Button type="button" variant="text" onClick={onCancel}>
            {t("common.cancel")}
          </Button>
          <Button type="button" size="small" onClick={onConfirm}>
            {action ?? t("admin.confirmSave")}
          </Button>
        </>
      }
    >
      <p>{text}</p>
    </Dialog>
  );
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export function useCard(site, pick, { onSaved, confirmText, encode } = {}) {
  const { t } = useI18n();
  const toast = useToast();
  const [saved, setSaved] = useState(() => pick(site));
  const [value, setValue] = useState(saved);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [asking, setAsking] = useState(null);
  const dirty = !same(value, saved);
  useUnsaved(dirty);

  const set = (section, patch) => setValue((v) => ({ ...v, [section]: { ...v[section], ...patch } }));

  const send = async () => {
    setAsking(null);
    setSaving(true);
    let res = null;
    for (const section of Object.keys(value)) {
      if (same(value[section], saved[section])) continue;
      res = await patchJSON("/api/admin", { section, values: encode ? encode(value[section]) : value[section] });
      if (!res.ok) break;
      onSaved(res);
    }
    setSaving(false);
    if (!res?.ok) {
      setErrors(res?.errors ?? {});
      toast(t("admin.failed"), { icon: "error" });
      return;
    }
    setErrors({});
    const next = pick(res.site);
    setSaved(next);
    setValue(next);
    toast(t("admin.savedLive"));
  };

  const save = () => {
    const text = confirmText?.(value, saved);
    if (text) setAsking(text);
    else send();
  };

  const bar = (
    <>
      <div className={styles.saveBar}>
        {dirty && <span className={`body-small ${styles.unsaved}`}>{t("admin.unsaved")}</span>}
        <Button type="button" variant="text" size="small" disabled={!dirty || saving} onClick={() => (setValue(saved), setErrors({}))}>
          {t("admin.discard")}
        </Button>
        <Button type="button" size="small" data-menu="check" onClick={save} disabled={!dirty} loading={saving}>
          {t("admin.save")}
        </Button>
      </div>
      <Confirm open={Boolean(asking)} text={asking} onCancel={() => setAsking(null)} onConfirm={send} />
    </>
  );

  const error = (key) => (errors[key] ? t(`admin.errors.${errors[key]}`) : null);

  return { value, set, bar, error, dirty };
}
