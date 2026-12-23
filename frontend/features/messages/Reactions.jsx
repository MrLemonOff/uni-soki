"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { spring } from "../../motion/springs";
import Icon from "../../components/Icon";
import { useStickerPacks } from "./Stickers";
import { ALL_REACTIONS, REACTIONS, reactionIcon } from "./msgUtils";
import styles from "./Reactions.module.css";

const packName = (p, t) => p.name?.[t("chat.lang")] ?? p.name?.en ?? p.id;

const fold = (s) =>
  String(s ?? "")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

export function ReactionGlyph({ value, size = 20 }) {
  if (String(value).startsWith("s:")) return <img className={styles.glyphImg} src={`/stickers/${String(value).slice(2)}.png`} alt="" width={size + 4} height={size + 4} draggable={false} loading="lazy" />;
  return (
    <span className={styles.glyph} data-kind={value} aria-hidden="true">
      <Icon name={reactionIcon(value)} size={size} />
    </span>
  );
}

function FullPicker({ mine, onPick }) {
  const { t } = useI18n();
  const packs = useStickerPacks();
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("drawn");
  const q = fold(query.trim());

  const drawn = useMemo(() => ALL_REACTIONS.filter((key) => !q || fold(t(`messages.reactions.${key}`)).includes(q) || key.includes(q)), [q, t]);
  const sets = useMemo(() => {
    if (!packs) return [];
    return packs
      .filter((p) => (q ? fold(packName(p, t)).includes(q) || fold(p.id).includes(q) : tab === p.id))
      .map((p) => ({ id: p.id, items: Array.from({ length: p.count }, (_, i) => `s:${p.id}/${String(i + 1).padStart(2, "0")}`) }));
  }, [packs, q, tab, t]);
  const showDrawn = q ? drawn.length > 0 : tab === "drawn";
  const empty = q && !drawn.length && !sets.length;

  return (
    <div className={styles.full}>
      <label className={styles.search}>
        <Icon name="search" size={18} />
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("messages.reactionPicker.search")} aria-label={t("messages.reactionPicker.search")} />
      </label>
      {!q && (
        <div className={styles.tabs} role="tablist">
          <button type="button" role="tab" aria-selected={tab === "drawn"} className={styles.tab} onClick={() => setTab("drawn")}>
            {t("messages.reactionPicker.drawn")}
          </button>
          {packs?.map((p) => (
            <button key={p.id} type="button" role="tab" aria-selected={tab === p.id} className={styles.tab} onClick={() => setTab(p.id)}>
              {packName(p, t)}
            </button>
          ))}
        </div>
      )}
      <div className={styles.grid} role="menu">
        {showDrawn &&
          drawn.map((key) => (
            <button key={key} type="button" role="menuitemradio" aria-checked={mine === key} className={styles.cell} data-on={mine === key || undefined} onClick={() => onPick(key)} aria-label={t(`messages.reactions.${key}`)} title={t(`messages.reactions.${key}`)}>
              <ReactionGlyph value={key} size={24} />
            </button>
          ))}
        {sets.flatMap((s) =>
          s.items.map((value) => (
            <button key={value} type="button" role="menuitemradio" aria-checked={mine === value} className={styles.cell} data-on={mine === value || undefined} data-sticker="" onClick={() => onPick(value)} aria-label={t("chat.sticker")}>
              <ReactionGlyph value={value} size={28} />
            </button>
          )),
        )}
      </div>
      {empty && <p className={styles.none}>{t("messages.reactionPicker.none")}</p>}
    </div>
  );
}

export function ReactionPanel({ mine, onPick, onResize, sheet = false }) {
  const { t } = useI18n();
  const [full, setFull] = useState(false);
  useEffect(() => {
    onResize?.();
  }, [full]);
  return (
    <div className={styles.panel} data-sheet={sheet || undefined}>
      <div className={styles.quick}>
        {REACTIONS.map((key) => (
          <button key={key} type="button" role="menuitemradio" aria-checked={mine === key} className={styles.pick} data-on={mine === key || undefined} onClick={() => onPick(key)} aria-label={t(`messages.reactions.${key}`)} title={t(`messages.reactions.${key}`)}>
            <ReactionGlyph value={key} size={sheet ? 26 : 22} />
          </button>
        ))}
        <button type="button" className={styles.more} data-on={full || undefined} onClick={() => setFull((v) => !v)} aria-expanded={full} aria-label={t("messages.reactionPicker.more")} title={t("messages.reactionPicker.more")}>
          <Icon name={full ? "expandLess" : "add"} size={20} />
        </button>
      </div>
      {full && <FullPicker mine={mine} onPick={onPick} />}
    </div>
  );
}

export default function ReactionMenu({ anchor, mine, onPick, onClose }) {
  const ref = useRef(null);
  const [pos, setPos] = useState(null);

  const place = () => {
    const el = ref.current;
    if (!el || !anchor) return;
    const a = anchor.getBoundingClientRect();
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    let top = a.top - h - 8;
    if (top < 8) top = Math.min(window.innerHeight - h - 8, a.bottom + 8);
    const left = Math.max(8, Math.min(window.innerWidth - w - 8, a.left + a.width / 2 - w / 2));
    setPos({ top, left });
  };

  useLayoutEffect(place, [anchor]);

  useEffect(() => {
    const away = (e) => !ref.current?.contains(e.target) && !anchor?.contains(e.target) && onClose();
    const esc = (e) => e.key === "Escape" && onClose();
    const close = () => onClose();
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
      window.removeEventListener("resize", close);
    };
  }, [onClose, anchor]);

  return createPortal(
    <motion.div ref={ref} className={styles.menu} style={{ top: pos?.top ?? -9999, left: pos?.left ?? -9999 }} role="menu" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: pos ? 1 : 0, scale: 1 }} transition={spring.ios}>
      <ReactionPanel
        mine={mine}
        onResize={() => requestAnimationFrame(place)}
        onPick={(key) => {
          onPick(key);
          onClose();
        }}
      />
    </motion.div>,
    document.body,
  );
}
