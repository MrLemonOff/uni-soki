"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useI18n } from "../../../i18n/I18nProvider";
import { deleteJSON, getJSON } from "../../../lib/api";
import Button from "../../../components/Button";
import Dialog from "../../../components/Dialog";
import Icon from "../../../components/Icon";
import IconButton from "../../../components/IconButton";
import ModelPicker from "../../soki-ai/ModelPicker";
import { useModel } from "../../soki-ai/useModel";
import { FAIL_KEYS } from "../../soki-ai/parts";
import { LIMITS, readNdjson } from "../../soki-ai/aiUtils";
import { clearPicks, loadBoardFonts, markPicks, pickCandidates, readBoard, selectIds, selectionCount } from "./context.js";
import { createPlayer, removeExplanation, showStep } from "./player.js";
import styles from "./Tutor.module.css";

const onBoard = (api) => [...new Set(api.getSceneElements().map((el) => el.customData?.sokiTutor?.expl).filter(Boolean))].join(" ");

const STEP_LABELS = { formula: "stepFormula", diagram: "stepDrawing", flow: "stepDrawing", graph: "stepGraph", list: "stepList" };

function stepLabel(step, t) {
  if (step.type === "diagram" && step.title) return step.title;
  const key = STEP_LABELS[step.type];
  return key ? t(`whiteboard.tutor.${key}`) : "";
}

export default function TutorPanel({ api, boardId, hidden, onClose }) {
  const { t } = useI18n();
  const [model, setModel] = useModel();
  const [status, setStatus] = useState(null);
  const [statusFailed, setStatusFailed] = useState(false);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [play, setPlay] = useState(null);
  const [selected, setSelected] = useState(0);
  const [present, setPresent] = useState("");
  const [theme, setTheme] = useState("light");
  const [small, setSmall] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [choice, setChoice] = useState(null);
  const player = useRef(null);
  const playRef = useRef(null);
  const abort = useRef(null);
  const scroller = useRef(null);
  const input = useRef(null);
  const url = `/api/boards/${boardId}/tutor`;

  const refresh = useCallback(async () => {
    const res = await getJSON("/api/ai/status");
    if (res.ok) {
      setStatus(res);
      setStatusFailed(false);
    }
    return Boolean(res.ok);
  }, []);

  const load = useCallback(async () => {
    const res = await getJSON(url);
    if (res.ok) {
      setStatus(res.status);
      setStatusFailed(false);
      setMessages((current) => (current.length ? current : res.messages.map((m, i) => ({ ...m, key: `h${i}` }))));
      return true;
    }
    const fallback = await refresh();
    if (!fallback) setStatusFailed(true);
    return fallback;
  }, [url, refresh]);

  useEffect(() => {
    loadBoardFonts();
    load();
  }, [load]);

  useEffect(() => {
    const read = () => {
      setSelected(selectionCount(api));
      setPresent(onBoard(api));
      setTheme(api.getAppState().theme === "dark" ? "dark" : "light");
    };
    read();
    return api.onChange(read);
  }, [api]);

  useEffect(
    () => () => {
      abort.current?.abort();
      player.current?.dispose();
    },
    []
  );

  useEffect(() => {
    if (!hidden) refresh();
  }, [hidden, refresh]);

  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, play?.drawn, small]);

  const picked = status?.models?.find((m) => m.id === model);
  const canSend = Boolean(status?.on && picked?.available && status.dailyLeft > 0);
  const drawing = Boolean(play && !play.finished);

  const update = (key, change) => setMessages((list) => list.map((m) => (m.key === key ? { ...m, ...change(m) } : m)));

  const finishDrawing = async () => {
    if (!player.current || playRef.current?.finished) return;
    player.current.skip();
    for (let i = 0; i < 200 && !playRef.current?.finished; i += 1) await new Promise((done) => setTimeout(done, 50));
  };

  const choose = async (option) => {
    const asked = choice;
    clearPicks(api);
    setChoice(null);
    if (option) {
      selectIds(api, option.ids);
      await new Promise((done) => setTimeout(done, 80));
    }
    send(asked.question, { skipPick: true });
  };

  const cancelChoice = () => {
    clearPicks(api);
    setChoice(null);
  };

  const send = async (raw, { skipPick = false } = {}) => {
    const question = raw.trim().slice(0, LIMITS.text);
    if (!question || busy || !canSend) return;
    if (!skipPick) {
      const options = pickCandidates(api);
      if (options) {
        clearPicks(api);
        markPicks(api, options);
        setChoice({ question, options });
        setText("");
        return;
      }
    }
    setBusy(true);
    setText("");
    await finishDrawing();
    player.current?.dispose();
    player.current = null;
    playRef.current = null;
    setPlay(null);
    const key = `l${Date.now()}`;
    let ctx = { board: { items: [] }, picture: null, refs: { items: new Map(), picture: null } };
    try {
      await loadBoardFonts();
      ctx = await readBoard(api);
    } catch (err) {
      console.warn("[soki-tutor] Could not read the board:", err?.message ?? err);
    }
    const count = ctx.board.items.filter((i) => i.selected).length;
    setMessages((list) => [...list, { key: `${key}u`, role: "user", text: question, selected: count }, { key, role: "assistant", steps: [], text: "", live: true }]);
    const ctrl = new AbortController();
    abort.current = ctrl;
    let ended = false;
    const fail = (code) => {
      ended = true;
      player.current?.end();
      update(key, () => ({ error: code, question }));
    };
    try {
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ model, text: question, board: ctx.board, picture: ctx.picture }), signal: ctrl.signal });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        fail(data.message ?? "failed");
      } else {
        await readNdjson(res, (ev) => {
          if (ev.t === "start") {
            update(key, () => ({ expl: ev.expl }));
            player.current = createPlayer({
              api,
              expl: ev.expl,
              refs: ctx.refs,
              question,
              narrow: window.matchMedia("(max-width: 899px)").matches,
              onState: (state) => {
                playRef.current = state;
                setPlay(state);
              },
            });
          } else if (ev.t === "step") {
            player.current?.push(ev.step);
            update(key, (m) => ({ steps: [...m.steps, ev.step] }));
          } else if (ev.t === "text") update(key, (m) => ({ text: m.text + ev.text }));
          else if (ev.t === "done") {
            ended = true;
            player.current?.end();
            update(key, () => ({ stop: ev.stop }));
          } else if (ev.t === "error") fail(ev.code);
        });
        if (!ended) fail(ctrl.signal.aborted ? "aborted" : "network");
      }
    } catch {
      fail(ctrl.signal.aborted ? "aborted" : "network");
    } finally {
      abort.current = null;
      setBusy(false);
      refresh();
    }
  };

  const stop = () => {
    player.current?.stop();
    abort.current?.abort();
  };

  const remove = (m) => {
    if (play?.expl === m.expl && drawing) stop();
    if (play?.expl === m.expl) {
      player.current?.dispose();
      player.current = null;
      setPlay(null);
    }
    removeExplanation(api, m.expl);
  };

  const clear = async () => {
    stop();
    const res = await deleteJSON(url);
    setClearing(false);
    if (!res.ok) return;
    setMessages([]);
    player.current?.dispose();
    player.current = null;
    setPlay(null);
  };

  const submit = (e) => {
    e?.preventDefault();
    send(text);
  };

  const onKeyDown = (e) => {
    if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
    if (window.matchMedia("(pointer: coarse)").matches && !e.ctrlKey && !e.metaKey) return;
    submit(e);
  };

  const suggestions = t(selected ? "whiteboard.tutor.aboutSelection" : "whiteboard.tutor.suggestions");

  const notice = () => {
    if (!status && statusFailed)
      return (
        <p className={styles.notice}>
          {t("whiteboard.tutor.statusFailed")}{" "}
          <button type="button" onClick={load}>
            {t("whiteboard.tutor.retry")}
          </button>
        </p>
      );
    if (!status) return null;
    if (!status.on) return <p className={styles.notice}>{t("whiteboard.tutor.off")}</p>;
    if (status.dailyLeft <= 0) return <p className={styles.notice}>{t("sokiAi.limitBody", { n: status.dailyLimit })}</p>;
    if (!picked?.available)
      return (
        <p className={styles.notice}>
          {t("sokiAi.noModelBody")}{" "}
          <Link href="/settings#ai-models">{t("sokiAi.openSettings")}</Link>
        </p>
      );
    return null;
  };

  const assistant = (m) => {
    const current = Boolean(m.live && m.expl && play?.expl === m.expl && !play.finished);
    const shown = current ? m.steps.slice(0, play.drawn + 1) : m.steps;
    return (
      <div key={m.key} className={styles.answer}>
        {m.text && (
          <p className={styles.words} dir="auto">
            {m.text}
          </p>
        )}
        {shown.length > 0 && (
          <ol className={styles.steps}>
            {shown.map((step, i) => (
              <li key={step.id}>
                <button type="button" onClick={() => showStep(api, { id: step.id, expl: m.expl })} data-now={(current && i === play.drawn) || undefined}>
                  <span className={styles.number}>{i + 1}</span>
                  <span dir="auto">{step.say || stepLabel(step, t)}</span>
                </button>
              </li>
            ))}
          </ol>
        )}
        {m.live && busy && !m.steps.length && !m.text && !m.error && <p className={styles.thinking}>{t("whiteboard.tutor.thinking")}</p>}
        {m.stop === "max_tokens" && <p className={styles.cut}>{t("whiteboard.tutor.cut")}</p>}
        {m.error && (
          <p className={styles.error} role="alert">
            <Icon name={m.error === "aborted" ? "info" : "error"} size={16} />
            <span>{t(`sokiAi.errors.${FAIL_KEYS[m.error] ?? "failed"}`)}</span>
            {m.question && !busy && (
              <button type="button" onClick={() => send(m.question)}>
                {t("sokiAi.retry")}
              </button>
            )}
          </p>
        )}
        {m.expl && present.includes(m.expl) && !current && (
          <button type="button" className={styles.remove} onClick={() => remove(m)}>
            <Icon name="delete" size={15} />
            {t("whiteboard.tutor.remove")}
          </button>
        )}
      </div>
    );
  };

  const control = (icon, key, onClick, disabled) => <IconButton icon={icon} label={t(`whiteboard.tutor.${key}`)} onClick={onClick} disabled={disabled} className={styles.control} />;

  return (
    <aside className={styles.panel} data-theme={theme} data-small={small || undefined} hidden={hidden} aria-label={t("whiteboard.tutor.title")}>
      <header className={styles.head}>
        <img src="/brand/soki-tutor.png" alt="" width={28} height={28} />
        <span className={styles.title}>{t("whiteboard.tutor.title")}</span>
        <ModelPicker model={model} onModel={setModel} states={status?.models} onKeys={refresh} />
        <span className={styles.spacer} />
        <IconButton icon="delete" label={t("whiteboard.tutor.clear")} onClick={() => setClearing(true)} disabled={!messages.length} className={styles.control} />
        <IconButton icon={small ? "expandLess" : "expand"} label={t(small ? "whiteboard.tutor.expand" : "whiteboard.tutor.shrink")} onClick={() => setSmall((v) => !v)} className={`${styles.control} ${styles.phoneOnly}`} />
        <IconButton icon="close" label={t("whiteboard.tutor.close")} onClick={onClose} className={styles.control} />
      </header>

      <div className={styles.thread} ref={scroller}>
        {!messages.length && (
          <div className={styles.empty}>
            <p>{t("whiteboard.tutor.empty")}</p>
            {Array.isArray(suggestions) &&
              suggestions.map((s) => (
                <button key={s} type="button" onClick={() => send(s)} disabled={!canSend || busy}>
                  {s}
                </button>
              ))}
            <small>{t("whiteboard.tutor.private")}</small>
          </div>
        )}
        {messages.map((m) =>
          m.role === "user" ? (
            <div key={m.key} className={styles.question}>
              <span dir="auto">{m.text}</span>
              {m.selected > 0 && <small>{t("whiteboard.tutor.withSelection")}</small>}
            </div>
          ) : (
            assistant(m)
          )
        )}
      </div>

      {play && play.total > 0 && (
        <div className={styles.player} role="toolbar" aria-label={t("whiteboard.tutor.controls")}>
          <span className={styles.progress}>{t("whiteboard.tutor.stepCount", { i: Math.min(play.drawn, play.total), n: play.total })}</span>
          {play.playing || play.finished ? control("pause", "pause", () => player.current?.pause(), play.finished) : control("play", "resume", () => player.current?.resume(), false)}
          {control("skipNext", "next", () => player.current?.next(), play.finished || play.drawn >= play.total)}
          {control("restart", "replay", () => player.current?.replay(), busy || !present.includes(play.expl))}
          {control("doneAll", "skip", () => player.current?.skip(), play.finished)}
          {control("stop", "stop", stop, play.finished)}
        </div>
      )}

      <div className={styles.foot}>
        {notice()}
        {choice && (
          <div className={styles.pick} role="group" aria-label={t("whiteboard.tutor.pickWhich")}>
            <span>{t("whiteboard.tutor.pickWhich")}</span>
            {choice.options.map((o) => (
              <button key={o.n} type="button" onClick={() => choose(o)} style={{ borderColor: o.color, color: o.color }}>
                {o.n}
              </button>
            ))}
            <button type="button" onClick={() => choose(null)}>
              {t("whiteboard.tutor.pickAll")}
            </button>
            <button type="button" onClick={cancelChoice} aria-label={t("whiteboard.tutor.close")}>
              ×
            </button>
          </div>
        )}
        {selected > 0 && (
          <span className={styles.chip}>
            <Icon name="highlight" size={14} />
            {t("whiteboard.tutor.selected", { n: selected })}
          </span>
        )}
        <form className={styles.form} onSubmit={submit}>
          <textarea ref={input} rows={1} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={onKeyDown} placeholder={t("whiteboard.tutor.placeholder")} aria-label={t("whiteboard.tutor.placeholder")} dir="auto" maxLength={LIMITS.text} />
          {busy && !(play && !play.streaming) ? (
            <button type="button" className={styles.send} onClick={stop} aria-label={t("whiteboard.tutor.stop")} title={t("whiteboard.tutor.stop")}>
              <Icon name="stop" size={20} />
            </button>
          ) : (
            <button type="submit" className={styles.send} disabled={!canSend || busy || !text.trim()} aria-label={t("sokiAi.send")} title={t("sokiAi.send")}>
              <Icon name="arrowUp" size={20} />
            </button>
          )}
        </form>
      </div>

      <Dialog
        open={clearing}
        onClose={() => setClearing(false)}
        icon="delete"
        title={t("whiteboard.tutor.clear")}
        actions={
          <>
            <Button variant="text" onClick={() => setClearing(false)}>
              {t("common.cancel")}
            </Button>
            <Button variant="danger" size="small" onClick={clear}>
              {t("whiteboard.tutor.clearConfirm")}
            </Button>
          </>
        }
      >
        <p className="body-medium muted" style={{ margin: 0, textAlign: "center" }}>
          {t("whiteboard.tutor.clearBody")}
        </p>
      </Dialog>
    </aside>
  );
}
