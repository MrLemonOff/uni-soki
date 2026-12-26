"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getLive } from "../../live/live";
import { useChannel, useLiveEvent, useLiveOnline } from "../../live/useLive";
import { getJSON } from "../../lib/api";

export default function useRoom(initial, me, onOut) {
  const ch = `room:${initial.id}`;
  const live = typeof window === "undefined" ? null : getLive();
  const [room, setRoom] = useState(initial);
  const offset = useRef(0);
  useEffect(() => {
    offset.current = initial.now - Date.now();
  }, [initial.now]);
  const first = useMemo(() => ({ color: initial.me, ws: "group", path: initial.activity?.path ?? null }), [initial]);
  const peers = useChannel(ch, first);
  const online = useLiveOnline();
  const load = useCallback((next) => {
    offset.current = next.now - Date.now();
    setRoom((r) => ({ ...r, ...next }));
  }, []);
  const reload = useCallback(async () => {
    const res = await getJSON(`/api/together/${initial.id}`);
    if (res.ok) load(res.room);
    else if (res.status === 404 || res.errors?.room) onOut();
  }, [initial.id, load, onOut]);
  const here = (m) => m.ch === ch;
  useLiveEvent("joined", (r) => here(r) && r.d?.room && load(r.d.room));
  useLiveEvent("re:join", (r) => here(r) && r.error && reload());
  useLiveEvent("refresh", (m) => here(m) && reload());
  useLiveEvent("activity", (m) => here(m) && setRoom((r) => ({ ...r, activity: m.d })));
  useLiveEvent("stage", (m) => {
    if (!here(m)) return;
    offset.current = m.d.now - Date.now();
    setRoom((r) => ({ ...r, stage: m.d.stage, queue: m.d.queue }));
  });
  useLiveEvent("timer", (m) => {
    if (!here(m)) return;
    offset.current = m.d.now - Date.now();
    setRoom((r) => ({ ...r, timer: m.d.timer }));
  });
  useLiveEvent("mark", (m) => here(m) && setRoom((r) => ({ ...r, marks: m.d.op === "add" ? [...r.marks, m.d.mark] : r.marks.filter((x) => !m.d.ids.includes(x.id)) })));
  useLiveEvent("room-out", (m) => m.d.id === initial.id && onOut());

  const members = useMemo(() => {
    const by = new Map();
    for (const p of peers) if (!by.has(p.user.username) || p.state?.voice) by.set(p.user.username, p);
    return room.members.map((m) => ({ ...m, here: m.me || by.has(m.username), tab: m.me ? live?.tab : by.get(m.username)?.tab, state: m.me ? null : (by.get(m.username)?.state ?? null) })).sort((a, b) => Number(b.me) - Number(a.me) || Number(b.here) - Number(a.here));
  }, [room.members, peers, live]);

  const say = useCallback((t, d) => getLive().send(t, ch, d), [ch]);
  const now = useCallback(() => Date.now() + offset.current, []);
  const lead = room.owner || room.lead !== "owner";
  return { ch, room, setRoom, members, peers, online, say, now, lead, reload, me };
}
