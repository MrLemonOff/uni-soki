"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import { deleteJSON, patchJSON, postJSON } from "../../lib/api";
import { spring } from "../../motion/springs";
import Button from "../../components/Button";
import Icon from "../../components/Icon";
import IconButton from "../../components/IconButton";
import MoreMenu from "../../components/MoreMenu";
import { ReportDialog } from "../social/parts";
import { useInbox } from "./MessagesLayout";
import { DaySeparator, Message, SystemLine } from "./Message";
import ActionSheet from "./ActionSheet";
import AdminBadge from "../../components/AdminBadge";
import FriendBar from "./FriendBar";
import Composer from "./Composer";
import GroupDialog from "./GroupDialog";
import { ConvAvatar, Confirm, Lightbox } from "./parts";
import * as local from "./local";
import { useLiveEvent } from "../../live/useLive";
import { getLive } from "../../live/live";
import { LIMITS, REPORT_REASONS, UNREAD_EVENT, dayKey, errorKey, newClientId, useClientReady } from "./msgUtils";
import styles from "./Messages.module.css";

const GROUP_GAP = 5 * 60_000;

async function postForm(url, item) {
  const form = new FormData();
  form.set("body", item.body ?? "");
  form.set("replyTo", item.replyId ?? "");
  form.set("clientId", item.cid);
  form.set("kind", item.upload.kind);
  form.set("file", item.upload.blob, item.upload.name);
  if (item.upload.kind === "voice") {
    form.set("duration", String(item.upload.duration));
    form.set("peaks", item.upload.peaks.join(","));
  }
  try {
    const res = await fetch(url, { method: "POST", body: form });
    const data = await res.json().catch(() => ({}));
    return { status: res.status, ...data, ok: res.ok && data.ok !== false };
  } catch {
    return { ok: false, status: 0, message: "network" };
  }
}

export default function Thread({ initial, embedded = false, onGone }) {
  const { t, locale } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const inbox = useInbox();
  const clientReady = useClientReady();
  const [loaded, setLoaded] = useState(false);
  const ready = clientReady && loaded;
  const id = initial.conversation.id;
  const [localMore, setLocalMore] = useState(false);

  const [conv, setConv] = useState(initial.conversation);
  const [people, setPeople] = useState(initial.people);
  const [msgs, setMsgs] = useState(() => initial.messages.filter((m) => !m.gone));
  const [pending, setPending] = useState([]);
  const [more, setMore] = useState(initial.more);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [typing, setTyping] = useState([]);
  const [reply, setReply] = useState(null);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState(null);
  const [groupOpen, setGroupOpen] = useState(false);
  const [newCount, setNewCount] = useState(0);
  const [atBottom, setAtBottom] = useState(true);
  const [held, setHeld] = useState(null);
  const [lightbox, setLightbox] = useState(null);
  const [flash, setFlash] = useState(null);
  const [firstUnread] = useState(() => initial.messages.find((m) => m.seq > initial.conversation.readSeq && !m.mine && m.kind === "text")?.seq ?? null);

  const scrollRef = useRef(null);
  const topRef = useRef(null);
  const revRef = useRef(initial.rev);
  const atBottomRef = useRef(true);
  const anchorRef = useRef(null);
  const lastKeyRef = useRef(null);
  const readSentRef = useRef(initial.conversation.readSeq);
  const maxSeqRef = useRef(initial.messages.reduce((s, m) => Math.max(s, m.seq), 0));
  const composerRef = useRef(null);
  const pollNow = useRef(() => {});

  const me = conv.members.find((m) => m.me)?.username ?? null;
  const title = conv.title ?? t("messages.deletedAccount");

  const merge = useCallback((incoming) => {
    if (!incoming.length) return;
    setMsgs((list) => {
      const map = new Map(list.map((m) => [m.id, m]));
      for (const m of incoming) map.set(m.id, m);
      return [...map.values()].sort((a, b) => a.seq - b.seq);
    });
    const cids = new Set(incoming.map((m) => m.cid).filter(Boolean));
    if (cids.size) setPending((p) => p.filter((x) => !cids.has(x.cid)));
  }, []);

  const markRead = useCallback(() => {
    if (document.visibilityState !== "visible" || !atBottomRef.current) return;
    const top = maxSeqRef.current;
    if (top <= readSentRef.current) return;
    readSentRef.current = top;
    postJSON(`/api/messages/c/${id}/read`, { seq: top }).then(() => window.dispatchEvent(new Event(UNREAD_EVENT)));
    inbox?.patch(id, { unread: 0 });
  }, [id, inbox]);

  const saving = useRef(Promise.resolve());

  useEffect(() => {
    let alive = true;
    saving.current = (async () => {
      await local.trim(id, initial.conversation.floor);
      await local.saveMessages(id, initial.messages);
      await local.saveThread(id, { conversation: initial.conversation, people: initial.people });
      const page = await local.listMessages(id);
      if (!alive) return;
      setMsgs(page.messages);
      setLocalMore(page.more);
    })()
      .catch(() => {})
      .then(() => alive && setLoaded(true));
    return () => {
      alive = false;
    };
  }, [id]);

  const keep = useCallback(
    (list) => {
      const run = saving.current.then(() => local.saveMessages(id, list)).catch(() => list.filter((m) => !m.gone));
      saving.current = run;
      return run;
    },
    [id]
  );

  const apply = useCallback(
    (data) => {
      setConv(data.conversation);
      setPeople((p) => ({ ...p, ...data.people }));
      setTyping(data.typing ?? []);
      revRef.current = Math.max(revRef.current, data.rev);
      if (data.messages.length) {
        const fresh = data.messages.filter((m) => m.seq > maxSeqRef.current);
        maxSeqRef.current = data.messages.reduce((s, m) => Math.max(s, m.seq), maxSeqRef.current);
        keep(data.messages).then(merge);
        local.saveThread(id, { conversation: data.conversation, people: data.people }).catch(() => {});
        const incoming = fresh.filter((m) => !m.mine).length;
        if (incoming && !atBottomRef.current) setNewCount((n) => n + incoming);
        if (fresh.length) inbox?.refresh();
      }
    },
    [merge, keep, id, inbox]
  );

  useEffect(() => {
    let alive = true;
    let timer = null;
    let ctrl = null;
    let fails = 0;
    const schedule = () => {
      if (!alive) return;
      const base = document.visibilityState !== "visible" ? 20000 : getLive().isOnline() ? 12000 : 3000;
      timer = setTimeout(tick, Math.min(30000, base * 2 ** Math.min(fails, 3)));
    };
    const tick = async () => {
      ctrl = new AbortController();
      try {
        const res = await fetch(`/api/messages/c/${id}/since?rev=${revRef.current}`, { signal: ctrl.signal, cache: "no-store" });
        if (res.status === 404) {
          alive = false;
          inbox?.refresh();
          if (embedded) onGone?.();
          else router.replace("/messages");
          return;
        }
        const data = await res.json();
        if (!alive) return;
        if (data.ok) {
          fails = 0;
          apply(data);
          markRead();
        } else fails += 1;
      } catch (e) {
        if (e.name === "AbortError") return;
        fails += 1;
      }
      schedule();
    };
    timer = setTimeout(tick, 3000);
    const now = () => {
      if (!alive) return;
      clearTimeout(timer);
      ctrl?.abort();
      tick();
    };
    pollNow.current = now;
    const onVis = () => document.visibilityState === "visible" && now();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      alive = false;
      clearTimeout(timer);
      ctrl?.abort();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [id, apply, markRead, inbox, router]);

  useLiveEvent("msg", (m) => m.d.conv === id && pollNow.current());

  const scrollToBottom = useCallback((smooth) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: smooth ? "smooth" : "auto" });
  }, []);

  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el || !ready) return;
    const line = el.querySelector("[data-new-line]");
    if (line) el.scrollTop = Math.max(0, line.offsetTop - el.clientHeight * 0.3);
    else el.scrollTop = el.scrollHeight;
    atBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    setAtBottom(atBottomRef.current);
    markRead();
  }, [ready]);

  const items = useMemo(() => {
    if (!ready) return [];
    const all = [
      ...msgs,
      ...pending.map((p) => ({ id: p.cid, cid: p.cid, seq: Infinity, kind: "text", by: me, mine: true, body: p.body, image: p.image, sticker: p.sticker ?? null, file: p.upload?.kind === "file" ? { name: p.upload.name, size: p.upload.blob.size, url: "#" } : null, voice: p.upload?.kind === "voice" ? { url: p.preview, duration: p.upload.duration, peaks: p.upload.peaks } : null, replyTo: p.replyTo, reactions: [], createdAt: p.createdAt, pending: p.status })),
    ];
    const out = [];
    let prev = null;
    let tail = null;
    for (const m of all) {
      const newDay = !prev || dayKey(prev.createdAt) !== dayKey(m.createdAt);
      if (newDay) out.push({ type: "day", key: `d-${m.id}`, iso: m.createdAt });
      const newLine = firstUnread !== null && m.seq === firstUnread;
      if (newLine) out.push({ type: "new", key: "new-line" });
      if (m.kind === "system") {
        if (tail) tail.last = true;
        tail = null;
        out.push({ type: "sys", key: m.id, m });
        prev = m;
        continue;
      }
      const start = Boolean(m.replyTo) || newDay || newLine || !prev || prev.kind === "system" || prev.by !== m.by || prev.mine !== m.mine || Date.parse(m.createdAt) - Date.parse(prev.createdAt) > GROUP_GAP;
      if (start && tail) tail.last = true;
      tail = { type: "msg", key: m.cid && m.pending ? m.cid : m.id, m, start, last: false };
      out.push(tail);
      prev = m;
    }
    if (tail) tail.last = true;
    return out;
  }, [msgs, pending, me, firstUnread, ready]);

  const lastMine = useMemo(() => {
    for (let i = msgs.length - 1; i >= 0; i--) if (msgs[i].mine && msgs[i].kind === "text") return msgs[i];
    return null;
  }, [msgs]);

  const status = useMemo(() => {
    if (!lastMine || pending.length || lastMine.deleted) return null;
    const newer = msgs.some((m) => m.seq > lastMine.seq && !m.mine && m.kind === "text");
    if (newer) return null;
    if (!conv.receipts) return { id: lastMine.id, text: t("messages.sent") };
    const seen = conv.reads.filter((r) => r >= lastMine.seq).length;
    if (conv.kind === "dm") return { id: lastMine.id, text: seen ? t("messages.seen") : t("messages.sent"), seen: seen > 0 };
    return { id: lastMine.id, text: seen ? t("messages.seenBy", { n: seen }) : t("messages.sent"), seen: seen > 0 };
  }, [lastMine, msgs, pending.length, conv, t]);

  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (anchorRef.current) {
      el.scrollTop = anchorRef.current.top + (el.scrollHeight - anchorRef.current.height);
      anchorRef.current = null;
      return;
    }
    const last = items[items.length - 1];
    const key = last?.key ?? null;
    if (key !== lastKeyRef.current) {
      const prevKey = lastKeyRef.current;
      lastKeyRef.current = key;
      if (prevKey !== null && (atBottomRef.current || last?.m?.mine)) requestAnimationFrame(() => scrollToBottom(true));
    }
  }, [items, scrollToBottom]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    let h = el.clientHeight;
    const obs = new ResizeObserver(() => {
      const next = el.clientHeight;
      if (next !== h && atBottomRef.current) el.scrollTop = el.scrollHeight;
      h = next;
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const loadOlder = useCallback(async () => {
    if (!(more || localMore) || loadingOlder || !msgs.length) return;
    setLoadingOlder(true);
    const first = msgs[0].seq;
    const anchor = () => {
      const el = scrollRef.current;
      if (el) anchorRef.current = { top: el.scrollTop, height: el.scrollHeight };
    };
    if (localMore) {
      const page = await local.listMessages(id, { before: first }).catch(() => ({ messages: [], more: false }));
      anchor();
      merge(page.messages);
      setLocalMore(page.more);
    }
    const res = await fetch(`/api/messages/c/${id}/messages?before=${first}`, { cache: "no-store" })
      .then((r) => r.json())
      .catch(() => ({ ok: false }));
    if (res.ok) {
      const older = await keep(res.messages);
      anchor();
      setPeople((p) => ({ ...p, ...res.people }));
      merge(older);
      setMore(res.more);
    }
    setLoadingOlder(false);
  }, [more, localMore, loadingOlder, msgs, id, merge, keep]);

  useEffect(() => {
    const el = topRef.current;
    if (!el || !(more || localMore)) return;
    const obs = new IntersectionObserver((entries) => entries[0].isIntersecting && loadOlder(), { root: scrollRef.current, rootMargin: "200px 0px 0px 0px" });
    obs.observe(el);
    return () => obs.disconnect();
  }, [more, localMore, loadOlder]);

  const onScroll = () => {
    const el = scrollRef.current;
    const bottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    if (bottom !== atBottomRef.current) {
      atBottomRef.current = bottom;
      setAtBottom(bottom);
    }
    if (bottom) {
      if (newCount) setNewCount(0);
      markRead();
    }
  };

  const deliver = useCallback(
    async (item) => {
      setPending((p) => p.map((x) => (x.cid === item.cid ? { ...x, status: "sending" } : x)));
      const res = item.upload ? await postForm(`/api/messages/c/${id}/messages`, item) : await postJSON(`/api/messages/c/${id}/messages`, { body: item.body, image: item.image?.dataUrl, imageW: item.image?.w, imageH: item.image?.h, sticker: item.sticker, replyTo: item.replyId, clientId: item.cid });
      if (res.ok) {
        if (item.preview) URL.revokeObjectURL(item.preview);
        maxSeqRef.current = Math.max(maxSeqRef.current, res.message.seq);
        readSentRef.current = Math.max(readSentRef.current, res.message.seq);
        merge(await keep([res.message]));
        setPending((p) => p.filter((x) => x.cid !== item.cid));
        inbox?.refresh();
        return;
      }
      setPending((p) => p.map((x) => (x.cid === item.cid ? { ...x, status: "failed" } : x)));
      if (res.status) toast(t(errorKey(res.errors?.messages)), { icon: "error" });
    },
    [id, merge, keep, inbox, toast, t]
  );

  const send = async ({ body, image, file, sticker, voice }) => {
    if (editing) {
      const target = editing;
      setEditing(null);
      if (body === target.body) return true;
      setMsgs((list) => list.map((m) => (m.id === target.id ? { ...m, body, editedAt: new Date().toISOString() } : m)));
      const res = await patchJSON(`/api/messages/c/${id}/messages/${target.id}`, { body });
      if (!res.ok) {
        setMsgs((list) => list.map((m) => (m.id === target.id ? target : m)));
        toast(t(errorKey(res.errors?.messages)), { icon: "error" });
      }
      return true;
    }
    const item = {
      cid: newClientId(),
      body: sticker || voice ? "" : body,
      image,
      sticker: sticker ?? null,
      upload: voice ? { kind: "voice", blob: voice.blob, name: "voice", duration: voice.duration, peaks: voice.peaks } : file ? { kind: "file", blob: file, name: file.name } : null,
      preview: voice ? URL.createObjectURL(voice.blob) : null,
      replyId: reply?.id ?? null,
      replyTo: reply ? { id: reply.id, by: reply.mine ? null : people[reply.by]?.displayName ?? null, mine: reply.mine, text: reply.body, image: Boolean(reply.image), attach: reply.sticker ? "sticker" : reply.voice ? "voice" : reply.file ? "file" : null, deleted: false } : null,
      status: "sending",
      createdAt: new Date().toISOString(),
    };
    setPending((p) => [...p, item]);
    setReply(null);
    atBottomRef.current = true;
    deliver(item);
    return true;
  };

  const retry = (cid) => {
    const item = pending.find((p) => p.cid === cid);
    if (item) deliver(item);
  };

  const react = async (m, key) => {
    const current = m.reactions.find((r) => r.mine)?.key ?? null;
    const next = current === key ? null : key;
    const optimistic = (() => {
      const list = m.reactions.map((r) => ({ ...r })).filter((r) => !(r.mine && r.count === 1));
      const out = list.map((r) => (r.mine ? { ...r, count: r.count - 1, mine: false } : r));
      if (next) {
        const hit = out.find((r) => r.key === next);
        if (hit) Object.assign(hit, { count: hit.count + 1, mine: true });
        else out.push({ key: next, count: 1, mine: true });
      }
      return out.filter((r) => r.count > 0);
    })();
    setMsgs((list) => list.map((x) => (x.id === m.id ? { ...x, reactions: optimistic } : x)));
    const res = await patchJSON(`/api/messages/c/${id}/messages/${m.id}`, { reaction: next });
    if (res.ok) setMsgs((list) => list.map((x) => (x.id === m.id ? { ...x, reactions: res.reactions } : x)));
    else {
      setMsgs((list) => list.map((x) => (x.id === m.id ? m : x)));
      toast(t(errorKey(res.errors?.messages)), { icon: "error" });
    }
  };

  const copy = async (m) => {
    try {
      await navigator.clipboard.writeText(m.body);
      toast(t("messages.toasts.copied"), { icon: "copy" });
    } catch {
      toast(t("messages.toasts.error"), { icon: "error" });
    }
  };

  const startEdit = (m) => {
    if (Date.now() - Date.parse(m.createdAt) > LIMITS.editMs) return toast(t("messages.toasts.editWindow"), { icon: "schedule" });
    setReply(null);
    setEditing(m);
    composerRef.current?.focus();
  };

  const startReply = (m) => {
    setEditing(null);
    setReply(m);
    composerRef.current?.focus();
  };

  const jumpTo = (msgId) => {
    const el = scrollRef.current?.querySelector(`[data-msg="${msgId}"]`);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    setFlash(msgId);
    setTimeout(() => setFlash((f) => (f === msgId ? null : f)), 1400);
  };

  const ping = useRef(0);
  const onTyping = () => {
    const now = Date.now();
    if (now - ping.current < 3000) return;
    ping.current = now;
    postJSON(`/api/messages/c/${id}/typing`);
  };

  const setFlag = async (patch, okText) => {
    setConv((c) => ({ ...c, ...patch }));
    inbox?.patch(id, patch);
    const res = await patchJSON(`/api/messages/c/${id}`, patch);
    if (!res.ok) {
      toast(t("messages.toasts.error"), { icon: "error" });
      inbox?.refresh();
    } else toast(okText, { icon: patch.muted !== undefined ? (patch.muted ? "notificationsOff" : "notifications") : patch.archived ? "archive" : "unarchive" });
  };

  const runConfirm = async () => {
    const c = confirm;
    if (!c) return;
    setBusy(true);
    if (c.kind === "deleteMsg") {
      const res = await deleteJSON(`/api/messages/c/${id}/messages/${c.m.id}`);
      setBusy(false);
      setConfirm(null);
      if (!res.ok) return toast(t("messages.toasts.error"), { icon: "error" });
      setMsgs((list) => list.map((x) => (x.id === c.m.id ? { ...x, deleted: true, body: "", image: null, sticker: null, file: null, voice: null, reactions: [], editedAt: null } : x)));
      inbox?.refresh();
      return toast(t("messages.toasts.deleted"), { icon: "delete" });
    }
    if (c.kind === "deleteChat") {
      const res = await deleteJSON(`/api/messages/c/${id}`);
      setBusy(false);
      setConfirm(null);
      if (!res.ok) return toast(t("messages.toasts.error"), { icon: "error" });
      await local.dropConversation(id).catch(() => {});
      inbox?.remove(id);
      toast(t("messages.toasts.chatDeleted"), { icon: "delete" });
      return router.replace("/messages");
    }
    if (c.kind === "leave") {
      const res = await patchJSON(`/api/messages/c/${id}`, { leave: true });
      setBusy(false);
      setConfirm(null);
      if (!res.ok) return toast(t("messages.toasts.error"), { icon: "error" });
      inbox?.remove(id);
      toast(t("messages.toasts.left"), { icon: "logout" });
      return router.replace("/messages");
    }
    if (c.kind === "block" || c.kind === "unblock") {
      const on = c.kind === "block";
      const res = await postJSON("/api/messages/blocks", { username: conv.other.username, on });
      setBusy(false);
      setConfirm(null);
      if (!res.ok) return toast(t("messages.toasts.error"), { icon: "error" });
      setConv((x) => ({ ...x, readOnly: on ? "youBlocked" : null }));
      inbox?.refresh();
      pollNow.current();
      return toast(t(on ? "messages.toasts.blocked" : "messages.toasts.unblocked", { name: conv.other.displayName }), { icon: "block" });
    }
    setBusy(false);
  };

  const relationChanged = (relation) => {
    setConv((c) => ({ ...c, relation, readOnly: relation.state === "friends" ? null : c.readOnly }));
    inbox?.refreshFriends?.();
    inbox?.refresh();
    pollNow.current();
  };

  const typingText = typing.length === 0 ? null : conv.kind === "dm" ? t("messages.typing") : typing.length === 1 ? t("messages.typingOne", { name: typing[0].displayName }) : t("messages.typingMany");

  const menu = [
    conv.kind === "dm" && conv.other && { icon: "person", label: t("messages.viewProfile"), onSelect: () => router.push(`/u/${conv.other.username}`) },
    conv.kind === "group" && { icon: "settings", label: t("messages.groupSettings"), onSelect: () => setGroupOpen(true) },
    { icon: conv.muted ? "notifications" : "notificationsOff", label: conv.muted ? t("messages.unmute") : t("messages.mute"), onSelect: () => setFlag({ muted: !conv.muted }, conv.muted ? t("messages.toasts.unmuted") : t("messages.toasts.muted")) },
    { icon: conv.archived ? "unarchive" : "archive", label: conv.archived ? t("messages.unarchive") : t("messages.archive"), onSelect: () => setFlag({ archived: !conv.archived }, conv.archived ? t("messages.toasts.unarchived") : t("messages.toasts.archived")) },
    conv.kind === "dm" && conv.other && (conv.readOnly === "youBlocked" ? { icon: "block", label: t("messages.unblock"), onSelect: () => setConfirm({ kind: "unblock" }) } : { icon: "block", label: t("messages.block"), onSelect: () => setConfirm({ kind: "block" }), danger: true }),
    conv.kind === "dm" && conv.other && { icon: "flag", label: t("messages.actions.report"), onSelect: () => setReport({ type: "user", username: conv.other.username, name: conv.other.displayName }) },
    conv.kind === "group" && { icon: "logout", label: t("messages.leaveGroup"), onSelect: () => setConfirm({ kind: "leave" }), danger: true },
    { icon: "delete", label: t("messages.deleteChat"), onSelect: () => setConfirm({ kind: "deleteChat" }), danger: true },
  ];

  const confirmCopy = {
    deleteMsg: { title: t("messages.confirm.deleteMsgTitle"), body: t("messages.confirm.deleteMsgBody"), confirm: t("messages.confirm.delete"), icon: "delete" },
    deleteChat: { title: t("messages.confirm.deleteChatTitle"), body: t("messages.confirm.deleteChatBody"), confirm: t("messages.confirm.delete"), icon: "delete" },
    leave: { title: t("messages.confirm.leaveTitle"), body: t("messages.confirm.leaveBody"), confirm: t("messages.confirm.leave"), icon: "logout" },
    block: { title: t("messages.confirm.blockTitle", { name: conv.other?.displayName ?? "" }), body: t("messages.confirm.blockBody"), confirm: t("messages.confirm.block"), icon: "block" },
    unblock: { title: t("messages.confirm.unblockTitle", { name: conv.other?.displayName ?? "" }), body: t("messages.confirm.unblockBody"), confirm: t("messages.confirm.unblock"), icon: "block", tone: "neutral" },
  }[confirm?.kind] ?? {};

  const author = (m) => people[m.by] ?? conv.members.find((x) => (m.mine ? x.me : x.username === m.by)) ?? null;
  const online = conv.kind === "dm" && inbox?.friends?.friends.some((f) => f.online && f.user.username === conv.other?.username);

  const reportMessage = async (m) => {
    const copy = await local.reportCopy(id, m.id).catch(() => ({}));
    setReport({ type: "message", id: m.id, name: people[m.by]?.displayName ?? "", copy });
  };

  return (
    <div className={styles.thread} data-embedded={embedded || undefined}>
      {!embedded && <header className={styles.threadHead}>
        <Link href="/messages" className={styles.backBtn} aria-label={t("messages.back")}>
          <Icon name="arrowBack" flipRtl />
        </Link>
        {conv.kind === "dm" && conv.other ? (
          <Link href={`/u/${conv.other.username}`} className={styles.headWho}>
            <span className={styles.avatarDot}>
              <ConvAvatar conv={conv} size={32} />
              {online && <span className={styles.presence} />}
            </span>
            <span className={styles.headTitle} dir="auto">
              {title}
            </span>
            {conv.other.admin && <AdminBadge size={15} />}
            <span className={styles.headSub} dir="ltr">
              @{conv.other.username}
            </span>
          </Link>
        ) : (
          <button type="button" className={styles.headWho} onClick={() => conv.kind === "group" && setGroupOpen(true)} disabled={conv.kind !== "group"}>
            <ConvAvatar conv={conv} size={32} />
            <span className={styles.headTitle} dir="auto">
              {title}
            </span>
            {conv.kind === "group" && <span className={styles.headSub}>{t("messages.members", { n: conv.members.length })}</span>}
          </button>
        )}
        {conv.muted && <Icon name="notificationsOff" size={18} className={styles.headMuted} aria-label={t("messages.muted")} />}
        <MoreMenu label={t("messages.chatMenu")} items={menu} />
      </header>}

      <div className={styles.scroll} ref={scrollRef} onScroll={onScroll}>
        <div className={styles.flow}>
          <div ref={topRef} className={styles.top}>
            {more ? (
              <span className={styles.olderSpinner} aria-label={t("messages.loadingOlder")} data-on={loadingOlder || undefined}>
                <span />
                <span />
                <span />
              </span>
            ) : (
              <div className={styles.beginning}>
                {!embedded && <ConvAvatar conv={conv} size={80} />}
                <p className={styles.beginName} dir="auto">
                  {title}
                </p>
                {conv.kind === "dm" && conv.other && (
                  <Link href={`/u/${conv.other.username}`} className={styles.beginLink} dir="ltr">
                    @{conv.other.username}
                  </Link>
                )}
                <p className={styles.beginText}>{conv.kind === "group" ? t("messages.beginningGroup", { name: title }) : t("messages.beginning", { name: title })}</p>
              </div>
            )}
          </div>
          {items.map((it) => {
            if (it.type === "day") return <DaySeparator key={it.key} iso={it.iso} locale={locale} />;
            if (it.type === "new")
              return (
                <div key={it.key} className={styles.newLine} data-new-line="">
                  <span>{t("messages.newMessages")}</span>
                </div>
              );
            if (it.type === "sys") return <SystemLine key={it.key} m={it.m} />;
            const m = it.m;
            return (
              <Message
                key={it.key}
                m={m}
                start={it.start}
                person={author(m)}
                seen={status?.id === m.id && status.seen ? status.text : null}
                readOnly={Boolean(conv.readOnly)}
                flash={flash === m.id}
                onReact={(key) => react(m, key)}
                onReply={() => startReply(m)}
                onCopy={() => copy(m)}
                onEdit={() => startEdit(m)}
                onDelete={() => setConfirm({ kind: "deleteMsg", m })}
                onReport={() => reportMessage(m)}
                onRetry={() => retry(m.cid)}
                onJump={jumpTo}
                onImage={setLightbox}
                onHold={setHeld}
              />
            );
          })}
        </div>
      </div>

      <div className={styles.bottom}>
        <AnimatePresence>
          {!atBottom && (
            <motion.button
              type="button"
              className={styles.jump}
              onClick={() => {
                scrollToBottom(true);
                setNewCount(0);
              }}
              initial={{ opacity: 0, scale: 0.8, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 8 }}
              transition={spring.ios}
              aria-label={t("messages.jump")}
              title={t("messages.jump")}
            >
              <Icon name="arrowDown" size={20} />
              {newCount > 0 && <span className={styles.jumpCount}>{t("messages.jumpNew", { n: newCount > 99 ? "99+" : newCount })}</span>}
            </motion.button>
          )}
        </AnimatePresence>
        {conv.readOnly === "notFriends" && conv.other ? (
          <FriendBar other={conv.other} relation={conv.relation} onChange={relationChanged} />
        ) : conv.readOnly ? (
          <div className={styles.friendBar} role="status">
            <Icon name={conv.readOnly === "deleted" ? "person" : "block"} size={22} />
            <span className={styles.friendText}>{t(`messages.readOnly.${conv.readOnly}`, { name: conv.other?.displayName ?? "" })}</span>
            {conv.readOnly === "youBlocked" && (
              <Button variant="tonal" size="small" onClick={() => setConfirm({ kind: "unblock" })}>
                {t("messages.unblock")}
              </Button>
            )}
          </div>
        ) : (
          <Composer
            ref={composerRef}
            key={id}
            reply={reply}
            replyName={reply ? (reply.mine ? null : people[reply.by]?.displayName ?? t("messages.deletedAccount")) : null}
            onCancelReply={() => setReply(null)}
            editing={editing}
            onCancelEdit={() => setEditing(null)}
            onSend={send}
            onTyping={onTyping}
            placeholder={embedded ? t("together.chat.write") : t("chat.messageTo", { name: conv.kind === "dm" && conv.other ? `@${conv.other.username}` : title })}
          />
        )}
        <div className={styles.typing} aria-live="polite">
          {typingText && (
            <>
              <span className={styles.typingDots} aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
              <span dir="auto">{conv.kind === "dm" ? t("messages.typingOne", { name: title }) : typingText}</span>
            </>
          )}
        </div>
      </div>

      <ActionSheet
        m={held}
        readOnly={Boolean(conv.readOnly)}
        onClose={() => setHeld(null)}
        onReact={react}
        onReply={startReply}
        onCopy={copy}
        onEdit={startEdit}
        onDelete={(m) => setConfirm({ kind: "deleteMsg", m })}
        onReport={reportMessage}
      />
      <Confirm open={Boolean(confirm)} onClose={() => !busy && setConfirm(null)} title={confirmCopy.title} body={confirmCopy.body} confirm={confirmCopy.confirm} icon={confirmCopy.icon} tone={confirmCopy.tone} busy={busy} onConfirm={runConfirm} />
      <ReportDialog
        target={report}
        onClose={() => setReport(null)}
        url="/api/messages/report"
        reasons={REPORT_REASONS}
        payload={report ? (report.type === "user" ? { type: "user", username: report.username } : { type: "message", conversationId: id, id: report.id, ...report.copy }) : null}
        title={report?.type === "user" ? t("messages.report.titleUser", { name: report.name }) : t("messages.report.titleMessage")}
        reasonPrefix="messages.report"
      />
      {conv.kind === "group" && !embedded && <GroupDialog friends={inbox?.friends?.friends.map((f) => f.user) ?? []} open={groupOpen} onClose={() => setGroupOpen(false)} conv={conv} onChanged={() => {
            inbox?.refresh();
            pollNow.current();
          }} onLeave={() => setConfirm({ kind: "leave" })} />}
      <Lightbox image={lightbox} onClose={() => setLightbox(null)} />
    </div>
  );
}
