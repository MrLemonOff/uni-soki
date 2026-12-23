"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { usePrefs } from "../../components/Providers";
import { spring } from "../../motion/springs";
import { DEFAULT_CUSTOM, customGradient } from "../../theme/scheme";
import Icon from "../../components/Icon";
import styles from "./Settings.module.css";

const PRESETS = [
  { key: "aurora", a: "00c6ff", b: "7b61ff", c: "", angle: 135, mix: 70 },
  { key: "sunset", a: "ff7e5f", b: "feb47b", c: "", angle: 120, mix: 75 },
  { key: "ocean", a: "2193b0", b: "6dd5ed", c: "", angle: 160, mix: 70 },
  { key: "berry", a: "8e2de2", b: "ff6a88", c: "", angle: 135, mix: 70 },
  { key: "forest", a: "134e5e", b: "71b280", c: "", angle: 150, mix: 80 },
  { key: "candy", a: "ff9a9e", b: "a18cd1", c: "", angle: 45, mix: 70 },
  { key: "fire", a: "f12711", b: "f5af19", c: "", angle: 90, mix: 70 },
  { key: "night", a: "141e30", b: "4a6fa5", c: "", angle: 180, mix: 90 },
  { key: "lagoon", a: "12c2e9", b: "f64f59", c: "c471ed", angle: 135, mix: 65 },
  { key: "twilight", a: "0f2027", b: "b06ab3", c: "2c5364", angle: 160, mix: 90 },
  { key: "mojito", a: "1d976c", b: "93f9b9", c: "", angle: 135, mix: 70 },
  { key: "blush", a: "ee9ca7", b: "ffdde1", c: "", angle: 120, mix: 60 },
];

const isHex = (v) => /^[0-9a-f]{6}$/.test(v);

function hslHex(h, s, l) {
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))));
  return [f(0), f(8), f(4)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

function midHex(a, b) {
  const ch = (h, i) => parseInt(h.slice(i, i + 2), 16);
  return [0, 2, 4].map((i) => Math.round((ch(a, i) + ch(b, i)) / 2).toString(16).padStart(2, "0")).join("");
}

export function CustomSwatch({ selected, onSelect }) {
  const { t } = useI18n();
  const { custom } = usePrefs();
  const c = custom ?? DEFAULT_CUSTOM;
  return (
    <button type="button" role="radio" aria-checked={selected} className={styles.swatchItem} onClick={onSelect}>
      <motion.span
        className={`${styles.swatch} ${styles.swatchCustom}`}
        data-selected={selected || undefined}
        style={{ background: customGradient({ ...c, angle: 135 }) }}
        whileTap={{ scale: 0.9 }}
        transition={spring.bouncy}
      >
        <span className={styles.swatchCheck} style={{ background: "rgb(255 255 255 / 0.9)", color: "#222" }}>
          <Icon name={selected ? "check" : "brush"} size={18} />
        </span>
      </motion.span>
      <span className={styles.swatchName}>{t("settings.palettes.custom")}</span>
    </button>
  );
}

function Stop({ label, value, onChange, onRemove, removeLabel }) {
  const [text, setText] = useState(value.toUpperCase());

  useEffect(() => setText(value.toUpperCase()), [value]);

  return (
    <div className={styles.colorField}>
      <span className={styles.colorDot} style={{ background: `#${value}` }}>
        <input type="color" value={`#${value}`} aria-label={label} onChange={(e) => onChange(e.target.value.replace("#", "").toLowerCase())} />
      </span>
      <span className={styles.colorText}>
        <span className="title-small">{label}</span>
        <input
          className={styles.hexInput}
          dir="ltr"
          value={`#${text}`}
          maxLength={7}
          spellCheck={false}
          aria-label={label}
          onChange={(e) => {
            const v = e.target.value.replace(/[^0-9a-fA-F]/g, "").slice(0, 6);
            setText(v.toUpperCase());
            if (isHex(v.toLowerCase())) onChange(v.toLowerCase());
          }}
          onBlur={() => setText(value.toUpperCase())}
        />
      </span>
      {onRemove && (
        <button type="button" className={styles.stopRemove} aria-label={removeLabel} title={removeLabel} onClick={onRemove}>
          <Icon name="close" size={18} />
        </button>
      )}
    </div>
  );
}

export function CustomEditor({ open }) {
  const { t } = useI18n();
  const { custom, setCustom } = usePrefs();
  const [c, setC] = useState({ ...DEFAULT_CUSTOM, ...(custom ?? {}) });
  const frame = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function update(patch) {
    const next = { ...c, ...patch };
    setC(next);
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => setCustom(next));
  }

  function surprise() {
    const h = Math.floor(Math.random() * 360);
    const gap = 50 + Math.floor(Math.random() * 110);
    update({ a: hslHex(h, 0.78, 0.55), b: hslHex((h + gap) % 360, 0.8, 0.58), c: "", angle: Math.floor(Math.random() * 360) });
  }

  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          className={styles.customEditor}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={spring.ios}
        >
          <div className={styles.customInner}>
            <div className={styles.customPreview} style={{ background: "var(--grad-bg)" }} aria-label={t("settings.custom.preview")} role="img">
              <span className={styles.mockSide}>
                <i />
                <i />
                <i />
              </span>
              <span className={styles.mockMain}>
                <span className={styles.mockCard}>
                  <b />
                  <b />
                </span>
                <span className={styles.mockCard}>
                  <b />
                  <span className={styles.mockBtn} />
                </span>
              </span>
            </div>

            <div className={styles.customColors}>
              <Stop label={t("settings.custom.start")} value={c.a} onChange={(v) => update({ a: v })} />
              {c.c ? (
                <Stop label={t("settings.custom.middle")} value={c.c} onChange={(v) => update({ c: v })} onRemove={() => update({ c: "" })} removeLabel={t("settings.custom.removeMiddle")} />
              ) : null}
              <Stop label={t("settings.custom.end")} value={c.b} onChange={(v) => update({ b: v })} />
            </div>

            <div className={styles.customActions}>
              <button type="button" className={styles.chipBtn} onClick={() => update({ a: c.b, b: c.a })}>
                <Icon name="swap" size={18} />
                {t("settings.custom.swap")}
              </button>
              {!c.c && (
                <button
                  type="button"
                  className={styles.chipBtn}
                  onClick={() => update({ c: midHex(c.a, c.b) })}
                >
                  <Icon name="add" size={18} />
                  {t("settings.custom.addMiddle")}
                </button>
              )}
              <button type="button" className={styles.chipBtn} onClick={surprise}>
                <Icon name="shuffle" size={18} />
                {t("settings.custom.random")}
              </button>
            </div>

            <label className={styles.angleField}>
              <span className={styles.angleHead}>
                <span className="title-small">{t("settings.custom.direction")}</span>
                <span className="body-small muted" dir="ltr">
                  {c.angle}°
                </span>
              </span>
              <input
                type="range"
                min="0"
                max="359"
                step="1"
                value={c.angle}
                className={styles.range}
                style={{ "--range-fill": `${(c.angle / 359) * 100}%` }}
                onChange={(e) => update({ angle: Number(e.target.value) })}
              />
            </label>

            <label className={styles.angleField}>
              <span className={styles.angleHead}>
                <span className="title-small">{t("settings.custom.strength")}</span>
                <span className="body-small muted" dir="ltr">
                  {c.mix}%
                </span>
              </span>
              <input
                type="range"
                min="20"
                max="100"
                step="1"
                value={c.mix}
                className={styles.range}
                style={{ "--range-fill": `${((c.mix - 20) / 80) * 100}%` }}
                onChange={(e) => update({ mix: Number(e.target.value) })}
              />
            </label>

            <div>
              <p className="title-small" style={{ margin: "0 0 8px" }}>
                {t("settings.custom.presets")}
              </p>
              <div className={styles.presets}>
                {PRESETS.map((p) => (
                  <motion.button
                    key={p.key}
                    type="button"
                    className={styles.preset}
                    style={{ background: customGradient(p) }}
                    whileTap={{ scale: 0.92 }}
                    transition={spring.bouncy}
                    aria-label={t(`settings.custom.presetNames.${p.key}`)}
                    title={t(`settings.custom.presetNames.${p.key}`)}
                    onClick={() => update({ a: p.a, b: p.b, c: p.c, angle: p.angle, mix: p.mix })}
                  />
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
