"use client";

import { useEffect, useState } from "react";
import { useI18n } from "../../i18n/I18nProvider";
import { MODELS, PROVIDER_INFO } from "../../../backend/ai/providers/models";
import Dialog from "../../components/Dialog";
import Icon from "../../components/Icon";
import IconButton from "../../components/IconButton";
import KeyDialog from "./KeyDialog";
import styles from "./AiPanels.module.css";
import { useSite } from "../../site/SiteContext";

const GROUPS = ["soki", "google", "groq", "openrouter", "anthropic", "openai"];

const groupOf = (m) => (m.price === "included" ? "soki" : m.provider);

export default function ModelPicker({ model, onModel, states, onKeys }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [freeOnly, setFreeOnly] = useState(false);
  const [keyFor, setKeyFor] = useState(null);
  const [pending, setPending] = useState(null);

  const current = MODELS.find((m) => m.id === model && !m.soon) ?? MODELS.find((m) => !m.soon);
  const stateOf = (id) => states?.find((s) => s.id === id);
  const usable = (id) => stateOf(id)?.available !== false;
  const ownKey = (provider) => Boolean(states?.some((s) => s.provider === provider && s.source === "own"));
  const { providersOff } = useSite();
  const on = MODELS.filter((m) => !providersOff.includes(m.provider));
  const choosable = on.filter((m) => !m.soon);
  const list = freeOnly ? on.filter((m) => m.price !== "paid") : on;
  const fallback = choosable.find((m) => m.id === current.id) ? null : choosable[0]?.id;
  useEffect(() => {
    if (fallback) onModel(fallback);
  }, [fallback]);

  const pick = (m) => {
    if (m.soon) return;
    if (!usable(m.id)) {
      setPending(m.id);
      setKeyFor(m.provider);
      return;
    }
    onModel(m.id);
    setOpen(false);
  };

  const saved = async (provider) => {
    setKeyFor(null);
    if (pending && MODELS.find((m) => m.id === pending)?.provider === provider) {
      onModel(pending);
      setOpen(false);
    }
    setPending(null);
    await onKeys?.();
  };

  const removed = async () => {
    setKeyFor(null);
    setPending(null);
    await onKeys?.();
  };

  return (
    <>
      <button type="button" className={styles.trigger} data-off={!usable(current.id) || undefined} onClick={() => setOpen(true)} aria-haspopup="dialog" title={t("sokiAi.model")}>
        <Icon name="sparkle" size={16} />
        <span className={styles.triggerName}>{current.name}</span>
        <Icon name="expand" size={16} />
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} title={t("sokiAi.picker.title")} wide>
        <div className={styles.filters}>
          {[false, true].map((value) => (
            <button key={String(value)} type="button" className={styles.filter} data-on={freeOnly === value || undefined} aria-pressed={freeOnly === value} onClick={() => setFreeOnly(value)}>
              {t(value ? "sokiAi.picker.free" : "sokiAi.picker.all")}
            </button>
          ))}
          <IconButton icon="close" label={t("sokiAi.close")} onClick={() => setOpen(false)} className={styles.close} />
        </div>
        {GROUPS.map((group) => {
          const models = list.filter((m) => groupOf(m) === group);
          if (!models.length) return null;
          return (
            <section key={group} className={styles.group}>
              <header className={styles.groupHead}>
                <h3 className={styles.groupName}>{group === "soki" ? "Soki" : PROVIDER_INFO[group].name}</h3>
                {group !== "soki" && (
                  <button type="button" className={styles.keyBtn} onClick={() => { setPending(null); setKeyFor(group); }}>
                    <Icon name={ownKey(group) ? "checkCircle" : "add"} size={16} />
                    {t(ownKey(group) ? "sokiAi.picker.yourKey" : "sokiAi.picker.addKey")}
                  </button>
                )}
              </header>
              {models.map((m) => {
                const on = m.id === current.id;
                const locked = !m.soon && !usable(m.id);
                return (
                  <button key={m.id} type="button" className={`${styles.row} ${locked ? styles.rowLocked : ""}`} aria-pressed={on} aria-disabled={m.soon || undefined} data-soon={m.soon || undefined} onClick={() => pick(m)}>
                    <span className={styles.mark}>{on ? <Icon name="check" size={18} /> : locked ? <Icon name="lock" size={16} /> : null}</span>
                    <span className={styles.rowText}>
                      <bdi className={styles.rowName}>{m.name}</bdi>
                      <span className={styles.rowInfo}>{t(`sokiAi.modelInfo.${m.id}`)}</span>
                    </span>
                    <span className={styles.badge} data-price={m.soon ? "soon" : stateOf(m.id)?.source === "own" && m.price === "included" ? "paid" : m.price}>
                      {t(m.soon ? "sokiAi.picker.price.soon" : stateOf(m.id)?.source === "own" && m.price === "included" ? "sokiAi.picker.yourKey" : `sokiAi.picker.price.${m.price}`)}
                    </span>
                  </button>
                );
              })}
            </section>
          );
        })}
        <p className="body-small muted" style={{ margin: 0 }}>
          {t("sokiAi.picker.hint")}
        </p>
      </Dialog>
      <KeyDialog provider={keyFor} onClose={() => { setKeyFor(null); setPending(null); }} onSaved={saved} onRemoved={removed} />
    </>
  );
}
