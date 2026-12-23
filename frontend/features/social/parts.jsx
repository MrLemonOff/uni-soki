"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import { postJSON } from "../../lib/api";
import { spring } from "../../motion/springs";
import Avatar from "../../components/Avatar";
import AdminBadge from "../../components/AdminBadge";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import { ctx } from "../../components/ContextMenu";
import Icon from "../../components/Icon";
import TextField from "../../components/TextField";
import SokiMascot from "../../mascot/SokiMascot";
import { LIMITS, REASONS, compact, hueOf, initialOf, timeAgo } from "./communityUtils";
import styles from "./Social.module.css";

export function CommunityTile({ community, size = 32 }) {
  if (community.image)
    return (
      <span className={styles.tile} data-photo="" style={{ width: size, height: size }} aria-hidden="true">
        <img src={community.image} alt="" draggable={false} loading="lazy" />
      </span>
    );
  return (
    <span className={styles.tile} style={{ "--hue": hueOf(community.id), width: size, height: size, fontSize: size * 0.46 }} aria-hidden="true">
      {initialOf(community.title)}
    </span>
  );
}

function RelTime({ iso, locale }) {
  const [text, setText] = useState({ rel: "", full: "" });
  useEffect(() => {
    const tick = () => setText({ rel: timeAgo(iso, locale), full: new Date(iso).toLocaleString(locale) });
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, [iso, locale]);
  return (
    <time className={styles.time} dateTime={iso} title={text.full || undefined}>
      {text.rel || " "}
    </time>
  );
}

export function AuthorLine({ author, createdAt, editedAt, avatar = 22, children }) {
  const { t, locale } = useI18n();
  return (
    <span className={styles.authorLine}>
      {author ? (
        <Link href={`/u/${author.username}`} className={`${styles.author} ${styles.authorLink}`} data-profile-hook={author.username} onClick={(e) => e.stopPropagation()}>
          <Avatar avatar={author.avatar} name={author.displayName} size={avatar} />
          <span className={styles.authorName} dir="auto">
            {author.displayName}
          </span>
          {author.admin && <AdminBadge size={14} />}
          <span className={styles.authorUser} dir="ltr">
            @{author.username}
          </span>
        </Link>
      ) : (
        <span className={styles.author}>
          <span className={styles.ghost} style={{ width: avatar, height: avatar }}>
            <Icon name="person" size={avatar * 0.7} />
          </span>
          <span className={styles.authorName}>{t("community.deletedUser")}</span>
        </span>
      )}
      {children}
      <RelTime iso={createdAt} locale={locale} />
      {editedAt && <span className={styles.edited}>{t("community.edited")}</span>}
    </span>
  );
}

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

export function useToggle(initialOn, initialCount, send) {
  const { t } = useI18n();
  const toast = useToast();
  const [state, setState] = useState({ on: initialOn, count: initialCount ?? 0 });
  const [pending, setPending] = useState(false);
  const flip = async () => {
    if (pending) return;
    const prev = state;
    const on = !prev.on;
    setState({ on, count: Math.max(0, prev.count + (on ? 1 : -1)) });
    setPending(true);
    const res = await send(on);
    setPending(false);
    if (!res.ok) {
      setState(prev);
      toast(t("community.toasts.error"), { icon: "error" });
      return;
    }
    if (typeof res.score === "number") setState({ on, count: res.score });
  };
  return [state, flip];
}

export function VoteButton({ type, id, voted, score, size }) {
  const { t, locale } = useI18n();
  const [state, flip] = useToggle(voted, score, (on) => postJSON("/api/community/vote", { type, id, on }));
  return (
    <motion.button
      type="button"
      className={styles.vote}
      data-on={state.on || undefined}
      data-size={size}
      aria-pressed={state.on}
      aria-label={state.on ? t("community.unvote") : t("community.upvote")}
      title={state.on ? t("community.unvote") : t("community.upvote")}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        flip();
      }}
      whileTap={{ scale: 0.9 }}
      transition={spring.bouncy}
    >
      <motion.span className={styles.voteIcon} animate={{ y: state.on ? -1 : 0 }} transition={spring.pop}>
        <Icon name="upvote" size={18} />
      </motion.span>
      <span className={styles.voteCount}>{compact(state.count, locale)}</span>
    </motion.button>
  );
}

export function SaveButton({ postId, saved, onChange }) {
  const { t } = useI18n();
  const toast = useToast();
  const [state, flip] = useToggle(saved, 0, async (on) => {
    const res = await postJSON("/api/community/save", { postId, on });
    if (res.ok) {
      toast(on ? t("community.toasts.saved") : t("community.toasts.unsaved"), { icon: on ? "bookmarkFilled" : "bookmark" });
      onChange?.(on);
    }
    return res;
  });
  return (
    <button
      type="button"
      className={styles.action}
      data-on={state.on || undefined}
      aria-pressed={state.on}
      aria-label={state.on ? t("community.unsave") : t("community.save")}
      title={state.on ? t("community.unsave") : t("community.save")}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        flip();
      }}
    >
      <Icon name={state.on ? "bookmarkFilled" : "bookmark"} size={18} />
    </button>
  );
}

export function Badges({ post }) {
  const { t } = useI18n();
  if (post.type !== "question" && !post.subject && !post.hidden && !post.pinned) return null;
  return (
    <span className={styles.badges}>
      {post.pinned && (
        <span className={styles.badge} data-tone="pinned">
          <Icon name="pin" size={14} />
          {t("community.space.pinned")}
        </span>
      )}
      {post.type === "question" &&
        (post.solved ? (
          <span className={styles.badge} data-tone="solved">
            <Icon name="checkCircle" size={14} />
            {t("community.solved")}
          </span>
        ) : (
          <span className={styles.badge} data-tone="question">
            <Icon name="help" size={14} />
            {t("community.question")}
          </span>
        ))}
      {post.subject && <span className={styles.badge}>{t(`discover.subjects.${post.subject}`)}</span>}
      {post.hidden && (
        <span className={styles.badge} data-tone="hidden">
          <Icon name="visibilityOff" size={14} />
          {t("community.underReview")}
        </span>
      )}
    </span>
  );
}

export function PostCard({ post, showCommunity = true, onUnsave }) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const toast = useToast();
  const href = `/community/p/${post.id}`;
  const menu = ctx([
    { icon: "openNew", label: t("ctx.open"), onSelect: () => router.push(href) },
    { icon: "link", label: t("ctx.copyLink"), onSelect: () => navigator.clipboard.writeText(`${location.origin}${href}`).then(() => toast(t("ctx.copied")), () => toast(t("ctx.copyFailed"), { icon: "error" })) },
    post.author && { icon: "person", label: t("ctx.openProfile"), onSelect: () => router.push(`/u/${post.author.username}`) },
    post.community && { icon: "groups", label: t("community.panel.openCommunity"), onSelect: () => router.push(`/community/c/${post.community.id}`) },
  ]);
  return (
    <motion.article
      {...menu}
      className={styles.card}
      layout="position"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.15 } }}
      transition={spring.iosSoft}
    >
      <Link href={href} className={styles.cardLink} aria-label={post.title} />
      <header className={styles.cardHead}>
        {showCommunity && (
          <Link href={`/community/c/${post.community.id}`} className={styles.chip}>
            <CommunityTile community={post.community} size={26} />
            <span dir="auto">{post.community.title}</span>
          </Link>
        )}
        <AuthorLine author={post.author} createdAt={post.createdAt} editedAt={post.editedAt} avatar={36} />
      </header>
      <div className={styles.cardMain}>
        <div className={styles.cardText}>
          <h3 className={styles.cardTitle} dir="auto">
            {post.title}
          </h3>
          <Badges post={post} />
          {post.preview && (
            <p className={styles.cardPreview} dir="auto">
              {post.preview}
            </p>
          )}
        </div>
        {post.image && (
          <span className={styles.thumb}>
            <img src={post.image.url} alt="" loading="lazy" draggable={false} />
          </span>
        )}
      </div>
      <footer className={styles.cardFoot}>
        <VoteButton type="post" id={post.id} voted={post.voted} score={post.score} />
        <Link href={`${href}#comments`} className={styles.action} aria-label={t("community.commentsCount", { n: post.comments })}>
          <Icon name="comment" size={18} />
          <span>{compact(post.comments, locale)}</span>
        </Link>
        <span className={styles.footSpacer} />
        <SaveButton postId={post.id} saved={post.saved} onChange={(on) => !on && onUnsave?.(post.id)} />
      </footer>
    </motion.article>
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

export function ReportDialog({ target, onClose, url = "/api/community/report", payload, title, reasons = REASONS, reasonPrefix = "community.report" }) {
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
      title={title ?? (target?.type === "comment" ? t("community.report.titleComment") : t("community.report.titlePost"))}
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

export function ConfirmDialog({ open, onClose, title, body, confirm, onConfirm, busy }) {
  const { t } = useI18n();
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      icon="delete"
      actions={
        <>
          <Button variant="text" onClick={onClose}>
            {t("community.cancel")}
          </Button>
          <Button variant="danger" onClick={onConfirm} loading={busy}>
            {confirm}
          </Button>
        </>
      }
    >
      <p className="body-medium" style={{ margin: 0 }}>
        {body}
      </p>
    </Dialog>
  );
}
