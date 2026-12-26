"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "../i18n/I18nProvider";
import { useToast } from "./Providers";
import { spring } from "../motion/springs";
import Icon from "./Icon";
import SokiQr, { QR_PAD, useQrGeometry } from "./SokiQr";
import SendTo from "../features/embeds/SendTo";
import styles from "./ShareSheet.module.css";

const INK = ["#0b0d10", "#0b0d10"];

const absolute = (url) => {
  if (typeof window === "undefined") return url;
  try {
    return new URL(url || window.location.href, window.location.origin).href;
  } catch {
    return url;
  }
};

const pretty = (url) => url.replace(/^https?:\/\//, "").replace(/\/$/, "");

const xml = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const clip = (s, n) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

let mascotData = null;
async function mascot() {
  if (mascotData) return mascotData;
  const blob = await fetch("/brand/soki-mascot-bold.png").then((r) => r.blob());
  mascotData = await new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(fr.result);
    fr.onerror = reject;
    fr.readAsDataURL(blob);
  });
  return mascotData;
}

async function renderPng({ geo, title, subtitle, link }) {
  const W = 1080;
  const H = 1350;
  const tile = { x: 190, y: 250, w: 700, h: 700 };
  const qrSize = 600;
  const box = geo.size + QR_PAD * 2;
  const k = qrSize / box;
  const qx = tile.x + (tile.w - qrSize) / 2;
  const qy = tile.y + (tile.h - qrSize) / 2;
  const cat = (geo.hole - 2) * 1.04 * k;
  const cat64 = await mascot();
  const font = "Rubik, 'Segoe UI', Roboto, Arial, sans-serif";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="#0b0d10"/>
<rect x="${tile.x}" y="${tile.y}" width="${tile.w}" height="${tile.h}" rx="56" fill="#ffffff"/>
<g transform="translate(${qx} ${qy}) scale(${k})"><g transform="translate(${QR_PAD} ${QR_PAD})"><path d="${geo.path}" fill="#0b0d10" fill-rule="evenodd"/></g></g>
<image href="${cat64}" x="${qx + qrSize / 2 - cat / 2}" y="${qy + qrSize / 2 - cat / 2}" width="${cat}" height="${cat}"/>
<text x="${W / 2}" y="${tile.y + tile.h + 100}" text-anchor="middle" font-family="${font}" font-size="52" font-weight="700" fill="#ffffff">${xml(clip(title, 26))}</text>
${subtitle ? `<text x="${W / 2}" y="${tile.y + tile.h + 160}" text-anchor="middle" font-family="${font}" font-size="32" font-weight="500" fill="#9aa4ad">${xml(clip(subtitle, 40))}</text>` : ""}
<text x="${W / 2}" y="${H - 150}" text-anchor="middle" font-family="${font}" font-size="34" font-weight="600" fill="#cfd6dc">${xml(clip(pretty(link), 46))}</text>
<text x="${W / 2}" y="${H - 90}" text-anchor="middle" font-family="${font}" font-size="30" font-weight="800" fill="#6f7a84" letter-spacing="6">SOKI</text>
</svg>`;
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  canvas.getContext("2d").drawImage(img, 0, 0);
  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}

function Sheet({ onClose, onSend, url, title, subtitle }) {
  const { t } = useI18n();
  const toast = useToast();
  const link = useMemo(() => absolute(url), [url]);
  const [geo, hidden] = useQrGeometry(link);
  const [busy, setBusy] = useState(false);
  const [canShare, setCanShare] = useState(false);

  useEffect(() => setCanShare(typeof navigator !== "undefined" && !!navigator.share), []);

  useEffect(() => {
    const key = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", key);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", key);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      toast(t("share.copied"), { icon: "check" });
    } catch {
      toast(link);
    }
  };

  const native = async () => {
    try {
      await navigator.share({ title, url: link });
    } catch {}
  };

  const download = async () => {
    if (!geo || busy) return;
    setBusy(true);
    try {
      const blob = await renderPng({ geo, title, subtitle, link });
      const href = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = href;
      a.download = "soki-qr.png";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(href), 10000);
    } catch {
      toast(t("share.failed"), { icon: "error" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <motion.div className={styles.backdrop} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} role="dialog" aria-modal="true" aria-label={t("share.title")} onClick={(e) => e.target === e.currentTarget && onClose()}>
      {hidden}
      <motion.div className={styles.window} initial={{ scale: 0.94, y: 12 }} animate={{ scale: 1, y: 0 }} transition={spring.ios}>
        <div className={styles.head}>
          <span className={styles.heading}>{t("share.title")}</span>
          <button type="button" className={styles.close} onClick={onClose} aria-label={t("share.close")} title={t("share.close")}>
            <Icon name="close" size={20} />
          </button>
        </div>
        <div className={styles.tile}>
          <SokiQr value={link} ink={INK} className={styles.qr} label={t("share.qrLabel", { title })} />
        </div>
        <p className={styles.title} dir="auto">
          {title}
        </p>
        {subtitle && (
          <p className={styles.subtitle} dir="auto">
            {subtitle}
          </p>
        )}
        <button type="button" className={styles.link} onClick={copy} title={t("share.copy")} dir="ltr">
          <Icon name="link" size={16} />
          <span>{pretty(link)}</span>
        </button>
        <div className={styles.actions}>
          <button type="button" onClick={() => onSend(link)} data-main="">
            <Icon name="send" size={18} />
            {t("embed.sendTitle")}
          </button>
          <button type="button" onClick={copy}>
            <Icon name="copy" size={18} />
            {t("share.copy")}
          </button>
          {canShare && (
            <button type="button" onClick={native}>
              <Icon name="share" size={18} />
              {t("share.more")}
            </button>
          )}
          <button type="button" onClick={download} disabled={!geo || busy}>
            <Icon name="download" size={18} />
            {t("share.download")}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function ShareSheet({ open, onClose, url, title, subtitle }) {
  const [mounted, setMounted] = useState(false);
  const [sending, setSending] = useState(null);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  const send = (link) => {
    onClose();
    setSending(link);
  };
  return (
    <>
      {createPortal(<AnimatePresence>{open && <Sheet key="share" onClose={onClose} onSend={send} url={url} title={title} subtitle={subtitle} />}</AnimatePresence>, document.body)}
      {sending && <SendTo open onClose={() => setSending(null)} url={sending} />}
    </>
  );
}

export function ShareButton({ url, title, subtitle, className, label, icon = "share", children }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)} aria-label={label} title={label}>
        <Icon name={icon} size={18} />
        {children}
      </button>
      <ShareSheet open={open} onClose={() => setOpen(false)} url={url} title={title} subtitle={subtitle} />
    </>
  );
}
