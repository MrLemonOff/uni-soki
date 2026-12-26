"use client";

import { useCallback, useEffect, useRef } from "react";
import { reconcileElements } from "@excalidraw/excalidraw";
import { getLive } from "../../live/live";
import { colorOf } from "../../live/LiveCursors";
import { useChannel, useLiveOnline } from "../../live/useLive";

const SAY_MS = 7000;
const IDLE_MS = 20_000;
const RECENT_MS = 60_000;

const paint = (hex) => ({ background: hex, stroke: hex });

export default function useBoardLive({ api, boardId, canEdit, onRemote }) {
  const ch = `board:${boardId}`;
  const peers = useChannel(ch, {});
  const online = useLiveOnline();
  const known = useRef(null);
  const dirty = useRef(new Set());
  const people = useRef(new Map());
  const frame = useRef(0);
  const fileTry = useRef(0);
  const remote = useRef(onRemote);
  remote.current = onRemote;

  const show = useCallback(() => {
    if (!api || frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const now = Date.now();
      const map = new Map();
      for (const [tab, p] of people.current) {
        const peer = getLive().channel(ch)?.peers.get(tab);
        if (!peer) continue;
        const name = peer.user.displayName;
        const live = p.x !== undefined && now - p.at < IDLE_MS;
        map.set(tab, {
          id: tab,
          socketId: tab,
          username: p.say && p.until > now ? `${name} : ${p.say}` : name,
          color: paint(colorOf(peer)),
          pointer: live ? { x: p.x, y: p.y, tool: p.laser ? "laser" : "pointer", renderCursor: true, laserColor: colorOf(peer) } : undefined,
          button: p.b ? "down" : "up",
          selectedElementIds: Object.fromEntries((p.sel ?? []).map((id) => [id, true])),
          userState: "active",
        });
      }
      api.updateScene({ collaborators: map });
    });
  }, [api, ch]);

  const receive = useCallback(
    (elements) => {
      if (!api || !elements?.length) return;
      known.current ??= new Map(api.getSceneElementsIncludingDeleted().map((el) => [el.id, el.version]));
      const merged = reconcileElements(api.getSceneElementsIncludingDeleted(), elements, api.getAppState());
      for (const el of elements) {
        const now = merged.find((m) => m.id === el.id);
        if (now && now.version === el.version) known.current.set(el.id, el.version);
      }
      api.updateScene({ elements: merged, captureUpdate: "NEVER" });
      remote.current?.(merged);
    },
    [api],
  );

  const pull = useCallback(async () => {
    const res = await fetch(`/api/boards/${boardId}`, { cache: "no-store" })
      .then((r) => r.json())
      .catch(() => null);
    if (!res?.ok || !api) return;
    receive(res.scene.elements ?? []);
    const files = Object.values(res.scene.files ?? {});
    if (files.length) api.addFiles(files);
  }, [api, boardId, receive]);

  const needFiles = useCallback(
    (elements) => {
      const have = api.getFiles();
      if (!elements.some((el) => el.fileId && !el.isDeleted && !have[el.fileId])) return;
      clearTimeout(fileTry.current);
      fileTry.current = setTimeout(async () => {
        await pull();
        needFiles(api.getSceneElements());
      }, 2200);
    },
    [api, pull],
  );

  useEffect(() => {
    if (!api) return undefined;
    const live = getLive();
    const offs = [
      live.on("draw", (m) => {
        if (m.ch !== ch) return;
        receive(m.d.e);
        needFiles(m.d.e);
      }),
      live.on("cur", (m) => {
        if (m.ch !== ch) return;
        const p = people.current.get(m.from) ?? {};
        people.current.set(m.from, { ...p, ...m.d, at: Date.now() });
        show();
      }),
      live.on("say", (m) => {
        if (m.ch !== ch) return;
        people.current.set(m.from, { ...(people.current.get(m.from) ?? {}), say: m.d.text, until: Date.now() + SAY_MS, at: Date.now() });
        show();
        setTimeout(show, SAY_MS + 50);
      }),
      live.on("gone", (m) => {
        if (m.ch !== ch) return;
        people.current.delete(m.d.tab);
        show();
      }),
      live.on("peer", (m) => {
        if (m.ch !== ch || !canEdit) return;
        const recent = api.getSceneElementsIncludingDeleted().filter((el) => Date.now() - (el.updated ?? 0) < RECENT_MS);
        if (recent.length) live.send("draw", ch, { e: recent });
      }),
      live.on("joined", (m) => m.ch === ch && pull()),
    ];
    if (live.channel(ch)?.joined) pull();
    const idle = setInterval(show, 5000);
    return () => {
      offs.forEach((off) => off());
      clearInterval(idle);
      clearTimeout(fileTry.current);
    };
  }, [api, ch, canEdit, receive, needFiles, pull, show]);

  useEffect(() => {
    if (online || !api) return undefined;
    const id = setInterval(() => document.visibilityState === "visible" && pull(), 4000);
    return () => clearInterval(id);
  }, [online, api, pull]);

  const local = useCallback(
    (elements) => {
      if (!known.current) {
        known.current = new Map(elements.map((el) => [el.id, el.version]));
        return false;
      }
      let changed = false;
      for (const el of elements) {
        if (el.version <= (known.current.get(el.id) ?? -1)) continue;
        known.current.set(el.id, el.version);
        dirty.current.add(el.id);
        changed = true;
      }
      if (changed && canEdit)
        getLive().offer(`draw:${ch}`, "draw", ch, () => {
          const ids = [...dirty.current];
          if (!ids.length || !api) return null;
          const out = api.getSceneElementsIncludingDeleted().filter((el) => dirty.current.has(el.id));
          dirty.current.clear();
          return { d: { e: out }, undo: () => ids.forEach((id) => dirty.current.add(id)) };
        });
      return changed;
    },
    [api, canEdit, ch],
  );

  const pointer = useCallback(
    ({ pointer: at, button }) => {
      const app = api?.getAppState();
      const sel = Object.keys(app?.selectedElementIds ?? {}).slice(0, 20);
      getLive().cursor(ch, { x: Math.round(at.x), y: Math.round(at.y), b: button === "down" ? 1 : 0, laser: at.tool === "laser" ? 1 : 0, sel });
    },
    [api, ch],
  );

  const goTo = useCallback(
    (tab) => {
      const p = people.current.get(tab);
      if (!p || p.x === undefined || !api) return;
      const app = api.getAppState();
      api.updateScene({ appState: { scrollX: app.width / 2 / app.zoom.value - p.x, scrollY: app.height / 2 / app.zoom.value - p.y } });
    },
    [api],
  );

  return { peers, online, local, pointer, goTo, say: (text) => getLive().send("say", ch, { text }) };
}
