"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Inline } from "../../courses/Inline";
import { langOf } from "./store";
import styles from "./Ide.module.css";

const HOME = "C:\\Soki>";
const KEEP = 400;

export const commandOf = (name) => {
  const lang = langOf(name ?? "");
  if (lang === "py") return `python ${name}`;
  if (lang === "c") return `gcc ${name} -o ${name.replace(/\.c$/i, "")} && ${name.replace(/\.c$/i, "")}`;
  return `algo ${name}`;
};

export default function Console({ tx, state, files, onRun, onFeed, onEnd, onStop, onLine, onAsk, log, setLog }) {
  const { result, phase, name } = state;
  const [line, setLine] = useState("");
  const [past, setPast] = useState([]);
  const [at, setAt] = useState(-1);
  const box = useRef(null);
  const field = useRef(null);
  const shown = useRef(null);
  const writes = phase === "input" || phase === "idle" || phase === "done" || phase === "stopped";

  useLayoutEffect(() => {
    const el = box.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [result, phase, log, line]);

  useEffect(() => {
    if (phase !== "input") return;
    if (window.matchMedia("(pointer: coarse)").matches && document.activeElement?.tagName !== "TEXTAREA" && document.activeElement?.tagName !== "BUTTON" && document.activeElement !== document.body) return;
    field.current?.focus({ preventScroll: true });
  }, [phase, result]);

  const error = result?.error;
  const warnings = result?.warnings ?? [];
  const leak = phase === "done" && !error && langOf(name ?? "") === "c" && result?.leak > 0;
  const hint = (h) => (h ? tx.hints[h] ?? null : null);

  const body = [];
  if (phase !== "idle" && name) body.push({ k: "cmd", s: commandOf(name) });
  for (const o of result?.out ?? []) body.push({ k: o.t === "in" ? "in" : "out", s: o.s });
  if (phase === "stopped") body.push({ k: "note", s: "^C\n" });
  if (error) body.push({ k: "bad", s: `${tx.errorAt.replace("{n}", error.line ?? "?")}\n${error.type}${error.message ? `: ${error.message}` : ""}\n`, error });
  for (const w of warnings) body.push({ k: "warn", s: `${tx.warningAt.replace("{n}", w.line)}: ${w.message}\n`, line: w.line, hint: w.hint });
  if (leak) body.push({ k: "warn", s: "", hint: "leak" });
  if (phase === "done" && !error && result?.exit) body.push({ k: "note", s: `${tx.exit.replace("{n}", result.exit)}\n` });
  shown.current = body;

  const keep = (extra = []) => setLog((l) => [...l, ...shown.current.map(({ error: e, ...x }) => (e ? { ...x, hint: e.hint } : x)), ...extra].slice(-KEEP));

  const say = (command, text, kind = "out") => {
    keep([{ k: "cmd", s: command }, ...(text ? [{ k: kind, s: `${text}\n` }] : [])]);
    onStop("clear");
  };

  const command = (raw) => {
    const typed = raw.trim();
    const [word = "", ...rest] = typed.split(/\s+/);
    const low = word.toLowerCase();
    if (!typed) return say("", "");
    if (["cls", "clear"].includes(low)) {
      setLog([]);
      onStop("clear");
      return undefined;
    }
    if (["dir", "ls"].includes(low)) return say(typed, files.map((f) => f.name).join("\n"));
    if (["type", "cat"].includes(low)) {
      const f = files.find((x) => x.name === rest[0]);
      return say(typed, f ? f.code.replace(/\n$/, "") : tx.noSuch.replace("{name}", rest[0] ?? ""), f ? "out" : "bad");
    }
    if (low === "help") return say(typed, tx.help);
    const want = ["python", "python3", "py", "gcc", "algo", "run", "."].includes(low) ? rest.find((x) => !x.startsWith("-")) : word.replace(/^\.[\\/]/, "").replace(/\.exe$/i, "");
    const target = want ? files.find((f) => f.name === want || f.name === `${want}.c` || f.name.replace(/\.\w+$/, "") === want) : low === "run" ? files.find((f) => f.name === name) : null;
    if (target && langOf(target.name)) return onRun(target.name);
    return say(typed, tx.unknown.replace("{name}", word), "bad");
  };

  const enter = () => {
    const text = line;
    if (text.trim()) setPast((p) => [text, ...p.filter((x) => x !== text)].slice(0, 40));
    setAt(-1);
    setLine("");
    if (phase === "input") onFeed(text);
    else command(text);
  };

  const keys = (e) => {
    if (e.key === "Enter" && !e.nativeEvent.isComposing) {
      e.preventDefault();
      enter();
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      const next = Math.max(-1, Math.min(past.length - 1, at + (e.key === "ArrowUp" ? 1 : -1)));
      e.preventDefault();
      setAt(next);
      setLine(next < 0 ? "" : past[next]);
    } else if (e.ctrlKey && e.key.toLowerCase() === "c" && phase === "input" && !window.getSelection()?.toString()) {
      e.preventDefault();
      onStop();
    } else if (e.ctrlKey && ["z", "d"].includes(e.key.toLowerCase()) && phase === "input") {
      e.preventDefault();
      onEnd();
    } else if (e.ctrlKey && e.key.toLowerCase() === "l") {
      e.preventDefault();
      setLog([]);
    }
  };

  const paste = (e) => {
    const text = e.clipboardData.getData("text/plain").replace(/\r/g, "");
    if (phase !== "input" || !text.includes("\n")) return;
    e.preventDefault();
    onFeed(`${line}${text.replace(/\n$/, "")}`);
    setLine("");
  };

  const row = (o, i, live) => {
    if (o.k === "cmd")
      return (
        <span key={i} data-k="cmd">
          {`${HOME} ${o.s}\n`}
        </span>
      );
    return (
      <span key={i} data-k={o.k}>
        {o.s}
        {(o.k === "bad" || o.k === "warn") && hint(o.error?.hint ?? o.hint) && (
          <span data-k="hint">
            <Inline text={hint(o.error?.hint ?? o.hint)} />
            {"\n"}
          </span>
        )}
        {live && o.error && (
          <span className={styles.termActions}>
            {o.error.line && (
              <button type="button" onClick={() => onLine(o.error.line)}>
                {tx.goLine}
              </button>
            )}
            {o.error.hint !== "internal" && (
              <button type="button" data-needs-net="" data-part="ai" onClick={() => onAsk(o.error)}>
                {tx.askSoki}
              </button>
            )}
          </span>
        )}
      </span>
    );
  };

  const text = body.at(-1)?.s ?? log.at(-1)?.s ?? "";
  const gap = phase !== "input" && body.some((x) => x.k === "out" || x.k === "in") && !/\n$/.test(text) ? "\n" : "";

  return (
    <div ref={box} className={styles.console} dir="ltr" onClick={() => !window.getSelection()?.toString() && field.current?.focus({ preventScroll: true })}>
      <div className={styles.term} aria-live="polite">
        {!log.length && phase === "idle" && <span data-k="note">{`${tx.banner}\n\n`}</span>}
        {log.map((o, i) => row(o, `l${i}`, false))}
        {body.map((o, i) => row(o, i, true))}
        {gap}
        {phase === "running" ? (
          <i className={styles.block} />
        ) : (
          writes && (
            <span className={styles.typed}>
              {phase !== "input" && <span data-k="cmd">{`${HOME} `}</span>}
              <input ref={field} value={line} size={1} style={{ width: `${line.length + 1}ch` }} onChange={(e) => setLine(e.target.value)} onKeyDown={keys} onPaste={paste} aria-label={tx.inputLabel} autoCapitalize="off" autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="enter" data-in={phase === "input" || undefined} />
            </span>
          )
        )}
      </div>
    </div>
  );
}

export const snapshot = (state, tx) => {
  const { result, phase, name } = state;
  if (phase === "idle" || !name) return [];
  const out = [{ k: "cmd", s: commandOf(name) }, ...(result?.out ?? []).map((o) => ({ k: o.t === "in" ? "in" : "out", s: o.s }))];
  if (out.length > 1 && !/\n$/.test(out.at(-1).s)) out.push({ k: "out", s: "\n" });
  if (result?.error) out.push({ k: "bad", s: `${tx.errorAt.replace("{n}", result.error.line ?? "?")}\n${result.error.type}${result.error.message ? `: ${result.error.message}` : ""}\n` });
  if (phase === "stopped" || phase === "input") out.push({ k: "note", s: "^C\n" });
  return out;
};
