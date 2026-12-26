"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import { deleteJSON, getJSON, patchJSON, postJSON } from "../../lib/api";
import { riseItem, spring, stagger } from "../../motion/springs";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import Icon from "../../components/Icon";
import IconButton from "../../components/IconButton";
import MoreMenu from "../../components/MoreMenu";
import TextField from "../../components/TextField";
import SokiMascot from "../../mascot/SokiMascot";
import Composer from "./Composer";
import LessonPanel from "./LessonPanel";
import { useModel } from "./useModel";
import { AssistantMessage, ConversationList, FailureRow, UserMessage } from "./parts";
import { LIMITS, readNdjson } from "./aiUtils";
import SendTo from "../embeds/SendTo";
import { studyText } from "../../lib/study";
import styles from "./SokiAi.module.css";

const CHIP_ICONS = ["lightbulb", "functions", "calendar", "help"];

function replaceUrl(path) {
  if (typeof window !== "undefined" && window.location.pathname + window.location.search !== path) window.history.replaceState(null, "", path);
}

export default function SokiAiScreen({ initial }) {
  const { t, rtl, lang } = useI18n();
  const toast = useToast();
  const [convs, setConvs] = useState(initial.conversations);
  const [activeId, setActiveId] = useState(initial.active?.conversation.id ?? null);
  const [messages, setMessages] = useState(initial.active?.messages ?? []);
  const [loading, setLoading] = useState(false);
  const [draftLesson, setDraftLesson] = useState(initial.active ? null : initial.lesson);
  const [status, setStatus] = useState(initial.status);
  const [stream, setStream] = useState(null);
  const [failure, setFailure] = useState(null);
  const [text, setText] = useState("");
  const [sheet, setSheet] = useState(false);
  const [renaming, setRenaming] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [atBottom, setAtBottom] = useState(true);
  const [sideOpen, setSideOpen] = useState(true);
  const [splitPref, setSplitPref] = useState(null);
  const [wide, setWide] = useState(false);
  const [share, setShare] = useState(null);
  const [viewed, setViewed] = useState(null);
  const [needKey, setNeedKey] = useState(false);
  const [model, setModel] = useModel();

  const abortRef = useRef(null);
  const streamText = useRef("");
  const frame = useRef(0);
  const fresh = useRef(new Set());
  const activeRef = useRef(activeId);
  const loadToken = useRef(0);
  const scroller = useRef(null);
  const stick = useRef(true);
  const composerRef = useRef(null);

  activeRef.current = activeId;

  const activeConv = convs.find((c) => c.id === activeId) ?? null;
  const attached = activeId ? activeConv?.lesson ?? null : draftLesson;
  const lesson = viewed ?? attached;
  const lastLesson = useRef(null);
  if (lesson) lastLesson.current = lesson;
  const shownLesson = lesson ?? lastLesson.current;
  const split = Boolean(lesson) && (splitPref ?? wide);
  const sideShown = sideOpen && !split;
  const streaming = Boolean(stream);
  const streamingHere = stream && stream.convId === activeId;
  const atCap = !activeId && convs.length >= LIMITS.conversations;
  const picked = status.models?.find((m) => m.id === model);
  const canSend = status.available && Boolean(picked?.available) && status.dailyLeft > 0;

  useEffect(() => {
    if (initial.active) replaceUrl(`/soki-ai?c=${initial.active.conversation.id}`);
    else if (!initial.lesson) replaceUrl("/soki-ai");
  }, [initial]);

  useEffect(() => () => abortRef.current?.abort(), []);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 900px)");
    const sync = () => setWide(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    setSplitPref(null);
  }, [attached?.ref]);

  useEffect(() => {
    setViewed(null);
  }, [activeId]);

  useEffect(() => {
    try {
      if (localStorage.getItem("soki_ai_side") === "closed") setSideOpen(false);
    } catch {}
  }, []);

  const toggleSide = () => {
    setSideOpen((open) => {
      try {
        localStorage.setItem("soki_ai_side", open ? "closed" : "open");
      } catch {}
      return !open;
    });
  };

  const refreshStatus = useCallback(async () => {
    const res = await getJSON("/api/ai/status");
    if (res.ok) setStatus({ available: res.available, on: res.on, models: res.models, dailyLeft: res.dailyLeft, dailyLimit: res.dailyLimit, dailyUsed: res.dailyUsed, resetAt: res.resetAt, tokens: res.tokens });
  }, []);

  const upsertConv = useCallback((conv) => {
    if (!conv) return;
    setConvs((list) => [conv, ...list.filter((c) => c.id !== conv.id)].sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1)));
  }, []);

  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    const near = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    stick.current = near;
    setAtBottom(near);
  };

  const toBottom = (smooth) => {
    const el = scroller.current;
    if (!el) return;
    stick.current = true;
    setAtBottom(true);
    el.scrollTo({ top: el.scrollHeight, behavior: smooth ? "smooth" : "auto" });
  };

  useLayoutEffect(() => {
    const el = scroller.current;
    if (el && stick.current) el.scrollTop = el.scrollHeight;
  }, [messages, stream, failure, loading]);

  const selectConversation = async (id) => {
    setSheet(false);
    if (id === activeId) return;
    const token = ++loadToken.current;
    setActiveId(id);
    setFailure(null);
    setLoading(true);
    setMessages([]);
    setDraftLesson(null);
    stick.current = true;
    replaceUrl(`/soki-ai?c=${id}`);
    const res = await getJSON(`/api/ai/conversations/${id}`);
    if (token !== loadToken.current) return;
    setLoading(false);
    if (!res.ok) {
      toast(t("sokiAi.toasts.loadFailed"), { icon: "error" });
      if (res.status === 404) setConvs((list) => list.filter((c) => c.id !== id));
      setActiveId(null);
      replaceUrl("/soki-ai");
      return;
    }
    setMessages(res.messages);
    upsertConv(res.conversation);
  };

  const newChat = () => {
    setSheet(false);
    loadToken.current += 1;
    setActiveId(null);
    setMessages([]);
    setLoading(false);
    setFailure(null);
    setDraftLesson(null);
    replaceUrl("/soki-ai");
    requestAnimationFrame(() => composerRef.current?.focus());
  };

  const ensureConversation = async () => {
    if (activeId) return activeConv ?? { id: activeId };
    const res = await postJSON("/api/ai/conversations", draftLesson ? { lessonRef: draftLesson.ref } : {});
    if (!res.ok) {
      toast(t(res.message === "too_many" ? "sokiAi.toasts.tooMany" : "sokiAi.toasts.failed"), { icon: "error" });
      return null;
    }
    upsertConv(res.conversation);
    setActiveId(res.conversation.id);
    activeRef.current = res.conversation.id;
    setDraftLesson(null);
    replaceUrl(`/soki-ai?c=${res.conversation.id}`);
    return res.conversation;
  };

  const flushText = () => {
    frame.current = 0;
    setStream((s) => (s ? { ...s, text: streamText.current } : s));
  };

  const handleCode = (code) => {
    if (code === "no_key") {
      refreshStatus();
      toast(t("sokiAi.errors.noKey"), { icon: "lock" });
    } else if (code === "not_configured") setStatus((s) => ({ ...s, available: false }));
    else if (code === "daily_limit") setStatus((s) => ({ ...s, dailyLeft: 0 }));
    else if (code === "busy_user") toast(t("sokiAi.errors.busyUser"), { icon: "schedule" });
    else if (code === "too_long") toast(t("sokiAi.toasts.tooLong", { n: LIMITS.text }), { icon: "error" });
    else if (code === "not_found") toast(t("sokiAi.toasts.loadFailed"), { icon: "error" });
    else toast(t("sokiAi.toasts.failed"), { icon: "error" });
  };

  const runStream = async (convId, url, body, { optimistic = null, restore = null } = {}) => {
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    streamText.current = "";
    setFailure(null);
    setStream({ convId, text: "" });
    const here = () => activeRef.current === convId;
    let ended = false;
    let result = null;
    const pushMessage = (msg) => {
      if (msg && here()) setMessages((list) => [...list, msg]);
    };
    const fail = (code) => {
      if (restore) pushMessage(restore);
      if (here()) setFailure({ convId, code });
    };
    try {
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: ctrl.signal });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        result = { error: data.message ?? "failed" };
      } else {
        await readNdjson(res, (ev) => {
          if (ev.t === "start") {
            if (ev.message && optimistic && here()) {
              setMessages((list) => list.map((m) => (m.id === optimistic.id ? { ...ev.message, images: ev.message.images.map((img, i) => ({ ...img, url: optimistic.images[i]?.url ?? img.url })) } : m)));
            }
            upsertConv(ev.conversation);
          } else if (ev.t === "delta") {
            streamText.current += ev.text;
            if (!frame.current) frame.current = requestAnimationFrame(flushText);
          } else if (ev.t === "done") {
            ended = true;
            pushMessage(ev.message);
            upsertConv(ev.conversation);
            const shownAt = /\[\[open:(courses:([a-z0-9-]+):([a-z0-9-]+))\|([^\]]*)/.exec(ev.message?.text ?? "");
            if (shownAt && here()) {
              setViewed({ ref: shownAt[1], href: `/courses/${shownAt[2]}/${shownAt[3]}`, title: shownAt[4], lang: "fr" });
              setSplitPref(true);
            }
          } else if (ev.t === "error") {
            ended = true;
            upsertConv(ev.conversation);
            if (ev.code === "not_configured") setStatus((s) => ({ ...s, available: false }));
            if (ev.message) {
              pushMessage(ev.message);
              if (ev.code !== "aborted" && ev.message.stop !== "error" && here()) setFailure({ convId, code: ev.code });
            } else fail(ev.code);
          }
        });
        if (!ended) {
          if (ctrl.signal.aborted) throw Object.assign(new Error("aborted"), { name: "AbortError" });
          if (streamText.current.trim()) pushMessage({ id: `local-${Date.now()}`, role: "assistant", text: streamText.current, images: [], stop: "error" });
          else fail("network");
        }
      }
    } catch (err) {
      if (ctrl.signal.aborted || err?.name === "AbortError") {
        if (streamText.current.trim()) pushMessage({ id: `local-${Date.now()}`, role: "assistant", text: streamText.current, images: [], stop: "stopped" });
        else fail("aborted");
      } else if (streamText.current.trim()) pushMessage({ id: `local-${Date.now()}`, role: "assistant", text: streamText.current, images: [], stop: "error" });
      else fail("network");
    } finally {
      if (frame.current) cancelAnimationFrame(frame.current);
      frame.current = 0;
      abortRef.current = null;
      setStream(null);
      refreshStatus();
    }
    return result;
  };

  const submit = async (rawText) => {
    if (streaming || status.dailyLeft <= 0) return;
    const body = rawText.trim();
    if (!body) return;
    if (!canSend) {
      setText(rawText);
      setNeedKey(true);
      return;
    }
    if (body.length > LIMITS.text) return toast(t("sokiAi.toasts.tooLong", { n: LIMITS.text }), { icon: "error" });
    setText("");
    const conv = await ensureConversation();
    if (!conv) {
      setText(rawText);
      return;
    }
    const optimistic = { id: `tmp-${Date.now()}`, role: "user", text: body, images: [], createdAt: new Date().toISOString() };
    fresh.current.add(optimistic.id);
    setMessages((list) => [...list, optimistic]);
    stick.current = true;
    requestAnimationFrame(() => toBottom(true));
    const res = await runStream(conv.id, `/api/ai/conversations/${conv.id}/messages`, { text: body, model }, { optimistic });
    if (res?.error) {
      setMessages((list) => list.filter((m) => m.id !== optimistic.id));
      setFailure(null);
      setText((cur) => (cur ? cur : rawText));
      handleCode(res.error);
    }
  };

  const regenerate = async () => {
    if (streaming || !activeId || !canSend) return;
    const last = messages[messages.length - 1];
    const removed = last?.role === "assistant" ? last : null;
    if (removed) setMessages((list) => list.slice(0, -1));
    const res = await runStream(activeId, `/api/ai/conversations/${activeId}/regenerate`, { model }, { restore: removed });
    if (res?.error) {
      setFailure(null);
      if (removed) setMessages((list) => [...list, removed]);
      handleCode(res.error);
    }
  };

  const stop = () => abortRef.current?.abort();

  const sharing = async () => {
    const res = await postJSON("/api/ai/share", { id: activeId });
    if (!res.ok) return toast(t("sokiAi.toasts.failed"), { icon: "error" });
    setShare(`${window.location.origin}${res.url}`);
  };

  const removeLesson = async () => {
    if (viewed) return setViewed(null);
    if (!activeId) return setDraftLesson(null);
    const res = await patchJSON(`/api/ai/conversations/${activeId}`, { lessonRef: null });
    if (!res.ok) return toast(t("sokiAi.toasts.failed"), { icon: "error" });
    upsertConv(res.conversation);
  };

  const confirmDelete = async () => {
    const conv = deleting;
    if (!conv) return;
    const res = await deleteJSON(`/api/ai/conversations/${conv.id}`);
    setDeleting(null);
    if (!res.ok && res.status !== 404) return toast(t("sokiAi.toasts.failed"), { icon: "error" });
    if (stream?.convId === conv.id) stop();
    setConvs((list) => list.filter((c) => c.id !== conv.id));
    if (conv.id === activeId) newChat();
    toast(t("sokiAi.toasts.deleted"), { icon: "delete" });
  };

  const onRenamed = (conv) => {
    upsertConv(conv);
    setRenaming(null);
    toast(t("sokiAi.toasts.renamed"), { icon: "edit" });
  };

  useEffect(() => {
    if (!sheet) return;
    const onKey = (e) => e.key === "Escape" && setSheet(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [sheet]);

  const canCompose = status.on && status.dailyLeft > 0 && !atCap;
  const lastMessage = messages[messages.length - 1];
  const showFailure = !streamingHere && failure && failure.convId === activeId && (!lastMessage || lastMessage.role === "user");
  const pendingUser = !streamingHere && !loading && lastMessage?.role === "user" && !showFailure;
  const empty = !loading && messages.length === 0 && !streamingHere;
  const canAct = !streaming && canSend;
  const trackName = studyText(t, initial.study);
  const chips = useMemo(() => {
    const list = t("sokiAi.chips.general");
    return Array.isArray(list) ? list : [];
  }, [t]);

  const wasEmpty = useRef(empty);
  useEffect(() => {
    if (wasEmpty.current && !empty && !loading) requestAnimationFrame(() => composerRef.current?.focus());
    wasEmpty.current = empty;
  }, [empty, loading]);

  const list = (
    <ConversationList
      convs={convs}
      activeId={activeId}
      onSelect={selectConversation}
      onNew={newChat}
      onRename={(c) => setRenaming(c)}
      onDelete={(c) => setDeleting(c)}
      busyId={stream?.convId ?? null}
    />
  );

  const composerBlock = (
    <AnimatePresence mode="wait" initial={false}>
      {!status.on ? (
        <StateCard key="ready" icon="hourglass" title={t("sokiAi.readyTitle")} body={t("sokiAi.readyBody")} />
      ) : status.dailyLeft <= 0 ? (
        <StateCard key="limit" icon="schedule" title={t("sokiAi.limitTitle")} body={t("sokiAi.limitBody", { n: status.dailyLimit })} />
      ) : atCap ? (
        <StateCard key="cap" icon="folder" title={t("sokiAi.capTitle")} body={t("sokiAi.capBody", { n: LIMITS.conversations })} />
      ) : (
        <motion.div key="composer" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={spring.ios}>
          {needKey && !picked?.available && (
            <div role="alert" style={{ marginBottom: 8, textAlign: "start" }}>
              <StateCard icon="lock" title={t("sokiAi.noModelTitle")} body={t("sokiAi.noModelBody")} href="/settings#ai-models" action={t("sokiAi.openSettings")} />
            </div>
          )}
          <Composer
            ref={composerRef}
            value={text}
            onChange={setText}
            onSend={() => submit(text)}
            onStop={stop}
            streaming={streaming && streamingHere}
            sendBlocked={streaming && !streamingHere}
            model={model}
            onModel={setModel}
            models={status.models}
            usage={status.available ? { used: status.dailyUsed ?? status.dailyLimit - status.dailyLeft, left: status.dailyLeft, total: status.dailyLimit, resetAt: status.resetAt, tokens: status.tokens } : null}
            onRefresh={refreshStatus}
            quick={!empty}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );

  const disclaimer = (
    <p className={styles.disclaimer}>
      {t("sokiAi.disclaimer")}
      {status.available && status.dailyLeft > 0 && status.dailyLeft <= LIMITS.showLeftAt && <span className={styles.left}>{t("sokiAi.leftToday", { n: status.dailyLeft })}</span>}
    </p>
  );

  return (
    <div className={styles.app} data-side={sideShown ? "open" : "closed"} data-split={split ? "" : undefined}>
      <aside className={styles.side} aria-label={t("sokiAi.history")} inert={!sideShown || undefined}>
        <header className={styles.sideHead}>
          <IconButton icon="sidebar" label={t("sokiAi.hideHistory")} onClick={toggleSide} />
        </header>
        <div className={styles.sideScroll}>{list}</div>
      </aside>

      <section className={styles.pane}>
        <header className={styles.paneHead}>
          {!sideShown && <IconButton icon="sidebar" label={t("sokiAi.showHistory")} onClick={split ? () => setSheet(true) : toggleSide} className={styles.desktopOnly} />}
          <IconButton icon="history" label={t("sokiAi.history")} onClick={() => setSheet(true)} className={styles.mobileOnly} />
          <div className={styles.paneTitle}>
            <span className={`title-medium ${styles.paneTitleText}`} dir="auto">
              {activeConv ? activeConv.title || t("sokiAi.untitled") : t("sokiAi.title")}
            </span>
            {lesson?.href && (
              <Link href={lesson.href} className={styles.paneLesson} lang={lesson.lang} dir="auto">
                <Icon name="book" size={14} />
                <span>{lesson.title}</span>
              </Link>
            )}
          </div>
          {activeConv && (
            <MoreMenu
              label={t("sokiAi.chatOptions")}
              items={[
                ...(messages.length && !streaming ? [{ icon: "share", label: t("sokiAi.window.share"), onSelect: sharing }] : []),
                { icon: "edit", label: t("sokiAi.rename"), onSelect: () => setRenaming(activeConv) },
                { icon: "delete", label: t("sokiAi.delete"), onSelect: () => setDeleting(activeConv), danger: true },
              ]}
            />
          )}
          {lesson && <IconButton icon="splitView" label={t(split ? "sokiAi.hideLesson" : "sokiAi.showLesson")} onClick={() => setSplitPref(!split)} />}
          {lesson && !streaming && <IconButton icon="close" label={t("sokiAi.removeLesson")} onClick={removeLesson} />}
          <IconButton icon="editNote" label={t("sokiAi.newChat")} onClick={newChat} className={styles.mobileOnly} />
        </header>

        <div className={styles.scroller} ref={scroller} onScroll={onScroll}>
          <div className={styles.thread}>
            {loading && (
              <div className={styles.skeletons} aria-busy="true" aria-label={t("sokiAi.loading")}>
                <span className={styles.skelUser} />
                <span className={styles.skelLine} />
                <span className={styles.skelLine} data-short="" />
                <span className={styles.skelUser} />
                <span className={styles.skelLine} />
              </div>
            )}

            {empty && (
              <motion.div className={styles.empty} initial="initial" animate="animate" variants={stagger(0.06, 0.02)} key={activeId ?? "new"}>
                <motion.div variants={riseItem}>
                  <SokiMascot variant="full" className={styles.emptyMascot} />
                </motion.div>
                <motion.h2 variants={riseItem} className={`headline-small ${styles.emptyTitle}`}>
                  {lesson ? t("sokiAi.emptyLessonTitle") : t("sokiAi.emptyTitle")}
                </motion.h2>
                <motion.p variants={riseItem} className={`body-medium muted ${styles.emptySub}`}>
                  {lesson ? t("sokiAi.emptyLessonSub") : t("sokiAi.emptySub", { track: trackName })}
                </motion.p>
                <motion.div variants={riseItem} className={styles.emptyComposer}>
                  {composerBlock}
                  {disclaimer}
                </motion.div>
                <motion.div variants={riseItem} className={styles.chips}>
                  {[...(lesson ? t("sokiAi.lessonChips") : chips)].map?.((chip, i) => (
                    <button key={i} type="button" className={styles.chip} title={chip.sub} disabled={!canCompose || streaming} onClick={() => submit(chip.prompt)}>
                      <span className={styles.chipIcon}>
                        <Icon name={CHIP_ICONS[i % CHIP_ICONS.length]} size={18} />
                      </span>
                      <span className={styles.chipText}>
                        <span className={styles.chipTitle}>{chip.title}</span>
                        <span className={styles.chipSub}>{chip.sub}</span>
                      </span>
                    </button>
                  ))}
                </motion.div>
              </motion.div>
            )}

            {!loading &&
              messages.map((m, i) =>
                m.role === "user" ? (
                  <UserMessage key={m.id} message={m} animate={fresh.current.has(m.id)} />
                ) : (
                  <AssistantMessage key={m.id} message={m} animate={false} isLast={i === messages.length - 1} canAct={canAct} onRegenerate={regenerate} onContinue={() => submit(t("sokiAi.continuePrompt"))} />
                ),
              )}

            {streamingHere && <AssistantMessage key="stream" message={{ id: "stream", role: "assistant", text: stream.text }} streaming animate />}

            {showFailure && <FailureRow code={failure.code} onRetry={regenerate} canRetry={canAct && failure.code !== "not_configured"} />}
            {pendingUser && <FailureRow code="pending" onRetry={regenerate} canRetry={canAct} />}
          </div>
        </div>

        {!empty && (
          <div className={styles.dock}>
            <AnimatePresence>
              {!atBottom && (
                <motion.button type="button" className={styles.jump} onClick={() => toBottom(true)} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={spring.ios} aria-label={t("sokiAi.jump")} title={t("sokiAi.jump")}>
                  <Icon name="arrowDown" size={20} />
                </motion.button>
              )}
            </AnimatePresence>
            {composerBlock}
            {disclaimer}
          </div>
        )}

      </section>

      {shownLesson && <LessonPanel lesson={shownLesson} open={split} onClose={() => setSplitPref(false)} />}

      <AnimatePresence>
        {sheet && (
          <motion.div className={styles.sheetScrim} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onPointerDown={(e) => e.target === e.currentTarget && setSheet(false)}>
            <motion.aside className={styles.sheet} role="dialog" aria-modal="true" aria-label={t("sokiAi.history")} initial={{ x: rtl ? "100%" : "-100%" }} animate={{ x: 0 }} exit={{ x: rtl ? "100%" : "-100%" }} transition={spring.ios}>
              <header className={styles.sheetHead}>
                <span className={`title-large ${styles.sheetTitle}`}>{t("sokiAi.history")}</span>
                <IconButton icon="close" label={t("sokiAi.close")} onClick={() => setSheet(false)} />
              </header>
              <div className={styles.sideScroll}>{list}</div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <SendTo open={Boolean(share)} onClose={() => setShare(null)} url={share} title={t("sokiAi.window.share")} />
      <RenameDialog conv={renaming} onClose={() => setRenaming(null)} onDone={onRenamed} />
      <Dialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        icon="delete"
        title={t("sokiAi.deleteTitle")}
        actions={
          <>
            <Button variant="text" onClick={() => setDeleting(null)}>
              {t("common.cancel")}
            </Button>
            <Button variant="danger" size="small" onClick={confirmDelete}>
              {t("sokiAi.delete")}
            </Button>
          </>
        }
      >
        <p className="body-medium muted" style={{ margin: 0, textAlign: "center" }}>
          {t("sokiAi.deleteBody")}
        </p>
      </Dialog>
    </div>
  );
}

function StateCard({ icon, title, body, href, action }) {
  return (
    <motion.div className={styles.stateCard} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={spring.ios} role="status">
      <span className={styles.stateIcon}>
        <Icon name={icon} size={22} />
      </span>
      <span className={styles.stateText}>
        <span className="title-small">{title}</span>
        <span className="body-medium muted">{body}</span>
        {href && (
          <Link href={href} className={styles.stateLink}>
            {action}
          </Link>
        )}
      </span>
    </motion.div>
  );
}

function RenameDialog({ conv, onClose, onDone }) {
  const { t } = useI18n();
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (conv) {
      setValue(conv.title || "");
      setError(null);
      setBusy(false);
    }
  }, [conv]);

  const save = async (e) => {
    e.preventDefault();
    if (!value.trim()) return setError(t("sokiAi.renameEmpty"));
    setBusy(true);
    const res = await patchJSON(`/api/ai/conversations/${conv.id}`, { title: value });
    setBusy(false);
    if (!res.ok) return setError(t("sokiAi.toasts.failed"));
    onDone(res.conversation);
  };

  return (
    <Dialog
      open={Boolean(conv)}
      onClose={onClose}
      icon="edit"
      title={t("sokiAi.renameTitle")}
      actions={
        <>
          <Button type="button" variant="text" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" form="ai-rename" size="small" loading={busy}>
            {t("sokiAi.save")}
          </Button>
        </>
      }
    >
      <form id="ai-rename" onSubmit={save} noValidate>
        <TextField label={t("sokiAi.renameLabel")} value={value} onChange={(e) => setValue(e.target.value)} maxLength={80} error={error} autoFocus dir="auto" />
      </form>
    </Dialog>
  );
}
