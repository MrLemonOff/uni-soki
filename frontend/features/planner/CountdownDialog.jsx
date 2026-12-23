"use client";

import { useState } from "react";
import { useI18n } from "../../i18n/I18nProvider";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import SegmentedButton from "../../components/SegmentedButton";
import TextField from "../../components/TextField";
import { ColorPicker, Field, IconPicker, SwitchRow } from "./parts";
import { COUNTDOWN_ICONS, fromLocalInput, localDay, toLocalInput, uid } from "./plannerUtils";
import { useGuardedClose } from "../../components/Unsaved";
import styles from "./Forms.module.css";

const PRESETS = [5 * 60, 15 * 60, 25 * 60, 45 * 60, 60 * 60, 90 * 60];

export default function CountdownDialog({ state, onClose, onSave }) {
  const { t } = useI18n();
  const [form, setForm] = useState(null);
  const [lastState, setLastState] = useState(null);
  const [start, setStart] = useState("");

  if (state !== lastState) {
    setLastState(state);
    if (state) {
      const c = state.cd;
      const kind = c?.kind ?? state.kind;
      const tomorrow = new Date(Date.now() + 86_400_000);
      const target = toLocalInput(c?.target ?? new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate(), 9, 0).toISOString());
      const duration = c?.duration ?? 25 * 60;
      const next = {
        id: c?.id ?? uid(),
        kind,
        title: c?.title ?? "",
        color: c?.color ?? (kind === "timer" ? "orange" : "blue"),
        icon: c?.icon ?? (kind === "timer" ? "timer" : "hourglass"),
        pinned: c?.pinned ?? false,
        notify: c?.notify ?? true,
        showSeconds: c?.showSeconds ?? false,
        createdAt: c?.createdAt ?? new Date().toISOString(),
        date: target.date,
        time: target.time,
        repeat: c?.repeat ?? "none",
        h: Math.floor(duration / 3600),
        m: Math.floor((duration % 3600) / 60),
        s: duration % 60,
        autoRestart: c?.autoRestart ?? false,
        old: c ?? null,
      };
      setForm(next);
      setStart(JSON.stringify(next));
    }
  }

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  const close = useGuardedClose(Boolean(state) && JSON.stringify(form) !== start, onClose);
  const seconds = form ? (Number(form.h) || 0) * 3600 + (Number(form.m) || 0) * 60 + (Number(form.s) || 0) : 0;
  const valid = form && form.title.trim() && (form.kind === "date" ? Boolean(form.date) : seconds > 0);

  function submit(e) {
    e.preventDefault();
    if (!valid) return;
    const base = { id: form.id, kind: form.kind, title: form.title.trim(), color: form.color, icon: form.icon, pinned: form.pinned, notify: form.notify, showSeconds: form.showSeconds, createdAt: form.createdAt };
    if (form.kind === "date") onSave({ ...base, target: fromLocalInput(form.date, form.time), repeat: form.repeat });
    else {
      const same = form.old?.kind === "timer" && form.old.duration === seconds;
      onSave({ ...base, duration: seconds, autoRestart: form.autoRestart, endsAt: same ? form.old.endsAt : null, remaining: same ? form.old.remaining : seconds });
    }
  }

  const num = (k, max) => (
    <label className={styles.numBox}>
      <input type="number" inputMode="numeric" min={0} max={max} className={styles.num} value={form[k]} onChange={(e) => set(k)(e.target.value === "" ? "" : Math.min(max, Math.max(0, Math.floor(Number(e.target.value)))))} />
      <span className="body-small muted">{t(`planner.cd.u.${k}`)}</span>
    </label>
  );

  return (
    <Dialog
      open={Boolean(state)}
      onClose={close}
      icon={form?.kind === "timer" ? "timer" : "event"}
      title={state?.cd ? t("planner.cd.edit") : form?.kind === "timer" ? t("planner.cd.newTimer") : t("planner.cd.newDate")}
      wide
      actions={
        <>
          <Button type="button" variant="text" onClick={close}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" form="cd-form" size="small" disabled={!valid}>
            {state?.cd ? t("common.save") : t("planner.create")}
          </Button>
        </>
      }
    >
      {form && (
        <form id="cd-form" className={styles.form} onSubmit={submit} noValidate>
          {!state?.cd && (
            <SegmentedButton
              label={t("planner.cd.kind")}
              value={form.kind}
              onChange={(k) => setForm((f) => ({ ...f, kind: k, icon: k === "timer" ? "timer" : "hourglass", color: k === "timer" ? "orange" : "blue" }))}
              options={[
                { value: "date", label: t("planner.cd.kindDate") },
                { value: "timer", label: t("planner.cd.kindTimer") },
              ]}
            />
          )}
          <p className="body-small muted" style={{ margin: "-6px 0 0" }}>
            {form.kind === "date" ? t("planner.cd.kindDateHint") : t("planner.cd.kindTimerHint")}
          </p>
          <TextField label={t("planner.cd.title")} value={form.title} onChange={(e) => set("title")(e.target.value)} maxLength={80} autoFocus placeholder={form.kind === "date" ? t("planner.cd.titlePhDate") : t("planner.cd.titlePhTimer")} />

          {form.kind === "date" ? (
            <>
              <div className={styles.row2}>
                <Field label={t("planner.cd.date")}>
                  <input type="date" className={styles.input} value={form.date} min={localDay()} onChange={(e) => set("date")(e.target.value)} />
                </Field>
                <Field label={t("planner.cd.time")}>
                  <input type="time" className={styles.input} value={form.time} onChange={(e) => set("time")(e.target.value)} />
                </Field>
              </div>
              <Field label={t("planner.cd.repeat")}>
                <SegmentedButton
                  label={t("planner.cd.repeat")}
                  value={form.repeat}
                  onChange={set("repeat")}
                  check={false}
                  options={["none", "weekly", "monthly", "yearly"].map((r) => ({ value: r, label: t(`planner.cdRepeat.${r}`) }))}
                />
              </Field>
              <SwitchRow label={t("planner.cd.showSeconds")} checked={form.showSeconds} onChange={set("showSeconds")} />
            </>
          ) : (
            <>
              <Field label={t("planner.cd.length")}>
                <div className={styles.nums} dir="ltr">
                  {num("h", 720)}
                  {num("m", 59)}
                  {num("s", 59)}
                </div>
                <div className={styles.presets}>
                  {PRESETS.map((p) => (
                    <button key={p} type="button" className={styles.preset} data-selected={seconds === p || undefined} onClick={() => setForm((f) => ({ ...f, h: Math.floor(p / 3600), m: Math.floor((p % 3600) / 60), s: 0 }))}>
                      {p >= 3600 ? t("planner.cd.presetH", { h: p / 3600 }) : t("planner.cd.presetM", { m: p / 60 })}
                    </button>
                  ))}
                </div>
              </Field>
              <SwitchRow label={t("planner.cd.autoRestart")} hint={t("planner.cd.autoRestartHint")} checked={form.autoRestart} onChange={set("autoRestart")} />
            </>
          )}

          <Field label={t("planner.color")}>
            <ColorPicker value={form.color} onChange={set("color")} label={t("planner.color")} />
          </Field>
          <Field label={t("planner.icon")}>
            <IconPicker value={form.icon} onChange={set("icon")} icons={COUNTDOWN_ICONS} color={form.color} label={t("planner.icon")} />
          </Field>
          <SwitchRow label={t("planner.cd.notify")} hint={t("planner.cd.notifyHint")} checked={form.notify} onChange={set("notify")} />
          <SwitchRow label={t("planner.cd.pin")} hint={t("planner.cd.pinHint")} checked={form.pinned} onChange={set("pinned")} />
        </form>
      )}
    </Dialog>
  );
}
