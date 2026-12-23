import { randomUUID } from "node:crypto";
import { mutate, readAll } from "../db/jsonStore.js";
import { recordStudy } from "../activity/studyDays.js";
import { pushSocial } from "../notifications/notifications.js";
import { blockState, getPrivacy } from "../messages/privacy.js";
import { findByUsername } from "../messages/people.js";
import { personOf } from "../social/shared.js";
import { describeSource, mixedSample, poolOf, resolveRef, revealQuestion, sample, trackSources } from "./bank.js";
import { todayIso } from "./days.js";
import { answerRun, newRun, runView, serve } from "./runs.js";
import { userTrack } from "./challenges.js";

const DUELS = "duels";
export const DUEL_SIZE = 5;
export const DUEL_WINDOW_MS = 48 * 3_600_000;
export const MAX_OPEN = 10;
export const MAX_PER_DAY = 20;
const KEEP_CLOSED_MS = 365 * 86_400_000;

const nowIso = () => new Date().toISOString();
const isOpen = (d) => d.status === "pending" || d.status === "active";
const sideOf = (d, userId) => (d.a?.id === userId ? "a" : d.b?.id === userId ? "b" : null);
const otherSide = (side) => (side === "a" ? "b" : "a");
const nameOf = (u) => (u ? u.displayName || u.username : "");

async function messagedWith(a, b) {
  const convs = await readAll("conversations");
  return convs.some((c) => c.lastSeq > 0 && c.members.includes(a) && c.members.includes(b));
}

export async function duelGate(meId, target) {
  if (!target) return { error: "notFound" };
  if (target.id === meId) return { error: "self" };
  const blocks = await blockState(meId, target.id);
  if (blocks.iBlocked) return { error: "youBlocked" };
  if (blocks.blockedMe) return { error: "unavailable" };
  const prefs = await getPrivacy(target.id);
  if (prefs.challenges === "nobody") return { error: "unavailable" };
  if (prefs.challenges === "contacts" && !(await messagedWith(meId, target.id))) return { error: "unavailable" };
  return { ok: true };
}

export function decideWinner(d) {
  const A = d.a?.run;
  const B = d.b?.run;
  const aDone = Boolean(A?.finishedAt);
  const bDone = Boolean(B?.finishedAt);
  if (aDone && !bDone) return "a";
  if (bDone && !aDone) return "b";
  if (!aDone && !bDone) return null;
  if (A.score !== B.score) return A.score > B.score ? "a" : "b";
  if (A.timeMs !== B.timeMs) return A.timeMs < B.timeMs ? "a" : "b";
  return "draw";
}

function resultBody(winner, side) {
  if (winner === "draw") return "duel_draw";
  return winner === side ? "duel_won" : "duel_lost";
}

export function settleRows(rows, now = nowIso()) {
  const notes = [];
  let changed = false;
  const t = Date.parse(now);
  const next = [];
  for (const d of rows) {
    if (!isOpen(d) && d.finishedAt && t - Date.parse(d.finishedAt) > KEEP_CLOSED_MS) {
      changed = true;
      continue;
    }
    if (!isOpen(d) || t <= Date.parse(d.expiresAt)) {
      next.push(d);
      continue;
    }
    changed = true;
    if (d.status === "pending") {
      next.push({ ...d, status: "expired", finishedAt: now });
      notes.push({ to: d.a.id, from: d.b.id, id: d.id, body: "duel_expired" });
      continue;
    }
    const winner = decideWinner(d);
    if (!winner) {
      next.push({ ...d, status: "expired", finishedAt: now });
      notes.push({ to: d.a.id, from: d.b.id, id: d.id, body: "duel_expired" }, { to: d.b.id, from: d.a.id, id: d.id, body: "duel_expired" });
      continue;
    }
    next.push({ ...d, status: "done", winner, forfeit: otherSide(winner), finishedAt: now });
    notes.push({ to: d.a.id, from: d.b.id, id: d.id, body: resultBody(winner, "a") }, { to: d.b.id, from: d.a.id, id: d.id, body: resultBody(winner, "b") });
  }
  return { rows: changed ? next : null, notes };
}

async function sendNotes(notes) {
  if (!notes.length) return;
  const users = await readAll("users");
  const byId = new Map(users.map((u) => [u.id, u]));
  for (const n of notes) {
    if (!n.to || !byId.has(n.to)) continue;
    const kind = n.body === "duel_invite" ? "duel_invite" : n.body.startsWith("duel_won") || n.body.startsWith("duel_lost") || n.body.startsWith("duel_draw") ? "duel_result" : n.body;
    await pushSocial(n.to, { kind, title: "", body: n.body, href: `/challenges/duels/${n.id}`, actorId: n.from ?? null, name: nameOf(byId.get(n.from)) });
  }
}

export async function settleDuels() {
  const notes = await mutate(DUELS, (rows) => {
    const res = settleRows(rows);
    return { rows: res.rows, result: res.notes };
  });
  await sendNotes(notes);
}

function subjectInfo(source) {
  if (!source) return null;
  const d = describeSource(source.kind, source.slug);
  return d ? { kind: d.kind, slug: d.slug, subject: d.subject, color: d.color, icon: d.icon } : { slug: source.slug, missing: true };
}

function personFor(d, side, byId) {
  const p = d[side];
  if (!p?.id) return { deleted: true };
  const u = byId.get(p.id);
  return u ? personOf(u) : { deleted: true };
}

function bucketOf(d, side) {
  const mine = d[side]?.run;
  if (d.status === "done") return "result";
  if (!isOpen(d)) return "closed";
  if (side === "b" && d.status === "pending") return "yourTurn";
  if (!mine?.finishedAt) return "yourTurn";
  return "theirTurn";
}

function summaryOf(d, side, byId) {
  const other = otherSide(side);
  const mine = d[side]?.run;
  const theirs = d[other]?.run;
  const done = d.status === "done";
  return {
    id: d.id,
    status: d.status,
    role: side === "a" ? "challenger" : "opponent",
    bucket: bucketOf(d, side),
    opponent: personFor(d, other, byId),
    subject: subjectInfo(d.source),
    createdAt: d.createdAt,
    expiresAt: d.expiresAt,
    finishedAt: d.finishedAt ?? null,
    cancelReason: d.cancelReason ?? null,
    mine: { started: Boolean(mine?.startedAt && (mine.cursor > 0 || mine.servedAt)), finished: Boolean(mine?.finishedAt), score: mine?.score ?? 0, total: mine?.total ?? d.refs.length, timeMs: mine?.timeMs ?? 0 },
    theirs: { finished: Boolean(theirs?.finishedAt), ...(done ? { score: theirs?.score ?? 0, total: theirs?.total ?? d.refs.length, timeMs: theirs?.timeMs ?? 0 } : {}) },
    outcome: done ? (d.winner === "draw" ? "draw" : d.winner === side ? "won" : "lost") : null,
    forfeit: done && d.forfeit ? (d.forfeit === side ? "me" : "them") : null,
  };
}

function canPlay(d, side) {
  const run = d[side]?.run;
  if (!run || run.finishedAt) return false;
  return d.status === "active" || (d.status === "pending" && side === "a");
}

function fullView(d, side, byId) {
  const base = summaryOf(d, side, byId);
  const other = otherSide(side);
  const play = canPlay(d, side);
  const review =
    d.status === "done"
      ? d.refs.map((ref, index) => {
          const res = resolveRef(ref);
          const mine = d[side]?.run?.items[index];
          const theirs = d[other]?.run?.items[index];
          return {
            index,
            question: revealQuestion(res),
            missing: !res,
            mine: mine && (mine.picked !== null || mine.missing) ? { picked: mine.picked, correct: mine.correct, ms: mine.ms } : null,
            theirs: theirs && theirs.correct !== null ? { correct: theirs.correct, ms: theirs.ms } : null,
          };
        })
      : null;
  return { ...base, canAccept: side === "b" && d.status === "pending", canCancel: side === "a" && d.status === "pending", canPlay: play, run: play || d[side]?.run?.finishedAt ? runView(d[side].run) : null, review };
}

async function usersMap() {
  const users = await readAll("users");
  return new Map(users.map((u) => [u.id, u]));
}

export async function listDuels(user) {
  await settleDuels();
  const [rows, byId] = await Promise.all([readAll(DUELS), usersMap()]);
  return rows
    .filter((d) => sideOf(d, user.id))
    .sort((x, y) => (y.finishedAt ?? y.createdAt).localeCompare(x.finishedAt ?? x.createdAt))
    .slice(0, 60)
    .map((d) => summaryOf(d, sideOf(d, user.id), byId));
}

export async function duelWins(userId) {
  const rows = await readAll(DUELS);
  return rows.filter((d) => d.status === "done" && d.winner && d.winner !== "draw" && d[d.winner]?.id === userId).length;
}

export async function getDuel(user, id, { serveQuestion = true } = {}) {
  if (typeof id !== "string" || id.length > 60) return null;
  await settleDuels();
  const now = nowIso();
  const d = await mutate(DUELS, (rows) => {
    const i = rows.findIndex((r) => r.id === id && sideOf(r, user.id));
    if (i === -1) return { rows: null, result: null };
    const side = sideOf(rows[i], user.id);
    if (!serveQuestion || !canPlay(rows[i], side)) return { rows: null, result: rows[i] };
    const served = serve(rows[i][side].run, now);
    if (served === rows[i][side].run) return { rows: null, result: rows[i] };
    const next = [...rows];
    next[i] = { ...rows[i], [side]: { ...rows[i][side], run: served } };
    return { rows: next, result: next[i] };
  });
  if (!d) return null;
  return fullView(d, sideOf(d, user.id), await usersMap());
}

export async function createDuel(user, body = {}) {
  const target = await findByUsername(body.username);
  const gate = await duelGate(user.id, target);
  if (gate.error) return gate;
  const track = await userTrack(user);
  const sources = trackSources(track);
  const slug = typeof body.subject === "string" && body.subject && body.subject !== "mixed" ? body.subject : null;
  if (slug && !sources.some((s) => s.slug === slug)) return { error: "badSubject" };
  const refs = slug ? sample(poolOf("c", slug), DUEL_SIZE) : mixedSample(sources.map((s) => poolOf("c", s.slug)), DUEL_SIZE);
  if (!refs.length) return { error: "empty" };
  await settleDuels();
  const now = nowIso();
  const today = todayIso();
  const res = await mutate(DUELS, (rows) => {
    const involved = (id) => rows.filter((d) => isOpen(d) && (d.a?.id === id || d.b?.id === id));
    const pair = rows.find((d) => isOpen(d) && ((d.a?.id === user.id && d.b?.id === target.id) || (d.a?.id === target.id && d.b?.id === user.id)));
    if (pair) return { rows: null, result: { error: "exists", id: pair.id } };
    if (involved(user.id).length >= MAX_OPEN) return { rows: null, result: { error: "limitOpen" } };
    if (involved(target.id).length >= MAX_OPEN) return { rows: null, result: { error: "opponentBusy" } };
    if (rows.filter((d) => d.a?.id === user.id && d.day === today).length >= MAX_PER_DAY) return { rows: null, result: { error: "limitDay" } };
    const duel = {
      id: randomUUID(),
      day: today,
      track,
      source: slug ? { kind: "c", slug } : null,
      refs,
      status: "pending",
      createdAt: now,
      expiresAt: new Date(Date.parse(now) + DUEL_WINDOW_MS).toISOString(),
      respondedAt: null,
      finishedAt: null,
      winner: null,
      forfeit: null,
      a: { id: user.id, run: newRun(refs, now) },
      b: { id: target.id, run: null },
    };
    return { rows: [...rows, duel], result: { duel } };
  });
  if (res.error) return res;
  await sendNotes([{ to: target.id, from: user.id, id: res.duel.id, body: "duel_invite" }]);
  return { id: res.duel.id };
}

export async function respondDuel(user, id, action) {
  await settleDuels();
  const now = nowIso();
  const res = await mutate(DUELS, (rows) => {
    const i = rows.findIndex((r) => r.id === id && sideOf(r, user.id));
    if (i === -1) return { rows: null, result: { error: "notFound" } };
    const d = rows[i];
    const side = sideOf(d, user.id);
    if (d.status !== "pending") return { rows: null, result: { error: "closed" } };
    const next = [...rows];
    if (action === "accept" && side === "b") {
      next[i] = { ...d, status: "active", respondedAt: now, b: { ...d.b, run: newRun(d.refs, now) } };
      return { rows: next, result: { ok: true } };
    }
    if (action === "decline" && side === "b") {
      next[i] = { ...d, status: "declined", respondedAt: now, finishedAt: now };
      return { rows: next, result: { ok: true, note: { to: d.a.id, from: d.b.id, id: d.id, body: "duel_declined" } } };
    }
    if (action === "cancel" && side === "a") {
      next[i] = { ...d, status: "cancelled", cancelReason: "challenger", finishedAt: now };
      return { rows: next, result: { ok: true } };
    }
    return { rows: null, result: { error: "forbidden" } };
  });
  if (res.note) await sendNotes([res.note]);
  return res.error ? res : { ok: true };
}

export async function answerDuel(user, id, body = {}) {
  await settleDuels();
  const now = nowIso();
  const out = await mutate(DUELS, (rows) => {
    const i = rows.findIndex((r) => r.id === id && sideOf(r, user.id));
    if (i === -1) return { rows: null, result: { error: "notFound" } };
    const d = rows[i];
    const side = sideOf(d, user.id);
    if (!canPlay(d, side)) return { rows: null, result: { error: "closed" } };
    const res = answerRun(d[side].run, Number(body.index), Number(body.picked), now);
    if (res.error) return { rows: null, result: res };
    const run = res.done ? res.run : serve(res.run, now);
    let duel = { ...d, [side]: { ...d[side], run } };
    const other = otherSide(side);
    const notes = [];
    if (res.done) {
      if (duel.status === "active" && duel[other]?.run?.finishedAt) {
        const winner = decideWinner(duel);
        duel = { ...duel, status: "done", winner, forfeit: null, finishedAt: now };
        notes.push({ to: duel[other].id, from: user.id, id: d.id, body: resultBody(winner, other) });
      } else if (duel.status === "active") notes.push({ to: duel[other].id, from: user.id, id: d.id, body: "duel_finished" });
    }
    const next = [...rows];
    next[i] = duel;
    return { rows: next, result: { feedback: res.feedback, done: res.done, duel, side, notes } };
  });
  if (out.error) return out;
  await sendNotes(out.notes);
  if (out.done) await recordStudy(user.id, "challenge");
  return { feedback: out.feedback, done: out.done, duel: fullView(out.duel, out.side, await usersMap()) };
}

export async function duelRelation(meId, targetId) {
  const users = await readAll("users");
  const target = users.find((u) => u.id === targetId);
  const gate = await duelGate(meId, target);
  return { canChallenge: Boolean(gate.ok) };
}

export async function exportDuels(userId) {
  const [rows, byId] = await Promise.all([readAll(DUELS), usersMap()]);
  return rows
    .filter((d) => sideOf(d, userId))
    .map((d) => {
      const side = sideOf(d, userId);
      const other = otherSide(side);
      const mine = d[side]?.run;
      const theirs = d[other]?.run;
      const opp = d[other]?.id ? byId.get(d[other].id) : null;
      return {
        id: d.id,
        role: side === "a" ? "challenger" : "opponent",
        opponent: opp ? opp.username : "deleted",
        subject: d.source?.slug ?? "mixed",
        status: d.status,
        createdAt: d.createdAt,
        expiresAt: d.expiresAt,
        finishedAt: d.finishedAt ?? null,
        outcome: d.status === "done" ? (d.winner === "draw" ? "draw" : d.winner === side ? "won" : "lost") : null,
        mine: mine ? { score: mine.score, total: mine.total, timeMs: mine.timeMs, answers: mine.items.map((it) => ({ question: it.ref, picked: it.picked, correct: it.correct, ms: it.ms })) } : null,
        opponentResult: d.status === "done" && theirs ? { score: theirs.score, total: theirs.total, timeMs: theirs.timeMs } : null,
      };
    });
}

function anonymRun(run) {
  if (!run) return null;
  return { ...run, items: run.items.map((it) => ({ ref: it.ref, picked: null, correct: it.correct, ms: it.ms, ...(it.missing ? { missing: true } : {}) })) };
}

export function deleteUserDuels(userId) {
  return mutate(DUELS, (rows) => {
    let changed = false;
    const next = [];
    const now = nowIso();
    for (const d of rows) {
      const side = sideOf(d, userId);
      if (!side) {
        next.push(d);
        continue;
      }
      changed = true;
      const other = otherSide(side);
      if (!d[other]?.id) continue;
      if (isOpen(d)) next.push({ ...d, status: "cancelled", cancelReason: "deleted", finishedAt: now, [side]: { id: null, deleted: true, run: null } });
      else next.push({ ...d, [side]: { id: null, deleted: true, run: anonymRun(d[side].run) } });
    }
    return { rows: changed ? next : null, result: true };
  });
}
