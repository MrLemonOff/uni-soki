"use client";

import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import { spring } from "../../motion/springs";
import Icon from "../../components/Icon";
import { resizeImage } from "../social/communityUtils";
import StickerPicker from "./Stickers";
import { RecorderBar, canRecord, useRecorder } from "./Voice";
import { FILE_LIMIT, LIMITS, attachLabel, formatBytes, plainPreview, useClientReady } from "./msgUtils";
import styles from "./Messages.module.css";
import chat from "./Chat.module.css";

const MAX_HEIGHT = 168;

export default function Composer({ ref, reply, replyName, onCancelReply, editing, onCancelEdit, onSend, onTyping, limit = LIMITS.body, allowAttach = true, placeholder }) {
  const { t } = useI18n();
  const toast = useToast();
  const [text, setText] = useState("");
  const [image, setImage] = useState(null);
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [tray, setTray] = useState(false);
  const area = useRef(null);
  const fileRef = useRef(null);
  const root = useRef(null);
  const draft = useRef("");
  const clientReady = useClientReady();
  const rec = useRecorder({ onError: (e) => toast(t(e?.name === "NotAllowedError" || e?.name === "SecurityError" ? "chat.errors.micDenied" : "chat.errors.micMissing"), { icon: "error" }) });

  useImperativeHandle(ref, () => ({ focus: () => area.current?.focus() }), []);

  useEffect(() => {
    if (editing) {
      draft.current = text;
      setText(editing.body);
      setImage(null);
      setFile(null);
      setTray(false);
      requestAnimationFrame(() => {
        const el = area.current;
        if (el) {
          el.focus();
          el.setSelectionRange(el.value.length, el.value.length);
        }
      });
    } else if (draft.current !== null) {
      setText(draft.current);
      draft.current = null;
    }
  }, [editing]);

  useLayoutEffect(() => {
    const el = area.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(MAX_HEIGHT, el.scrollHeight)}px`;
    el.style.overflowY = el.scrollHeight > MAX_HEIGHT ? "auto" : "hidden";
  }, [text]);

  const trimmed = text.trim();
  const tooLong = text.length > limit;
  const hasContent = Boolean(trimmed) || Boolean(image) || Boolean(file);
  const canSend = !tooLong && !busy && (editing ? Boolean(trimmed) || Boolean(editing.image) || Boolean(editing.file) : hasContent);
  const showMic = !editing && !hasContent && allowAttach && clientReady && canRecord();

  const submit = () => {
    if (!canSend) return;
    onSend({ body: trimmed, image, file });
    if (editing) draft.current = "";
    setText("");
    setImage(null);
    setFile(null);
    setTray(false);
    area.current?.focus();
  };

  const pick = async (e) => {
    const chosen = e.target.files?.[0];
    e.target.value = "";
    if (!chosen) return;
    if (chosen.type.startsWith("image/") && chosen.type !== "image/svg+xml") {
      setBusy(true);
      try {
        const out = await resizeImage(chosen);
        setImage({ url: out.dataUrl, dataUrl: out.dataUrl, w: out.w, h: out.h });
        setFile(null);
      } catch (err) {
        toast(t(err.message === "size" ? "messages.toasts.imageSize" : "messages.toasts.imageType"), { icon: "error" });
      }
      setBusy(false);
    } else if (chosen.size > FILE_LIMIT) toast(t("chat.errors.fileSize", { max: formatBytes(FILE_LIMIT) }), { icon: "error" });
    else if (!chosen.size) toast(t("chat.errors.fileEmpty"), { icon: "error" });
    else {
      setFile(chosen);
      setImage(null);
    }
    area.current?.focus();
  };

  const sendVoice = async () => {
    const out = await rec.stop();
    if (!out) return;
    if (out.duration < 0.6) return toast(t("chat.errors.voiceShort"), { icon: "error" });
    onSend({ voice: out });
  };

  const startVoice = async () => {
    setTray(false);
    if (await rec.start()) rec.setLimitHandler(sendVoice);
  };

  useEffect(() => {
    if (!tray) return undefined;
    const away = (e) => !root.current?.contains(e.target) && setTray(false);
    const esc = (e) => e.key === "Escape" && setTray(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [tray]);

  const onKeyDown = (e) => {
    if (e.key === "Escape") {
      if (tray) setTray(false);
      else if (editing) onCancelEdit();
      else if (reply) onCancelReply();
      return;
    }
    if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
    if (window.matchMedia("(pointer: coarse)").matches && !e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    submit();
  };

  const bar = editing ? { icon: "edit", title: t("messages.editing"), text: plainPreview(editing.body) || attachLabel(editing.file ? "file" : "", t), cancel: onCancelEdit } : reply ? { icon: "reply", title: replyName ? t("messages.replyingTo", { name: replyName }) : t("messages.replyingSelf"), text: reply.body ? plainPreview(reply.body) : reply.image ? t("messages.photo") : attachLabel(reply.sticker ? "sticker" : reply.voice ? "voice" : reply.file ? "file" : "", t), cancel: onCancelReply } : null;

  return (
    <div className={styles.composer} ref={root}>
      {tray && !editing && (
        <motion.div className={chat.pickerPop} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={spring.ios}>
          <StickerPicker
            onSticker={(key) => {
              setTray(false);
              onSend({ sticker: key });
            }}
          />
        </motion.div>
      )}
      <AnimatePresence initial={false}>
        {bar && (
          <motion.div key={editing ? `e-${editing.id}` : `r-${reply.id}`} className={styles.replyBar} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={spring.ios}>
            <div className={styles.replyInner}>
              <Icon name={bar.icon} size={18} flipRtl={bar.icon === "reply"} />
              <span className={styles.replyText}>
                <strong dir="auto">{bar.title}</strong>
                <span dir="auto">{bar.text}</span>
              </span>
              <button type="button" className={styles.tool} onClick={bar.cancel} aria-label={t("messages.cancel")} title={t("messages.cancel")}>
                <Icon name="close" size={18} />
              </button>
            </div>
          </motion.div>
        )}
        {image && (
          <motion.div key="img" className={styles.attachBar} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={spring.ios}>
            <span className={styles.attachThumb}>
              <img src={image.url} alt="" />
              <button type="button" onClick={() => setImage(null)} aria-label={t("messages.removeImage")} title={t("messages.removeImage")}>
                <Icon name="close" size={16} />
              </button>
            </span>
          </motion.div>
        )}
        {file && (
          <motion.div key="file" className={styles.attachBar} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={spring.ios}>
            <span className={chat.fileChip}>
              <Icon name="files" size={18} />
              <span className={chat.fileChipName} dir="auto">
                {file.name}
              </span>
              <bdi className={chat.fileChipSize} dir="ltr">
                {formatBytes(file.size)}
              </bdi>
              <button type="button" onClick={() => setFile(null)} aria-label={t("chat.removeFile")} title={t("chat.removeFile")}>
                <Icon name="close" size={16} />
              </button>
            </span>
          </motion.div>
        )}
      </AnimatePresence>
      {rec.active ? (
        <RecorderBar seconds={rec.seconds} live={rec.live} onCancel={rec.cancel} onSend={sendVoice} />
      ) : (
        <div className={styles.inputRow} data-error={tooLong || undefined}>
          {!editing && allowAttach && (
            <>
              <input ref={fileRef} type="file" hidden onChange={pick} />
              <button type="button" className={styles.barBtn} onClick={() => fileRef.current?.click()} disabled={busy} aria-label={t("chat.attachFile")} title={t("chat.attachFile")}>
                <Icon name="add" size={22} />
              </button>
            </>
          )}
          <div className={styles.field}>
            <textarea
              ref={area}
              rows={1}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (e.target.value.trim() && !editing) onTyping?.();
              }}
              onKeyDown={onKeyDown}
              onFocus={() => window.matchMedia("(max-width: 599px)").matches && setTray(false)}
              placeholder={placeholder ?? t("messages.placeholder")}
              aria-label={placeholder ?? t("messages.placeholder")}
              dir="auto"
              maxLength={limit + 200}
            />
            {text.length > limit - Math.min(200, limit / 5) && (
              <span className={styles.counter} data-over={tooLong || undefined}>
                {text.length}/{limit}
              </span>
            )}
          </div>
          {!editing && (
            <button type="button" className={styles.barBtn} data-on={tray || undefined} onClick={() => setTray((v) => !v)} aria-label={t("chat.stickers")} title={t("chat.stickers")} aria-expanded={tray}>
              <Icon name="sticker" size={22} />
            </button>
          )}
          {showMic ? (
            <button type="button" className={styles.barBtn} onClick={startVoice} aria-label={t("chat.recordVoice")} title={t("chat.recordVoice")}>
              <Icon name="mic" size={22} />
            </button>
          ) : (
            <button type="button" className={styles.sendBtn} onClick={submit} disabled={!canSend} aria-label={editing ? t("messages.save") : t("messages.send")} title={editing ? t("messages.save") : t("messages.send")}>
              <Icon name={editing ? "check" : "send"} size={20} flipRtl={!editing} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
