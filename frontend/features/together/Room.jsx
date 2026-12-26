"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useDragControls } from "motion/react";
import Avatar from "../../components/Avatar";
import Button from "../../components/Button";
import Icon from "../../components/Icon";
import { useToast } from "../../components/Providers";
import { useI18n } from "../../i18n/I18nProvider";
import { deleteJSON, patchJSON, postJSON } from "../../lib/api";
import { roomStore, setRoomMarks, setRoomView } from "../../live/roomView";
import { getLive } from "../../live/live";
import { useLiveEvent } from "../../live/useLive";
import { spring } from "../../motion/springs";
import { InviteDialog, roomError, RoomTimer, SettingsDialog, TimerDialog } from "./Dialogs";
import { ChatPanel, NotesPanel, PeoplePanel, Progress } from "./Panels";
import Picker from "./Picker";
import useRoom from "./useRoom";
import { createVoice } from "./voice";
import { VideoPlayer, WatchPanel } from "./Watch";
import styles from "./Together.module.css";

const TABS = [
  { key: "chat", icon: "chat" },
  { key: "people", icon: "groups" },
  { key: "watch", icon: "smartDisplay" },
  { key: "notes", icon: "editNote" },
];
const SOLO = /^\/(whiteboard|lab\/fonctions|soki-ai|messages)/;
const REACTIONS = ["thumbUp", "heart", "laugh", "wow", "lightbulb"];
const QUIET = { on: false, muted: true, deaf: false, sharing: null, view: null, talking: [], screens: [], links: {} };
const bare = (p) => String(p ?? "").split("?")[0];

function Stream({ stream, label, big, onBig, mirror }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current && ref.current.srcObject !== stream) ref.current.srcObject = stream;
  }, [stream]);
  return (
    <button type="button" className={styles.tile} data-big={big || undefined} onClick={onBig}>
      <video ref={ref} autoPlay playsInline muted data-mirror={mirror || undefined} />
      <span dir="auto">{label}</span>
    </button>
  );
}

function typingNow() {
  const at = (doc) => {
    const el = doc?.activeElement;
    if (el?.tagName === "IFRAME") {
      try {
        return at(el.contentDocument);
      } catch {
        return true;
      }
    }
    return Boolean(el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT", "MATH-FIELD"].includes(el.tagName)));
  };
  return at(document);
}

export default function Room({ initial, me, ice, catalog }) {
  const { t } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const out = useCallback(() => {
    toast(t("together.closed"));
    router.replace("/together");
  }, [router, t, toast]);
  const api = useRoom(initial, me, out);
  const { ch, room, members, say, lead, now, online } = api;

  const [ws, setWs] = useState("group");
  const [path, setPath] = useState(initial.activity?.path ?? null);
  const [boot, setBoot] = useState(0);
  const [at, setAt] = useState(null);
  const [title, setTitle] = useState(null);
  const [loading, setLoading] = useState(Boolean(initial.activity));
  const [tab, setTab] = useState("chat");
  const [panel, setPanel] = useState(true);
  const [phone, setPhone] = useState("page");
  const [follow, setFollow] = useState(null);
  const [dialog, setDialog] = useState(null);
  const [bigVideo, setBigVideo] = useState(false);
  const [bigTile, setBigTile] = useState(null);
  const [hand, setHand] = useState(false);
  const [voice, setVoice] = useState(QUIET);
  const [ptt, setPtt] = useState(initial.talk === "ptt");
  const [held, setHeld] = useState(false);
  const [bursts, setBursts] = useState([]);
  const [unread, setUnread] = useState(0);
  const frame = useRef(null);
  const screen = useRef(null);
  const grip = useDragControls();
  const engine = useRef(null);
  const mine = members.find((m) => m.me);
  const names = useMemo(() => Object.fromEntries(members.map((m) => [m.username, m.displayName])), [members]);
  const solo = SOLO.test(path ?? "");

  const go = useCallback((nextPath, nextWs) => {
    if (nextWs) setWs(nextWs);
    setPath(nextPath);
    setAt(nextPath);
    setLoading(Boolean(nextPath));
    setBoot((n) => n + 1);
  }, []);

  const view = useMemo(() => ({ ch, id: room.id, ws, me: me.username, color: room.me, names, owner: room.owner }), [ch, room.id, ws, me.username, room.me, names, room.owner]);
  useLayoutEffect(() => setRoomView(view), [view]);
  useEffect(() => setRoomMarks(room.marks), [room.marks]);
  useEffect(() => {
    const store = roomStore();
    store.onPath = (p) => {
      if (p.startsWith("/together")) {
        router.push(p);
        return;
      }
      setAt(p);
      setLoading(false);
      setTimeout(() => setTitle(frame.current?.contentDocument?.title.replace(/ · Soki$/, "") || null), 400);
    };
    store.onQuote = async (text) => {
      const res = await postJSON(`/api/messages/c/${initial.convId}/messages`, { body: `« ${text} »`, clientId: crypto.randomUUID?.() ?? `${Date.now()}` });
      if (res.ok) toast(t("together.quoted"));
    };
    return () => {
      setRoomView(null);
      setRoomMarks([]);
      store.onPath = null;
      store.onQuote = null;
    };
  }, [initial.convId, router, t, toast]);

  const shown = room.activity?.path ?? null;
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      if (shown === path) return;
    }
    setFollow(null);
    if (bare(shown) !== bare(at) || !shown) go(shown);
  }, [room.activity?.at]);

  useEffect(() => {
    getLive().setState(ch, { color: room.me, ws, path: at, title, hand });
  }, [ch, room.me, ws, at, title, hand]);

  const leader = follow ? members.find((m) => m.username === follow) : null;
  const leadPath = leader?.state?.path;
  const leadWs = leader?.state?.ws;
  useEffect(() => {
    if (!follow) return;
    if (!leader?.here) {
      setFollow(null);
      return;
    }
    if (leadPath && (bare(leadPath) !== bare(at) || (leadWs ?? "group") !== ws)) go(leadPath, leadWs ?? "group");
  }, [follow, leadPath, leadWs, leader?.here]);

  useEffect(() => {
    engine.current = createVoice({ ch, ice, onChange: setVoice });
    return () => engine.current?.destroy();
  }, [ch, ice]);
  useEffect(() => setPtt(room.talk === "ptt"), [room.talk]);
  useEffect(() => {
    engine.current?.setGate(!ptt || held);
  }, [ptt, held, voice.on]);
  useEffect(() => {
    if (!ptt || !voice.on) return undefined;
    const down = (e) => {
      if (e.code !== "Space" || typingNow()) return;
      e.preventDefault();
      if (!e.repeat) setHeld(true);
    };
    const up = (e) => e.code === "Space" && setHeld(false);
    const blur = () => setHeld(false);
    const doc = frame.current?.contentDocument;
    const targets = [document, doc].filter(Boolean);
    for (const d of targets) {
      d.addEventListener("keydown", down);
      d.addEventListener("keyup", up);
    }
    window.addEventListener("blur", blur);
    return () => {
      for (const d of targets) {
        d.removeEventListener("keydown", down);
        d.removeEventListener("keyup", up);
      }
      window.removeEventListener("blur", blur);
    };
  }, [ptt, voice.on, boot, loading]);

  const talk = async () => {
    if (voice.on) {
      engine.current.leave();
      return;
    }
    try {
      await engine.current.start();
    } catch (e) {
      toast(t(e.message === "insecure" ? "together.voice.insecure" : e.message === "NotAllowedError" ? "together.voice.denied" : "together.voice.noMic"), { icon: "micOff" });
    }
  };
  const share = async (kind) => {
    if (!voice.on) await talk();
    try {
      await engine.current.share(kind);
    } catch (e) {
      if (e.name !== "NotAllowedError") toast(t("together.voice.shareFailed"), { icon: "error" });
    }
  };

  const burst = useCallback((r, by, color) => {
    const id = Math.random();
    setBursts((b) => [...b.slice(-14), { id, r, by, color, x: 12 + Math.random() * 60 }]);
    setTimeout(() => setBursts((b) => b.filter((x) => x.id !== id)), 2600);
  }, []);
  useLiveEvent("wave", (m) => {
    if (m.ch !== ch || !REACTIONS.includes(m.d.r)) return;
    const who = members.find((x) => x.tab === m.from);
    burst(m.d.r, who?.displayName ?? "", who?.color);
  });
  const react = (r) => {
    say("wave", { r });
    burst(r, "", room.me);
  };

  const chatOpen = tab === "chat" && (phone === "chat" || panel);
  useLiveEvent("msg", (m) => m.d.conv === room.convId && !chatOpen && setUnread((n) => n + 1));
  useEffect(() => {
    if (chatOpen) setUnread(0);
  }, [chatOpen]);

  const pick = (next) => {
    if (lead) say("activity", { path: next });
    else go(next);
  };
  const board = async () => {
    const res = await postJSON(`/api/together/${room.id}/board`);
    if (res.ok) pick(`/whiteboard/${res.id}`);
    else toast(roomError(t, res), { icon: "error" });
  };
  const kick = async (m) => {
    const res = await patchJSON(`/api/together/${room.id}`, { kick: m.username });
    toast(res.ok ? t("together.people.kicked", { name: m.displayName }) : roomError(t, res), res.ok ? undefined : { icon: "error" });
  };
  const quit = async () => {
    const res = await deleteJSON(`/api/together/${room.id}`, {});
    if (res.ok) router.replace("/together");
    else toast(roomError(t, res), { icon: "error" });
  };
  const openWs = (name) => {
    setFollow(null);
    if (name === ws && at) return;
    go(at ?? shown, name);
    setPhone("page");
  };
  const openPanel = (key) => {
    if (tab === key && panel) setPanel(false);
    else {
      setTab(key);
      setPanel(true);
    }
  };

  const here = members.filter((m) => m.here);
  const own = typeof window === "undefined" ? null : getLive().channel(ch)?.state;
  const shared = here.map((m) => (m.me ? own : m.state)).filter((s) => s?.shared && bare(s.shared.path) === bare(shown)).sort((a, b) => b.shared.done - a.shared.done)[0]?.shared;
  const wander = at && shown && bare(at) !== bare(shown);
  const inWs = (name) => here.filter((m) => !m.me && (m.state?.ws ?? "group") === name && m.username !== name);
  const camLabel = (s) => members.find((m) => m.tab === s.tab)?.displayName ?? "";
  const tiles = [...(voice.view ? [{ tab: "me", stream: voice.view, me: true }] : []), ...voice.screens];

  return (
    <div className={styles.room} data-phone={phone} data-panel={panel || undefined} style={{ "--me": room.me }}>
      <header className={styles.head}>
        <Link href="/together" className={styles.headBtn} aria-label={t("together.back")} title={t("together.back")}>
          <Icon name="arrowBack" size={22} flipRtl />
        </Link>
        <div className={styles.headName}>
          <b dir="auto">{room.name}</b>
          <small dir="auto">{online ? (title && path ? title : t("together.inside", { n: here.length })) : t("together.reconnecting")}</small>
        </div>
        <span className={styles.headFaces}>
          {here.slice(0, 5).map((m) => (
            <span key={m.username} className={styles.face} style={{ "--c": m.color }} data-talking={(m.tab && voice.talking.includes(m.tab)) || undefined} title={m.displayName}>
              <Avatar avatar={m.avatar} name={m.displayName} size={30} />
            </span>
          ))}
          {here.length > 5 && <i>+{here.length - 5}</i>}
        </span>
        <RoomTimer api={api} onOpen={() => setDialog("timer")} />
        <Button size="small" icon="personAdd" className={styles.wide} onClick={() => setDialog("invite")}>
          {t("together.invite.button")}
        </Button>
        <button type="button" className={`${styles.headBtn} ${styles.narrow}`} onClick={() => setDialog("invite")} aria-label={t("together.invite.button")}>
          <Icon name="personAdd" size={21} />
        </button>
        {room.owner && (
          <button type="button" className={styles.headBtn} onClick={() => setDialog("settings")} aria-label={t("together.settings.title")} title={t("together.settings.title")}>
            <Icon name="tune" size={21} />
          </button>
        )}
        <button type="button" className={styles.headBtn} data-stop="" onClick={quit} aria-label={t("together.quit")} title={t("together.quit")}>
          <Icon name="logout" size={21} flipRtl />
        </button>
      </header>

      <div className={styles.stage}>
        {path && (
          <div className={styles.strip}>
            {!solo && (
              <div className={styles.spaces} role="tablist" aria-label={t("together.ws.label")}>
                <button type="button" role="tab" aria-selected={ws === "group"} data-on={ws === "group" || undefined} onClick={() => openWs("group")}>
                  <Icon name="groups" size={20} />
                  <span>{t("together.ws.group")}</span>
                  <Progress value={shared} color="var(--md-sys-color-primary)" />
                </button>
                {members.filter((m) => m.here || ws === m.username).map((m) => {
                  const state = m.me ? own : m.state;
                  const value = state?.mine && bare(state.mine.path) === bare(at) ? state.mine : null;
                  return (
                    <button key={m.username} type="button" role="tab" aria-selected={ws === m.username} data-on={ws === m.username || undefined} style={{ "--c": m.color }} onClick={() => openWs(m.username)} title={m.me ? t("together.ws.mineHint") : t("together.ws.openHint", { name: m.displayName })}>
                      <span className={styles.face}>
                        <Avatar avatar={m.avatar} name={m.displayName} size={22} />
                      </span>
                      <span dir="auto">{m.me ? t("together.ws.mine") : m.displayName}</span>
                      <Progress value={value} color={m.color} />
                      {inWs(m.username).map((x) => (
                        <i key={x.username} className={styles.dot} style={{ background: x.color }} title={x.displayName} />
                      ))}
                    </button>
                  );
                })}
              </div>
            )}
            <span className={styles.stripEnd}>
              {wander && lead && (
                <button type="button" onClick={() => say("activity", { path: at })}>
                  <Icon name="groups" size={18} />
                  <span>{t("together.bring")}</span>
                </button>
              )}
              {wander && (
                <button type="button" onClick={() => go(shown)}>
                  <Icon name="undo" size={18} />
                  <span>{t("together.rejoin")}</span>
                </button>
              )}
              <button type="button" onClick={() => setDialog("pick")}>
                <Icon name="book" size={18} />
                <span>{t(lead ? "together.change" : "together.browse")}</span>
              </button>
            </span>
          </div>
        )}
        {leader && (
          <div className={styles.following} style={{ "--c": leader.color }}>
            <Icon name="visibility" size={18} />
            {t("together.following", { name: leader.displayName })}
            <button type="button" onClick={() => setFollow(null)}>{t("together.stopFollow")}</button>
          </div>
        )}
        <div className={styles.screen} ref={screen}>
          {path ? (
            <iframe key={`${boot}|${ws}`} ref={frame} src={path} title={title ?? room.name} allow="fullscreen; clipboard-write; microphone" onLoad={() => setLoading(false)} />
          ) : (
            <Welcome t={t} lead={lead} onPick={() => setDialog("pick")} onBoard={board} onWatch={() => { setTab("watch"); setPanel(true); setPhone("chat"); }} onCode={() => pick("/lab/programmation")} />
          )}
          {path && loading && <div className={styles.cover} aria-busy="true" />}
          {room.stage && (
            <motion.div className={styles.show} data-big={bigVideo || !path || undefined} drag={!bigVideo && Boolean(path)} dragListener={false} dragControls={grip} dragConstraints={screen} dragMomentum={false} dragElastic={0} animate={bigVideo || !path ? { x: 0, y: 0 } : undefined} transition={{ duration: 0 }}>
              <header onPointerDown={(e) => !e.target.closest("button") && grip.start(e)}>
                <Icon name={room.stage.type === "video" ? "smartDisplay" : "globe"} size={18} />
                <b dir="auto">{room.stage.type === "video" ? room.stage.item.title : room.stage.title}</b>
                {path && (
                  <button type="button" onClick={() => setBigVideo((b) => !b)} aria-label={t(bigVideo ? "together.watch.small" : "together.watch.big")} title={t(bigVideo ? "together.watch.small" : "together.watch.big")}>
                    <Icon name={bigVideo ? "fullscreenExit" : "fullscreen"} size={20} />
                  </button>
                )}
                {lead && (
                  <button type="button" onClick={() => say("stage", { op: "close" })} aria-label={t("together.watch.stop")} title={t("together.watch.stop")}>
                    <Icon name="close" size={20} />
                  </button>
                )}
              </header>
              {room.stage.type === "video" ? <VideoPlayer stage={room.stage} now={now} lead={lead} say={say} /> : <iframe src={room.stage.url} title={room.stage.title} sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-presentation" referrerPolicy="no-referrer" allow="fullscreen" />}
            </motion.div>
          )}
          {tiles.length > 0 && (
            <div className={styles.tiles}>
              {tiles.map((s) => (
                <Stream key={s.tab} stream={s.stream} mirror={s.me && voice.sharing === "camera"} label={s.me ? t("together.ws.mine") : camLabel(s)} big={bigTile === s.tab} onBig={() => setBigTile((b) => (b === s.tab ? null : s.tab))} />
              ))}
            </div>
          )}
          <div className={styles.bursts} aria-hidden="true">
            <AnimatePresence>
              {bursts.map((b) => (
                <motion.span key={b.id} style={{ insetInlineStart: `${b.x}%`, "--c": b.color }} initial={{ y: 0, opacity: 0, scale: 0.6 }} animate={{ y: -220, opacity: [0, 1, 1, 0], scale: 1 }} transition={{ duration: 2.4, ease: "easeOut" }}>
                  <Icon name={b.r} size={30} />
                  {b.by && <small dir="auto">{b.by}</small>}
                </motion.span>
              ))}
            </AnimatePresence>
          </div>
        </div>

        <div className={styles.dock} role="toolbar" aria-label={t("together.voice.bar")}>
          <button type="button" className={styles.join} data-on={voice.on || undefined} onClick={talk} title={t(voice.on ? "together.voice.leave" : "together.voice.join")}>
            <Icon name={voice.on ? "callEnd" : "call"} size={21} />
            <span>{t(voice.on ? "together.voice.leave" : "together.voice.join")}</span>
          </button>
          {voice.on && (
            <>
              {ptt ? (
                <button
                  type="button"
                  className={styles.ptt}
                  data-on={held || undefined}
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    setHeld(true);
                  }}
                  onPointerUp={() => setHeld(false)}
                  onPointerCancel={() => setHeld(false)}
                  onContextMenu={(e) => e.preventDefault()}
                >
                  <Icon name={held ? "mic" : "micOff"} size={21} />
                  <span>{t("together.voice.hold")}</span>
                </button>
              ) : (
                <button type="button" data-off={voice.muted || undefined} aria-pressed={voice.muted} aria-label={t(voice.muted ? "together.voice.unmute" : "together.voice.mute")} title={t(voice.muted ? "together.voice.unmute" : "together.voice.mute")} onClick={() => !engine.current.setMuted(!voice.muted) && toast(t("together.voice.noMic"), { icon: "micOff" })}>
                  <Icon name={voice.muted ? "micOff" : "mic"} size={21} />
                </button>
              )}
              <button type="button" data-on={ptt || undefined} aria-pressed={ptt} aria-label={t("together.voice.ptt")} title={t("together.voice.ptt")} onClick={() => setPtt((p) => !p)}>
                <Icon name="radio" size={21} />
              </button>
              <button type="button" data-off={voice.deaf || undefined} aria-pressed={voice.deaf} aria-label={t("together.voice.deaf")} title={t("together.voice.deaf")} onClick={() => engine.current.setDeaf(!voice.deaf)}>
                <Icon name={voice.deaf ? "hearingOff" : "headphones"} size={21} />
              </button>
              <button type="button" data-on={voice.sharing === "camera" || undefined} aria-label={t("together.voice.camera")} title={t("together.voice.camera")} onClick={() => share("camera")}>
                <Icon name={voice.sharing === "camera" ? "videocamOff" : "videocam"} size={21} />
              </button>
              <button type="button" className={styles.pcOnly} data-on={voice.sharing === "screen" || undefined} aria-label={t("together.voice.screen")} title={t("together.voice.screen")} onClick={() => share("screen")}>
                <Icon name={voice.sharing === "screen" ? "stopScreenShare" : "screenShare"} size={21} />
              </button>
            </>
          )}
          <span className={styles.sep} />
          <button type="button" data-on={hand || undefined} aria-pressed={hand} aria-label={t("together.hand")} title={t("together.hand")} onClick={() => setHand((h) => !h)}>
            <Icon name="panTool" size={21} />
          </button>
          {REACTIONS.map((r) => (
            <button key={r} type="button" className={styles.react} aria-label={t("together.react")} onClick={() => react(r)}>
              <Icon name={r} size={21} />
            </button>
          ))}
        </div>
      </div>

      <aside className={styles.panel}>
        <nav className={styles.tabs} role="tablist">
          {TABS.map((x) => (
            <button key={x.key} type="button" role="tab" aria-selected={tab === x.key} data-on={(tab === x.key && panel) || undefined} onClick={() => openPanel(x.key)} aria-label={t(`together.tabs.${x.key}`)} title={t(`together.tabs.${x.key}`)}>
              <Icon name={x.icon} size={21} />
              <span>{t(`together.tabs.${x.key}`)}</span>
              {x.key === "chat" && unread > 0 && <i>{unread > 9 ? "9+" : unread}</i>}
            </button>
          ))}
        </nav>
        <div className={styles.panelIn}>
          <div className={styles.pane} hidden={tab !== "chat"}>
            <ChatPanel convId={room.convId} onGone={out} />
          </div>
          {tab === "people" && <PeoplePanel api={api} voice={voice} own={own} follow={follow} onFollow={(u) => { setFollow(u); if (u) setPhone("page"); }} onOpen={openWs} onKick={kick} onInvite={() => setDialog("invite")} />}
          {tab === "watch" && <WatchPanel api={api} onOpen={() => { setBigVideo(true); setPhone("page"); }} />}
          {tab === "notes" && <NotesPanel api={api} />}
        </div>
      </aside>

      <nav className={styles.phoneBar} aria-label={room.name}>
        {[{ key: "page", icon: "book" }, ...TABS].map((x) => {
          const on = x.key === "page" ? phone === "page" : phone === "chat" && tab === x.key;
          return (
            <button key={x.key} type="button" data-on={on || undefined} onClick={() => { if (x.key === "page") setPhone("page"); else { setTab(x.key); setPanel(true); setPhone("chat"); } }}>
              <Icon name={x.icon} size={22} />
              <span>{t(`together.tabs.${x.key}`)}</span>
              {x.key === "chat" && unread > 0 && <i>{unread > 9 ? "9+" : unread}</i>}
            </button>
          );
        })}
      </nav>

      <Picker open={dialog === "pick"} onClose={() => setDialog(null)} catalog={catalog} onPick={pick} onBoard={board} />
      <InviteDialog open={dialog === "invite"} onClose={() => setDialog(null)} room={room} />
      <TimerDialog open={dialog === "timer"} onClose={() => setDialog(null)} api={api} />
      {room.owner && <SettingsDialog open={dialog === "settings"} onClose={() => setDialog(null)} room={room} onEnded={() => router.replace("/together")} />}
    </div>
  );
}

function Welcome({ t, lead, onPick, onBoard, onWatch, onCode }) {
  const cards = [
    { key: "study", icon: "school", run: onPick },
    { key: "code", icon: "code", run: onCode },
    { key: "board", icon: "whiteboard", run: onBoard },
    { key: "watch", icon: "smartDisplay", run: onWatch },
  ];
  return (
    <motion.div className={styles.welcome} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={spring.iosSoft}>
      <img src="/brand/soki-mascot.png" alt="" width="120" height="120" />
      <h2>{t("together.welcome.title")}</h2>
      <p>{t(lead ? "together.welcome.lead" : "together.welcome.wait")}</p>
      <div>
        {cards.map((c) => (
          <button key={c.key} type="button" onClick={c.run}>
            <Icon name={c.icon} size={28} />
            <b>{t(`together.welcome.${c.key}`)}</b>
            <small>{t(`together.welcome.${c.key}Sub`)}</small>
          </button>
        ))}
      </div>
    </motion.div>
  );
}
