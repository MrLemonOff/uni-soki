"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useI18n } from "../../i18n/I18nProvider";
import Icon from "../../components/Icon";
import { VOICE_LIMIT, formatDuration } from "./msgUtils";
import styles from "./Chat.module.css";

const BARS = 64;
const TYPES = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"];

export const canRecord = () => typeof window !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia) && typeof MediaRecorder !== "undefined";

function bucket(samples) {
  if (!samples.length) return new Array(BARS).fill(8);
  const out = [];
  for (let i = 0; i < BARS; i++) {
    const from = Math.floor((i * samples.length) / BARS);
    const to = Math.max(from + 1, Math.floor(((i + 1) * samples.length) / BARS));
    let max = 0;
    for (let j = from; j < to && j < samples.length; j++) max = Math.max(max, samples[j]);
    out.push(max);
  }
  const top = Math.max(...out, 0.02);
  return out.map((v) => Math.max(6, Math.round(Math.pow(v / top, 0.7) * 100)));
}

export function useRecorder({ onError }) {
  const [active, setActive] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [live, setLive] = useState([]);
  const run = useRef(null);

  const teardown = useCallback(() => {
    const r = run.current;
    run.current = null;
    if (!r) return;
    clearInterval(r.timer);
    r.stream.getTracks().forEach((track) => track.stop());
    r.ctx?.close().catch(() => {});
    setActive(false);
    setSeconds(0);
    setLive([]);
  }, []);

  useEffect(() => teardown, [teardown]);

  const start = useCallback(async () => {
    if (run.current || !canRecord()) return false;
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch (e) {
      onError?.(e);
      return false;
    }
    const type = TYPES.find((t) => MediaRecorder.isTypeSupported(t));
    const recorder = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
    const chunks = [];
    recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    let ctx = null;
    let analyser = null;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      ctx.createMediaStreamSource(stream).connect(analyser);
    } catch {}
    const samples = [];
    const buf = new Uint8Array(analyser ? analyser.fftSize : 0);
    const r = { recorder, stream, ctx, chunks, samples, startedAt: Date.now(), timer: null, type: recorder.mimeType || type || "audio/webm" };
    r.timer = setInterval(() => {
      const elapsed = (Date.now() - r.startedAt) / 1000;
      setSeconds(elapsed);
      if (analyser) {
        analyser.getByteTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) {
          const v = (buf[i] - 128) / 128;
          sum += v * v;
        }
        const level = Math.sqrt(sum / buf.length);
        samples.push(level);
        setLive((list) => [...list.slice(-47), level]);
      }
      if (elapsed >= VOICE_LIMIT) r.onLimit?.();
    }, 90);
    run.current = r;
    recorder.start(250);
    setActive(true);
    return true;
  }, [onError]);

  const stop = useCallback(
    () =>
      new Promise((resolve) => {
        const r = run.current;
        if (!r) return resolve(null);
        const duration = (Date.now() - r.startedAt) / 1000;
        r.recorder.onstop = () => {
          const blob = new Blob(r.chunks, { type: r.type.split(";")[0] });
          const peaks = bucket(r.samples);
          teardown();
          resolve({ blob, duration, peaks });
        };
        try {
          r.recorder.stop();
        } catch {
          teardown();
          resolve(null);
        }
      }),
    [teardown],
  );

  const cancel = useCallback(() => {
    const r = run.current;
    if (r) {
      r.recorder.onstop = null;
      try {
        r.recorder.stop();
      } catch {}
    }
    teardown();
  }, [teardown]);

  const setLimitHandler = useCallback((fn) => {
    if (run.current) run.current.onLimit = fn;
  }, []);

  return { active, seconds, live, start, stop, cancel, setLimitHandler };
}

export function Waveform({ peaks, progress = 0, onSeek, label }) {
  const ref = useRef(null);
  const dragging = useRef(false);
  const at = (e) => {
    const box = ref.current.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width;
    return Math.min(1, Math.max(0, document.dir === "rtl" || getComputedStyle(ref.current).direction === "rtl" ? 1 - x : x));
  };
  return (
    <div
      ref={ref}
      className={styles.wave}
      role="slider"
      tabIndex={onSeek ? 0 : -1}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
      dir="ltr"
      onPointerDown={(e) => {
        if (!onSeek) return;
        dragging.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        onSeek(at(e), false);
      }}
      onPointerMove={(e) => dragging.current && onSeek?.(at(e), false)}
      onPointerUp={(e) => {
        if (!dragging.current) return;
        dragging.current = false;
        onSeek?.(at(e), true);
      }}
      onKeyDown={(e) => {
        if (!onSeek) return;
        if (e.key === "ArrowRight") onSeek(Math.min(1, progress + 0.05), true);
        if (e.key === "ArrowLeft") onSeek(Math.max(0, progress - 0.05), true);
      }}
    >
      {peaks.map((p, i) => (
        <span key={i} style={{ height: `${Math.max(8, p)}%` }} data-on={(i + 0.5) / peaks.length <= progress || undefined} />
      ))}
    </div>
  );
}

let playing = null;

export function VoicePlayer({ voice }) {
  const { t } = useI18n();
  const audio = useRef(null);
  const [on, setOn] = useState(false);
  const [time, setTime] = useState(0);
  const total = voice.duration;
  const seeking = useRef(false);

  useEffect(() => () => audio.current?.pause(), []);

  const ensure = () => {
    if (audio.current) return audio.current;
    const el = new Audio();
    el.preload = "metadata";
    el.src = voice.url;
    el.addEventListener("timeupdate", () => !seeking.current && setTime(el.currentTime));
    el.addEventListener("ended", () => {
      setOn(false);
      setTime(0);
      el.currentTime = 0;
    });
    el.addEventListener("pause", () => setOn(false));
    el.addEventListener("play", () => setOn(true));
    audio.current = el;
    return el;
  };

  const toggle = () => {
    const el = ensure();
    if (el.paused) {
      if (playing && playing !== el) playing.pause();
      playing = el;
      el.play().catch(() => setOn(false));
    } else el.pause();
  };

  const seek = (ratio, commit) => {
    const el = ensure();
    seeking.current = !commit;
    const target = ratio * total;
    setTime(target);
    if (commit || el.paused) {
      try {
        el.currentTime = target;
      } catch {}
    }
  };

  const progress = total ? Math.min(1, time / total) : 0;
  return (
    <div className={styles.voice}>
      <button type="button" className={styles.voiceBtn} onClick={toggle} aria-label={on ? t("chat.pause") : t("chat.play")} title={on ? t("chat.pause") : t("chat.play")}>
        <Icon name={on ? "pause" : "play"} size={22} />
      </button>
      <Waveform peaks={voice.peaks} progress={progress} onSeek={seek} label={t("chat.voiceMessage")} />
      <span className={styles.voiceTime} dir="ltr">
        {formatDuration(on || time > 0 ? time : total)}
      </span>
    </div>
  );
}

export function RecorderBar({ seconds, live, onCancel, onSend }) {
  const { t } = useI18n();
  const shown = live.length ? live : [];
  const peaks = Array.from({ length: 48 }, (_, i) => {
    const v = shown[shown.length - 48 + i];
    return v === undefined ? 6 : Math.max(6, Math.round(Math.min(1, v * 4) * 100));
  });
  return (
    <div className={styles.recorder}>
      <button type="button" className={styles.recBtn} onClick={onCancel} aria-label={t("chat.cancelRecording")} title={t("chat.cancelRecording")}>
        <Icon name="delete" size={20} />
      </button>
      <span className={styles.recDot} aria-hidden="true" />
      <span className={styles.recTime} dir="ltr">
        {formatDuration(seconds)}
      </span>
      <Waveform peaks={peaks} progress={1} label={t("chat.recording")} />
      <button type="button" className={styles.recSend} onClick={onSend} aria-label={t("chat.sendVoice")} title={t("chat.sendVoice")}>
        <Icon name="send" size={20} flipRtl />
      </button>
    </div>
  );
}
