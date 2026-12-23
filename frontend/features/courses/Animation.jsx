"use client";

import { useEffect, useRef } from "react";
import "katex/dist/katex.min.css";
import "./deck/deck.css";
import { createDeck } from "./deck/engine";
import { DECKS } from "./decks/index";

export default function Animation({ id, lang, dir, onWatched, lesson }) {
  const host = useRef(null);
  const done = useRef(onWatched);

  useEffect(() => {
    done.current = onWatched;
  }, [onWatched]);

  useEffect(() => {
    const load = id === "auto" ? () => import("./decks/auto") : DECKS[id];
    if (!load || !host.current) return undefined;
    let deck = null;
    let alive = true;
    load().then((mod) => {
      if (!alive || !host.current) return;
      const { slides, labels } = mod.buildDeck(lang, lesson);
      deck = createDeck(host.current, slides, { dir, labels, onEnd: () => done.current?.() });
    });
    return () => {
      alive = false;
      deck?.destroy();
      if (host.current) host.current.innerHTML = "";
    };
  }, [id, lang, dir, lesson]);

  return <div ref={host} className="sdeck-host" lang={lang} />;
}
