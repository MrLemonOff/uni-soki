"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useI18n } from "../../i18n/I18nProvider";
import styles from "./Chat.module.css";

let manifest = null;

export function useStickerPacks() {
  const [packs, setPacks] = useState(manifest);
  useEffect(() => {
    if (manifest) return;
    fetch("/stickers/manifest.json")
      .then((r) => r.json())
      .then((m) => {
        manifest = m.packs;
        setPacks(manifest);
      })
      .catch(() => {});
  }, []);
  return packs;
}

const onResize = (fn) => {
  window.addEventListener("resize", fn);
  return () => window.removeEventListener("resize", fn);
};

export const useDpr = () => useSyncExternalStore(onResize, () => window.devicePixelRatio || 1, () => 1);

export const crispSize = (native, target, dpr) => {
  const k = Math.max(1, Math.floor((target * dpr) / native));
  return Math.round(((native * k) / dpr) * 100) / 100;
};

export function StickerImage({ value, packs, size = "chat", label }) {
  const id = String(value).split("/")[0];
  const pack = packs?.find((p) => p.id === id) ?? null;
  const dpr = useDpr();
  const [w, h] = pack?.size ?? [33, 33];
  const target = pack ? pack[size] : 99;
  const px = pack?.pixel === false ? target : crispSize(w, target, dpr);
  return <img className={styles.sticker} src={`/stickers/${value}.png`} alt={label ?? ""} width={px} height={Math.round(((px * h) / w) * 100) / 100} data-pixel={pack?.pixel ? "" : undefined} draggable={false} loading="lazy" />;
}

export default function StickerPicker({ onSticker }) {
  const { t } = useI18n();
  const packs = useStickerPacks();
  const dpr = useDpr();
  const [tab, setTab] = useState(null);
  const current = packs?.find((p) => p.id === tab) ?? packs?.[0] ?? null;
  return (
    <div className={styles.picker}>
      <div className={styles.pickerTabs} role="tablist">
        {packs?.map((p) => (
          <button key={p.id} type="button" role="tab" aria-selected={p.id === current?.id} className={styles.pickerTab} onClick={() => setTab(p.id)}>
            <img src={`/stickers/${p.id}/01.png`} alt="" width={p.pixel ? crispSize(33, 33, dpr) : 32} height={p.pixel ? crispSize(33, 33, dpr) : 32} data-pixel={p.pixel ? "" : undefined} draggable={false} />
            <span>{p.name[t("chat.lang")] ?? p.name.en}</span>
          </button>
        ))}
      </div>
      <div className={styles.stickerGrid}>
        {Array.from({ length: current?.count ?? 0 }, (_, i) => {
          const key = `${current.id}/${String(i + 1).padStart(2, "0")}`;
          return (
            <button key={key} type="button" className={styles.stickerBtn} onClick={() => onSticker(key)} aria-label={`${t("chat.sticker")} ${i + 1}`}>
              <StickerImage value={key} packs={packs} size="picker" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
