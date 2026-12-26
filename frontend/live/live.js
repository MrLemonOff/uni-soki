"use client";

const HIDE_MS = 45_000;
const FLUSH_MS = 45;

const uuid = () => {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 15) | 64;
  b[8] = (b[8] & 63) | 128;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
};

function create() {
  const tab = uuid();
  const listeners = new Map();
  const channels = new Map();
  const watchers = new Set();
  const volatile = new Map();
  const subs = new Map();
  const offers = new Map();
  let queue = [];
  let source = null;
  let ready = false;
  let busy = false;
  let timer = null;
  let place = null;
  let sleep = null;
  let started = false;
  let online = false;

  const emit = (type, msg) => {
    for (const fn of [...(listeners.get(type) ?? [])]) {
      try {
        fn(msg);
      } catch (error) {
        console.error(error);
      }
    }
  };

  const on = (type, fn) => {
    if (!listeners.has(type)) listeners.set(type, new Set());
    listeners.get(type).add(fn);
    return () => listeners.get(type)?.delete(fn);
  };

  const bump = (chan) => {
    chan.version += 1;
    chan.list = [...chan.peers.values()];
    for (const fn of [...(subs.get(chan.id) ?? [])]) fn();
  };

  const setOnline = (value) => {
    if (online === value) return;
    online = value;
    for (const fn of [...watchers]) fn();
  };

  const plan = (ms = FLUSH_MS) => {
    if (busy) return;
    if (timer) {
      if (ms > 0) return;
      clearTimeout(timer);
    }
    timer = setTimeout(() => {
      timer = null;
      flush();
    }, ms);
  };

  async function flush() {
    if (busy || !ready) return;
    const made = [];
    for (const o of offers.values()) {
      const got = channels.get(o.ch)?.joined ? o.make() : null;
      if (got) made.push({ ...o, undo: got.undo, m: { t: o.t, ch: o.ch, d: got.d } });
    }
    offers.clear();
    const out = [...queue.slice(0, 40), ...made.map((o) => o.m), ...volatile.values()].slice(0, 60);
    if (!out.length) return;
    const retry = () => {
      for (const o of made) {
        o.undo?.();
        if (!offers.has(o.key)) offers.set(o.key, { key: o.key, t: o.t, ch: o.ch, make: o.make });
      }
    };
    const strong = out.filter((m) => queue.includes(m));
    queue = queue.slice(strong.length);
    volatile.clear();
    busy = true;
    let res = null;
    try {
      res = await fetch("/api/live/send", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tab, out }) });
    } catch {}
    busy = false;
    if (!res || res.status >= 500) {
      queue = [...strong, ...queue];
      retry();
      plan(1200);
      return;
    }
    if (res.status === 409) {
      queue = [...strong.filter((m) => m.t !== "join"), ...queue];
      retry();
      reopen();
      return;
    }
    const body = await res.json().catch(() => ({}));
    for (const r of body.out ?? []) answer(r);
    if (queue.length || volatile.size || offers.size) plan();
  }

  function answer(r) {
    if (r.peers || (r.error && !r.t)) {
      const chan = channels.get(r.ch);
      if (!chan) return;
      chan.error = r.error ?? null;
      chan.joined = !r.error;
      if (r.peers) chan.peers = new Map(r.peers.map((p) => [p.tab, p]));
      if (r.room) chan.room = r.room;
      bump(chan);
      emit("joined", { ch: r.ch, d: r });
      return;
    }
    emit(`re:${r.t}`, r);
  }

  const send = (t, ch, d, extra = {}) => {
    queue.push({ t, ch, d, ...extra });
    plan(t === "edit" || t === "draw" ? 25 : FLUSH_MS);
  };

  const offer = (key, t, ch, make) => {
    offers.set(key, { key, t, ch, make });
    plan();
  };

  const cursor = (ch, d) => {
    if (!channels.get(ch)?.joined) return;
    volatile.set(ch, { t: "cur", ch, d });
    plan();
  };

  function receive(msg) {
    const { t, ch, from, d } = msg;
    if (t === "hello") {
      ready = true;
      setOnline(true);
      if (!d.back) {
        queue = queue.filter((m) => m.t !== "join" && m.t !== "place");
        if (place) queue.unshift({ t: "place", d: place });
        const joins = [...channels.values()].map((c) => ({ t: "join", ch: c.id, d: c.state }));
        queue.splice(place ? 1 : 0, 0, ...joins);
        emit("resync", {});
      }
      plan(0);
      return;
    }
    const chan = ch ? channels.get(ch) : null;
    if (chan) {
      if (t === "peer") {
        chan.peers.set(d.tab, d);
        bump(chan);
      } else if (t === "gone") {
        chan.peers.delete(d.tab);
        bump(chan);
      } else if (t === "state") {
        const p = chan.peers.get(from);
        if (p) {
          chan.peers.set(from, { ...p, state: { ...p.state, ...d } });
          bump(chan);
        }
      } else if (t === "place") {
        const p = chan.peers.get(from);
        if (p) {
          chan.peers.set(from, { ...p, place: d });
          bump(chan);
        }
      }
    }
    emit(t, msg);
  }

  function open() {
    if (source) return;
    source = new EventSource(`/api/live?tab=${tab}`);
    const mine = source;
    source.onmessage = (e) => {
      if (mine !== source) return;
      let msg = null;
      try {
        msg = JSON.parse(e.data);
      } catch {}
      if (msg) receive(msg);
    };
    source.onerror = () => {
      if (mine !== source) return;
      ready = false;
      setOnline(false);
      if (source.readyState === EventSource.CLOSED) {
        source = null;
        setTimeout(() => started && open(), 6000);
      }
    };
  }

  function close() {
    source?.close();
    source = null;
    ready = false;
    setOnline(false);
  }

  function reopen() {
    close();
    setTimeout(() => started && open(), 600);
  }

  function visibility() {
    const visible = document.visibilityState === "visible";
    if (place) {
      place = { ...place, visible };
      if (ready) send("place", null, place);
    }
    clearTimeout(sleep);
    if (visible) open();
    else if (!channels.size && !window.__TAURI_INTERNALS__) sleep = setTimeout(() => !channels.size && document.visibilityState !== "visible" && close(), HIDE_MS);
  }

  function start() {
    if (started) return;
    started = true;
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("pagehide", close);
    window.addEventListener("pageshow", (e) => e.persisted && open());
    open();
  }

  const go = (path) => {
    if (place?.path === path) return;
    place = { path, visible: document.visibilityState === "visible" };
    if (ready) send("place", null, place);
  };

  function join(id, state = {}) {
    let chan = channels.get(id);
    if (!chan) {
      chan = { id, state, peers: new Map(), list: [], version: 0, refs: 0, joined: false, error: null, room: null };
      channels.set(id, chan);
      open();
      if (ready) send("join", id, state);
    } else if (Object.keys(state).length) setState(id, state);
    chan.refs += 1;
    let left = false;
    return () => {
      if (left) return;
      left = true;
      chan.refs -= 1;
      setTimeout(() => {
        if (chan.refs > 0 || channels.get(id) !== chan) return;
        channels.delete(id);
        volatile.delete(id);
        if (ready) send("leave", id);
        bump(chan);
      }, 300);
    };
  }

  function setState(id, patch) {
    const chan = channels.get(id);
    if (!chan) return;
    const same = Object.entries(patch).every(([k, v]) => JSON.stringify(chan.state[k]) === JSON.stringify(v));
    if (same) return;
    chan.state = { ...chan.state, ...patch };
    if (chan.joined) send("state", id, patch);
  }

  return {
    tab,
    on,
    join,
    send,
    offer,
    cursor,
    setState,
    go,
    start,
    channel: (id) => channels.get(id) ?? null,
    subscribe: (id, fn) => {
      if (!subs.has(id)) subs.set(id, new Set());
      subs.get(id).add(fn);
      return () => subs.get(id)?.delete(fn);
    },
    isOnline: () => online,
    watch: (fn) => {
      watchers.add(fn);
      return () => watchers.delete(fn);
    },
  };
}

export const inFrame = () => {
  try {
    return typeof window !== "undefined" && window.parent !== window && Boolean(window.parent.__sokiLive);
  } catch {
    return false;
  }
};

let borrowed = null;

function borrow(live) {
  const offs = new Set();
  const track = (make) => (...args) => {
    const off = make(...args);
    offs.add(off);
    return () => {
      offs.delete(off);
      off();
    };
  };
  window.addEventListener("pagehide", () => {
    for (const off of offs) off();
    offs.clear();
  });
  return { ...live, on: track(live.on), join: track(live.join), subscribe: track(live.subscribe), watch: track(live.watch), start: () => {}, go: () => {} };
}

export function getLive() {
  if (typeof window === "undefined") return null;
  if (inFrame()) return (borrowed ??= borrow(window.parent.__sokiLive));
  return (window.__sokiLive ??= create());
}
