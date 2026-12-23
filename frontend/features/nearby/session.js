"use client";

import { bindStore, readMeta, writeMeta } from "../messages/local";
import { nearBridge } from "./bridge";
import { channel, deviceKey, hello, identify, verify } from "./crypto";

const SETTING = "soki_near";
const SECONDS = 30;
const IMAGE = "data:image/jpeg;base64,";

export const EMPTY = { supported: false, enabled: false, ready: false, problem: null, net: null, peers: [], chats: {}, unread: {}, quiz: null };

let state = EMPTY;
let owner = null;
let bridge = null;
let device = null;
let me = null;
let active = false;
let timer = null;
let open = null;
const links = new Map();
const listeners = new Set();

const set = (patch) => {
  state = { ...state, ...patch };
  listeners.forEach((fn) => fn());
};

export const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
export const snapshot = () => state;

const readSetting = () => {
  try {
    return localStorage.getItem(SETTING) === "1";
  } catch {
    return false;
  }
};

const peerList = () =>
  [...links.entries()]
    .filter(([, l]) => l.card)
    .map(([link, l]) => ({ link, via: l.via, pub: l.card.pub, uid: l.card.uid, username: l.card.username, name: l.card.name, avatar: l.card.avatar }));

const refreshPeers = () => set({ peers: peerList() });

function drop(link, tell = true) {
  if (!links.has(link)) return;
  links.delete(link);
  if (tell) bridge?.send({ op: "close", link });
  refreshPeers();
}

function post(link, value) {
  const l = links.get(link);
  if (!l?.chan) return;
  l.tx = l.tx.then(async () => bridge.send({ op: "send", link, line: await l.chan.seal(value) })).catch(() => drop(link));
}

const linkOf = (pub) => [...links.entries()].find(([, l]) => l.card?.pub === pub)?.[0];
const postTo = (pub, value) => {
  const link = linkOf(pub);
  if (link !== undefined) post(link, value);
};
const postUser = (uid, value) => peerList().filter((p) => p.uid === uid).forEach((p) => post(p.link, value));

function saveChats(chats) {
  set({ chats });
  writeMeta("near", chats).catch(() => {});
}

function editChat(card, change) {
  const old = state.chats[card.uid] ?? { uid: card.uid, messages: [] };
  const chat = { ...old, name: card.name, username: card.username, avatar: card.avatar };
  saveChats({ ...state.chats, [card.uid]: { ...chat, messages: change(chat.messages).slice(-200) } });
}

export function openChat(uid) {
  open = uid;
  if (uid && state.unread[uid]) set({ unread: { ...state.unread, [uid]: 0 } });
}

export function sendMessage(uid, { text = "", image = null }) {
  const person = peerList().find((p) => p.uid === uid) ?? state.chats[uid];
  if (!person || (!text.trim() && !image)) return;
  const message = { id: crypto.randomUUID(), text: text.trim().slice(0, 4000), image, at: Date.now() };
  editChat(person, (list) => [...list, { ...message, mine: true, sent: false }]);
  postUser(uid, { t: "msg", ...message });
}

export function clearChat(uid) {
  const chats = { ...state.chats };
  delete chats[uid];
  saveChats(chats);
}

const scoresOf = (players) =>
  Object.values(players)
    .map((p) => ({ name: p.name, score: p.score }))
    .sort((a, b) => b.score - a.score);

const setQuiz = (quiz) => set({ quiz });

const invite = (q) => ({ t: "quiz", id: q.id, title: q.title, lang: q.lang, total: q.questions.length });
const question = (q) => ({ t: "quiz-q", id: q.id, n: q.n, q: q.questions[q.n].q, choices: q.questions[q.n].choices, seconds: Math.max(1, Math.ceil((q.deadline - Date.now()) / 1000)) });
const toPlayers = (q, value) => Object.keys(q.players).forEach((pub) => postTo(pub, value));

export function hostQuiz({ title, lang, questions }) {
  const quiz = { role: "host", id: crypto.randomUUID(), title, lang: lang ?? null, questions, phase: "lobby", n: -1, players: {}, deadline: 0 };
  setQuiz(quiz);
  peerList().forEach((p) => post(p.link, invite(quiz)));
}

function ask(n) {
  const old = state.quiz;
  clearTimeout(timer);
  if (n >= old.questions.length) {
    const quiz = { ...old, phase: "end" };
    setQuiz(quiz);
    toPlayers(quiz, { t: "quiz-end", id: quiz.id, scores: scoresOf(quiz.players) });
    return;
  }
  const players = Object.fromEntries(Object.entries(old.players).map(([pub, p]) => [pub, { ...p, choice: null }]));
  const quiz = { ...old, players, n, phase: "question", deadline: Date.now() + SECONDS * 1000 };
  setQuiz(quiz);
  toPlayers(quiz, question(quiz));
  timer = setTimeout(reveal, SECONDS * 1000 + 500);
}

export const nextQuestion = () => state.quiz?.role === "host" && ask(state.quiz.n + 1);

export function reveal() {
  const quiz = state.quiz;
  clearTimeout(timer);
  if (quiz?.role !== "host" || quiz.phase !== "question") return;
  const { answer, why } = quiz.questions[quiz.n];
  const players = Object.fromEntries(
    Object.entries(quiz.players).map(([pub, p]) => [pub, { ...p, score: p.score + (p.choice === answer ? 500 + Math.round((500 * p.left) / (SECONDS * 1000)) : 0) }])
  );
  const next = { ...quiz, players, phase: "result" };
  setQuiz(next);
  toPlayers(next, { t: "quiz-r", id: next.id, n: next.n, answer, why, scores: scoresOf(players) });
}

export function joinQuiz() {
  const quiz = state.quiz;
  if (quiz?.role !== "guest") return;
  setQuiz({ ...quiz, phase: "lobby" });
  postTo(quiz.host, { t: "quiz-join", id: quiz.id });
}

export function answerQuiz(choice) {
  const quiz = state.quiz;
  if (quiz?.role !== "guest" || quiz.phase !== "question" || quiz.picked !== null) return;
  setQuiz({ ...quiz, picked: choice });
  postTo(quiz.host, { t: "quiz-a", id: quiz.id, n: quiz.n, choice });
}

export function closeQuiz() {
  const quiz = state.quiz;
  clearTimeout(timer);
  if (quiz?.role === "host") toPlayers(quiz, { t: "quiz-stop", id: quiz.id });
  if (quiz?.role === "guest") postTo(quiz.host, { t: "quiz-leave", id: quiz.id });
  setQuiz(null);
}

const str = (value, max) => (typeof value === "string" ? value.slice(0, max) : "");

function fromHost(card, m) {
  const quiz = state.quiz;
  if (m.t === "quiz") {
    if (quiz?.role === "host" && quiz.phase !== "end") return;
    if (quiz?.id === m.id) {
      if (quiz.phase !== "invite") postTo(card.pub, { t: "quiz-join", id: m.id });
      return;
    }
    if (quiz?.role === "guest" && quiz.phase !== "invite" && quiz.phase !== "end" && linkOf(quiz.host) !== undefined) return;
    setQuiz({ role: "guest", id: m.id, host: card.pub, hostName: card.name, title: str(m.title, 120), lang: str(m.lang, 8) || null, total: Number(m.total) || 0, phase: "invite", n: 0, picked: null, scores: [] });
    return;
  }
  if (quiz?.role !== "guest" || quiz.host !== card.pub || quiz.id !== m.id) return;
  const scores = Array.isArray(m.scores) ? m.scores.slice(0, 60).map((s) => ({ name: str(s.name, 60), score: Number(s.score) || 0 })) : quiz.scores;
  if (m.t === "quiz-stop") setQuiz(null);
  if (m.t === "quiz-end") setQuiz({ ...quiz, phase: "end", scores });
  if (m.t === "quiz-r" && m.n === quiz.n) setQuiz({ ...quiz, phase: "result", answer: m.answer, why: str(m.why, 2000), scores });
  if (m.t === "quiz-q" && Array.isArray(m.choices))
    setQuiz({ ...quiz, phase: "question", n: Number(m.n) || 0, q: str(m.q, 2000), choices: m.choices.slice(0, 8).map((c) => str(c, 600)), picked: null, answer: null, why: "", deadline: Date.now() + (Number(m.seconds) || SECONDS) * 1000 });
}

function fromPlayer(card, m) {
  const quiz = state.quiz;
  if (quiz?.role !== "host" || quiz.id !== m.id) return;
  const player = quiz.players[card.pub];
  if (m.t === "quiz-join") {
    const next = { ...quiz, players: { ...quiz.players, [card.pub]: player ?? { name: card.name, score: 0, choice: null, left: 0 } } };
    setQuiz(next);
    if (next.phase === "question") postTo(card.pub, question(next));
    return;
  }
  if (!player) return;
  if (m.t === "quiz-leave") {
    const players = { ...quiz.players };
    delete players[card.pub];
    setQuiz({ ...quiz, players });
  }
  if (m.t === "quiz-a" && quiz.phase === "question" && m.n === quiz.n && player.choice === null) {
    const players = { ...quiz.players, [card.pub]: { ...player, choice: Number(m.choice), left: Math.max(0, quiz.deadline - Date.now()) } };
    setQuiz({ ...quiz, players });
    if (Object.values(players).every((p) => p.choice !== null)) reveal();
  }
}

function receive(card, m) {
  if (m.t === "msg") {
    const id = str(m.id, 64);
    const image = typeof m.image === "string" && m.image.startsWith(IMAGE) && m.image.length < 1_500_000 ? m.image : null;
    if (!id || (!str(m.text, 4000) && !image)) return;
    if (!state.chats[card.uid]?.messages.some((x) => x.id === id && !x.mine)) {
      editChat(card, (list) => [...list, { id, text: str(m.text, 4000), image, at: Number(m.at) || Date.now(), mine: false }]);
      if (open !== card.uid) set({ unread: { ...state.unread, [card.uid]: (state.unread[card.uid] ?? 0) + 1 } });
    }
    postUser(card.uid, { t: "ack", id });
    return;
  }
  if (m.t === "ack") return editChat(card, (list) => list.map((x) => (x.mine && x.id === m.id ? { ...x, sent: true } : x)));
  if (m.t === "quiz-join" || m.t === "quiz-a" || m.t === "quiz-leave") return fromPlayer(card, m);
  if (String(m.t).startsWith("quiz")) return fromHost(card, m);
}

function accept(link, card) {
  const l = links.get(link);
  if (me.blocked?.includes(card.uid)) return drop(link);
  const twin = [...links.entries()].find(([id, other]) => id !== link && other.card?.pub === card.pub);
  if (twin) {
    const starter = (x) => (x.out ? device.pub : card.pub);
    if (starter(twin[1]) <= starter(l)) return drop(link);
    drop(twin[0]);
  }
  l.card = card;
  refreshPeers();
  for (const m of state.chats[card.uid]?.messages ?? []) {
    if (m.mine && !m.sent) post(link, { t: "msg", id: m.id, text: m.text, image: m.image, at: m.at });
  }
  if (state.quiz?.role === "host" && state.quiz.phase !== "end") post(link, invite(state.quiz));
}

async function take(link, line) {
  const l = links.get(link);
  if (!l) return;
  if (!l.chan) {
    const theirs = JSON.parse(line);
    if (theirs.t !== "hi") throw new Error("hello");
    l.theirs = theirs;
    l.chan = await channel(await l.mine, theirs);
    post(link, await identify(device, await l.mine, l.chan, me));
    return;
  }
  const message = await l.chan.open(line);
  if (l.card) return receive(l.card, message);
  const card = message.t === "me" ? await verify(message, l.theirs, l.chan, me.server) : null;
  if (!card) throw new Error("card");
  accept(link, card);
}

function onNative(event) {
  if (!active || !event) return;
  if (event.e === "state") return set({ net: { lan: Boolean(event.lan), bt: event.bt ?? "none" } });
  if (event.e === "close") return drop(event.link, false);
  if (event.e === "open") {
    const l = { via: event.via, out: Boolean(event.out), mine: hello(), rx: Promise.resolve(), tx: Promise.resolve(), chan: null, card: null };
    links.set(event.link, l);
    l.tx = l.tx.then(async () => {
      const mine = await l.mine;
      bridge.send({ op: "send", link: event.link, line: JSON.stringify({ t: "hi", e: mine.e, n: mine.n }) });
    });
    return;
  }
  if (event.e === "line") {
    const l = links.get(event.link);
    if (l) l.rx = l.rx.then(() => take(event.link, event.line)).catch(() => drop(event.link));
  }
}

async function identity() {
  let key = await readMeta("nearKey");
  if (!key) {
    key = await deviceKey();
    await writeMeta("nearKey", key);
  }
  let card = await readMeta("nearCard");
  try {
    const res = await fetch("/api/nearby/card", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ pub: key.pub }) });
    if (res.ok) {
      card = await res.json();
      await writeMeta("nearCard", card);
    }
  } catch {}
  const usable = card && JSON.parse(card.card).pub === key.pub && JSON.parse(card.card).exp > Date.now();
  return { key, card: usable ? card : null };
}

async function launch() {
  if (active || !bridge || !owner) return;
  if (!globalThis.crypto?.subtle) return set({ problem: "secure" });
  active = true;
  try {
    bindStore(owner);
    const found = await identity();
    if (!active) return;
    if (!found.card) {
      active = false;
      return set({ problem: "card" });
    }
    device = found.key;
    me = found.card;
    set({ ready: true, problem: null, chats: (await readMeta("near")) ?? {} });
  } catch {
    active = false;
    return set({ problem: "store" });
  }
  window.__sokiNear = onNative;
  let tries = 0;
  const begin = () => {
    if (!active || bridge.send({ op: "start" })) return;
    tries += 1;
    if (tries < 40) setTimeout(begin, 500);
  };
  begin();
}

function halt() {
  if (!active) return;
  if (state.quiz) closeQuiz();
  active = false;
  bridge?.send({ op: "stop" });
  links.clear();
  set({ ready: false, net: null, peers: [] });
}

export function initNear(userId) {
  bridge = nearBridge();
  if (!bridge) return;
  if (owner !== userId) {
    halt();
    owner = userId;
    set({ chats: {}, unread: {} });
  }
  set({ supported: true, enabled: readSetting() });
  if (state.enabled) launch();
}

export function setNearby(on) {
  try {
    localStorage.setItem(SETTING, on ? "1" : "0");
  } catch {}
  set({ enabled: on, problem: null });
  if (on) launch();
  else halt();
}

export const stopNear = () => halt();
