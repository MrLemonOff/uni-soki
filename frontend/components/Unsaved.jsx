"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "../i18n/I18nProvider";
import Button from "./Button";
import Dialog from "./Dialog";

const sources = new Set();
const watchers = new Set();
let prompt = null;
let trap = null;

const dirtyOnes = () => [...sources].map((ref) => ref.current).filter((s) => s.dirty);
const changed = () => watchers.forEach((watch) => watch());

export async function confirmLeave(go) {
  const open = dirtyOnes();
  if (!open.length || !prompt) return go();
  const saved = await Promise.all(open.map(async (s) => Boolean(s.flush) && (await s.flush().catch(() => false))));
  if (saved.every(Boolean)) return go();
  prompt(go);
}

export function useUnsaved(dirty, flush) {
  const ref = useRef({ dirty: false });
  useEffect(() => {
    const before = ref.current.dirty;
    ref.current = { dirty: Boolean(dirty), flush };
    if (before !== ref.current.dirty) changed();
  });
  useEffect(() => {
    sources.add(ref);
    return () => {
      sources.delete(ref);
      changed();
    };
  }, []);
}

export function useGuardedClose(dirty, close) {
  useUnsaved(dirty);
  return useCallback(() => {
    if (dirty && prompt) prompt(close);
    else close();
  }, [dirty, close]);
}

function arm() {
  if (trap || !dirtyOnes().length) return;
  history.pushState(history.state, "", location.href);
  trap = location.href;
}

export default function UnsavedGuard() {
  const { t } = useI18n();
  const router = useRouter();
  const [pending, setPending] = useState(null);

  useEffect(() => {
    prompt = (go) => setPending({ go });
    watchers.add(arm);
    const unload = (e) => {
      if (dirtyOnes().length) e.preventDefault();
    };
    const click = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      const link = e.target.closest?.("a[href]");
      if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || url.pathname + url.search === location.pathname + location.search) return;
      const trapped = trap === location.href;
      if (!trapped && !dirtyOnes().length) return;
      e.preventDefault();
      e.stopPropagation();
      confirmLeave(() => {
        const replace = trap === location.href;
        trap = null;
        router[replace ? "replace" : "push"](url.pathname + url.search + url.hash);
      });
    };
    const pop = () => {
      if (!trap) return;
      const left = trap === location.href;
      trap = null;
      if (!left) return;
      if (!dirtyOnes().length) return history.back();
      arm();
      confirmLeave(() => {
        trap = null;
        history.go(-2);
      });
    };
    window.addEventListener("beforeunload", unload);
    window.addEventListener("popstate", pop);
    document.addEventListener("click", click, true);
    return () => {
      prompt = null;
      watchers.delete(arm);
      window.removeEventListener("beforeunload", unload);
      window.removeEventListener("popstate", pop);
      document.removeEventListener("click", click, true);
    };
  }, [router]);

  const stay = () => setPending(null);
  const leave = () => {
    const { go } = pending;
    setPending(null);
    sources.forEach((ref) => (ref.current = { dirty: false }));
    go();
  };

  return (
    <Dialog
      open={Boolean(pending)}
      onClose={stay}
      icon="warning"
      title={t("unsaved.title")}
      actions={
        <>
          <Button type="button" variant="text" onClick={stay}>
            {t("unsaved.stay")}
          </Button>
          <Button type="button" size="small" onClick={leave}>
            {t("unsaved.leave")}
          </Button>
        </>
      }
    >
      <p>{t("unsaved.body")}</p>
    </Dialog>
  );
}
