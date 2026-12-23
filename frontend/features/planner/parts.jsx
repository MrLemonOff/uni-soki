"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { spring } from "../../motion/springs";
import { useGuardedClose } from "../../components/Unsaved";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import Icon from "../../components/Icon";
import Switch from "../../components/Switch";
import TextField from "../../components/TextField";
import { COLORS, LIST_ICONS, PRIORITY_COLORS, uid } from "./plannerUtils";
import styles from "./Forms.module.css";
import ts from "./Tasks.module.css";

export function ColorPicker({ value, onChange, label }) {
  return (
    <div className={styles.swatches} role="radiogroup" aria-label={label}>
      {Object.entries(COLORS).map(([name, hex]) => (
        <button key={name} type="button" role="radio" aria-checked={value === name} aria-label={name} className={styles.swatch} data-selected={value === name || undefined} style={{ "--sw": hex }} onClick={() => onChange(name)}>
          {value === name && <Icon name="check" size={18} />}
        </button>
      ))}
    </div>
  );
}

export function IconPicker({ value, onChange, icons, color, label }) {
  return (
    <div className={styles.iconGrid} role="radiogroup" aria-label={label}>
      {icons.map((ic) => (
        <button key={ic} type="button" role="radio" aria-checked={value === ic} aria-label={ic} className={styles.iconOpt} data-selected={value === ic || undefined} style={{ "--accent": COLORS[color] }} onClick={() => onChange(ic)}>
          <Icon name={ic} size={22} />
        </button>
      ))}
    </div>
  );
}

export function Field({ label, hint, children }) {
  return (
    <div className={styles.field}>
      <span className="label-large">{label}</span>
      {children}
      {hint && <span className="body-small muted">{hint}</span>}
    </div>
  );
}

export function SwitchRow({ label, hint, checked, onChange }) {
  return (
    <div className={styles.switchRow}>
      <div className={styles.switchText}>
        <span className="title-small">{label}</span>
        {hint && <span className="body-small muted">{hint}</span>}
      </div>
      <Switch checked={checked} onChange={onChange} label={label} />
    </div>
  );
}

export function Flag({ p, size = 18 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" style={{ color: PRIORITY_COLORS[p] ?? "currentColor" }}>
      <path fill={p ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" d="M5 21V4m0 0h11.5l-2 4.5 2 4.5H5" />
    </svg>
  );
}

export function Pop({ trigger, children, align = "start", up = false }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const away = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const esc = (e) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc, true);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc, true);
    };
  }, [open]);

  return (
    <div className={ts.pop} ref={ref} data-open={open || undefined}>
      {trigger({ open, toggle: () => setOpen((v) => !v) })}
      <AnimatePresence>
        {open && (
          <motion.div className={ts.popMenu} data-align={align} data-up={up || undefined} role="menu" initial={{ opacity: 0, scale: 0.95, y: up ? 4 : -4 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={spring.ios}>
            {children(() => setOpen(false))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function PopItem({ icon, iconNode, label, hint, onClick, selected, danger }) {
  return (
    <button type="button" role="menuitem" className={ts.popItem} data-selected={selected || undefined} data-danger={danger || undefined} onClick={onClick}>
      {iconNode ?? (icon ? <Icon name={icon} size={18} /> : null)}
      <span className={ts.popLabel}>{label}</span>
      {hint && <span className={ts.popHint}>{hint}</span>}
      {selected && <Icon name="check" size={16} />}
    </button>
  );
}

export function ListDialog({ state, onClose, onSave }) {
  const { t } = useI18n();
  const [form, setForm] = useState(null);
  const [lastState, setLastState] = useState(null);
  const [start, setStart] = useState("");

  if (state !== lastState) {
    setLastState(state);
    if (state) {
      const next = state.list ? { ...state.list } : { id: uid(), name: "", color: "blue", icon: "checklist", pinned: false, sort: "manual", createdAt: new Date().toISOString(), tasks: [] };
      setForm(next);
      setStart(JSON.stringify(next));
    }
  }

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  const close = useGuardedClose(Boolean(state) && JSON.stringify(form) !== start, onClose);

  return (
    <Dialog
      open={Boolean(state)}
      onClose={close}
      icon="checklist"
      title={state?.list ? t("planner.list.edit") : t("planner.list.new")}
      actions={
        <>
          <Button type="button" variant="text" onClick={close}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" form="list-form" size="small" disabled={!form?.name.trim()}>
            {state?.list ? t("common.save") : t("planner.create")}
          </Button>
        </>
      }
    >
      {form && (
        <form
          id="list-form"
          className={styles.form}
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (form.name.trim()) onSave({ ...form, name: form.name.trim() });
          }}
        >
          <TextField label={t("planner.list.name")} value={form.name} onChange={(e) => set("name")(e.target.value)} maxLength={60} autoFocus placeholder={t("planner.list.namePh")} />
          <Field label={t("planner.color")}>
            <ColorPicker value={form.color} onChange={set("color")} label={t("planner.color")} />
          </Field>
          <Field label={t("planner.icon")}>
            <IconPicker value={form.icon} onChange={set("icon")} icons={LIST_ICONS} color={form.color} label={t("planner.icon")} />
          </Field>
          <SwitchRow label={t("planner.pinList")} hint={t("planner.pinListHint")} checked={form.pinned} onChange={set("pinned")} />
        </form>
      )}
    </Dialog>
  );
}
