"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "../../components/Icon";
import styles from "./Highlighter.module.css";

export const HL_COLORS = ["yellow", "green", "blue", "pink", "orange"];

const supported = () => typeof CSS !== "undefined" && "highlights" in CSS && typeof Highlight !== "undefined";

function offsetOf(root, node, offset) {
  const r = document.createRange();
  r.setStart(root, 0);
  r.setEnd(node, offset);
  return r.toString().length;
}

function rangeFrom(root, start, end) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let pos = 0;
  let startNode = null;
  let startOff = 0;
  let node;
  while ((node = walker.nextNode())) {
    const len = node.data.length;
    if (!startNode && start <= pos + len) {
      startNode = node;
      startOff = start - pos;
    }
    if (startNode && end <= pos + len) {
      const r = document.createRange();
      r.setStart(startNode, startOff);
      r.setEnd(node, end - pos);
      return r;
    }
    pos += len;
  }
  return null;
}

const containerOf = (node) => (node?.nodeType === 1 ? node : node?.parentElement)?.closest("[data-hl]") || null;

export function useHighlighter(rootRef, highlights, onChange) {
  const [bar, setBar] = useState(null);
  const [ok, setOk] = useState(false);
  const list = useRef(highlights);
  list.current = highlights;

  useEffect(() => setOk(supported()), []);

  const paint = useCallback(() => {
    if (!supported() || !rootRef.current) return;
    const groups = Object.fromEntries(HL_COLORS.map((c) => [c, []]));
    for (const h of list.current) {
      const root = rootRef.current.querySelector(`[data-hl="${h.key}"]`);
      if (!root) continue;
      const r = rangeFrom(root, h.start, h.end);
      if (r && groups[h.color]) groups[h.color].push(r);
    }
    for (const c of HL_COLORS) CSS.highlights.set(`soki-hl-${c}`, new Highlight(...groups[c]));
  }, [rootRef]);

  useEffect(() => {
    paint();
  }, [highlights, paint]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !supported()) return;
    let frame = 0;
    const mo = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(paint);
    });
    mo.observe(root, { childList: true, subtree: true, characterData: true });
    return () => {
      mo.disconnect();
      cancelAnimationFrame(frame);
      for (const c of HL_COLORS) CSS.highlights.delete(`soki-hl-${c}`);
    };
  }, [rootRef, paint]);

  useEffect(() => {
    if (!ok) return;
    const root = rootRef.current;
    if (!root) return;
    const check = () => {
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0) return setBar(null);
      const range = sel.getRangeAt(0);
      const box = containerOf(range.startContainer);
      if (!box || !root.contains(box)) return setBar(null);
      const key = box.getAttribute("data-hl");
      const start = offsetOf(box, range.startContainer, range.startOffset);
      if (sel.isCollapsed) {
        const hit = list.current.find((h) => h.key === key && start > h.start && start < h.end);
        if (!hit) return setBar(null);
        const r = rangeFrom(box, hit.start, hit.end);
        const rect = r?.getBoundingClientRect();
        if (!rect) return setBar(null);
        return setBar({ rect, remove: [hit.id] });
      }
      if (containerOf(range.endContainer) !== box) return setBar(null);
      const end = offsetOf(box, range.endContainer, range.endOffset);
      if (end - start < 1 || !range.toString().trim()) return setBar(null);
      const overlap = list.current.filter((h) => h.key === key && h.start < end && h.end > start).map((h) => h.id);
      setBar({ rect: range.getBoundingClientRect(), add: { key, start, end }, remove: overlap });
    };
    let timer = 0;
    const later = () => {
      clearTimeout(timer);
      timer = setTimeout(check, 10);
    };
    const settle = () => {
      clearTimeout(timer);
      timer = setTimeout(check, 350);
    };
    document.addEventListener("selectionchange", settle);
    root.addEventListener("mouseup", later);
    root.addEventListener("touchend", later);
    root.addEventListener("keyup", later);
    const hide = () => setBar(null);
    window.addEventListener("scroll", hide, { passive: true });
    window.addEventListener("resize", hide);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("selectionchange", settle);
      root.removeEventListener("mouseup", later);
      root.removeEventListener("touchend", later);
      root.removeEventListener("keyup", later);
      window.removeEventListener("scroll", hide);
      window.removeEventListener("resize", hide);
    };
  }, [ok, rootRef]);

  const apply = (color) => {
    if (!bar?.add) return;
    const { key, start, end } = bar.add;
    const keep = list.current.filter((h) => !(h.key === key && h.start < end && h.end > start));
    onChange([...keep, { id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, key, start, end, color }]);
    window.getSelection()?.removeAllRanges();
    setBar(null);
  };

  const remove = () => {
    if (!bar?.remove?.length) return;
    onChange(list.current.filter((h) => !bar.remove.includes(h.id)));
    window.getSelection()?.removeAllRanges();
    setBar(null);
  };

  return { supported: ok, bar, apply, remove, close: () => setBar(null) };
}

export function HighlightBar({ hl, t }) {
  if (!hl.bar) return null;
  const { rect } = hl.bar;
  const top = Math.max(8, rect.top - 52);
  const left = Math.min(window.innerWidth - 8, Math.max(8, rect.left + rect.width / 2));
  return createPortal(
    <div className={styles.bar} style={{ top, left }} onMouseDown={(e) => e.preventDefault()} role="toolbar" aria-label={t("exams.hl.title")}>
      {hl.bar.add && (
        <>
          <Icon name="highlight" size={18} className={styles.lead} />
          {HL_COLORS.map((c) => (
            <button key={c} type="button" className={styles.swatch} data-color={c} onClick={() => hl.apply(c)} aria-label={t(`exams.hl.colors.${c}`)} title={t(`exams.hl.colors.${c}`)} />
          ))}
        </>
      )}
      {hl.bar.remove?.length > 0 && (
        <button type="button" className={styles.erase} onClick={hl.remove} aria-label={t("exams.hl.remove")} title={t("exams.hl.remove")}>
          <Icon name="eraser" size={18} />
          {!hl.bar.add && <span>{t("exams.hl.remove")}</span>}
        </button>
      )}
    </div>,
    document.body,
  );
}
