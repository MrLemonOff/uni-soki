"use client";

import { useEffect, useState } from "react";
import { useI18n, useErrorText } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import FilierePicker from "../../components/FilierePicker";
import TextField from "../../components/TextField";
import { useGuardedClose } from "../../components/Unsaved";
import { getJSON, patchJSON, postJSON } from "../../lib/api";
import { LEVELS } from "../../../backend/auth/filieres.js";
import styles from "./Admin.module.css";

const ACTIONS = ["resetPassword", "signout", "resetStreak", "resetProgress", "resetChallenges", "block", "delete"];
const COUNTS = ["streak", "done", "boards", "sessions"];

const formOf = (u) => ({
  displayName: u.displayName,
  username: u.username,
  bio: u.bio,
  level: u.other ? "other" : u.free ? "free" : String(u.bacYear),
  filiere: u.filiere,
});

export default function UserDialog({ id, onClose, onChanged }) {
  const { t } = useI18n();
  const errorText = useErrorText();
  const toast = useToast();
  const [user, setUser] = useState(null);
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(null);
  const [typed, setTyped] = useState("");
  const [temp, setTemp] = useState(null);

  const load = async (target) => {
    const res = await getJSON(`/api/admin/users/${target}`);
    if (!res.ok) return onClose();
    setUser(res.user);
    setForm(formOf(res.user));
    setErrors({});
  };

  useEffect(() => {
    setUser(null);
    setForm(null);
    setAsking(null);
    if (id) load(id);
  }, [id]);

  const dirty = Boolean(id && user && form && JSON.stringify(form) !== JSON.stringify(formOf(user)));
  const close = useGuardedClose(dirty, onClose);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const save = async (extra) => {
    const before = formOf(user);
    const body = { ...extra };
    for (const key of ["displayName", "username", "bio"]) if (form[key] !== before[key]) body[key] = form[key];
    if (form.level !== before.level || form.filiere !== before.filiere)
      body.study = form.level === "other" ? { other: true } : { free: form.level === "free", bacYear: Number(form.level) || 2, filiere: form.filiere };
    setBusy(true);
    const res = await patchJSON(`/api/admin/users/${user.id}`, body);
    setBusy(false);
    if (!res.ok) {
      setErrors(res.errors ?? {});
      return toast(t("admin.failed"), { icon: "error" });
    }
    toast(t("admin.saved"));
    load(user.id);
    onChanged();
  };

  const run = async () => {
    const action = asking;
    setBusy(true);
    const res = await postJSON(`/api/admin/users/${user.id}`, { action });
    setBusy(false);
    setAsking(null);
    setTyped("");
    if (!res.ok) return toast(t("admin.failed"), { icon: "error" });
    if (res.password) setTemp({ name: user.username, password: res.password });
    else toast(t("admin.done"));
    if (action === "delete") onClose();
    else load(user.id);
    onChanged();
  };

  const actions = user ? ACTIONS.map((a) => (a === "block" && user.blocked ? "unblock" : a)).filter((a) => !(user.admin && (a === "block" || a === "delete" || a === "resetPassword"))) : [];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(temp.password);
      toast(t("admin.tempPassword.copied"), { icon: "check" });
    } catch {}
  };

  return (
    <>
      <Dialog
        open={Boolean(id)}
        onClose={close}
        icon="person"
        title={user ? user.displayName : t("admin.loading")}
        wide
        actions={
          <>
            <Button type="button" variant="text" onClick={close}>
              {t("common.cancel")}
            </Button>
            <Button type="button" size="small" onClick={() => save()} disabled={!dirty} loading={busy && !asking}>
              {t("common.save")}
            </Button>
          </>
        }
      >
        {user && form && (
          <div className={styles.userForm}>
            <ul className={styles.counts}>
              {COUNTS.map((key) => (
                <li key={key}>
                  <strong>{user.counts[key]}</strong>
                  <span>{t(`admin.counts.${key}`)}</span>
                </li>
              ))}
            </ul>
            <TextField label={t("signup.displayName")} value={form.displayName} onChange={set("displayName")} error={errorText(errors.displayName)} />
            <TextField label={t("admin.username")} value={form.username} dir="ltr" onChange={set("username")} error={errorText(errors.username)} />
            <TextField label={t("admin.bio")} value={form.bio} dir="auto" onChange={set("bio")} error={errorText(errors.bio)} />
            <label className={styles.field}>
              <span>{t("admin.level")}</span>
              <select className={styles.input} value={form.level} onChange={(e) => setForm((f) => ({ ...f, level: e.target.value, filiere: "" }))}>
                {LEVELS.map((v) => (
                  <option key={v} value={v}>
                    {t(`admin.levels.${v}`)}
                  </option>
                ))}
              </select>
            </label>
            {form.level !== "other" && <FilierePicker level={form.level} value={form.filiere} onChange={(filiere) => setForm((f) => ({ ...f, filiere }))} label={t("admin.filiere")} />}
            {errors.filiere && <p className={styles.error}>{errorText(errors.filiere)}</p>}
            {user.avatar?.type === "upload" && (
              <Button type="button" variant="text" onClick={() => save({ removeAvatar: true })}>
                {t("admin.removeAvatar")}
              </Button>
            )}
            <div className={styles.chips}>
              {actions.map((a) => (
                <button key={a} type="button" className={styles.chip} data-danger={a === "delete" || a === "block" || undefined} onClick={() => (setAsking(a), setTyped(""))}>
                  {t(`admin.actions.${a}`)}
                </button>
              ))}
            </div>
          </div>
        )}
      </Dialog>

      <Dialog
        open={Boolean(asking)}
        onClose={() => setAsking(null)}
        icon="warning"
        title={asking ? t(`admin.actions.${asking}`) : ""}
        actions={
          <>
            <Button type="button" variant="text" onClick={() => setAsking(null)}>
              {t("common.cancel")}
            </Button>
            <Button type="button" size="small" onClick={run} loading={busy} disabled={asking === "delete" && typed !== user?.username}>
              {t("admin.confirm")}
            </Button>
          </>
        }
      >
        {asking && <p>{t(`admin.asks.${asking}`, { name: user?.username ?? "" })}</p>}
        {asking === "delete" && <TextField label={t("admin.typeName")} value={typed} dir="ltr" onChange={(e) => setTyped(e.target.value)} />}
      </Dialog>

      <Dialog
        open={Boolean(temp)}
        onClose={() => setTemp(null)}
        icon="lock"
        title={t("admin.tempPassword.title")}
        actions={
          <>
            <Button type="button" variant="text" onClick={copy}>
              {t("admin.tempPassword.copy")}
            </Button>
            <Button type="button" size="small" onClick={() => setTemp(null)}>
              {t("admin.tempPassword.close")}
            </Button>
          </>
        }
      >
        {temp && (
          <>
            <p>{t("admin.tempPassword.body", { name: temp.name })}</p>
            <p className="title-large" dir="ltr" style={{ margin: 0, textAlign: "center", userSelect: "all" }}>
              <code>{temp.password}</code>
            </p>
          </>
        )}
      </Dialog>
    </>
  );
}
