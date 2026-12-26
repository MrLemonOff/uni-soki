"use client";

import { forwardRef, useCallback, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from "react";
import { colorOf } from "../../../live/LiveCursors";
import { COMMENT, opens, paint, suggest, SYMBOLS } from "./words";
import styles from "./Ide.module.css";

const PAIRS = { "(": ")", "[": "]", "{": "}", '"': '"' };
const CLOSERS = new Set([")", "]", "}", '"']);

function place(area, text, from, to = from) {
  area.focus();
  area.setSelectionRange(from, to);
  if (!document.execCommand("insertText", false, text)) {
    area.setRangeText(text, from, to, "end");
    area.dispatchEvent(new Event("input", { bubbles: true }));
  }
}

const Editor = forwardRef(function Editor({ value, lang, size, marks, current, label, carets = null, onChange, onRun, onLine, onCaret }, ref) {
  const area = useRef(null);
  const scroll = useRef(null);
  const ruler = useRef(null);
  const [cell, setCell] = useState(size * 0.6);
  const [tips, setTips] = useState(null);
  const escaped = useRef(false);
  const held = useRef(null);
  const height = Math.round(size * 1.6);
  const lines = useMemo(() => value.split("\n"), [value]);
  const tokens = useMemo(() => paint(value, lang), [value, lang]);
  const cols = useMemo(() => lines.reduce((m, l) => Math.max(m, l.length), 0), [lines]);

  useLayoutEffect(() => {
    const read = () => ruler.current && setCell(ruler.current.getBoundingClientRect().width / 20 || size * 0.6);
    read();
    document.fonts?.ready.then(read);
  }, [size]);

  const show = useCallback(
    (line) => {
      const box = scroll.current;
      if (!box) return;
      const top = (line - 1) * height;
      if (top < box.scrollTop + height || top > box.scrollTop + box.clientHeight - height * 3) box.scrollTo({ top: Math.max(0, top - box.clientHeight / 3) });
    },
    [height],
  );

  useImperativeHandle(
    ref,
    () => ({
      focusLine(line) {
        const at = value.split("\n").slice(0, line - 1).join("\n").length + (line > 1 ? 1 : 0);
        show(line);
        area.current?.focus({ preventScroll: true });
        area.current?.setSelectionRange(at, at + (value.split("\n")[line - 1]?.length ?? 0));
      },
      type(text) {
        const a = area.current;
        if (a) place(a, text, a.selectionStart, a.selectionEnd);
      },
      hold(move) {
        const a = area.current;
        if (!a) return;
        const [s, n] = held.current ?? [a.selectionStart, a.selectionEnd];
        held.current = move ? [move(s), move(n)] : [s, n];
      },
      indent: () => tab(false),
      focus: () => area.current?.focus(),
    }),
  );

  useLayoutEffect(() => {
    const a = area.current;
    if (!held.current || !a) return;
    const [s, n] = held.current;
    held.current = null;
    if (document.activeElement === a) a.setSelectionRange(Math.min(s, value.length), Math.min(n, value.length));
  }, [value]);

  useLayoutEffect(() => {
    if (current) show(current);
  }, [current, show]);

  const caret = (a) => {
    const before = a.value.slice(0, a.selectionStart).split("\n");
    onCaret?.(before.length, before.at(-1).length + 1, a.selectionStart, a.selectionEnd);
    return { line: before.length, col: before.at(-1).length };
  };

  const input = (e) => {
    const a = e.target;
    onChange(a.value);
    const at = caret(a);
    const found = a.selectionStart === a.selectionEnd && e.nativeEvent.inputType?.startsWith("insert") ? suggest(lang, a.value, a.selectionStart) : null;
    setTips(found ? { ...found, ...at, pick: -1 } : null);
  };

  const accept = (item) => {
    const a = area.current;
    const from = a.selectionStart - tips.word.length;
    const at = item.text.indexOf("|");
    const text = item.text.replace("|", "");
    setTips(null);
    place(a, text, from, a.selectionStart);
    if (at >= 0) a.setSelectionRange(from + at, from + at);
    setTips(null);
  };

  const block = (change) => {
    const a = area.current;
    const from = a.value.lastIndexOf("\n", a.selectionStart - 1) + 1;
    const stop = a.selectionEnd > from && a.value[a.selectionEnd - 1] === "\n" ? a.selectionEnd - 1 : a.selectionEnd;
    const end = a.value.indexOf("\n", stop) < 0 ? a.value.length : a.value.indexOf("\n", stop);
    const old = a.value.slice(from, end);
    const next = change(old.split("\n")).join("\n");
    if (next === old) return;
    const single = a.selectionStart === a.selectionEnd;
    const pos = Math.max(from, a.selectionStart + next.length - old.length);
    place(a, next, from, end);
    if (single) a.setSelectionRange(pos, pos);
    else a.setSelectionRange(from, from + next.length);
  };

  const tab = (back) => {
    const a = area.current;
    if (!back && a.value.slice(a.selectionStart, a.selectionEnd).indexOf("\n") < 0) {
      const col = a.selectionStart - a.value.lastIndexOf("\n", a.selectionStart - 1) - 1;
      place(a, " ".repeat(4 - (col % 4)), a.selectionStart, a.selectionEnd);
    } else block((l) => l.map((x) => (back ? x.replace(/^ {1,4}/, "") : x && `    ${x}`)));
  };

  const keys = (e) => {
    const a = e.currentTarget;
    const { selectionStart: s, selectionEnd: n, value: v } = a;
    const mod = e.ctrlKey || e.metaKey;
    if (e.nativeEvent.isComposing) return;
    if (tips) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const k = tips.items.length;
        setTips({ ...tips, pick: (tips.pick + (e.key === "ArrowDown" ? 1 : tips.pick < 0 ? 0 : -1) + k) % k });
        return;
      }
      if ((e.key === "Tab" && !e.shiftKey) || (e.key === "Enter" && tips.pick >= 0 && !mod)) {
        e.preventDefault();
        accept(tips.items[Math.max(0, tips.pick)]);
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        setTips(null);
        return;
      }
    }
    if (mod && e.key === "Enter") {
      e.preventDefault();
      onRun?.(e.shiftKey);
      return;
    }
    if (mod && e.key.toLowerCase() === "s") {
      e.preventDefault();
      return;
    }
    if (mod && (e.key === "/" || e.key === ":") && COMMENT[lang]) {
      e.preventDefault();
      const c = COMMENT[lang];
      block((l) => {
        const all = l.every((x) => !x.trim() || x.trimStart().startsWith(c));
        return l.map((x) => (!x.trim() ? x : all ? x.replace(new RegExp(`^(\\s*)${c} ?`), "$1") : x.replace(/^(\s*)/, `$1${c} `)));
      });
      return;
    }
    if (e.key === "Escape") {
      escaped.current = true;
      return;
    }
    if (e.key === "Tab") {
      if (escaped.current) {
        escaped.current = false;
        return;
      }
      e.preventDefault();
      tab(e.shiftKey);
      return;
    }
    escaped.current = false;
    if (mod || e.altKey) return;
    if (e.key === "Enter") {
      e.preventDefault();
      const line = v.slice(v.lastIndexOf("\n", s - 1) + 1, s);
      const pad = /^ */.exec(line)[0];
      const deeper = opens(lang, line) ? "    " : "";
      const closes = lang === "c" && deeper && v[n] === "}";
      place(a, `\n${pad}${deeper}${closes ? `\n${pad}` : ""}`, s, n);
      if (closes) a.setSelectionRange(s + 1 + pad.length + 4, s + 1 + pad.length + 4);
      setTips(null);
      return;
    }
    if (e.key === "Backspace" && s === n && s) {
      const line = v.slice(v.lastIndexOf("\n", s - 1) + 1, s);
      if (PAIRS[v[s - 1]] && PAIRS[v[s - 1]] === v[s]) {
        e.preventDefault();
        place(a, "", s - 1, s + 1);
      } else if (line && !line.trim() && line.length % 4 === 0) {
        e.preventDefault();
        place(a, "", s - 4, s);
      }
      return;
    }
    if (CLOSERS.has(e.key) && s === n && v[s] === e.key) {
      e.preventDefault();
      a.setSelectionRange(s + 1, s + 1);
      return;
    }
    if (PAIRS[e.key] && (s !== n || !/[\p{L}\p{Nd}_"(\[{]/u.test(v[s] ?? "")) && !(e.key === '"' && /[\p{L}\p{Nd}_"\\]/u.test(v[s - 1] ?? "") && !/[frFR]/.test(v[s - 1] ?? ""))) {
      e.preventDefault();
      place(a, `${e.key}${v.slice(s, n)}${PAIRS[e.key]}`, s, n);
      a.setSelectionRange(s + 1, n + 1);
      setTips(null);
      return;
    }
    if (e.key === "}" && lang === "c" && s === n) {
      const from = v.lastIndexOf("\n", s - 1) + 1;
      const line = v.slice(from, s);
      if (line.length >= 4 && !line.trim()) {
        e.preventDefault();
        place(a, `${line.slice(4)}}`, from, s);
      }
    }
  };

  const paste = (e) => {
    const text = e.clipboardData.getData("text/plain");
    if (!/[\t\r\u00a0]/.test(text)) return;
    e.preventDefault();
    const a = e.currentTarget;
    place(a, text.replace(/\r\n?/g, "\n").replace(/\t/g, "    ").replace(/\u00a0/g, " "), a.selectionStart, a.selectionEnd);
  };

  const markOf = (n) => marks?.find((m) => m.line === n);

  return (
    <div className={styles.editor} dir="ltr">
      <div ref={scroll} className={styles.editorScroll} style={{ fontSize: size, lineHeight: `${height}px`, "--lh": `${height}px`, "--cw": `${cell}px` }}>
        <div className={styles.gutter} aria-hidden="true">
          {lines.map((_, i) => {
            const mark = markOf(i + 1);
            return (
              <span key={i} data-mark={mark?.kind} data-on={current === i + 1 || undefined} title={mark?.text} onClick={() => onLine?.(i + 1)}>
                {i + 1}
              </span>
            );
          })}
        </div>
        <div className={styles.sheet} style={{ height: lines.length * height + height * 4, minWidth: (cols + 4) * cell }}>
          {marks?.map((m) => m.line && <span key={`${m.kind}${m.line}`} className={styles.lineMark} data-mark={m.kind} style={{ top: (m.line - 1) * height }} />)}
          {current && <span className={styles.lineMark} data-mark="current" style={{ top: (current - 1) * height }} />}
          <pre className={styles.paint} aria-hidden="true">
            {tokens.map(([kind, text], i) => (kind ? <span key={i} data-t={kind}>{text}</span> : text))}
            {"\n"}
          </pre>
          {carets?.map(({ tab: id, peer, at }) => {
            const before = value.slice(0, at).split("\n");
            return (
              <span key={id} className={styles.mate} style={{ "--c": colorOf(peer), top: (before.length - 1) * height, left: before.at(-1).length * cell, height }}>
                <b>{peer.user.displayName}</b>
              </span>
            );
          })}
          <textarea
            ref={area}
            className={styles.area}
            value={value}
            onChange={input}
            onKeyDown={keys}
            onPaste={paste}
            onSelect={(e) => caret(e.currentTarget)}
            onBlur={() => setTips(null)}
            onPointerDown={() => setTips(null)}
            aria-label={label}
            wrap="off"
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            data-gramm="false"
          />
          {tips && (
            <ul className={styles.tips} style={{ top: tips.line * height + 4, left: Math.max(0, (tips.col - tips.word.length) * cell) }}>
              {tips.items.map((item, i) => (
                <li key={item.label}>
                  <button
                    type="button"
                    tabIndex={-1}
                    data-on={i === Math.max(0, tips.pick) || undefined}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      accept(item);
                    }}
                  >
                    <b>{item.label}</b>
                    {item.text !== item.label && <small>{item.text.replace("|", "")}</small>}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <span ref={ruler} className={styles.ruler} aria-hidden="true">
          {"0".repeat(20)}
        </span>
      </div>
      {SYMBOLS[lang] && (
        <div className={styles.symbols}>
          <button type="button" onPointerDown={(e) => e.preventDefault()} onClick={() => tab(false)}>
            Tab
          </button>
          {SYMBOLS[lang].map((s) => (
            <button key={s} type="button" onPointerDown={(e) => e.preventDefault()} onClick={() => place(area.current, s === "<-" ? " <- " : s, area.current.selectionStart, area.current.selectionEnd)}>
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
});

export default Editor;
