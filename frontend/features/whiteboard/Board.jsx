"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Excalidraw, MainMenu, exportToBlob, reconcileElements } from "@excalidraw/excalidraw";
import "@excalidraw/excalidraw/index.css";
import { useI18n } from "../../i18n/I18nProvider";
import Icon from "../../components/Icon";
import InviteDialog from "./InviteDialog";
import TutorPanel from "./tutor/TutorPanel";
import tutor from "./tutor/Tutor.module.css";
import { getJSON } from "../../lib/api";
import { confirmLeave, useUnsaved } from "../../components/Unsaved";
import styles from "./Whiteboard.module.css";

if (typeof window !== "undefined") window.EXCALIDRAW_ASSET_PATH = "/excalidraw/";

const LANG = { ar: "ar-SA", fr: "fr-FR", en: "en" };
const SAVE_DELAY = 800;
const KEEP_DELETED = 24 * 60 * 60 * 1000;

function signature(elements, appState, files) {
  let v = 0;
  for (const el of elements) v += el.version;
  return `${elements.length}:${v}:${Object.keys(files).length}:${appState.viewBackgroundColor}:${appState.theme}`;
}

function blobToDataUrl(blob) {
  return new Promise((resolve) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => resolve(undefined);
    r.readAsDataURL(blob);
  });
}

export default function Board({ board, scene }) {
  const { lang, t } = useI18n();
  const router = useRouter();
  const [status, setStatus] = useState("saved");
  const timer = useRef(0);
  const latest = useRef(null);
  const lastSig = useRef(null);
  const saving = useRef(false);
  const apiRef = useRef(null);
  const stamp = useRef(board.updatedAt);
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

  const save = useCallback(async () => {
    const snap = latest.current;
    if (!snap || saving.current) return;
    if (snap.sig === lastSig.current) return setStatus("saved");
    saving.current = true;
    setStatus("saving");
    const live = snap.elements.filter((el) => !el.isDeleted);
    const kept = snap.elements.filter((el) => !el.isDeleted || Date.now() - (el.updated ?? 0) < KEEP_DELETED);
    const used = new Set(live.map((el) => el.fileId).filter(Boolean));
    const files = Object.fromEntries(Object.entries(snap.files).filter(([id]) => used.has(id)));
    let preview = null;
    if (live.length) {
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
        lastSig.current = snap.sig;
        if (data.board?.updatedAt) stamp.current = data.board.updatedAt;
        setStatus(latest.current?.sig === snap.sig ? "saved" : "saving");
      } else setStatus(data.errors?.board === "too_big" ? "tooBig" : "error");
    } catch {
      setStatus("error");
    }
    saving.current = false;
    if (latest.current && latest.current.sig !== lastSig.current) {
      clearTimeout(timer.current);
      timer.current = setTimeout(save, SAVE_DELAY);
    }
  }, [board.id]);

  useEffect(() => {
    const flush = () => {
      clearTimeout(timer.current);
      save();
    };
    const onHide = () => document.visibilityState === "hidden" && flush();
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", flush);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [save]);

  useEffect(() => {
    if (status !== "error") return;
    const id = setTimeout(save, 4000);
    return () => clearTimeout(id);
  }, [status, save]);

  function handleChange(elements, appState, files) {
    const sig = signature(elements, appState, files);
    if (lastSig.current === null) {
      lastSig.current = sig;
      return;
    }
    latest.current = { elements, appState, files, sig };
    if (sig === lastSig.current) return;
    setStatus("saving");
    clearTimeout(timer.current);
    timer.current = setTimeout(save, SAVE_DELAY);
  }

  useEffect(() => {
    const id = setInterval(async () => {
      if (document.visibilityState !== "visible" || saving.current) return;
      const res = await fetch(`/api/boards/${board.id}?since=${encodeURIComponent(stamp.current)}`).then((r) => r.json()).catch(() => null);
      const api = apiRef.current;
      if (!res?.ok || res.unchanged || !api) return;
      if (latest.current && latest.current.sig !== lastSig.current) return;
      stamp.current = res.board.updatedAt;
      const merged = reconcileElements(api.getSceneElementsIncludingDeleted(), res.scene.elements ?? [], api.getAppState());
      api.updateScene({ elements: merged, captureUpdate: "NEVER" });
      if (res.scene.files && Object.keys(res.scene.files).length) api.addFiles(Object.values(res.scene.files));
      lastSig.current = signature(merged, api.getAppState(), api.getFiles());
    }, 3000);
    return () => clearInterval(id);
  }, [board.id]);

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
    await save();
    return !latest.current || latest.current.sig === lastSig.current;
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
      langCode={LANG[lang] ?? "en"}
      name={board.name}
      viewModeEnabled={!canEdit}
      UIOptions={{ canvasActions: { toggleTheme: true } }}
      renderTopRightUI={() => (
        <div className={styles.topRight}>
          <span className={styles.status} data-state={status} title={statusText} role="status">
            {status === "saving" ? <span className={styles.dot} aria-hidden="true" /> : <Icon name={status === "saved" ? "cloudDone" : "error"} size={16} />}
            <span className={styles.statusText}>{statusText}</span>
          </span>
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
