"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { ROOM_COLORS } from "../../backend/live/colors.js";
import Icon from "../components/Icon";
import { useI18n } from "../i18n/I18nProvider";
import { elementAt } from "./anchor";
import { getLive } from "./live";
import LiveCursors from "./LiveCursors";
import { roomStore, useRoomMarks, useRoomView } from "./roomView";
import styles from "./Live.module.css";

const able = () => typeof CSS !== "undefined" && "highlights" in CSS && typeof Highlight !== "undefined";
const nameOf = (i) => `soki-room-${i}`;

function pathTo(el) {
  const root = document.querySelector("main") ?? document.body;
  const path = [];
  let node = el;
  while (node && node !== root) {
    if (!node.parentElement) return null;
    path.unshift(Array.prototype.indexOf.call(node.parentElement.children, node));
    node = node.parentElement;
  }
  return node ? path : null;
}

function offsetIn(el, node, offset) {
  const r = document.createRange();
  r.setStart(el, 0);
  r.setEnd(node, offset);
  return r.toString().length;
}

function pointAt(el, at) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let pos = 0;
  let node;
  let last = null;
  while ((node = walker.nextNode())) {
    if (at <= pos + node.data.length) return [node, at - pos];
    pos += node.data.length;
    last = node;
  }
  return last ? [last, last.data.length] : null;
}

const ends = (node, offset) => {
  const el = node.nodeType === 1 ? node : node.parentElement;
  const path = pathTo(el);
  return path && { p: path, o: offsetIn(el, node, offset) };
};

function rangeOf(mark) {
  const a = elementAt("m", mark.a?.p);
  const b = elementAt("m", mark.b?.p);
  if (!a.exact || !b.exact) return null;
  const from = pointAt(a.node, mark.a.o);
  const to = pointAt(b.node, mark.b.o);
  if (!from || !to) return null;
  const range = document.createRange();
  range.setStart(...from);
  range.setEnd(...to);
  return range.collapsed ? null : range;
}

function RoomMarks({ room, pathname }) {
  const { t } = useI18n();
  const all = useRoomMarks();
  const ranges = useRef([]);
  const [pop, setPop] = useState(null);
  const marks = all.filter((m) => m.path === pathname);
  const list = useRef(marks);
  list.current = marks;

  const paint = useCallback(() => {
    if (!able()) return;
    ranges.current = list.current.map((mark) => ({ mark, range: rangeOf(mark) })).filter((x) => x.range);
    ROOM_COLORS.forEach((color, i) => {
      const mine = ranges.current.filter((x) => x.mark.color === color).map((x) => x.range);
      if (mine.length) CSS.highlights.set(nameOf(i), new Highlight(...mine));
      else CSS.highlights.delete(nameOf(i));
    });
  }, []);

  useEffect(() => {
    const sheet = document.createElement("style");
    sheet.textContent = ROOM_COLORS.map((c, i) => `::highlight(${nameOf(i)}){background-color:${c}40;text-decoration:underline 2px ${c}}`).join("\n");
    document.head.append(sheet);
    let timer = 0;
    const main = document.querySelector("main");
    const obs = new MutationObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(paint, 250);
    });
    if (main) obs.observe(main, { childList: true, subtree: true });
    return () => {
      clearTimeout(timer);
      obs.disconnect();
      sheet.remove();
      if (able()) ROOM_COLORS.forEach((_, i) => CSS.highlights.delete(nameOf(i)));
    };
  }, [paint]);

  const key = marks.map((m) => m.id).join();
  useEffect(paint, [key, paint]);

  useEffect(() => {
    let timer = 0;
    const check = () => {
      const sel = window.getSelection();
      if (!sel?.rangeCount) return setPop(null);
      const range = sel.getRangeAt(0);
      const host = (range.commonAncestorContainer.nodeType === 1 ? range.commonAncestorContainer : range.commonAncestorContainer.parentElement)?.closest("main");
      if (!host || document.activeElement?.closest?.("input, textarea, math-field, [contenteditable='true']")) return setPop(null);
      if (sel.isCollapsed) {
        const hit = ranges.current.find((x) => x.range.isPointInRange(range.startContainer, range.startOffset));
        if (!hit) return setPop(null);
        return setPop({ rect: hit.range.getBoundingClientRect(), mark: hit.mark });
      }
      const text = sel.toString().replace(/\s+/g, " ").trim();
      if (!text) return setPop(null);
      return setPop({ rect: range.getBoundingClientRect(), text: text.slice(0, 400), a: ends(range.startContainer, range.startOffset), b: ends(range.endContainer, range.endOffset) });
    };
    const later = () => {
      clearTimeout(timer);
      timer = setTimeout(check, 260);
    };
    const hide = () => setPop(null);
    document.addEventListener("selectionchange", later);
    document.addEventListener("pointerup", later);
    window.addEventListener("scroll", hide, { passive: true });
    return () => {
      clearTimeout(timer);
      document.removeEventListener("selectionchange", later);
      document.removeEventListener("pointerup", later);
      window.removeEventListener("scroll", hide);
    };
  }, []);

  if (!pop) return null;
  const live = getLive();
  const done = () => {
    window.getSelection()?.removeAllRanges();
    setPop(null);
  };
  const add = () => {
    if (pop.a && pop.b) live.send("mark", room.ch, { op: "add", mark: { path: pathname, a: pop.a, b: pop.b, text: pop.text } });
    done();
  };
  const top = pop.rect.top > 60 ? pop.rect.top - 50 : pop.rect.bottom + 10;
  const left = Math.max(90, Math.min(window.innerWidth - 90, pop.rect.left + pop.rect.width / 2));
  return createPortal(
    <div className={styles.markBar} style={{ top, left }} onPointerDown={(e) => e.preventDefault()}>
      {pop.mark ? (
        <>
          <span className={styles.markWho}>
            <i style={{ background: pop.mark.color }} />
            {pop.mark.by === room.me ? t("together.mark.mine") : room.names?.[pop.mark.by] ?? pop.mark.by}
          </span>
          {(pop.mark.by === room.me || room.owner) && (
            <button type="button" onClick={() => { live.send("mark", room.ch, { op: "drop", id: pop.mark.id }); done(); }}>
              <Icon name="delete" size={18} />
              {t("together.mark.drop")}
            </button>
          )}
        </>
      ) : (
        <>
          <button type="button" onClick={add}>
            <i style={{ background: room.color }} />
            {t("together.mark.add")}
          </button>
          <button type="button" onClick={() => { roomStore().onQuote?.(pop.text); done(); }}>
            <Icon name="chat" size={18} />
            {t("together.mark.quote")}
          </button>
        </>
      )}
    </div>,
    document.body,
  );
}

export default function RoomLayer() {
  const room = useRoomView();
  const pathname = usePathname();
  useEffect(() => {
    if (room?.ch) roomStore().onPath?.(`${window.location.pathname}${window.location.search}`);
  }, [pathname, room?.ch]);
  if (!room?.ch) return null;
  return (
    <>
      <LiveCursors ch={room.ch} view={`${room.ws}|${pathname}`} />
      <RoomMarks room={room} pathname={pathname} />
    </>
  );
}
