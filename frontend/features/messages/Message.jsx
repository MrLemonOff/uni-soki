"use client";

import { memo, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useI18n } from "../../i18n/I18nProvider";
import Avatar from "../../components/Avatar";
import Icon from "../../components/Icon";
import AdminBadge from "../../components/AdminBadge";
import { ctx } from "../../components/ContextMenu";
import MoreMenu from "../../components/MoreMenu";
import { RichText } from "../social/parts";
import ReactionMenu, { ReactionGlyph } from "./Reactions";
import { StickerImage, useStickerPacks } from "./Stickers";
import { VoicePlayer } from "./Voice";
import LinkCards from "../embeds/LinkCard";
import { onlyLink } from "../embeds/links";
import { LIMITS, attachLabel, clock, dayLabel, formatBytes, plainPreview, reactionLabel, sysText, useClientReady } from "./msgUtils";
import styles from "./Messages.module.css";
import media from "./Chat.module.css";

const HOLD = 450;

export function DaySeparator({ iso, locale }) {
  return (
    <div className={styles.day} role="separator">
      <span>{dayLabel(iso, locale)}</span>
    </div>
  );
}

export function SystemLine({ m }) {
  const { t, locale } = useI18n();
  const ready = useClientReady();
  const call = m.sys?.type === "call";
  return (
    <div className={styles.sys} data-msg={m.id} data-missed={(call && m.sys.result !== "ended") || undefined}>
      <span className={styles.sysIcon} aria-hidden="true">
        <Icon name={call ? (m.sys.video ? "videocam" : "call") : "groups"} size={18} />
      </span>
      <span className={styles.sysText} dir="auto">
        {sysText(m.sys, t, locale)}
      </span>
      <time className={styles.sysTime} dateTime={m.createdAt}>
        {ready ? clock(m.createdAt, locale) : ""}
      </time>
    </div>
  );
}

function useHold(onHold) {
  const state = useRef({ timer: null, x: 0, y: 0, touch: false, fired: false });
  const stop = () => {
    clearTimeout(state.current.timer);
    state.current.timer = null;
  };
  useEffect(() => stop, []);
  if (!onHold) return { state, handlers: {} };
  return {
    state,
    handlers: {
      onPointerDown: (e) => {
        const s = state.current;
        s.touch = e.pointerType === "touch";
        s.fired = false;
        if (!s.touch) return;
        s.x = e.clientX;
        s.y = e.clientY;
        stop();
        s.timer = setTimeout(() => {
          s.fired = true;
          onHold();
        }, HOLD);
      },
      onPointerMove: (e) => {
        const s = state.current;
        if (s.timer && Math.hypot(e.clientX - s.x, e.clientY - s.y) > 10) stop();
      },
      onPointerUp: stop,
      onPointerCancel: stop,
      onClickCapture: (e) => {
        if (!state.current.fired) return;
        state.current.fired = false;
        e.preventDefault();
        e.stopPropagation();
      },
    },
  };
}

function MessageBase({ m, start, person, seen, readOnly, flash, lite = false, onReact, onReply, onCopy, onEdit, onDelete, onReport, onRetry, onJump, onImage, onHold }) {
  const { t, locale } = useI18n();
  const ready = useClientReady();
  const [picker, setPicker] = useState(false);
  const reactBtn = useRef(null);
  const packs = useStickerPacks();
  const mine = m.mine;
  const pending = m.pending;
  const live = !m.deleted && !pending;
  const canEdit = !lite && mine && live && !readOnly && !m.sticker && !m.voice && Date.now() - Date.parse(m.createdAt) <= LIMITS.editMs;
  const myReaction = m.reactions.find((r) => r.mine)?.key ?? null;
  const name = person?.displayName ?? t("messages.deletedAccount");
  const hold = useHold(live && onHold ? () => onHold(m) : null);

  const more = [
    m.body && { icon: "copy", label: t("messages.actions.copy"), onSelect: onCopy },
    !mine && { icon: "flag", label: t("messages.actions.report"), onSelect: onReport, danger: true },
  ].filter(Boolean);

  const menu = live
    ? [
        !readOnly && { icon: "addReaction", label: t("messages.actions.react"), onSelect: () => setPicker(true) },
        !readOnly && !lite && { icon: "reply", label: t("messages.actions.reply"), onSelect: onReply },
        canEdit && { icon: "edit", label: t("messages.actions.edit"), onSelect: onEdit },
        mine && { icon: "delete", label: t("messages.actions.delete"), onSelect: onDelete, danger: true },
        ...more,
      ]
    : null;

  const context = menu ? ctx(menu) : null;
  const ratio = m.image ? Math.min(1.6, Math.max(0.5, m.image.h / m.image.w)) : 1;
  const time = ready ? clock(m.createdAt, locale) : "";

  return (
    <div
      className={styles.msg}
      data-head={start || undefined}
      data-flash={flash || undefined}
      data-picking={picker || undefined}
      data-msg={m.id}
      data-pending={pending || undefined}
      {...hold.handlers}
      onContextMenu={(e) => {
        if (hold.state.current.touch) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        context?.onContextMenu(e);
      }}
    >
      {m.replyTo && (
        <button type="button" className={styles.replyRef} onClick={() => m.replyTo.id && onJump(m.replyTo.id)}>
          <span className={styles.replyRefName} dir="auto">
            {m.replyTo.mine ? t("messages.you") : m.replyTo.by ?? t("messages.deletedAccount")}
          </span>
          <span className={styles.replyRefText} dir="auto">
            {m.replyTo.deleted ? t("messages.deleted") : plainPreview(m.replyTo.text) || (m.replyTo.image ? t("messages.photo") : attachLabel(m.replyTo.attach, t))}
          </span>
        </button>
      )}
      <span className={styles.gutter}>
        {start ? (
          person ? (
            <Link href={`/u/${person.username}`} aria-label={name} tabIndex={-1}>
              <Avatar avatar={person.avatar} name={name} size={40} />
            </Link>
          ) : (
            <span className={styles.ghostAvatar} style={{ width: 40, height: 40 }}>
              <Icon name="person" size={22} />
            </span>
          )
        ) : (
          <time className={styles.gutterTime} dateTime={m.createdAt}>
            {time}
          </time>
        )}
      </span>
      <div className={styles.content}>
        {start && (
          <span className={styles.who}>
            <strong className={styles.whoName} data-mine={mine || undefined} dir="auto">
              {person ? (
                <Link href={`/u/${person.username}`} style={{ color: "inherit", textDecoration: "none" }}>
                  {name}
                </Link>
              ) : (
                name
              )}
              {person?.admin && <AdminBadge size={14} />}
            </strong>
            <time className={styles.whoTime} dateTime={m.createdAt}>
              {time}
            </time>
          </span>
        )}
        {m.deleted ? (
          <span className={styles.deletedText}>
            <Icon name="block" size={16} />
            {t("messages.deleted")}
          </span>
        ) : (
          <>
            {m.body && !onlyLink(m.body) && (
              <div className={styles.line}>
                <RichText text={m.body} links className={styles.text} />
                {m.editedAt && <span className={styles.edited}>({t("messages.edited")})</span>}
              </div>
            )}
            {m.body && !pending && <LinkCards text={m.body} />}
            {m.image && (
              <button type="button" className={styles.media} style={{ aspectRatio: `${1 / ratio}` }} onClick={() => onImage(m.image)} aria-label={t("messages.photo")}>
                <img src={m.image.url} alt="" loading="lazy" draggable={false} />
              </button>
            )}
            {m.sticker && <StickerImage value={m.sticker} packs={packs} label={t("chat.sticker")} />}
            {m.voice && <VoicePlayer voice={m.voice} />}
            {m.file && (
              <span className={media.fileCard}>
                <span className={media.fileIcon} aria-hidden="true">
                  <Icon name="files" size={28} />
                </span>
                <span className={media.fileInfo}>
                  <a className={media.fileName} href={m.file.url} download={m.file.name} dir="auto">
                    {m.file.name}
                  </a>
                  <span className={media.fileSize}>
                    <bdi dir="ltr">{formatBytes(m.file.size)}</bdi>
                  </span>
                </span>
                <a className={media.fileGet} href={m.file.url} download={m.file.name} aria-label={t("chat.download")} title={t("chat.download")}>
                  <Icon name="download" size={20} />
                </a>
              </span>
            )}
          </>
        )}
        {m.reactions.length > 0 && (
          <div className={styles.reactions}>
            {m.reactions.map((r) => (
              <button key={r.key} type="button" className={styles.reaction} data-kind={r.key} data-on={r.mine || undefined} onClick={() => !readOnly && onReact(r.key)} disabled={readOnly} aria-pressed={r.mine} aria-label={`${reactionLabel(r.key, t)} ${r.count}`}>
                <ReactionGlyph value={r.key} size={16} />
                <span>{r.count}</span>
              </button>
            ))}
          </div>
        )}
        {seen && (
          <span className={styles.seen}>
            <Icon name="doneAll" size={14} />
            {seen}
          </span>
        )}
        {pending === "failed" && (
          <button type="button" className={styles.failed} onClick={onRetry}>
            <Icon name="error" size={14} />
            {t("messages.failed")}
          </button>
        )}
      </div>
      {live && (
        <div className={styles.tools}>
          {!readOnly && (
            <button ref={reactBtn} type="button" className={styles.tool} onClick={() => setPicker((p) => !p)} aria-label={t("messages.actions.react")} title={t("messages.actions.react")} aria-expanded={picker}>
              <Icon name="addReaction" size={18} />
            </button>
          )}
          {!readOnly && !lite && (
            <button type="button" className={styles.tool} onClick={onReply} aria-label={t("messages.actions.reply")} title={t("messages.actions.reply")}>
              <Icon name="reply" size={18} flipRtl />
            </button>
          )}
          {canEdit && (
            <button type="button" className={styles.tool} onClick={onEdit} aria-label={t("messages.actions.edit")} title={t("messages.actions.edit")}>
              <Icon name="edit" size={18} />
            </button>
          )}
          {mine && (
            <button type="button" className={styles.tool} data-danger="" onClick={onDelete} aria-label={t("messages.actions.delete")} title={t("messages.actions.delete")}>
              <Icon name="delete" size={18} />
            </button>
          )}
          {more.length > 0 && <MoreMenu label={t("messages.actions.more")} items={more} className={styles.toolMore} />}
          {picker && <ReactionMenu anchor={reactBtn.current} mine={myReaction} onPick={onReact} onClose={() => setPicker(false)} />}
        </div>
      )}
    </div>
  );
}

export const Message = memo(MessageBase, (a, b) => a.m === b.m && a.start === b.start && a.flash === b.flash && a.seen === b.seen && a.person?.username === b.person?.username && a.person?.displayName === b.person?.displayName && a.person?.admin === b.person?.admin && a.readOnly === b.readOnly && a.lite === b.lite);
