"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import { postJSON } from "../../lib/api";
import { spring } from "../../motion/springs";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import TextField from "../../components/TextField";
import SokiMascot from "../../mascot/SokiMascot";
import { LIMITS } from "./communityUtils";
import styles from "./Social.module.css";

const URL_RE = /((?:https?:\/\/|www\.)[^\s<>"]*[^\s<>".,:;!?'()[\]])/gi;

function linkify(text, key) {
  const parts = text.split(URL_RE);
  if (parts.length === 1) return text;
  return parts.map((part, i) => {
    if (i % 2 === 0) return part;
    const href = /^https?:\/\//i.test(part) ? part : `https://${part}`;
    return (
      <a key={`${key}-l${i}`} href={href} target="_blank" rel="noopener noreferrer nofollow" className={styles.link} dir="ltr">
        {part}
      </a>
    );
  });
}

function inline(text, base, links) {
  const parts = text.split(/(`[^`\n]+`|\*\*[^*\n]+\*\*)/g);
  return parts.flatMap((part, i) => {
    if (part.length > 2 && part.startsWith("`") && part.endsWith("`")) return <code key={`${base}-${i}`}>{part.slice(1, -1)}</code>;
    if (part.length > 4 && part.startsWith("**") && part.endsWith("**")) return <strong key={`${base}-${i}`}>{links ? linkify(part.slice(2, -2), `${base}-${i}`) : part.slice(2, -2)}</strong>;
    return links ? linkify(part, `${base}-${i}`) : part;
  });
}

export function RichText({ text, className = "", links = false }) {
  const out = [];
  let list = null;
  let quote = null;
  let para = null;
  const flush = () => {
    if (list) out.push(<ul key={`u${out.length}`}>{list}</ul>);
    if (quote) out.push(<blockquote key={`q${out.length}`} className={styles.formula}>{quote}</blockquote>);
    if (para) out.push(<p key={`p${out.length}`}>{para}</p>);
    list = null;
    quote = null;
    para = null;
  };
  String(text ?? "")
    .split("\n")
    .forEach((raw, i) => {
      const lineText = raw.trimEnd();
      if (/^-\s+/.test(lineText)) {
        if (quote || para) flush();
        (list ??= []).push(<li key={i}>{inline(lineText.replace(/^-\s+/, ""), i, links)}</li>);
      } else if (/^>\s?/.test(lineText)) {
        if (list || para) flush();
        (quote ??= []).push(<span key={i}>{inline(lineText.replace(/^>\s?/, ""), i, links)}</span>);
      } else if (/^##\s+/.test(lineText)) {
        flush();
        out.push(<h3 key={i}>{inline(lineText.replace(/^##\s+/, ""), i, links)}</h3>);
      } else if (!lineText.trim()) {
        flush();
      } else {
        if (list || quote) flush();
        if (para) para.push(<br key={`b${i}`} />);
        (para ??= []).push(...inline(lineText, i, links));
      }
    });
  flush();
  return (
    <div className={`${styles.rich} ${className}`} dir="auto">
      {out}
    </div>
  );
}

export function EmptyState({ title, body, children, compact: small }) {
  return (
    <motion.div className={styles.empty} data-compact={small || undefined} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={spring.iosSoft}>
      <SokiMascot variant="full" className={styles.emptyMascot} />
      <p className="title-medium" style={{ margin: 0 }}>
        {title}
      </p>
      {body && (
        <p className="body-medium muted" style={{ margin: 0, maxWidth: 420 }}>
          {body}
        </p>
      )}
      {children}
    </motion.div>
  );
}

export function ReportDialog({ target, onClose, url, payload, title, reasons, reasonPrefix }) {
  const { t } = useI18n();
  const toast = useToast();
  const [reason, setReason] = useState(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const close = () => {
    onClose();
    setTimeout(() => {
      setReason(null);
      setNote("");
    }, 200);
  };
  const send = async () => {
    if (!reason || !target) return;
    setBusy(true);
    const res = await postJSON(url, { ...(payload ?? { type: target.type, id: target.id }), reason, note });
    setBusy(false);
    if (res.ok) {
      toast(t("community.toasts.reported"), { icon: "flag" });
      close();
    } else if (res.errors?.community === "already") {
      toast(t("community.toasts.alreadyReported"), { icon: "flag" });
      close();
    } else toast(t("community.toasts.error"), { icon: "error" });
  };
  return (
    <Dialog
      open={Boolean(target)}
      onClose={close}
      title={title}
      icon="flag"
      actions={
        <>
          <Button variant="text" onClick={close}>
            {t("community.cancel")}
          </Button>
          <Button variant="danger" onClick={send} loading={busy} disabled={!reason}>
            {t("community.report.send")}
          </Button>
        </>
      }
    >
      <p className="body-medium muted" style={{ margin: 0 }}>
        {t(`${reasonPrefix}.lead`)}
      </p>
      <div className={styles.reasons} role="radiogroup" aria-label={t("community.report.reason")}>
        {reasons.map((r) => (
          <button key={r} type="button" role="radio" aria-checked={reason === r} className={styles.reason} data-on={reason === r || undefined} onClick={() => setReason(r)}>
            <span className={styles.radio} />
            <span>
              <strong>{t(`${reasonPrefix}.reasons.${r}`)}</strong>
              <small>{t(`${reasonPrefix}.hints.${r}`)}</small>
            </span>
          </button>
        ))}
      </div>
      <TextField label={t("community.report.note")} value={note} onChange={(e) => setNote(e.target.value)} maxLength={LIMITS.note} multiline rows={2} />
    </Dialog>
  );
}
