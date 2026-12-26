"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Excalidraw, MainMenu, exportToBlob } from "@excalidraw/excalidraw";
import "@excalidraw/excalidraw/index.css";
import { useI18n } from "../../i18n/I18nProvider";
import Icon from "../../components/Icon";
import InviteDialog from "./InviteDialog";
import TutorPanel from "./tutor/TutorPanel";
import tutor from "./tutor/Tutor.module.css";
import { getJSON } from "../../lib/api";
import { confirmLeave, useUnsaved } from "../../components/Unsaved";
import Avatar from "../../components/Avatar";
import { colorOf } from "../../live/LiveCursors";
import { useLiveEvent } from "../../live/useLive";
import useBoardLive from "./useBoardLive";
import styles from "./Whiteboard.module.css";

if (typeof window !== "undefined") window.EXCALIDRAW_ASSET_PATH = "/excalidraw/";

const LANG = { ar: "ar-SA", fr: "fr-FR", en: "en" };
const SAVE_DELAY = 800;
const PREVIEW_EVERY = 25_000;
const KEEP_DELETED = 24 * 60 * 60 * 1000;

const settings = (appState, files) => `${Object.keys(files).length}:${appState.viewBackgroundColor}:${appState.theme}`;

function blobToDataUrl(blob) {
  return new Promise((resolve) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => resolve(undefined);
    r.readAsDataURL(blob);
  });
}

function SayButton({ onSay }) {
  const { t } = useI18n();
  const [text, setText] = useState(null);
  if (text === null)
    return (
      <button type="button" className={styles.sayBtn} onClick={() => setText("")} title={t("live.say")} aria-label={t("live.say")}>
        <Icon name="chat" size={18} />
      </button>
    );
  const send = (e) => {
    e.preventDefault();
    if (text.trim()) onSay(text.trim());
    setText(null);
  };
  return (
    <form className={styles.sayForm} onSubmit={send}>
      <input autoFocus dir="auto" value={text} maxLength={200} placeholder={t("live.sayHint")} aria-label={t("live.sayHint")} onChange={(e) => setText(e.target.value)} onBlur={() => !text.trim() && setText(null)} onKeyDown={(e) => { e.stopPropagation(); if (e.key === "Escape") setText(null); }} />
    </form>
  );
}

export default function Board({ board, scene }) {
  const { lang, t } = useI18n();
  const router = useRouter();
  const [status, setStatus] = useState("saved");
  const timer = useRef(0);
  const latest = useRef(null);
  const edits = useRef({ made: 0, saved: 0, look: null });
  const pictured = useRef(0);
  const saving = useRef(false);
  const apiRef = useRef(null);
  const [inviting, setInviting] = useState(false);
  const [api, setApi] = useState(null);
  const [tutorOn, setTutorOn] = useState(false);
  const [asking, setAsking] = useState(false);
  const [asked, setAsked] = useState(false);
  const canEdit = board.role !== "viewer";

  const initialData = useMemo(
    () => ({
      elements: scene.elements ?? [],
      files: scene.files ?? {},
      appState: {
        theme: board.theme,
        viewBackgroundColor: scene.background ?? "#ffffff",
        currentItemStrokeColor: "#1e1e1e",
        activeTool: { type: "freedraw", customType: null, locked: false, fromSelection: false, lastActiveTool: null },
      },
      scrollToContent: true,
    }),
    [board.theme, scene]
  );

  const boardLive = useBoardLive({ api, boardId: board.id, canEdit });

  useLiveEvent("board-role", (m) => m.d.id === board.id && window.location.reload());

  const save = useCallback(async (closing = false) => {
    const snap = latest.current;
    if (!snap || saving.current) return;
    const round = edits.current.made;
    if (round === edits.current.saved) return setStatus("saved");
    saving.current = true;
    setStatus("saving");
    const live = snap.elements.filter((el) => !el.isDeleted);
    const kept = snap.elements.filter((el) => !el.isDeleted || Date.now() - (el.updated ?? 0) < KEEP_DELETED);
    const used = new Set(live.map((el) => el.fileId).filter(Boolean));
    const files = Object.fromEntries(Object.entries(snap.files).filter(([id]) => used.has(id)));
    let preview = null;
    if (live.length && !closing && Date.now() - pictured.current < PREVIEW_EVERY) preview = undefined;
    else if (live.length) {
      pictured.current = Date.now();
      try {
        const blob = await exportToBlob({
          elements: live,
          files,
          appState: { ...snap.appState, exportBackground: true, exportWithDarkMode: snap.appState.theme === "dark" },
          maxWidthOrHeight: 480,
          mimeType: "image/png",
        });
        preview = await blobToDataUrl(blob);
      } catch {
        preview = undefined;
      }
    }
    try {
      const res = await fetch(`/api/boards/${board.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ elements: kept, files, background: snap.appState.viewBackgroundColor, theme: snap.appState.theme, preview }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        edits.current.saved = round;
        setStatus(edits.current.made === round ? "saved" : "saving");
      } else setStatus(data.errors?.board === "too_big" ? "tooBig" : "error");
    } catch {
      setStatus("error");
    }
    saving.current = false;
    if (edits.current.made !== edits.current.saved) {
      clearTimeout(timer.current);
      timer.current = setTimeout(() => save(), SAVE_DELAY);
    }
  }, [board.id]);

  const saveLast = useCallback(() => save(true), [save]);

  useEffect(() => {
    const flush = () => {
      clearTimeout(timer.current);
      saveLast();
    };
    const onHide = () => document.visibilityState === "hidden" && flush();
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", flush);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [saveLast]);

  useEffect(() => {
    if (status !== "error") return;
    const id = setTimeout(() => save(), 4000);
    return () => clearTimeout(id);
  }, [status, save]);

  function handleChange(elements, appState, files) {
    latest.current = { elements, appState, files };
    const moved = boardLive.local(elements);
    const look = settings(appState, files);
    const styled = edits.current.look !== null && edits.current.look !== look;
    edits.current.look = look;
    if (!canEdit || (!moved && !styled)) return;
    edits.current.made += 1;
    setStatus("saving");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => save(), SAVE_DELAY);
  }

  const onApi = useCallback((api) => {
    apiRef.current = api;
    setApi(api);
    if (!api) return;
    setTimeout(() => {
      const els = api.getSceneElements();
      if (els.length) api.scrollToContent(els, { fitToContent: true, animate: false });
    }, 120);
  }, []);

  useEffect(() => {
    if (!canEdit) return;
    getJSON("/api/ai/status").then((res) => res.ok && setTutorOn(res.on));
  }, [canEdit]);

  const stored = async () => {
    clearTimeout(timer.current);
    while (saving.current) await new Promise((done) => setTimeout(done, 100));
    await saveLast();
    return edits.current.made === edits.current.saved;
  };
  useUnsaved(canEdit && status !== "saved", stored);

  const goBack = () => confirmLeave(() => router.push("/whiteboard"));
  const leaveBoard = async () => {
    await stored();
    goBack();
  };

  const statusText = { saved: t("whiteboard.saved"), saving: t("whiteboard.saving"), error: t("whiteboard.saveError"), tooBig: t("whiteboard.tooBig") }[status];

  return (
    <>
    <div className={tutor.layout}>
    <div className={tutor.canvas}>
    <Excalidraw
      initialData={initialData}
      excalidrawAPI={onApi}
      onChange={handleChange}
      onPointerUpdate={boardLive.pointer}
      isCollaborating={boardLive.peers.length > 0}
      langCode={LANG[lang] ?? "en"}
      name={board.name}
      viewModeEnabled={!canEdit}
      UIOptions={{ canvasActions: { toggleTheme: true } }}
      renderTopRightUI={() => (
        <div className={styles.topRight} data-live={boardLive.peers.length || undefined}>
          <span className={styles.status} data-state={status} title={statusText} role="status">
            {status === "saving" ? <span className={styles.dot} aria-hidden="true" /> : <Icon name={status === "saved" ? "cloudDone" : "error"} size={16} />}
            <span className={styles.statusText}>{statusText}</span>
          </span>
          {boardLive.peers.length > 0 && (
            <span className={styles.mates}>
              {boardLive.peers.slice(0, 5).map((p) => (
                <button key={p.tab} type="button" style={{ "--c": colorOf(p) }} onClick={() => boardLive.goTo(p.tab)} title={t("live.goTo", { name: p.user.displayName })} aria-label={t("live.goTo", { name: p.user.displayName })}>
                  <Avatar avatar={p.user.avatar} name={p.user.displayName} size={30} />
                </button>
              ))}
              <SayButton onSay={boardLive.say} />
            </span>
          )}
          <button type="button" className={styles.backBtn} onClick={() => setInviting(true)}>
            <Icon name="personAdd" size={18} />
            <span>{t(board.role === "owner" ? "whiteboard.invite.button" : "whiteboard.invite.membersButton")}</span>
          </button>
          <button type="button" className={styles.backBtn} onClick={leaveBoard}>
            <Icon name="apps" size={18} />
            <span>{t("whiteboard.back")}</span>
          </button>
        </div>
      )}
    >
      <MainMenu>
        <MainMenu.Item onSelect={leaveBoard} icon={<Icon name="apps" size={16} />}>
          {t("whiteboard.back")}
        </MainMenu.Item>
        <MainMenu.Separator />
        <MainMenu.DefaultItems.LoadScene />
        <MainMenu.DefaultItems.SaveToActiveFile />
        <MainMenu.DefaultItems.Export />
        <MainMenu.DefaultItems.SaveAsImage />
        <MainMenu.DefaultItems.CommandPalette />
        <MainMenu.DefaultItems.SearchMenu />
        <MainMenu.DefaultItems.Help />
        <MainMenu.DefaultItems.ClearCanvas />
        <MainMenu.Separator />
        <MainMenu.DefaultItems.ToggleTheme />
        <MainMenu.DefaultItems.ChangeCanvasBackground />
      </MainMenu>
    </Excalidraw>
      {tutorOn && !asking && (
        <button type="button" className={tutor.fab} onClick={() => { setAsked(true); setAsking(true); }} aria-label={t("whiteboard.tutor.open")} title={t("whiteboard.tutor.open")}>
          <span className={tutor.cat} aria-hidden="true" />
        </button>
      )}
    </div>
    {asked && api && <TutorPanel api={api} boardId={board.id} hidden={!asking} onClose={() => setAsking(false)} />}
    </div>
    <InviteDialog open={inviting} onClose={() => setInviting(false)} boardId={board.id} onLeave={() => router.push("/whiteboard")} />
    </>
  );
}
