"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Button from "../../../components/Button";
import Dialog from "../../../components/Dialog";
import Icon from "../../../components/Icon";
import IconButton from "../../../components/IconButton";
import { useToast } from "../../../components/Providers";
import { useI18n } from "../../../i18n/I18nProvider";
import ar from "../../../i18n/dictionaries/ide/ar";
import en from "../../../i18n/dictionaries/ide/en";
import fr from "../../../i18n/dictionaries/ide/fr";
import Avatar from "../../../components/Avatar";
import MoreMenu from "../../../components/MoreMenu";
import SendTo from "../../embeds/SendTo";
import LiveCursors from "../../../live/LiveCursors";
import Console, { snapshot } from "./Console";
import Editor from "./Editor";
import { ExerciseList, ExerciseView } from "./Exercises";
import { EXERCISES, matches, starterOf, STARTERS } from "./exercises";
import { useLiveCode } from "./useLiveCode";
import { useVisit } from "../../../live/LiveProvider";
import Steps from "./Steps";
import { cleanName, freeName, fresh, LANGS, langOf, loadCode, saveCode, takeHandOff } from "./store";
import useRunner from "./useRunner";
import { colorOf } from "../../../live/LiveCursors";
import { openAi } from "../../soki-ai/aiWindow";
import styles from "./Ide.module.css";

const TEXTS = { ar, en, fr };
const MAX_FILE = 200000;

export default function Ide({ exercise: wanted }) {
  const { lang: locale } = useI18n();
  const tx = TEXTS[locale] ?? en;
  const toast = useToast();
  const { me } = useVisit();
  const wantedLive = useSearchParams().get("live");
  const [code, setCode] = useState(null);
  const [side, setSide] = useState("files");
  const [view, setView] = useState("code");
  const [picked, setPicked] = useState(null);
  const [checked, setChecked] = useState(null);
  const [checking, setChecking] = useState(false);
  const [index, setIndex] = useState(0);
  const [pos, setPos] = useState([1, 1]);
  const [ask, setAsk] = useState(null);
  const [draft, setDraft] = useState("");
  const [bottom, setBottom] = useState(260);
  const [small, setSmall] = useState(false);
  const [log, setLog] = useState([]);
  const [inviting, setInviting] = useState(null);
  const editor = useRef(null);
  const upload = useRef(null);
  const main = useRef(null);
  const tabs = useRef(null);
  const { state, run, feed, endInput, stop, clear, check } = useRunner();
  const { result, phase } = state;

  useEffect(() => {
    const start = loadCode();
    const got = takeHandOff();
    if (got) {
      const same = start.files.find((f) => f.code === got.code && langOf(f.name) === got.lang);
      const name = same?.name ?? freeName(start.files, `${tx.snippet}.${got.lang}`);
      if (!same) start.files = [...start.files, { name, code: got.code }];
      if (!start.open.includes(name)) start.open = [...start.open, name];
      start.active = name;
    }
    const ex = EXERCISES.find((e) => e.id === wanted);
    if (ex) {
      setPicked(ex.id);
      setSide("exercises");
      setView("exercises");
    }
    setCode(start);
  }, []);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 899px)");
    const sync = () => setSmall(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  const warned = useRef(false);
  useEffect(() => {
    if (!code) return;
    const timer = setTimeout(() => {
      if (saveCode(code) || warned.current) return;
      warned.current = true;
      toast(tx.saveFailed);
    }, 300);
    return () => clearTimeout(timer);
  }, [code]);
  const latest = useRef(null);
  latest.current = code;
  useEffect(() => {
    const flush = () => latest.current && saveCode(latest.current);
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, []);

  const live = useLiveCode({
    code,
    setCode,
    editor,
    wanted: code ? wantedLive : null,
    onEnd: () => toast(tx.shareGone, { icon: "info" }),
    onRun: (got) => {
      setLog((l) => [...l, { k: "note", s: `${tx.ranBy.replace("{name}", got.by)}\n` }, ...(got.lines ?? [])].slice(-400));
      if (!small) return;
      toast(tx.ranBy.replace("{name}", got.by), { icon: "terminal" });
    },
    onCopy: (name, text) => setCode((c) => ({ ...c, files: [...c.files, { name: freeName(c.files, name.replace(/(\.\w+)$/, `-${tx.copyName}$1`)), code: text }] })),
  });
  const { away } = live;
  const file = away ? (live.file.name ? live.file : null) : code?.files.find((f) => f.name === code.active) ?? null;
  const files = away ? (file ? [file] : []) : (code?.files ?? []);
  const lang = file ? langOf(file.name) : null;
  const want = code?.lang ?? "py";
  useEffect(() => {
    tabs.current?.querySelector("[data-on]")?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [code?.active]);
  const mine = state.name === file?.name;
  const steps = mine && result?.steps?.length ? result.steps : null;
  const step = steps && phase === "done" && state.trace ? steps[Math.min(index, steps.length - 1)] : null;
  const shownId = away ? (file?.name ?? "").replace(/\.\w+$/, "") : picked;
  const exercise = EXERCISES.find((e) => e.id === shownId) ?? null;
  const fileOf = (e) => (e && file && lang && file.name === `${e.id}.${lang}` ? file : null);
  const started = Boolean(fileOf(exercise));

  useEffect(() => {
    if (phase === "done" && state.trace) {
      setIndex(0);
      if (result.steps?.length) setView((v) => (v === "exercises" ? v : "steps"));
    }
    if (live.space && state.name && (phase === "done" || phase === "stopped")) live.publish({ by: me?.displayName ?? "", lines: snapshot(state, tx).slice(0, 60).map((x) => ({ ...x, s: x.s.slice(0, 1500) })) });
    if (phase === "done" && result?.files && !away) {
      setCode((c) => {
        const changed = Object.entries(result.files).filter(([n, text]) => typeof text === "string" && n !== state.name && text.length <= MAX_FILE && c.files.find((f) => f.name === n)?.code !== text);
        if (!changed.length) return c;
        const map = new Map(c.files.map((f) => [f.name, f]));
        for (const [n, text] of changed) map.set(n, { name: n, code: text });
        return { ...c, files: [...map.values()] };
      });
    }
  }, [result, phase]);

  const edit = (text) => {
    if (away) live.write(text);
    else setCode((c) => ({ ...c, files: c.files.map((f) => (f.name === c.active ? { ...f, code: text } : f)) }));
    if (state.name === file.name && phase !== "idle") clear();
    if (checked) setChecked(null);
  };

  const open = (name) => {
    if (live.guest) live.leave();
    setCode((c) => ({ ...c, active: name, open: c.open.includes(name) ? c.open : [...c.open, name] }));
    setView("code");
    setChecked(null);
  };
  const close = (name) => {
    setCode((c) => {
      const rest = c.open.filter((n) => n !== name);
      const at = c.open.indexOf(name);
      return { ...c, open: rest, active: c.active === name ? (rest[Math.min(at, rest.length - 1)] ?? null) : c.active };
    });
  };
  const add = (name, text) => {
    if (live.guest) live.leave();
    const free = freeName(latest.current.files, name);
    setCode((c) => ({ ...c, files: [...c.files, { name: free, code: text }], open: [...c.open, free], active: free }));
    setView("code");
    setChecked(null);
    return free;
  };

  const start = useCallback(
    (trace, other) => {
      const target = other ?? file;
      const by = target && langOf(target.name);
      if (!target || !by) return;
      setLog((l) => [...l, ...snapshot(state, tx)].slice(-400));
      setView("console");
      setIndex(0);
      run({ lang: by, code: target.code, name: target.name, files: Object.fromEntries(files.map((f) => [f.name, f.code])), trace });
    },
    [file, files, state, run, tx],
  );

  useEffect(() => {
    const keys = (e) => {
      if (e.key === "F8" || (e.key === "F5" && !e.ctrlKey && !e.shiftKey)) {
        e.preventDefault();
        start(e.key === "F8");
      }
    };
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [start]);

  const goLine = (line) => {
    setView("code");
    requestAnimationFrame(() => editor.current?.focusLine(line));
  };

  const pickExercise = (id) => {
    setPicked(id);
    setChecked(null);
    const e = EXERCISES.find((x) => x.id === id);
    if (!e) return;
    begin(e, want);
  };
  const begin = (e, l) => {
    const name = `${e.id}.${l}`;
    if (live.guest) live.leave();
    setCode((c) => ({ ...c, lang: l, files: c.files.some((f) => f.name === name) ? c.files : [...c.files, { name, code: starterOf(e, l) }], open: c.open.includes(name) ? c.open : [...c.open, name], active: name }));
  };
  const speak = (l) => {
    setChecked(null);
    if (exercise) begin(exercise, l);
    else setCode((c) => ({ ...c, lang: l }));
  };
  const again = () => {
    setChecked(null);
    edit(starterOf(exercise, lang));
  };
  const verify = async () => {
    const f = fileOf(exercise);
    if (!f) return;
    setChecking(true);
    clear();
    const got = await check(lang, f.code, Object.fromEntries(files.map((x) => [x.name, x.code])), exercise.tests);
    setChecking(false);
    const results = exercise.tests.map((test, i) => {
      const r = got[i] ?? { status: "error", out: "", error: null };
      return { ...test, ...r, ok: r.status === "done" && matches(r.out, test.output) };
    });
    setChecked(results);
    setView("exercises");
    if (results.every((r) => r.ok) && !away) setCode((c) => ({ ...c, done: { ...c.done, [exercise.id]: [...new Set([...(c.done[exercise.id] ?? []), lang])] } }));
  };
  const solution = (e, l) => {
    const name = `${e.id}-solution.${l}`;
    if (code.files.some((f) => f.name === name)) open(name);
    else add(name, `${e.solution[l]}\n`);
  };

  const askSoki = (error) => {
    const shown = file.code.length > 2500 ? `${file.code.slice(0, 2500)}\n...` : file.code;
    const text = tx.askText
      .replace("{lang}", () => LANGS[lang])
      .replace("{line}", error.line ?? "?")
      .replace("{error}", () => `${error.type}: ${error.message}`)
      .replace("{code}", () => `\`\`\`${lang === "py" ? "python" : lang === "c" ? "c" : "text"}\n${shown}\n\`\`\``);
    openAi({ text, send: true });
  };

  const importFiles = async (list) => {
    for (const f of list) {
      if (f.size > MAX_FILE || !/\.(py|c|h|algo|txt|csv)$/i.test(f.name)) {
        toast(tx.badImport.replace("{name}", f.name));
        continue;
      }
      add(cleanName(f.name) || "fichier.txt", (await f.text()).replace(/^\ufeff/, "").replace(/\r\n?/g, "\n").replace(/\t/g, "    "));
    }
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([file.code], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const submitName = () => {
    let name = cleanName(draft);
    if (!name) return;
    if (ask.kind === "new") {
      if (!/\.\w+$/.test(name)) name = `${name}.${ask.lang}`;
      add(name, STARTERS[langOf(name)] ?? "");
    } else {
      if (!/\.\w+$/.test(name)) name = `${name}.${ask.name.split(".").pop()}`;
      if (name !== ask.name) {
        const free = freeName(code.files, name);
        const swap = (n) => (n === ask.name ? free : n);
        setCode((c) => ({ ...c, files: c.files.map((f) => ({ ...f, name: swap(f.name) })), open: c.open.map(swap), active: swap(c.active) }));
        clear();
      }
    }
    setAsk(null);
  };
  const remove = () => {
    const { name } = ask;
    setAsk(null);
    if (state.name === name) clear();
    setCode((c) => {
      const files = c.files.filter((f) => f.name !== name);
      const left = c.open.filter((n) => n !== name);
      return { ...c, files, open: left, active: c.active === name ? (left.at(-1) ?? null) : c.active };
    });
  };

  const marks = useMemo(() => {
    if (!mine || !result || phase === "running") return null;
    const list = [];
    if (result.error?.line) list.push({ line: result.error.line, kind: "error", text: `${result.error.type}: ${result.error.message}` });
    for (const w of result.warnings ?? []) if (!list.some((m) => m.line === w.line)) list.push({ line: w.line, kind: "warning", text: w.message });
    return list;
  }, [mine, result, phase]);

  const jump = (line) => {
    if (!step) return;
    const after = steps.findIndex((s, i) => i > index && s.line === line);
    const at = after >= 0 ? after : steps.findIndex((s) => s.line === line);
    if (at >= 0) setIndex(at);
  };

  const drag = (e) => {
    const from = e.clientY;
    const was = bottom;
    const max = main.current.clientHeight - 140;
    e.currentTarget.setPointerCapture(e.pointerId);
    const move = (m) => setBottom(Math.max(90, Math.min(max, was + from - m.clientY)));
    const el = e.currentTarget;
    const up = () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
  };

  const output = useMemo(() => {
    if (!step) return state;
    let left = step.out;
    const out = [];
    for (const o of result.out) {
      if (left <= 0) break;
      out.push({ ...o, s: o.s.slice(0, left) });
      left -= o.s.length;
    }
    const at = index >= steps.length - 1;
    return { ...state, phase: at ? phase : "steps", result: { ...result, out, error: at ? result.error : null, warnings: at ? result.warnings : [] } };
  }, [state, step, index]);

  if (!code) return <div className={styles.ide} aria-busy="true" />;

  const working = phase === "running" || phase === "input";
  const problems = (mine && result?.error ? 1 : 0) + ((mine && result?.warnings?.length) || 0);
  const sideName = { files: tx.files, exercises: tx.exercises };

  return (
    <div className={styles.ide} data-view={view} data-steps={step ? "" : undefined} data-exercise={started || undefined}>
      <header className={styles.bar}>
        <Link href="/lab" className={styles.backBtn} aria-label={tx.backLab} title={tx.backLab}>
          <Icon name="arrowBack" size={22} flipRtl />
        </Link>
        <h1>{away && live.guest ? tx.codeOf.replace("{name}", live.guest.owner?.displayName ?? "") : tx.title}</h1>
        <div className={styles.barActions}>
          {live.peers.length > 0 && !live.inRoom && (
            <span className={styles.mates}>
              {live.peers.slice(0, 4).map((p) => (
                <span key={p.tab} title={p.user.displayName} style={{ "--c": colorOf(p) }}>
                  <Avatar avatar={p.user.avatar} name={p.user.displayName} size={28} />
                </span>
              ))}
            </span>
          )}
          {live.guest && (
            <>
              <button type="button" className={styles.stepBtn} onClick={() => add(live.file.name || "programme.py", live.file.code)}>
                <Icon name="copy" size={18} />
                <span>{tx.keepCopy}</span>
              </button>
              <IconButton icon="logout" label={tx.leaveCode} onClick={live.leave} />
            </>
          )}
          {!live.guest && !live.inRoom && file && (
            <button type="button" className={styles.stepBtn} data-needs-net="" onClick={async () => setInviting((await live.share()) ?? (toast(tx.shareFailed, { icon: "error" }), null))}>
              <Icon name="personAdd" size={20} />
              <span>{tx.invite}</span>
            </button>
          )}
          {live.id && <MoreMenu label={tx.shareMenu} items={[{ icon: "close", label: tx.endShare, onSelect: live.end }]} />}
          {started && (
            <Button variant="tonal" size="small" icon="check" onClick={verify} loading={checking}>
              {tx.check}
            </Button>
          )}
          <button type="button" className={styles.stepBtn} onClick={() => start(true)} disabled={!lang || phase === "running"} title={`${tx.step} (F8)`}>
            <Icon name="skipNext" size={20} />
            <span>{tx.step}</span>
          </button>
          {working ? (
            <button type="button" className={styles.runBtn} data-stop="" onClick={stop}>
              <Icon name="stop" size={20} />
              <span>{tx.stop}</span>
            </button>
          ) : (
            <button type="button" className={styles.runBtn} onClick={() => start(false)} disabled={!lang} title={`${tx.run} (F5)`}>
              <Icon name="play" size={20} />
              <span>{tx.run}</span>
            </button>
          )}
        </div>
      </header>

      <div className={styles.body}>
        <nav className={styles.rail} aria-label={tx.panels}>
          {[
            ["files", "folder"],
            ["exercises", "school"],
          ].map(([id, icon]) => (
            <button key={id} type="button" aria-pressed={side === id} onClick={() => setSide(side === id ? null : id)} title={sideName[id]}>
              <Icon name={icon} size={22} />
              <span>{sideName[id]}</span>
            </button>
          ))}
        </nav>

        <aside className={styles.side} data-open={side || undefined} data-tab={side ?? "files"}>
          <div className={styles.sideHead}>
            <h2>{sideName[side ?? "files"]}</h2>
            {(side ?? "files") === "files" && (
              <>
                <IconButton icon="upload" label={tx.import} onClick={() => upload.current?.click()} />
                <IconButton
                  icon="add"
                  label={tx.newFile}
                  onClick={() => {
                    setDraft("");
                    setAsk({ kind: "new", lang: lang ?? "py" });
                  }}
                />
              </>
            )}
          </div>
          <div className={styles.sideBody}>
            {side === "exercises" ? (
              exercise ? (
                <ExerciseView key={exercise.id} tx={tx} exercise={exercise} lang={started ? lang : null} want={want} onWant={speak} done={code.done[exercise.id]?.length ?? 0} checking={checking} results={checked} onBack={pickExercise} onCheck={verify} onSolution={solution} onReset={again} />
              ) : (
                <ExerciseList tx={tx} done={code.done} want={want} onWant={speak} onPick={pickExercise} />
              )
            ) : (
              <>
                <ul className={styles.files} dir="ltr">
                  {code.files.map((f) => (
                    <li key={f.name} data-on={f.name === code.active || undefined}>
                      <button type="button" onClick={() => open(f.name)}>
                        <FileMark name={f.name} />
                        <span>{f.name}</span>
                      </button>
                      <button
                        type="button"
                        aria-label={`${tx.rename} ${f.name}`}
                        title={tx.rename}
                        onClick={() => {
                          setDraft(f.name);
                          setAsk({ kind: "rename", name: f.name });
                        }}
                      >
                        <Icon name="edit" size={18} />
                      </button>
                      <button type="button" aria-label={`${tx.delete} ${f.name}`} title={tx.delete} onClick={() => setAsk({ kind: "delete", name: f.name })}>
                        <Icon name="delete" size={18} />
                      </button>
                    </li>
                  ))}
                </ul>
                <p className={styles.quiet}>{tx.saved}</p>
              </>
            )}
          </div>
        </aside>

        <div ref={main} className={styles.main}>
          <div className={styles.tabs} dir="ltr">
            <div ref={tabs} role="tablist" aria-label={tx.openFiles}>
              {away && file && (
                <span data-on="">
                  <button type="button" role="tab" aria-selected>
                    <FileMark name={file.name} />
                    {file.name}
                  </button>
                </span>
              )}
              {(live.inRoom && away ? [] : code.open).map((n) => (
                <span key={n} data-on={(!away && n === code.active) || undefined}>
                  <button type="button" role="tab" aria-selected={!away && n === code.active} onClick={() => open(n)}>
                    <FileMark name={n} />
                    {n}
                  </button>
                  <button type="button" aria-label={`${tx.closeTab} ${n}`} onClick={() => close(n)}>
                    <Icon name="close" size={16} />
                  </button>
                </span>
              ))}
            </div>
            <div className={styles.tabTools}>
              <button type="button" onClick={() => setCode((c) => ({ ...c, size: Math.max(11, c.size - 1) }))} aria-label={tx.smaller} title={tx.smaller}>
                A-
              </button>
              <button type="button" onClick={() => setCode((c) => ({ ...c, size: Math.min(24, c.size + 1) }))} aria-label={tx.bigger} title={tx.bigger}>
                A+
              </button>
              <button type="button" onClick={download} disabled={!file} aria-label={tx.download} title={tx.download}>
                <Icon name="download" size={18} />
              </button>
            </div>
          </div>
          <div className={styles.codeArea}>
            {file ? (
              <Editor key={`${away}${file.name}`} carets={live.carets} ref={editor} value={file.code} lang={lang} size={small ? Math.max(16, code.size) : code.size} marks={marks} current={step ? step.line : null} label={file.name} onChange={edit} onRun={start} onLine={jump} onCaret={(l, c, a, b) => {
                live.caret(a, b);
                setPos((p) => (p[0] === l && p[1] === c ? p : [l, c]));
              }} />
            ) : (
              <div className={styles.none}>
                <Icon name="code" size={40} />
                <p>{tx.noFile}</p>
                <Button
                  icon="add"
                  onClick={() => {
                    setDraft("");
                    setAsk({ kind: "new", lang: "py" });
                  }}
                >
                  {tx.newFile}
                </Button>
                {!code.files.length && (
                  <Button variant="text" onClick={() => setCode((c) => ({ ...fresh(), done: c.done, size: c.size }))}>
                    {tx.samples}
                  </Button>
                )}
              </div>
            )}
          </div>
          <div className={styles.dock} style={{ "--dock": `${bottom}px` }}>
            <div className={styles.grip} onPointerDown={drag} role="separator" aria-orientation="horizontal" aria-label={tx.resize} />
            <div className={styles.dockHead}>
              <Icon name="terminal" size={18} />
              <b>{tx.console}</b>
              {(log.length > 0 || phase !== "idle") && phase !== "running" && (
                <button type="button" className={styles.linkBtn} onClick={() => (setLog([]), clear())}>
                  {tx.clear}
                </button>
              )}
            </div>
            <Console tx={tx} state={output} files={files} log={log} setLog={setLog} onRun={(name) => start(false, files.find((f) => f.name === name))} onFeed={feed} onEnd={endInput} onStop={(how) => (how === "clear" ? clear() : stop())} onLine={goLine} onAsk={askSoki} />
          </div>
          <footer className={styles.status}>
            <span>{lang ? LANGS[lang] : tx.text}</span>
            <span dir="ltr">{tx.position.replace("{a}", pos[0]).replace("{b}", pos[1])}</span>
            {problems > 0 && <span data-bad="">{tx.problems.replace("{n}", problems)}</span>}
            <span className={styles.keysHint}>{tx.shortcuts}</span>
          </footer>
        </div>

        <aside className={styles.trace}>
          <div className={styles.sideHead}>
            <h2>{tx.steps}</h2>
            {step && <IconButton icon="close" label={tx.closeSteps} onClick={() => (clear(), setView("code"))} />}
          </div>
          <div className={styles.sideBody}>{step ? <Steps tx={tx} result={result} lang={lang} index={Math.min(index, steps.length - 1)} onIndex={setIndex} /> : <p className={styles.quiet}>{tx.stepsEmpty}</p>}</div>
        </aside>
      </div>

      <nav className={styles.views} aria-label={tx.panels}>
        {[
          ["files", "folder", tx.files],
          ["code", "code", tx.code],
          ["console", "terminal", tx.console],
          ["steps", "skipNext", tx.steps],
          ["exercises", "school", tx.exercises],
        ].map(([id, icon, name]) => (
          <button
            key={id}
            type="button"
            aria-pressed={view === id}
            onClick={() => {
              setView(id);
              if (id === "files" || id === "exercises") setSide(id);
            }}
          >
            <Icon name={icon} size={22} />
            <span>{name}</span>
            {id === "console" && problems > 0 && <i />}
          </button>
        ))}
      </nav>

      <input
        ref={upload}
        type="file"
        hidden
        multiple
        accept=".py,.c,.h,.algo,.txt,.csv"
        onChange={(e) => {
          importFiles([...e.target.files]);
          e.target.value = "";
        }}
      />

      {live.id && live.peers.length > 0 && <LiveCursors ch={`code:${live.id}`} />}
      {live.guest && <LiveCursors ch={`code:${live.guest.id}`} />}
      <SendTo open={Boolean(inviting)} onClose={() => setInviting(null)} url={inviting ? `${window.location.origin}/lab/programmation?live=${inviting}` : null} title={tx.inviteTitle} preview={false} onSend={(username) => live.invite(inviting, username)} />

      <Dialog
        open={Boolean(ask)}
        onClose={() => setAsk(null)}
        title={ask?.kind === "delete" ? tx.deleteTitle : ask?.kind === "rename" ? tx.rename : tx.newFile}
        icon={ask?.kind === "delete" ? "delete" : "description"}
        actions={
          <>
            <Button variant="text" onClick={() => setAsk(null)}>
              {tx.cancel}
            </Button>
            {ask?.kind === "delete" ? (
              <Button onClick={remove}>{tx.delete}</Button>
            ) : (
              <Button onClick={submitName} disabled={!cleanName(draft)}>
                {ask?.kind === "rename" ? tx.rename : tx.create}
              </Button>
            )}
          </>
        }
      >
        {ask?.kind === "delete" ? (
          <p>{tx.deleteBody.replace("{name}", ask.name)}</p>
        ) : (
          <form
            className={styles.nameForm}
            onSubmit={(e) => {
              e.preventDefault();
              submitName();
            }}
          >
            {ask?.kind === "new" && (
              <div className={styles.langPick} role="radiogroup" aria-label={tx.language}>
                {Object.entries(LANGS).map(([id, name]) => (
                  <button key={id} type="button" role="radio" aria-checked={ask.lang === id} onClick={() => setAsk({ ...ask, lang: id })}>
                    <FileMark name={`x.${id}`} />
                    {name}
                  </button>
                ))}
              </div>
            )}
            <label>
              <span>{tx.fileName}</span>
              <input dir="ltr" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={ask?.kind === "new" ? `exercice1.${ask.lang}` : ""} maxLength={40} autoFocus autoCapitalize="off" autoComplete="off" spellCheck={false} />
            </label>
          </form>
        )}
      </Dialog>
    </div>
  );
}

function FileMark({ name }) {
  const lang = langOf(name);
  return (
    <i className={styles.fileMark} data-lang={lang ?? "txt"} aria-hidden="true">
      {{ py: "PY", c: "C", algo: "AL" }[lang] ?? "TXT"}
    </i>
  );
}
