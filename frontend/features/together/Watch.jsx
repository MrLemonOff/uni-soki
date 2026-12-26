"use client";

import { useEffect, useRef, useState } from "react";
import Button from "../../components/Button";
import Icon from "../../components/Icon";
import { useToast } from "../../components/Providers";
import { useI18n } from "../../i18n/I18nProvider";
import { getJSON } from "../../lib/api";
import styles from "./Together.module.css";

const DRIFT = 1.6;
let api = null;

function loadApi() {
  api ??= new Promise((done, fail) => {
    if (window.YT?.Player) {
      done(window.YT);
      return;
    }
    const before = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      before?.();
      done(window.YT);
    };
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.onerror = () => {
      api = null;
      fail(new Error("offline"));
    };
    document.head.append(script);
  });
  return api;
}

export function VideoPlayer({ stage, now, lead, say }) {
  const { t } = useI18n();
  const box = useRef(null);
  const player = useRef(null);
  const quiet = useRef(0);
  const latest = useRef(stage);
  latest.current = stage;
  const can = useRef(lead);
  can.current = lead;
  const [ready, setReady] = useState(false);
  const [silent, setSilent] = useState(false);
  const [failed, setFailed] = useState(null);

  const target = () => {
    const s = latest.current;
    return s.pos + (s.playing ? Math.max(0, now() - s.at) / 1000 : 0);
  };

  const align = () => {
    const p = player.current;
    const s = latest.current;
    if (!p?.getPlayerState) return;
    quiet.current = Date.now() + 1200;
    if (p.getVideoData?.().video_id !== s.item.video) {
      p.loadVideoById({ videoId: s.item.video, startSeconds: target() });
      if (!s.playing) setTimeout(() => p.pauseVideo(), 500);
      return;
    }
    if (Math.abs(p.getCurrentTime() - target()) > DRIFT) p.seekTo(target(), true);
    const state = p.getPlayerState();
    if (s.playing && state !== 1 && state !== 3) p.playVideo();
    if (!s.playing && state === 1) p.pauseVideo();
  };
  const run = useRef(align);
  run.current = align;

  useEffect(() => {
    let dead = false;
    let made = null;
    loadApi()
      .then((YT) => {
        if (dead) return;
        const host = document.createElement("div");
        box.current.replaceChildren(host);
        made = new YT.Player(host, {
          host: "https://www.youtube-nocookie.com",
          width: "100%",
          height: "100%",
          videoId: latest.current.item.video,
          playerVars: { autoplay: latest.current.playing ? 1 : 0, start: Math.floor(target()), playsinline: 1, rel: 0, origin: window.location.origin },
          events: {
            onReady: () => {
              if (dead) return;
              player.current = made;
              setReady(true);
              run.current();
              setTimeout(() => {
                if (dead || !latest.current.playing || made.getPlayerState() === 1 || made.getPlayerState() === 3) return;
                made.mute();
                quiet.current = Date.now() + 1500;
                made.playVideo();
                setSilent(true);
              }, 1800);
            },
            onError: (e) => setFailed(e.data === 101 || e.data === 150 ? "blocked" : "error"),
            onStateChange: ({ data }) => {
              const s = latest.current;
              if (data === 1) setFailed(null);
              if (data === 0) {
                if (s.playing) say("stage", { op: "next", after: s.item.id });
                return;
              }
              if (Date.now() < quiet.current || (data !== 1 && data !== 2)) return;
              const playing = data === 1;
              const pos = made.getCurrentTime();
              if (playing === s.playing && Math.abs(pos - target()) < DRIFT) return;
              if (can.current) say("stage", { op: "sync", playing, pos });
              else run.current();
            },
          },
        });
      })
      .catch(() => setFailed("error"));
    return () => {
      dead = true;
      player.current = null;
      made?.destroy?.();
    };
  }, []);

  useEffect(() => {
    setFailed(null);
    if (ready) run.current();
  }, [ready, stage.at, stage.playing, stage.item.id]);

  useEffect(() => {
    if (!ready) return undefined;
    const id = setInterval(() => {
      const p = player.current;
      if (!p || !latest.current.playing || Date.now() < quiet.current || p.getPlayerState() !== 1) return;
      const gap = Math.abs(p.getCurrentTime() - target());
      if (gap < DRIFT) return;
      if (can.current && gap > 4) say("stage", { op: "sync", playing: true, pos: p.getCurrentTime() });
      else run.current();
    }, 2500);
    return () => clearInterval(id);
  }, [ready]);

  return (
    <div className={styles.video}>
      <div ref={box} className={styles.videoBox} />
      {silent && (
        <button
          type="button"
          className={styles.unmute}
          onClick={() => {
            player.current?.unMute();
            setSilent(false);
          }}
        >
          <Icon name="volumeOff" size={18} />
          {t("together.watch.unmute")}
        </button>
      )}
      {failed && (
        <div className={styles.videoFail}>
          <Icon name="error" size={28} />
          <p>{t(`together.watch.${failed}`)}</p>
          {lead && (
            <Button size="small" icon="skipNext" onClick={() => say("stage", { op: "next", after: stage.item.id })}>
              {t("together.watch.next")}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

const looksLikeUrl = (q) => /^(https?:\/\/)?[\w-]+(\.[\w-]+)+([/?#].*)?$/i.test(q);
const videoOf = (q) => q.match(/(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([A-Za-z0-9_-]{11})/)?.[1] ?? null;

export function WatchPanel({ api: r, onOpen }) {
  const { t, locale } = useI18n();
  const toast = useToast();
  const { room, say, lead } = r;
  const [kind, setKind] = useState("video");
  const [q, setQ] = useState("");
  const [hits, setHits] = useState(null);
  const [busy, setBusy] = useState(false);

  const addVideo = (item) => {
    say("stage", { op: "add", video: item.video, title: item.title });
    toast(t(room.stage?.type === "video" ? "together.watch.queued" : "together.watch.started"));
    if (room.stage?.type !== "video") onOpen();
  };
  const openSite = async (url, title) => {
    setBusy(true);
    const res = await getJSON(`/api/together/site?url=${encodeURIComponent(url)}`);
    setBusy(false);
    if (!res.site?.ok) {
      toast(t("together.watch.siteBlocked"), { icon: "error" });
      window.open(res.site?.url ?? url, "_blank", "noopener,noreferrer");
      return;
    }
    say("stage", { op: "web", url: res.site.url, title: title || res.site.title });
    onOpen();
  };
  const search = async (e) => {
    e.preventDefault();
    const text = q.trim();
    if (!text) return;
    const video = videoOf(text);
    if (looksLikeUrl(text) && !video) {
      openSite(/^https?:\/\//i.test(text) ? text.replace(/^http:/i, "https:") : `https://${text}`);
      return;
    }
    setBusy(true);
    const res = await getJSON(`/api/together/search?${new URLSearchParams({ kind, q: text, lang: locale })}`);
    setBusy(false);
    if (!res.ok) {
      toast(t("together.watch.slow"), { icon: "error" });
      return;
    }
    setHits({ kind, off: res.off, items: res.items, q: text });
  };

  return (
    <div className={styles.panelBody}>
      <form className={styles.search} onSubmit={search}>
        <input type="search" dir="auto" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t(kind === "video" ? "together.watch.findVideo" : "together.watch.findSite")} aria-label={t("together.watch.find")} />
        <button type="submit" disabled={busy || !q.trim()} aria-label={t("together.watch.find")}>
          <Icon name={busy ? "hourglass" : "search"} size={20} />
        </button>
      </form>
      <div className={styles.chips} role="tablist">
        {["video", "web"].map((k) => (
          <button key={k} type="button" role="tab" aria-selected={kind === k} data-on={kind === k || undefined} onClick={() => { setKind(k); setHits(null); }}>
            <Icon name={k === "video" ? "smartDisplay" : "globe"} size={18} />
            {t(`together.watch.${k}`)}
          </button>
        ))}
      </div>

      {hits && (
        <section className={styles.hits}>
          <header>
            <b>{t("together.watch.results")}</b>
            <button type="button" onClick={() => setHits(null)} aria-label={t("common.close")}>
              <Icon name="close" size={18} />
            </button>
          </header>
          {hits.off && (
            <p className={styles.hint}>
              {t("together.watch.noKey")}
              <a href={`https://www.youtube.com/results?search_query=${encodeURIComponent(hits.q)}`} target="_blank" rel="noopener noreferrer">
                {t("together.watch.onYoutube")}
              </a>
            </p>
          )}
          {!hits.off && !hits.items.length && <p className={styles.hint}>{t("together.watch.nothing")}</p>}
          {hits.items.map((x) =>
            x.video ? (
              <button key={x.video} type="button" className={styles.hitVideo} onClick={() => addVideo(x)}>
                <img src={x.image} alt="" width="96" height="54" loading="lazy" />
                <span>
                  <b dir="auto">{x.title}</b>
                  <small dir="auto">{x.by}</small>
                </span>
                <Icon name="add" size={20} />
              </button>
            ) : (
              <button key={x.url} type="button" className={styles.hitSite} disabled={busy || !lead} onClick={() => openSite(x.url, x.title)}>
                <b dir="auto">{x.title}</b>
                <span dir="auto">{x.text}</span>
                <small>{x.site}</small>
              </button>
            ),
          )}
        </section>
      )}

      {room.stage && (
        <section className={styles.nowOn}>
          <small>{t("together.watch.now")}</small>
          <b dir="auto">{room.stage.type === "video" ? room.stage.item.title : room.stage.title}</b>
          <div>
            <Button size="small" variant="tonal" icon="fullscreen" onClick={onOpen}>
              {t("together.watch.show")}
            </Button>
            {lead && room.queue.length > 0 && (
              <Button size="small" variant="tonal" icon="skipNext" onClick={() => say("stage", { op: "next" })}>
                {t("together.watch.next")}
              </Button>
            )}
            {lead && (
              <Button size="small" variant="text" icon="stop" onClick={() => say("stage", { op: "close" })}>
                {t("together.watch.stop")}
              </Button>
            )}
          </div>
        </section>
      )}
      {room.queue.length > 0 && (
        <section className={styles.queue}>
          <b>{t("together.watch.queue", { n: room.queue.length })}</b>
          <ol>
            {room.queue.map((x, i) => (
              <li key={x.id}>
                <img src={`https://i.ytimg.com/vi/${x.video}/default.jpg`} alt="" width="64" height="36" loading="lazy" />
                <span>
                  <b dir="auto">{x.title}</b>
                  <small>{x.by}</small>
                </span>
                {lead && i > 0 && (
                  <button type="button" onClick={() => say("stage", { op: "up", id: x.id })} aria-label={t("together.watch.up")} title={t("together.watch.up")}>
                    <Icon name="arrowUp" size={18} />
                  </button>
                )}
                {lead && (
                  <button type="button" onClick={() => say("stage", { op: "play", id: x.id })} aria-label={t("together.watch.play")} title={t("together.watch.play")}>
                    <Icon name="play" size={18} />
                  </button>
                )}
                {lead && (
                  <button type="button" onClick={() => say("stage", { op: "drop", id: x.id })} aria-label={t("together.watch.drop")} title={t("together.watch.drop")}>
                    <Icon name="close" size={18} />
                  </button>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}
      {!room.stage && !hits && (
        <div className={styles.empty}>
          <Icon name="smartDisplay" size={36} />
          <p>{t("together.watch.empty")}</p>
        </div>
      )}
    </div>
  );
}
