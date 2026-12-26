"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { applyOps, compose, diffOps, moveIndex, transform } from "../../backend/live/ot.js";
import { getLive } from "./live";
import { useRoomView } from "./roomView";

export function useSpace(part = "") {
  const room = useRoomView();
  const path = typeof window === "undefined" ? "" : window.location.pathname;
  return useMemo(() => (room?.ch && room.ws ? { ch: room.ch, view: `${room.ws}|${path}${part}`, ws: room.ws, mine: room.ws === room.me, group: room.ws === "group" } : null), [room?.ch, room?.ws, room?.me, path, part]);
}

const isMap = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

function flatten(state, maps, skip) {
  const out = {};
  for (const [k, v] of Object.entries(state)) {
    if (skip.includes(k)) continue;
    if (maps.includes(k) && isMap(v)) {
      for (const [s, x] of Object.entries(v)) if (x !== undefined && x !== null) out[`${k}/${s}`] = x;
    } else if (v !== undefined && v !== null) out[k] = v;
  }
  return out;
}

function put(state, key, value, maps) {
  const cut = key.indexOf("/");
  const top = cut > 0 ? key.slice(0, cut) : null;
  if (top && maps.includes(top)) {
    const inner = { ...(isMap(state[top]) ? state[top] : {}) };
    if (value === null) delete inner[key.slice(cut + 1)];
    else inner[key.slice(cut + 1)] = value;
    return { ...state, [top]: inner };
  }
  return { ...state, [key]: value };
}

const same = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);

export function useSharedState(state, replace, { maps = [], skip = [], part = "", ready = true, space: given } = {}) {
  const own = useSpace(part);
  const space = given === undefined ? own : given;
  const [synced, setSynced] = useState(false);
  const last = useRef({});
  const latest = useRef(state);
  latest.current = state;
  const swap = useRef(replace);
  swap.current = replace;
  const conf = useRef({ maps, skip });
  conf.current = { maps, skip };

  const push = useCallback((key) => {
    if (!space) return;
    getLive().offer(`set:${space.view}:${key}`, "set", space.ch, () => ({ d: { view: space.view, key, value: last.current[key] ?? null } }));
  }, [space]);

  useEffect(() => {
    if (!space || !ready) return undefined;
    const live = getLive();
    const take = (values) => {
      const { maps: m, skip: sk } = conf.current;
      const mine = flatten(latest.current, m, sk);
      const list = Object.entries(values).filter(([k]) => !sk.includes(k) && k !== "own");
      const keepMine = space.mine && (!list.length || (mine.at ?? 0) > (values.at ?? 0));
      last.current = Object.fromEntries(list);
      if (!keepMine) {
        const wipe = !space.mine || values.own;
        swap.current((prev) => list.reduce((s, [k, v]) => put(s, k, v, m), wipe ? { ...prev, ...Object.fromEntries(m.map((k) => [k, {}])) } : prev));
      }
      if (space.mine && !values.own) live.offer(`set:${space.view}:own`, "set", space.ch, () => ({ d: { view: space.view, key: "own", value: 1 } }));
      setSynced(true);
    };
    const ask = () => live.send("view", space.ch, { view: space.view });
    const offs = [
      live.on("re:view", (r) => r.ch === space.ch && r.view === space.view && take(r.values)),
      live.on("set", (msg) => {
        if (msg.ch !== space.ch || msg.d.view !== space.view) return;
        const { key, value } = msg.d;
        if (key === "own" || conf.current.skip.includes(key)) return;
        if (value === null) delete last.current[key];
        else last.current[key] = value;
        swap.current((prev) => put(prev, key, value, conf.current.maps));
      }),
      live.on("joined", (r) => r.ch === space.ch && ask()),
    ];
    ask();
    return () => {
      offs.forEach((off) => off());
      setSynced(false);
    };
  }, [space, ready, push]);

  useEffect(() => {
    if (!space || !synced) return;
    const now = flatten(state, maps, skip);
    for (const key of new Set([...Object.keys(now), ...Object.keys(last.current)])) {
      if (same(now[key], last.current[key])) continue;
      if (now[key] === undefined) delete last.current[key];
      else last.current[key] = now[key];
      push(key);
    }
  }, [state, space, synced, push]);

  return { space, solo: !space || space.mine, synced };
}

export function useSharedText({ space, name, value, onRemote, enabled = true, prefer = null }) {
  const live = typeof window === "undefined" ? null : getLive();
  const doc = useRef(null);
  const latest = useRef(value);
  latest.current = value;
  const remote = useRef(onRemote);
  remote.current = onRemote;
  const choose = useRef(prefer);
  choose.current = prefer;
  const [ready, setReady] = useState(false);
  const on = Boolean(enabled && space && name);

  const flush = useCallback(() => {
    const d = doc.current;
    if (!d || d.sent || !d.wait) return;
    d.sent = d.wait;
    d.wait = null;
    live.send("edit", space.ch, { view: space.view, name, rev: d.rev, ops: d.sent });
  }, [live, space, name]);

  useEffect(() => {
    if (!on) return undefined;
    doc.current = null;
    setReady(false);
    const hit = (m) => m.ch === space.ch && (m.d ?? m).view === space.view && (m.d ?? m).name === name;
    const open = () => live.send("doc", space.ch, { view: space.view, name, text: latest.current ?? "" });
    const load = (r) => {
      const local = doc.current ? latest.current : null;
      doc.current = { rev: r.rev, text: r.text, sent: null, wait: null };
      if (local === null && r.text !== latest.current && choose.current?.(r.text, latest.current) === "local") {
        setReady(true);
        return local;
      }
      if (r.text !== latest.current) {
        latest.current = r.text;
        remote.current(r.text, null);
      }
      setReady(true);
      return local;
    };
    const offs = [
      live.on("re:doc", (r) => hit(r) && load(r)),
      live.on("re:edit", (r) => {
        if (!hit(r)) return;
        const d = doc.current;
        if (r.error || !d) {
          load(r);
          return;
        }
        d.rev = r.rev;
        d.sent = null;
        flush();
      }),
      live.on("edit", (m) => {
        if (!hit(m)) return;
        const d = doc.current;
        if (!d) return;
        if (m.d.rev !== d.rev + 1) {
          open();
          return;
        }
        let ops = m.d.ops;
        for (const key of ["sent", "wait"]) {
          if (!d[key]) continue;
          const pair = transform(d[key], ops);
          if (!pair) {
            open();
            return;
          }
          [d[key], ops] = pair;
        }
        const next = applyOps(d.text, ops);
        if (next === null) {
          open();
          return;
        }
        d.rev = m.d.rev;
        d.text = next;
        latest.current = next;
        remote.current(next, (index) => moveIndex(index, ops), m.from);
      }),
      live.on("joined", (r) => r.ch === space.ch && open()),
    ];
    if (live.channel(space.ch)?.joined) open();
    return () => {
      offs.forEach((off) => off());
      doc.current = null;
    };
  }, [on, space, name, live, flush]);

  useEffect(() => {
    const d = doc.current;
    if (!on || !d || !ready || value === d.text) return;
    const ops = diffOps(d.text, value ?? "");
    if (!ops) return;
    d.text = value ?? "";
    d.wait = d.wait ? compose(d.wait, ops) : ops;
    flush();
  }, [value, on, ready, flush]);

  return ready && on;
}

export function useRoomProgress(done, total) {
  const room = useRoomView();
  const mine = room?.ws === room?.me;
  const group = room?.ws === "group";
  useEffect(() => {
    if (!room?.ch || !total || (!mine && !group)) return undefined;
    getLive().setState(room.ch, { [mine ? "mine" : "shared"]: { path: window.location.pathname, done, total } });
    return undefined;
  }, [room?.ch, mine, group, done, total]);
}
