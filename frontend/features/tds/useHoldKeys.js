"use client";

import { useEffect, useRef, useState } from "react";

export const PLACES = [
  ["Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Digit9", "Digit0"],
  ["KeyQ", "KeyW", "KeyE", "KeyR", "KeyT", "KeyY", "KeyU", "KeyI", "KeyO", "KeyP"],
  ["KeyA", "KeyS", "KeyD", "KeyF", "KeyG", "KeyH", "KeyJ", "KeyK", "KeyL", "Semicolon"],
  ["KeyZ", "KeyX", "KeyC", "KeyV", "KeyB", "KeyN", "KeyM", "Comma", "Period", "Slash"],
];
const FALLBACK = Object.fromEntries(PLACES.flat().map((c) => [c, { Semicolon: ";", Comma: ",", Period: ".", Slash: "/" }[c] ?? c.slice(-1)]));
const HOLD = 220;

export default function useHoldKeys(onPlace, onTurn, enabled = true) {
  const [pc, setPc] = useState(false);
  const [held, setHeld] = useState(false);
  const [names, setNames] = useState(FALLBACK);
  const on = useRef(false);
  const calls = useRef({});
  calls.current = { onPlace, onTurn, enabled };

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return undefined;
    setPc(true);
    navigator.keyboard
      ?.getLayoutMap?.()
      .then((map) => setNames(Object.fromEntries(PLACES.flat().map((c) => [c, (map.get(c) ?? FALLBACK[c]).toUpperCase()]))))
      .catch(() => {});
    let timer = null;
    const set = (v) => {
      on.current = v;
      setHeld(v);
    };
    const quit = () => {
      clearTimeout(timer);
      timer = null;
      if (on.current) set(false);
    };
    const down = (e) => {
      if (e.key === "Shift") {
        if (!e.repeat && !timer && calls.current.enabled) timer = setTimeout(() => set(true), HOLD);
        if (on.current) e.preventDefault();
        return;
      }
      if (!on.current) {
        clearTimeout(timer);
        timer = null;
        return;
      }
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.code === "Tab") {
        e.preventDefault();
        e.stopPropagation();
        calls.current.onTurn();
        return;
      }
      const row = PLACES.findIndex((r) => r.includes(e.code));
      if (row < 0) return;
      e.preventDefault();
      e.stopPropagation();
      calls.current.onPlace(row, PLACES[row].indexOf(e.code));
    };
    const up = (e) => e.key === "Shift" && quit();
    window.addEventListener("keydown", down, true);
    window.addEventListener("keyup", up, true);
    window.addEventListener("blur", quit);
    return () => {
      quit();
      window.removeEventListener("keydown", down, true);
      window.removeEventListener("keyup", up, true);
      window.removeEventListener("blur", quit);
    };
  }, []);

  return { pc, held, nameOf: (row, col) => (pc ? names[PLACES[row]?.[col]] : null) };
}
