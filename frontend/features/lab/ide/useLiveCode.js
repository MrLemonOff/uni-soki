"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getJSON, postJSON } from "../../../lib/api";
import { getLive } from "../../../live/live";
import { useRoomView } from "../../../live/roomView";
import { useSharedState, useSharedText, useSpace } from "../../../live/shared";
import { useChannel, useLiveEvent, usePeers } from "../../../live/useLive";

export const mark = (text) => {
  let h = 5381;
  for (let i = 0; i < text.length; i += 1) h = ((h * 33) ^ text.charCodeAt(i)) >>> 0;
  return `${text.length}:${h.toString(36)}`;
};

export function useLiveCode({ code, setCode, editor, wanted, onEnd, onRun, onCopy }) {
  const room = useSpace("#code");
  const inRoom = Boolean(useRoomView());
  const [guest, setGuest] = useState(null);
  const [text, setText] = useState("");
  const [shared, setShared] = useState({ at: 0 });
  const active = code?.active ?? null;
  const mineId = !inRoom && active ? code.live?.[active] ?? null : null;
  const id = guest?.id ?? mineId;
  const session = useMemo(() => (id ? { ch: `code:${id}`, view: "code", ws: guest ? "host" : "me", mine: !guest, group: false } : null), [id, guest]);
  const space = inRoom ? room : session;
  const away = Boolean(space && !space.mine);
  const sessionPeers = useChannel(session?.ch ?? null, {});
  const roomPeers = usePeers(room?.ch ?? null);
  const peers = inRoom ? roomPeers : sessionPeers;

  useEffect(() => {
    if (!wanted) return undefined;
    let alive = true;
    getJSON(`/api/live/code/${encodeURIComponent(wanted)}`).then((res) => {
      if (!alive) return;
      if (!res.ok) return onEnd();
      if (res.session.role === "owner") {
        const name = Object.entries(code?.live ?? {}).find(([, v]) => v === wanted)?.[0];
        if (name) setCode((c) => ({ ...c, active: name, open: c.open.includes(name) ? c.open : [...c.open, name] }));
        return undefined;
      }
      setGuest({ id: wanted, owner: res.session.owner, name: res.session.name });
      return undefined;
    });
    return () => {
      alive = false;
    };
  }, [wanted]);

  const drop = useCallback(
    (gone) => {
      if (guest?.id === gone) {
        setGuest(null);
        onEnd();
      } else
        setCode((c) => ({ ...c, live: Object.fromEntries(Object.entries(c.live ?? {}).filter(([, v]) => v !== gone)) }));
    },
    [guest, onEnd, setCode],
  );
  useLiveEvent("code-end", (m) => drop(m.id ?? m.d?.id));

  useSharedState(shared, setShared, { space, ready: Boolean(space) });
  useEffect(() => {
    if (space?.mine && active) setShared((s) => (s.file === active ? s : { ...s, file: active, at: Date.now() }));
  }, [space, active]);
  useEffect(() => {
    if (!away) return;
    setText("");
    setShared({ at: 0 });
  }, [away, space?.view, space?.ch]);

  const name = away ? shared.file ?? (space.group ? "groupe.py" : null) : active;
  const local = code?.files.find((f) => f.name === active)?.code ?? "";
  const value = away ? text : local;
  const synced = useRef(code?.synced ?? {});
  if (code && !Object.keys(synced.current).length && code.synced) synced.current = { ...code.synced };

  const ready = useSharedText({
    space,
    name: name ? `f:${name}` : null,
    value,
    enabled: Boolean(space && name),
    prefer: (server, here) => {
      if (away || server === "") return away ? "remote" : "local";
      const base = synced.current[active];
      if (base === mark(here)) return "remote";
      if (base !== mark(server) && server.trim() && here.trim()) onCopy?.(active, server);
      return "local";
    },
    onRemote: (next, move) => {
      editor.current?.hold(move);
      if (away) setText(next);
      else setCode((c) => ({ ...c, files: c.files.map((f) => (f.name === active ? { ...f, code: next } : f)) }));
    },
  });

  useEffect(() => {
    if (!ready || away || !active) return undefined;
    const timer = setTimeout(() => {
      synced.current = { ...synced.current, [active]: mark(local) };
      setCode((c) => (c.synced?.[active] === synced.current[active] ? c : { ...c, synced: synced.current }));
    }, 500);
    return () => clearTimeout(timer);
  }, [ready, away, active, local]);

  const lastRun = useRef(null);
  const seen = useRef(null);
  useEffect(() => {
    const run = shared.run;
    if (!run || run.id === seen.current) return;
    const first = seen.current === null;
    seen.current = run.id;
    if (first && !lastRun.current && Date.now() - run.at > 5000) return;
    if (run.id !== lastRun.current) onRun(run);
  }, [shared.run]);
  const publish = useCallback(
    (run) => {
      if (!space) return;
      lastRun.current = `${getLive().tab}-${Date.now()}`;
      setShared((s) => ({ ...s, run: { ...run, id: lastRun.current, at: Date.now() } }));
    },
    [space],
  );

  const wait = useRef(null);
  const caret = useCallback(
    (a, b) => {
      if (!space || !name) return;
      clearTimeout(wait.current);
      wait.current = setTimeout(() => getLive().setState(space.ch, { caret: { v: `${space.view}/${name}`, a, b } }), 90);
    },
    [space, name],
  );
  const carets = useMemo(() => (space && name ? peers.filter((p) => p.state?.caret?.v === `${space.view}/${name}`).map((p) => ({ tab: p.tab, peer: p, at: p.state.caret.a, to: p.state.caret.b })) : []), [peers, space, name]);

  const share = async () => {
    if (code.live?.[active]) return code.live[active];
    const res = await postJSON("/api/live/code", { name: active });
    if (!res.ok) return null;
    setCode((c) => ({ ...c, live: { ...c.live, [active]: res.id } }));
    return res.id;
  };
  const invite = async (to, username) => (await postJSON(`/api/live/code/${to}`, { invite: username })).ok;
  const end = async () => {
    const gone = code.live?.[active];
    if (!gone) return;
    drop(gone);
    await postJSON(`/api/live/code/${gone}`, { end: true });
  };
  const leave = () => setGuest(null);

  return { away, guest, inRoom, id: mineId, peers, carets, caret, file: away ? { name: name ?? "", code: text } : null, write: setText, share, invite, end, leave, publish, ready, space };
}
