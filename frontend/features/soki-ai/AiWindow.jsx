"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useDragControls } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import { postJSON } from "../../lib/api";
import { spring } from "../../motion/springs";
import { useSite } from "../../site/SiteContext";
import Icon from "../../components/Icon";
import IconButton from "../../components/IconButton";
import SokiMascot from "../../mascot/SokiMascot";
import SendTo from "../embeds/SendTo";
import ModelPicker from "./ModelPicker";
import { AssistantMessage, FailureRow, UserMessage } from "./parts";
import { Inline } from "./Markdown";
import { LIMITS } from "./aiUtils";
import { lessonRefOf, onAiOpen, quoted } from "./aiWindow";
import { paint, rangeOf, textOf } from "./pen";
import { useAiChat } from "./useAiChat";
import { useModel } from "./useModel";
import styles from "./AiWindow.module.css";

const STUDY = /^\/(courses\/[^/]+\/[^/]+|tds\/[^/]+|finals\/[^/]+|lab\/[^/]+|easy\/[^/]+)/;
const QUICK = ["explain", "simple", "example", "quiz"];
const phone = () => window.matchMedia("(max-width: 899px)").matches;

function Pen({ onPick, onDone }) {
  const { t } = useI18n();
  const ref = useRef(null);
  const [points, setPoints] = useState([]);
  const live = useRef([]);
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      onDone();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onDone]);
  const down = (e) => {
    if (e.button > 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    live.current = [[e.clientX, e.clientY]];
    setPoints(live.current);
  };
  const move = (e) => {
    if (!live.current.length) return;
    const last = live.current[live.current.length - 1];
    if (Math.hypot(e.clientX - last[0], e.clientY - last[1]) < 3) return;
    live.current = [...live.current, [e.clientX, e.clientY]];
    setPoints(live.current);
  };
  const up = () => {
    const stroke = live.current;
    live.current = [];
    setPoints([]);
    if (stroke.length < 2) return;
    const el = ref.current;
    el.style.pointerEvents = "none";
    const range = rangeOf(stroke);
    el.style.pointerEvents = "";
    onPick(range);
  };
  const wheel = (e) => window.scrollBy({ top: e.deltaY });
  return (
    <div ref={ref} className={styles.pen} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onWheel={wheel}>
      <svg className={styles.ink}>{points.length > 1 && <polyline points={points.map((p) => p.join(",")).join(" ")} />}</svg>
      <div className={styles.penBar} onPointerDown={(e) => e.stopPropagation()} role="status">
        <Icon name="edit" size={18} />
        <span>{t("sokiAi.window.penHelp")}</span>
        <button type="button" onClick={onDone}>
          {t("sokiAi.window.penDone")}
        </button>
      </div>
    </div>
  );
}

export default function AiWindow() {
  const { t } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const pathname = usePathname();
  const { off } = useSite();
  const [open, setOpen] = useState(false);
  const [tall, setTall] = useState(false);
  const [text, setText] = useState("");
  const [quotes, setQuotes] = useState([]);
  const [pen, setPen] = useState(false);
  const [share, setShare] = useState(null);
  const [mobile, setMobile] = useState(false);
  const [model, setModel] = useModel();
  const at = lessonRefOf(pathname);
  const chat = useAiChat({ model, at, onOpen: (href) => href !== window.location.pathname && router.push(href) });
  const { status, messages, stream, failure, conv } = chat;
  const waiting = useRef(null);
  const scroller = useRef(null);
  const area = useRef(null);
  const drag = useDragControls();
  const latest = useRef(null);

  const picked = status?.models?.find((m) => m.id === model);
  const ready = Boolean(status?.available && picked?.available && status.dailyLeft > 0);
  const blocked = status && !ready ? (!status.on ? "off" : status.dailyLeft <= 0 ? "limit" : "key") : null;

  const submit = async (raw = text) => {
    const said = String(raw ?? "").trim();
    if (stream || (!said && !quotes.length)) return;
    const body = [...quotes.map((q) => quoted(q.text)), said || t("sokiAi.window.explainThis")].join("\n\n").slice(0, LIMITS.text);
    if (!ready) {
      setText(said);
      return;
    }
    const kept = quotes;
    setText("");
    setQuotes([]);
    if (!(await chat.send(body))) {
      setText((cur) => cur || said);
      setQuotes((cur) => (cur.length ? cur : kept));
    }
  };
  latest.current = submit;

  useEffect(
    () =>
      onAiOpen((detail) => {
        setOpen(true);
        if (detail.fresh) chat.reset();
        if (detail.conv) chat.load(detail.conv);
        if (detail.quote) setQuotes((list) => [...list, { id: Math.random(), text: detail.quote }].slice(-4));
        if (detail.text) {
          setText(detail.text);
          if (detail.send) waiting.current = detail.text;
        }
        if (detail.pen) setPen(true);
        chat.refresh();
      }),
    [],
  );

  useEffect(() => {
    if (!waiting.current || !status) return;
    const said = waiting.current;
    waiting.current = null;
    if (ready && !stream) latest.current(said);
  });

  useEffect(() => {
    const query = window.matchMedia("(max-width: 899px)");
    const sync = () => setMobile(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  const hidden = pathname.startsWith("/soki-ai") || off?.includes("ai");
  const shown = open && !hidden;
  useEffect(() => {
    const root = document.documentElement;
    if (shown) root.dataset.ai = "open";
    else delete root.dataset.ai;
    return () => delete root.dataset.ai;
  }, [shown]);

  useEffect(() => {
    if (!shown || !mobile || !window.visualViewport) return undefined;
    const view = window.visualViewport;
    const sync = () => document.documentElement.style.setProperty("--ai-kb", `${Math.max(0, window.innerHeight - view.height - view.offsetTop)}px`);
    sync();
    view.addEventListener("resize", sync);
    view.addEventListener("scroll", sync);
    return () => {
      view.removeEventListener("resize", sync);
      view.removeEventListener("scroll", sync);
      document.documentElement.style.removeProperty("--ai-kb");
    };
  }, [shown, mobile]);

  useEffect(() => paint(quotes.map((q) => q.range).filter((r) => r?.startContainer?.isConnected)), [quotes]);
  useEffect(() => {
    setPen(false);
    setQuotes((list) => (list.some((q) => q.range) ? list.map(({ range, ...q }) => q) : list));
  }, [pathname]);

  useLayoutEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, stream, failure, shown]);

  useLayoutEffect(() => {
    const el = area.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(140, el.scrollHeight)}px`;
  }, [text, shown]);

  const pick = (range) => {
    const said = range ? textOf(range) : "";
    if (said.length < 2) return toast(t("sokiAi.window.penEmpty"), { icon: "info" });
    setQuotes((list) => [...list, { id: Math.random(), text: said, range }].slice(-4));
    setPen(false);
    if (!phone()) requestAnimationFrame(() => area.current?.focus());
  };

  const sharing = async () => {
    const res = await postJSON("/api/ai/share", { id: conv.id });
    if (!res.ok) return toast(t("sokiAi.toasts.failed"), { icon: "error" });
    setShare(`${window.location.origin}${res.url}`);
  };

  const last = messages.at(-1);
  const study = STUDY.test(pathname);
  if (hidden) return null;

  return (
    <>
      <AnimatePresence>
        {study && !open && (
          <motion.button type="button" className={styles.launch} data-needs-net="" onClick={() => (setOpen(true), chat.refresh())} aria-label={t("sokiAi.window.open")} title={t("sokiAi.window.open")} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} whileTap={{ scale: 0.94 }} transition={spring.ios}>
            <SokiMascot variant="full" className={styles.launchCat} />
            <span>{t("sokiAi.window.ask")}</span>
          </motion.button>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {open && (
          <motion.section
            className={styles.window}
            data-ai-window=""
            data-tall={tall || undefined}
            data-pen={pen || undefined}
            role="complementary"
            aria-label="Soki AI"
            initial={mobile ? { y: "100%" } : { opacity: 0, x: 24 }}
            animate={mobile ? { y: 0 } : { opacity: 1, x: 0 }}
            exit={mobile ? { y: "100%" } : { opacity: 0, x: 24 }}
            transition={spring.ios}
            drag={mobile ? "y" : false}
            dragListener={false}
            dragControls={drag}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.2, bottom: 0.7 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 110 || info.velocity.y > 600) tall ? setTall(false) : setOpen(false);
              else if (info.offset.y < -50 || info.velocity.y < -400) setTall(true);
            }}
          >
            <header className={styles.head} onPointerDown={(e) => mobile && !e.target.closest("button, a") && drag.start(e)}>
              <span className={styles.grab} />
              <span className={styles.name}>
                <b>Soki AI</b>
                {conv?.title && <small dir="auto">{conv.title}</small>}
              </span>
              <IconButton icon="editNote" label={t("sokiAi.newChat")} onClick={chat.reset} disabled={!messages.length} />
              <IconButton icon="share" label={t("sokiAi.window.share")} onClick={sharing} disabled={!conv || !messages.length || Boolean(stream)} />
              <Link href={conv ? `/soki-ai?c=${conv.id}` : "/soki-ai"} className={styles.full} aria-label={t("sokiAi.window.full")} title={t("sokiAi.window.full")}>
                <Icon name="openNew" size={20} />
              </Link>
              <IconButton icon="close" label={t("sokiAi.close")} onClick={() => setOpen(false)} />
            </header>

            <div className={styles.scroll} ref={scroller}>
              {!messages.length && !stream && (
                <div className={styles.empty}>
                  <SokiMascot variant="full" className={styles.cat} />
                  <p className="title-medium">{t("sokiAi.window.title")}</p>
                  <div className={styles.quick}>
                    {QUICK.map((id) => (
                      <button key={id} type="button" onClick={() => submit(t(`sokiAi.window.quick.${id}.say`))} disabled={!ready}>
                        {t(`sokiAi.window.quick.${id}.label`)}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {messages.map((m, i) =>
                m.role === "user" ? (
                  <UserMessage key={m.id} message={m} animate={String(m.id).startsWith("tmp-")} />
                ) : (
                  <AssistantMessage key={m.id} message={m} isLast={i === messages.length - 1} canAct={ready && !stream} onRegenerate={chat.again} onContinue={() => submit(t("sokiAi.continuePrompt"))} />
                ),
              )}
              {stream && <AssistantMessage message={{ id: "stream", role: "assistant", text: stream.text }} streaming animate />}
              {!stream && failure && last?.role === "user" && <FailureRow code={failure} onRetry={chat.again} canRetry={ready} />}
            </div>

            {blocked && (
              <div className={styles.need} role="status">
                <Icon name={blocked === "key" ? "lock" : "schedule"} size={20} />
                <p>{blocked === "key" ? t("sokiAi.window.needKey") : blocked === "limit" ? t("sokiAi.limitBody", { n: status.dailyLimit }) : t("sokiAi.readyBody")}</p>
                {blocked === "key" && <Link href={off?.includes("keys") ? "/settings#ai-models" : "/keys"}>{t("sokiAi.window.addKey")}</Link>}
              </div>
            )}

            <div className={styles.composer}>
              {quotes.length > 0 && (
                <ul className={styles.quotes}>
                  {quotes.map((q) => (
                    <li key={q.id}>
                      <span dir="auto">
                        <Inline text={q.text} plain />
                      </span>
                      <button type="button" aria-label={t("sokiAi.window.removeQuote")} onClick={() => setQuotes((list) => list.filter((x) => x.id !== q.id))}>
                        <Icon name="close" size={16} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <textarea
                ref={area}
                rows={1}
                value={text}
                dir="auto"
                maxLength={LIMITS.text}
                placeholder={t(quotes.length ? "sokiAi.window.askQuote" : "sokiAi.window.placeholder")}
                aria-label={t("sokiAi.placeholder")}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing || (phone() && !e.ctrlKey)) return;
                  e.preventDefault();
                  submit();
                }}
              />
              <div className={styles.tools}>
                <button type="button" className={styles.penBtn} data-on={pen || undefined} aria-pressed={pen} onClick={() => setPen((p) => !p)} title={t("sokiAi.window.penHelp")}>
                  <Icon name="edit" size={18} />
                  {t("sokiAi.window.pen")}
                </button>
                <ModelPicker model={model} onModel={setModel} states={status?.models} onKeys={chat.refresh} />
                <span className={styles.space} />
                <button type="button" className={styles.send} onClick={() => (stream ? chat.stop() : submit())} disabled={!stream && (!ready || (!text.trim() && !quotes.length))} aria-label={t(stream ? "sokiAi.stop" : "sokiAi.send")}>
                  <Icon name={stream ? "stop" : "arrowUp"} size={20} />
                </button>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
      {pen && open && <Pen onPick={pick} onDone={() => setPen(false)} />}
      <SendTo open={Boolean(share)} onClose={() => setShare(null)} url={share} title={t("sokiAi.window.share")} />
    </>
  );
}
