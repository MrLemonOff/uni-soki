"use client";

import { getLive } from "../../live/live";

const LEVEL_MS = 120;
const TALKING = 0.035;

export function createVoice({ ch, ice, onChange }) {
  const live = getLive();
  const peers = new Map();
  let mic = null;
  let view = null;
  let viewKind = null;
  let on = false;
  let muted = false;
  let deaf = false;
  let gate = true;
  let context = null;
  let meter = null;
  let stopped = false;
  const talking = new Set();

  const changed = () => onChange?.(state());
  const state = () => ({
    on,
    muted,
    deaf,
    sharing: viewKind,
    view,
    talking: [...talking],
    screens: [...peers.values()].filter((p) => p.video?.active && p.video.getVideoTracks().some((t) => !t.muted && t.readyState === "live")).map((p) => ({ tab: p.tab, stream: p.video })),
    links: Object.fromEntries([...peers.values()].map((p) => [p.tab, p.pc.connectionState])),
  });

  const signal = (tab, data) => live.send("rtc", null, data, { to: tab });

  const wants = (tab) => Boolean(live.channel(ch)?.peers.get(tab)?.state?.voice);

  function audioTrack() {
    return mic?.getAudioTracks()[0] ?? null;
  }

  function applyGate() {
    const track = audioTrack();
    if (track) track.enabled = !muted && gate;
  }

  function watch(key, stream) {
    if (!context) return null;
    const source = context.createMediaStreamSource(stream);
    const node = context.createAnalyser();
    node.fftSize = 512;
    source.connect(node);
    return { key, node, source, data: new Float32Array(node.fftSize) };
  }

  const meters = new Map();

  function level(m) {
    m.node.getFloatTimeDomainData(m.data);
    let sum = 0;
    for (const v of m.data) sum += v * v;
    return Math.sqrt(sum / m.data.length);
  }

  function tick() {
    let dirty = false;
    for (const [key, m] of meters) {
      const loud = level(m) > TALKING && (key !== live.tab || (!muted && gate));
      if (loud !== talking.has(key)) {
        if (loud) talking.add(key);
        else talking.delete(key);
        dirty = true;
      }
    }
    if (dirty) changed();
  }

  function connect(tab) {
    let p = peers.get(tab);
    if (p) return p;
    const pc = new RTCPeerConnection({ iceServers: ice });
    p = { tab, pc, polite: live.tab > tab, making: false, ignore: false, audio: null, video: null, waiting: [], sender: null, videoSender: null };
    peers.set(tab, p);
    pc.onnegotiationneeded = async () => {
      try {
        p.making = true;
        await pc.setLocalDescription();
        signal(tab, { sdp: pc.localDescription });
      } catch {
      } finally {
        p.making = false;
      }
    };
    pc.onicecandidate = ({ candidate }) => candidate && signal(tab, { ice: candidate });
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === "failed") pc.restartIce();
      changed();
    };
    pc.ontrack = ({ track, streams }) => {
      const stream = streams[0] ?? new MediaStream([track]);
      if (track.kind === "audio") {
        p.audio ??= Object.assign(document.createElement("audio"), { autoplay: true });
        p.audio.srcObject = stream;
        p.audio.muted = deaf;
        p.audio.play().catch(() => {});
        meters.get(tab)?.source.disconnect();
        const m = watch(tab, stream);
        if (m) meters.set(tab, m);
      } else {
        p.video = stream;
        track.onended = track.onmute = track.onunmute = changed;
        stream.onremovetrack = changed;
      }
      changed();
    };
    const track = audioTrack();
    if (track) p.sender = pc.addTrack(track, mic);
    else pc.addTransceiver("audio", { direction: "recvonly" });
    if (view) p.videoSender = pc.addTrack(view.getVideoTracks()[0], view);
    return p;
  }

  function drop(tab) {
    const p = peers.get(tab);
    if (!p) return;
    peers.delete(tab);
    p.pc.close();
    if (p.audio) p.audio.srcObject = null;
    meters.get(tab)?.source.disconnect();
    meters.delete(tab);
    talking.delete(tab);
    changed();
  }

  async function receive({ ch: via, from, d }) {
    if (via !== ch || !on) return;
    const p = connect(from);
    const { pc } = p;
    try {
      if (d.sdp) {
        const clash = d.sdp.type === "offer" && (p.making || pc.signalingState !== "stable");
        p.ignore = !p.polite && clash;
        if (p.ignore) return;
        await pc.setRemoteDescription(d.sdp);
        for (const c of p.waiting.splice(0)) await pc.addIceCandidate(c).catch(() => {});
        if (d.sdp.type === "offer") {
          await pc.setLocalDescription();
          signal(from, { sdp: pc.localDescription });
        }
      } else if (d.ice) {
        if (!pc.remoteDescription) p.waiting.push(d.ice);
        else await pc.addIceCandidate(d.ice).catch((e) => !p.ignore && console.warn(e.message));
      }
    } catch {}
  }

  function match() {
    if (!on) return;
    const list = live.channel(ch)?.list ?? [];
    for (const peer of list) if (peer.state?.voice && !peers.has(peer.tab) && live.tab < peer.tab) connect(peer.tab);
    for (const tab of [...peers.keys()]) if (!wants(tab)) drop(tab);
  }

  const offs = [live.on("rtc", receive), live.subscribe(ch, match)];

  async function start() {
    if (on || stopped) return;
    context ??= new (window.AudioContext || window.webkitAudioContext)();
    context.resume?.();
    let denied = null;
    try {
      mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    } catch (e) {
      denied = e?.name ?? "none";
      if (!navigator.mediaDevices) denied = "insecure";
    }
    if (stopped) return;
    on = true;
    if (mic) {
      const m = watch(live.tab, mic);
      if (m) meters.set(live.tab, m);
    } else muted = true;
    applyGate();
    meter = setInterval(tick, LEVEL_MS);
    live.setState(ch, { voice: true, muted });
    match();
    changed();
    if (denied) throw new Error(denied);
  }

  function leave() {
    if (!on) return;
    on = false;
    clearInterval(meter);
    for (const tab of [...peers.keys()]) drop(tab);
    mic?.getTracks().forEach((t) => t.stop());
    mic = null;
    stopView();
    meters.clear();
    talking.clear();
    live.setState(ch, { voice: false, muted: false, sharing: null });
    changed();
  }

  function stopView() {
    if (!view) return;
    view.getTracks().forEach((t) => t.stop());
    view = null;
    viewKind = null;
    for (const p of peers.values()) {
      if (p.videoSender) p.pc.removeTrack(p.videoSender);
      p.videoSender = null;
    }
    live.setState(ch, { sharing: null });
    changed();
  }

  async function share(kind) {
    if (viewKind === kind) return stopView();
    const stream = kind === "screen" ? await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 15 }, audio: false }) : await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, frameRate: 20 } });
    stopView();
    view = stream;
    viewKind = kind;
    const track = stream.getVideoTracks()[0];
    track.onended = stopView;
    for (const p of peers.values()) p.videoSender = p.pc.addTrack(track, stream);
    live.setState(ch, { sharing: kind });
    return changed();
  }

  return {
    state,
    start,
    leave,
    share,
    stopView,
    setMuted(value) {
      if (!mic && !value) return false;
      muted = value;
      applyGate();
      live.setState(ch, { muted });
      changed();
      return true;
    },
    setDeaf(value) {
      deaf = value;
      for (const p of peers.values()) if (p.audio) p.audio.muted = deaf;
      live.setState(ch, { deaf });
      changed();
    },
    setGate(value) {
      gate = value;
      applyGate();
    },
    hasMic: () => Boolean(mic),
    destroy() {
      leave();
      stopped = true;
      offs.forEach((off) => off());
      context?.close?.().catch(() => {});
    },
  };
}
