"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "../i18n/I18nProvider";
import Button from "./Button";
import Dialog from "./Dialog";
import Icon from "./Icon";
import IconButton from "./IconButton";
import styles from "./PhotoCropper.module.css";

const OUT = 512;
const MAX_ZOOM = 4;
const START = { zoom: 1, turn: 0, tilt: 0, flip: false, x: 0, y: 0 };

function coverScale(img, stage, deg) {
  const r = (deg * Math.PI) / 180;
  const need = stage * (Math.abs(Math.cos(r)) + Math.abs(Math.sin(r)));
  return need / Math.min(img.w, img.h);
}

function clampOffset(s, img, stage) {
  const deg = s.turn + s.tilt;
  const r = (deg * Math.PI) / 180;
  const scale = coverScale(img, stage, deg) * s.zoom;
  const box = stage * (Math.abs(Math.cos(r)) + Math.abs(Math.sin(r)));
  const roomX = Math.max(0, (img.w * scale - box) / 2);
  const roomY = Math.max(0, (img.h * scale - box) / 2);
  let u = s.x * Math.cos(-r) - s.y * Math.sin(-r);
  let v = s.x * Math.sin(-r) + s.y * Math.cos(-r);
  u = Math.max(-roomX, Math.min(roomX, u));
  v = Math.max(-roomY, Math.min(roomY, v));
  return { ...s, x: u * Math.cos(r) - v * Math.sin(r), y: u * Math.sin(r) + v * Math.cos(r) };
}

export default function PhotoCropper({ file, onCancel, onDone }) {
  const { t } = useI18n();
  const stageRef = useRef(null);
  const imgRef = useRef(null);
  const pointers = useRef(new Map());
  const gesture = useRef(null);
  const [src, setSrc] = useState(null);
  const [img, setImg] = useState(null);
  const [stage, setStage] = useState(280);
  const [s, setS] = useState(START);
  const [live, setLive] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setSrc(url);
    setImg(null);
    setS(START);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setStage(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, [src]);

  const update = (fn) => setS((prev) => (img ? clampOffset(fn(prev), img, stage) : fn(prev)));

  function onPointerDown(e) {
    if (!img) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    gesture.current = null;
    setLive(true);
  }
  function onPointerMove(e) {
    const p = pointers.current;
    if (!p.has(e.pointerId)) return;
    const prev = p.get(e.pointerId);
    p.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (p.size === 1) {
      update((st) => ({ ...st, x: st.x + e.clientX - prev.x, y: st.y + e.clientY - prev.y }));
    } else if (p.size === 2) {
      const [a, b] = [...p.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (gesture.current) {
        const k = dist / gesture.current;
        update((st) => ({ ...st, zoom: Math.min(MAX_ZOOM, Math.max(1, st.zoom * k)) }));
      }
      gesture.current = dist;
    }
  }
  function onPointerUp(e) {
    pointers.current.delete(e.pointerId);
    gesture.current = null;
    if (pointers.current.size === 0) setLive(false);
  }
  useEffect(() => {
    const el = stageRef.current;
    if (!el || !img) return;
    const onWheel = (e) => {
      e.preventDefault();
      const k = Math.exp(-e.deltaY * 0.0015);
      setS((st) => clampOffset({ ...st, zoom: Math.min(MAX_ZOOM, Math.max(1, st.zoom * k)) }, img, stage));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [img, stage]);

  function onKeyDown(e) {
    const step = e.shiftKey ? 20 : 6;
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (moves[e.key]) {
      e.preventDefault();
      update((st) => ({ ...st, x: st.x + moves[e.key][0], y: st.y + moves[e.key][1] }));
    } else if (e.key === "+" || e.key === "=") update((st) => ({ ...st, zoom: Math.min(MAX_ZOOM, st.zoom + 0.1) }));
    else if (e.key === "-") update((st) => ({ ...st, zoom: Math.max(1, st.zoom - 0.1) }));
  }

  async function save() {
    if (!img || !imgRef.current) return;
    setSaving(true);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = OUT;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingQuality = "high";
    const k = OUT / stage;
    const deg = s.turn + s.tilt;
    const scale = coverScale(img, stage, deg) * s.zoom;
    ctx.translate(OUT / 2 + s.x * k, OUT / 2 + s.y * k);
    ctx.rotate((deg * Math.PI) / 180);
    ctx.scale(s.flip ? -1 : 1, 1);
    ctx.scale(scale * k, scale * k);
    ctx.drawImage(imgRef.current, -img.w / 2, -img.h / 2);
    let data = canvas.toDataURL("image/webp", 0.9);
    if (!data.startsWith("data:image/webp")) data = canvas.toDataURL("image/jpeg", 0.9);
    setSaving(false);
    onDone(data);
  }

  const deg = s.turn + s.tilt;
  const scale = img ? coverScale(img, stage, deg) * s.zoom : 1;
  const imgStyle = img
    ? {
        width: img.w,
        height: img.h,
        transform: `translate(-50%, -50%) translate(${s.x}px, ${s.y}px) rotate(${deg}deg) scaleX(${s.flip ? -1 : 1}) scale(${scale})`,
      }
    : undefined;

  return (
    <Dialog
      open={Boolean(file)}
      onClose={onCancel}
      title={t("avatar.cropTitle")}
      actions={
        <>
          <Button type="button" variant="text" onClick={onCancel}>
            {t("common.cancel")}
          </Button>
          <Button type="button" onClick={save} loading={saving} disabled={!img}>
            {t("avatar.apply")}
          </Button>
        </>
      }
    >
      <div className={styles.cropper}>
        <div
          ref={stageRef}
          className={styles.stage}
          data-live={live || undefined}
          tabIndex={0}
          role="application"
          aria-label={t("avatar.cropHint")}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={onKeyDown}
        >
          {src && (
            <img
              ref={imgRef}
              src={src}
              alt=""
              draggable={false}
              className={styles.photo}
              style={imgStyle}
              onLoad={(e) => setImg({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
            />
          )}
          <div className={styles.mask} aria-hidden="true" />
          <div className={styles.grid} aria-hidden="true" />
        </div>
        <p className={`body-medium muted ${styles.hint}`}>{t("avatar.cropHint")}</p>

        <label className={styles.slider}>
          <Icon name="zoomOut" size={20} />
          <span className="sr-only">{t("avatar.zoom")}</span>
          <input
            type="range"
            min={1}
            max={MAX_ZOOM}
            step={0.01}
            value={s.zoom}
            aria-label={t("avatar.zoom")}
            onPointerDown={() => setLive(true)}
            onPointerUp={() => setLive(false)}
            onChange={(e) => update((st) => ({ ...st, zoom: Number(e.target.value) }))}
          />
          <Icon name="zoomIn" size={20} />
        </label>

        <label className={styles.slider}>
          <span className={`label-medium ${styles.angle}`}>{Math.round(s.tilt)}°</span>
          <input
            type="range"
            min={-45}
            max={45}
            step={0.5}
            value={s.tilt}
            aria-label={t("avatar.straighten")}
            onPointerDown={() => setLive(true)}
            onPointerUp={() => setLive(false)}
            onChange={(e) => update((st) => ({ ...st, tilt: Number(e.target.value) }))}
          />
          <span className={`label-medium muted ${styles.angle}`}>{t("avatar.straighten")}</span>
        </label>

        <div className={styles.tools}>
          <IconButton icon="rotateLeft" label={t("avatar.rotateLeft")} onClick={() => update((st) => ({ ...st, turn: st.turn - 90 }))} />
          <IconButton icon="rotateRight" label={t("avatar.rotateRight")} onClick={() => update((st) => ({ ...st, turn: st.turn + 90 }))} />
          <IconButton icon="flip" label={t("avatar.flip")} onClick={() => update((st) => ({ ...st, flip: !st.flip }))} />
          <IconButton icon="restart" label={t("avatar.resetEdits")} onClick={() => setS(START)} />
        </div>
      </div>
    </Dialog>
  );
}
