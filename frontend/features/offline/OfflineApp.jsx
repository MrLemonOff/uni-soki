"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { inApp } from "./native";
import { loadFor, VIEWS } from "./loaders";
import { itemPath, pathItem, readItem } from "./store";
import Library from "./Library";

const CourseLesson = dynamic(VIEWS.lesson, { ssr: false });
const SoloQuiz = dynamic(VIEWS.quiz, { ssr: false });
const LocalMessages = dynamic(VIEWS.messages, { ssr: false });
const Nearby = dynamic(VIEWS.nearby, { ssr: false });

function Prepare({ query }) {
  const kind = query.get("prepare");
  const tool = query.get("tool");

  useEffect(() => {
    if (window.top === window) return;
    let alive = true;
    const run = async () => {
      let ok = true;
      try {
        if (kind === "tool") await VIEWS[tool]?.();
        else await loadFor(kind, (query.get("decks") ?? "").split(",").filter(Boolean));
        await new Promise((resolve) => setTimeout(resolve, kind === "tool" ? 3500 : 1500));
        await document.fonts.ready;
      } catch {
        ok = false;
      }
      if (alive) window.parent.postMessage({ type: "soki-prepared", ok }, location.origin);
    };
    run();
    return () => {
      alive = false;
    };
  }, [kind, tool, query]);

  return <Library path="/offline" />;
}

function Saved({ id }) {
  const [item, setItem] = useState(undefined);

  useEffect(() => {
    readItem(id).then(setItem, () => setItem(null));
  }, [id]);

  if (item === undefined) return null;
  if (!item) return <Library path={itemPath(id)} missing />;
  const [kind] = id.split("/");
  if (kind === "lesson") return <CourseLesson view={item.view} />;
  return <SoloQuiz sources={item.sources} />;
}

export default function OfflineApp() {
  const [query, setQuery] = useState(null);

  const router = useRouter();

  useEffect(() => {
    if (inApp()) setQuery(new URLSearchParams(window.location.search));
    else router.replace("/");
  }, [router]);

  if (!query) return null;
  if (query.get("prepare")) return <Prepare query={query} />;
  const path = query.get("p") ?? "/offline";
  if (path === "/messages" || path.startsWith("/messages/")) return <LocalMessages key={path} id={path.split("/")[2] ?? null} />;
  if (path === "/nearby") return <Nearby />;
  const id = pathItem(path);
  return id ? <Saved key={id} id={id} /> : <Library path={path} />;
}
