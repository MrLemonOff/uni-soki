"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Icon from "../../../components/Icon";
import { useI18n } from "../../../i18n/I18nProvider";
import ar from "../../../i18n/dictionaries/ide/ar";
import en from "../../../i18n/dictionaries/ide/en";
import fr from "../../../i18n/dictionaries/ide/fr";
import { openAi, quoted } from "../../soki-ai/aiWindow";
import Console, { snapshot } from "./Console";
import Editor from "./Editor";
import { STARTERS } from "./exercises";
import { LANGS } from "./store";
import useRunner from "./useRunner";
import styles from "./Ide.module.css";

const TEXTS = { ar, en, fr };
const NAMES = { py: "programme.py", c: "programme.c", algo: "programme.algo" };

export default function MiniIde({ value, lang: first = "py", starter, onChange, label }) {
  const { lang: locale } = useI18n();
  const tx = TEXTS[locale] ?? en;
  const lang = value?.lang ?? first;
  const code = typeof value === "string" ? value : (value?.code ?? starter ?? STARTERS[lang]);
  const [log, setLog] = useState([]);
  const [opened, setOpened] = useState(false);
  const [small, setSmall] = useState(false);
  const editor = useRef(null);
  const { state, run, feed, endInput, stop, clear } = useRunner();
  const { phase, result } = state;
  const files = useMemo(() => [{ name: NAMES[lang], code }], [lang, code]);
  useEffect(() => setSmall(window.matchMedia("(max-width: 899px)").matches), []);

  const start = () => {
    setLog((l) => [...l, ...snapshot(state, tx)].slice(-300));
    setOpened(true);
    run({ lang, code, name: NAMES[lang], files: {} });
  };
  const write = (text) => onChange(text === (starter ?? STARTERS[lang]) ? null : { lang, code: text });
  const swap = (next) => {
    clear();
    setLog([]);
    const same = !value || code === STARTERS[lang];
    onChange({ lang: next, code: same ? STARTERS[next] : code });
  };
  const marks = result?.error?.line ? [{ line: result.error.line, kind: "error" }] : [];
  const rows = Math.min(22, Math.max(6, code.split("\n").length + 1));

  return (
    <div className={styles.mini} dir="ltr">
      <div className={styles.miniBar}>
        <div role="radiogroup" aria-label={tx.language}>
          {Object.entries(LANGS).map(([id, name]) => (
            <button key={id} type="button" role="radio" aria-checked={id === lang} onClick={() => id !== lang && swap(id)}>
              {name}
            </button>
          ))}
        </div>
        {phase === "running" || phase === "input" ? (
          <button type="button" className={styles.miniRun} data-stop="" onClick={() => stop()}>
            <Icon name="stop" size={18} />
            {tx.stop}
          </button>
        ) : (
          <button type="button" className={styles.miniRun} onClick={start} disabled={!code.trim()}>
            <Icon name="play" size={18} />
            {tx.run}
          </button>
        )}
      </div>
      <div className={styles.miniCode} style={{ height: rows * (small ? 26 : 22) + 20 }}>
        <Editor key={lang} ref={editor} value={code} lang={lang} size={small ? 16 : 14} marks={marks} current={null} label={label ?? NAMES[lang]} onChange={write} onRun={start} onLine={(n) => editor.current?.focusLine(n)} />
      </div>
      {opened && (
        <div className={styles.miniTerm}>
          <Console tx={tx} state={state} files={files} log={log} setLog={setLog} onRun={start} onFeed={feed} onEnd={endInput} onStop={(how) => (how === "clear" ? clear() : stop())} onLine={(n) => editor.current?.focusLine(n)} onAsk={(e) => openAi({ text: `${quoted(code.slice(0, 2500))}\n\n${e.type}: ${e.message}`, send: true })} />
        </div>
      )}
    </div>
  );
}
