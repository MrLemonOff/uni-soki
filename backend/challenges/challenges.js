import { randomUUID } from "node:crypto";
import { mutate, readAll } from "../db/jsonStore.js";
import { recordStudy } from "../activity/studyDays.js";
import { getTrackChoice } from "../courses/progress.js";
import { fallbackTrackId, getTrack, trackHasQuiz } from "../courses/catalog.js";
import { allBlocks, privacyMap } from "../messages/privacy.js";
import { personOf } from "../social/shared.js";
import { describeSource, mixedSample, poolOf, publicQuestion, resolveRef, sample, sourceKey, trackSources, dailyRefs } from "./bank.js";
import { nextMidnight, shiftDay, streakOf, todayIso, weekStart } from "./days.js";
import { answerRun, newRun, reviewItems, runView, serve, summarize } from "./runs.js";

export const ATTEMPTS = "challengeAttempts";
export const STATS = "challengeStats";
const DAILY = "challengeDaily";

export const DAILY_SIZE = 5;
export const PRACTICE_SIZE = 10;
export const SPRINT_SIZE = 20;
export const SPRINT_MS = 20 * 60_000;
export const SPRINT_GRACE_MS = 10_000;
const KEEP_PRACTICE = 40;
const KEEP_SPRINTS = 60;
const KEEP_DAILY_DAYS = 400;
const KEEP_DAILY_CACHE_DAYS = 40;

const nowIso = () => new Date().toISOString();

export async function userTrack(user) {
  const { trackId } = await getTrackChoice(user);
  if (trackHasQuiz(trackId)) return trackId;
  return fallbackTrackId(user);
}

export async function getDailySet(trackId, date) {
  return mutate(DAILY, (rows) => {
    const hit = rows.find((r) => r.track === trackId && r.date === date);
    if (hit) return { rows: null, result: hit.refs };
    const refs = dailyRefs(trackId, date, DAILY_SIZE);
    const cutoff = shiftDay(date, -KEEP_DAILY_CACHE_DAYS);
    return { rows: [...rows.filter((r) => r.date >= cutoff), { track: trackId, date, refs, createdAt: nowIso() }], result: refs };
  });
}

function dailyDays(attempts) {
  return new Set(attempts.filter((a) => a.mode === "daily" && a.finishedAt).map((a) => a.date));
}

async function myAttempts(userId) {
  return (await readAll(ATTEMPTS)).filter((a) => a.userId === userId);
}

export async function getStatsRow(userId) {
  const rows = await readAll(STATS);
  return rows.find((r) => r.userId === userId) ?? { userId, practice: {}, bestDailyStreak: 0 };
}

function updateStats(userId, fn) {
  return mutate(STATS, (rows) => {
    const i = rows.findIndex((r) => r.userId === userId);
    const prev = i === -1 ? { userId, practice: {}, bestDailyStreak: 0 } : rows[i];
    const row = { ...fn({ ...prev, practice: { ...prev.practice } }), userId, updatedAt: nowIso() };
    const next = [...rows];
    if (i === -1) next.push(row);
    else next[i] = row;
    return { rows: next, result: row };
  });
}

export async function dailyStreak(userId, today = todayIso()) {
  const [attempts, stats] = await Promise.all([myAttempts(userId), getStatsRow(userId)]);
  const s = streakOf(dailyDays(attempts), today);
  return { ...s, best: Math.max(s.best, stats.bestDailyStreak ?? 0) };
}

function attemptSummary(a) {
  return { id: a.id, mode: a.mode, date: a.date ?? null, source: a.source ?? null, score: a.score ?? 0, total: a.total ?? a.items.length, timeMs: a.timeMs ?? 0, startedAt: a.startedAt, finishedAt: a.finishedAt ?? null, status: a.status ?? (a.finishedAt ? "done" : "open") };
}

function sourceInfo(source) {
  if (!source) return null;
  const d = describeSource(source.kind, source.slug);
  if (!d) return { ...source, missing: true };
  const chapter = source.chapter ? d.chapters.find((c) => c.id === source.chapter) : null;
  return { kind: d.kind, slug: d.slug, subject: d.subject, color: d.color, icon: d.icon, lang: d.lang, chapter: chapter ? { id: chapter.id, title: chapter.title } : null };
}

function attemptView(a) {
  const base = { id: a.id, mode: a.mode, date: a.date ?? null, track: a.track ?? null, source: sourceInfo(a.source) };
  return { ...base, run: runView(a) };
}

export async function dailyState(user) {
  const today = todayIso();
  const track = await userTrack(user);
  const attempts = await myAttempts(user.id);
  const a = attempts.find((x) => x.mode === "daily" && x.date === today);
  return {
    date: today,
    track,
    nextResetAt: nextMidnight(),
    status: !a ? "new" : a.finishedAt ? "done" : "started",
    attempt: a ? attemptSummary(a) : null,
    streak: await dailyStreak(user.id, today),
    week: Array.from({ length: 7 }, (_, i) => attempts.some((x) => x.mode === "daily" && x.finishedAt && x.date === shiftDay(weekStart(today), i))),
  };
}

export async function startDaily(user) {
  const today = todayIso();
  const track = await userTrack(user);
  const refs = await getDailySet(track, today);
  if (!refs.length) return { error: "empty" };
  const now = nowIso();
  const result = await mutate(ATTEMPTS, (rows) => {
    const i = rows.findIndex((r) => r.userId === user.id && r.mode === "daily" && r.date === today);
    if (i !== -1) {
      const served = serve(rows[i], now);
      if (served === rows[i]) return { rows: null, result: served };
      const next = [...rows];
      next[i] = served;
      return { rows: next, result: served };
    }
    const cutoff = shiftDay(today, -KEEP_DAILY_DAYS);
    const a = { id: randomUUID(), userId: user.id, mode: "daily", track, date: today, source: null, createdAt: now, ...serve(newRun(refs, now), now) };
    return { rows: [...rows.filter((r) => !(r.userId === user.id && r.mode === "daily" && r.date < cutoff)), a], result: a };
  });
  return { attempt: attemptView(result) };
}

export async function getAttempt(userId, id) {
  if (typeof id !== "string" || id.length > 60) return null;
  const now = nowIso();
  const a = await mutate(ATTEMPTS, (rows) => {
    const i = rows.findIndex((r) => r.id === id && r.userId === userId);
    if (i === -1) return { rows: null, result: null };
    if (rows[i].mode === "sprint") return { rows: null, result: rows[i] };
    const served = serve(rows[i], now);
    if (served === rows[i]) return { rows: null, result: served };
    const next = [...rows];
    next[i] = served;
    return { rows: next, result: served };
  });
  if (!a) return null;
  if (a.mode === "sprint") return { sprint: await sprintView(userId, id) };
  return { attempt: attemptView(a) };
}

export async function answerAttempt(user, id, body = {}) {
  const index = Number(body.index);
  const picked = Number(body.picked);
  const now = nowIso();
  const out = await mutate(ATTEMPTS, (rows) => {
    const i = rows.findIndex((r) => r.id === id && r.userId === user.id);
    if (i === -1 || rows[i].mode === "sprint") return { rows: null, result: { error: "not_found" } };
    const res = answerRun(rows[i], index, picked, now);
    if (res.error) return { rows: null, result: res };
    let updated = res.run;
    if (!res.done) updated = serve(updated, now);
    const next = [...rows];
    next[i] = updated;
    return { rows: next, result: { ...res, attempt: updated } };
  });
  if (out.error) return out;
  const a = out.attempt;
  if (a.mode === "practice" && a.source && !out.feedback.missing) {
    const key = sourceKey(a.source.kind, a.source.slug);
    await updateStats(user.id, (row) => {
      const p = row.practice[key] ?? { answered: 0, correct: 0, sessions: 0, lastAt: null };
      row.practice[key] = { answered: p.answered + 1, correct: p.correct + (out.feedback.correct ? 1 : 0), sessions: p.sessions + (out.done ? 1 : 0), lastAt: now };
      return row;
    });
  }
  if (out.done) {
    await recordStudy(user.id, "challenge");
    if (a.mode === "daily") {
      const s = await dailyStreak(user.id);
      await updateStats(user.id, (row) => ({ ...row, bestDailyStreak: Math.max(row.bestDailyStreak ?? 0, s.best) }));
    }
  }
  const view = attemptView(a);
  return { feedback: out.feedback, done: out.done, attempt: view };
}

export async function practiceOverview(user) {
  const track = await userTrack(user);
  const stats = await getStatsRow(user.id);
  const withStats = (s) => {
    const p = stats.practice[sourceKey(s.kind, s.slug)];
    return { ...s, stats: p ? { answered: p.answered, correct: p.correct, sessions: p.sessions, lastAt: p.lastAt } : null };
  };
  return { track, subjects: trackSources(track).map(withStats) };
}

async function allowedSource(user, kind, slug) {
  if (kind === "c") {
    const track = getTrack(await userTrack(user));
    return Boolean(track?.courses.includes(slug));
  }
  return false;
}

export async function startPractice(user, body = {}) {
  const kind = body.kind === "s" ? "s" : "c";
  const slug = typeof body.slug === "string" ? body.slug : "";
  const chapter = typeof body.chapter === "string" && body.chapter ? body.chapter : null;
  if (!(await allowedSource(user, kind, slug))) return { error: "bad_subject" };
  const pool = poolOf(kind, slug, chapter);
  if (!pool.length) return { error: chapter ? "bad_chapter" : "empty" };
  const refs = sample(pool, PRACTICE_SIZE);
  const now = nowIso();
  const track = await userTrack(user);
  const a = { id: randomUUID(), userId: user.id, mode: "practice", track, date: todayIso(), source: { kind, slug, chapter }, createdAt: now, ...serve(newRun(refs, now), now) };
  await mutate(ATTEMPTS, (rows) => {
    const mine = rows.filter((r) => r.userId === user.id && r.mode === "practice" && r.finishedAt).sort((x, y) => y.createdAt.localeCompare(x.createdAt));
    const drop = new Set(mine.slice(KEEP_PRACTICE - 1).map((r) => r.id));
    return { rows: [...rows.filter((r) => !(r.userId === user.id && r.mode === "practice" && (!r.finishedAt || drop.has(r.id)))), a], result: true };
  });
  return { attempt: attemptView(a) };
}

function gradeSprint(a, status, now) {
  const items = a.items.map((it) => {
    const res = resolveRef(it.ref);
    if (!res) return { ...it, correct: null, missing: true };
    return { ...it, correct: Number.isInteger(it.picked) ? it.picked === res.answer : false };
  });
  const { score, total } = summarize(items.map((x) => ({ ...x, ms: 0 })));
  const end = Math.min(Date.parse(now), Date.parse(a.deadline));
  return { ...a, items, status, score, total, finishedAt: now, timeMs: Math.max(0, end - Date.parse(a.startedAt)) };
}

const sprintExpired = (a, now) => Date.parse(now) > Date.parse(a.deadline) + SPRINT_GRACE_MS;

function sprintPublic(a, now) {
  const base = { id: a.id, status: a.status, source: sourceInfo(a.source), startedAt: a.startedAt, deadline: a.deadline, limitMs: SPRINT_MS, now, count: a.items.length };
  if (a.status === "open") {
    return { ...base, questions: a.items.map((it, index) => ({ index, question: publicQuestion(resolveRef(it.ref)), picked: Number.isInteger(it.picked) ? it.picked : null, flagged: Boolean(it.flagged) })) };
  }
  return { ...base, score: a.score, total: a.total, timeMs: a.timeMs, finishedAt: a.finishedAt, review: reviewItems(a.items).map((r, i) => ({ ...r, flagged: Boolean(a.items[i].flagged) })) };
}

async function finalizeExpiredSprints(userId) {
  const now = nowIso();
  await mutate(ATTEMPTS, (rows) => {
    let changed = false;
    const next = rows.map((r) => {
      if (r.userId !== userId || r.mode !== "sprint" || r.status !== "open" || !sprintExpired(r, now)) return r;
      changed = true;
      return gradeSprint(r, "timeout", r.deadline);
    });
    return { rows: changed ? next : null, result: true };
  });
}

export async function sprintOverview(user) {
  await finalizeExpiredSprints(user.id);
  const track = await userTrack(user);
  const attempts = (await myAttempts(user.id)).filter((a) => a.mode === "sprint");
  const open = attempts.find((a) => a.status === "open");
  return {
    track,
    subjects: trackSources(track).map(({ chapters, ...s }) => s),
    open: open ? { id: open.id, deadline: open.deadline, source: sourceInfo(open.source) } : null,
    history: attempts
      .filter((a) => a.status !== "open")
      .sort((x, y) => y.startedAt.localeCompare(x.startedAt))
      .map((a) => ({ ...attemptSummary(a), source: sourceInfo(a.source) })),
    limitMs: SPRINT_MS,
    size: SPRINT_SIZE,
  };
}

export async function startSprint(user, body = {}) {
  const track = await userTrack(user);
  const sources = trackSources(track);
  const slug = typeof body.slug === "string" && body.slug ? body.slug : null;
  let refs;
  if (slug) {
    if (!sources.some((s) => s.slug === slug)) return { error: "bad_subject" };
    refs = sample(poolOf("c", slug), SPRINT_SIZE);
  } else refs = mixedSample(sources.map((s) => poolOf("c", s.slug)), SPRINT_SIZE);
  if (!refs.length) return { error: "empty" };
  const now = nowIso();
  const a = { id: randomUUID(), userId: user.id, mode: "sprint", track, date: todayIso(), source: slug ? { kind: "c", slug, chapter: null } : null, items: refs.map((ref) => ({ ref, picked: null, flagged: false })), status: "open", startedAt: now, deadline: new Date(Date.parse(now) + SPRINT_MS).toISOString(), finishedAt: null, score: 0, total: refs.length, timeMs: 0, createdAt: now };
  await mutate(ATTEMPTS, (rows) => {
    const graded = rows.map((r) => (r.userId === user.id && r.mode === "sprint" && r.status === "open" ? gradeSprint(r, "abandoned", now) : r));
    const mine = graded.filter((r) => r.userId === user.id && r.mode === "sprint").sort((x, y) => y.startedAt.localeCompare(x.startedAt));
    const drop = new Set(mine.slice(KEEP_SPRINTS - 1).map((r) => r.id));
    return { rows: [...graded.filter((r) => !drop.has(r.id)), a], result: true };
  });
  return { sprint: sprintPublic(a, now) };
}

export async function sprintView(userId, id) {
  await finalizeExpiredSprints(userId);
  const a = (await readAll(ATTEMPTS)).find((r) => r.id === id && r.userId === userId && r.mode === "sprint");
  return a ? sprintPublic(a, nowIso()) : null;
}

function applySprintAnswers(a, body) {
  const items = a.items.map((it) => ({ ...it }));
  const answers = body.answers && typeof body.answers === "object" ? body.answers : {};
  for (const [k, v] of Object.entries(answers)) {
    const i = Number(k);
    if (!Number.isInteger(i) || i < 0 || i >= items.length) continue;
    const res = resolveRef(items[i].ref);
    if (v === null) items[i].picked = null;
    else if (res && Number.isInteger(v) && v >= 0 && v < res.choices.length) items[i].picked = v;
  }
  if (Array.isArray(body.flags)) {
    const flags = new Set(body.flags.filter((x) => Number.isInteger(x)));
    items.forEach((it, i) => (it.flagged = flags.has(i)));
  }
  return { ...a, items };
}

export async function saveSprint(user, id, body = {}, submit = false, now = nowIso()) {
  const out = await mutate(ATTEMPTS, (rows) => {
    const i = rows.findIndex((r) => r.id === id && r.userId === user.id && r.mode === "sprint");
    if (i === -1) return { rows: null, result: { error: "not_found" } };
    const a = rows[i];
    if (a.status !== "open") return { rows: null, result: { error: "finished" } };
    const next = [...rows];
    if (sprintExpired(a, now)) {
      next[i] = gradeSprint(a, "timeout", a.deadline);
      return { rows: next, result: { error: "time_up", attempt: next[i] } };
    }
    const updated = applySprintAnswers(a, body);
    next[i] = submit ? gradeSprint(updated, Date.parse(now) > Date.parse(a.deadline) ? "timeout" : "done", now) : updated;
    return { rows: next, result: { attempt: next[i] } };
  });
  if (out.error && out.error !== "time_up") return out;
  if (submit || out.error === "time_up") await recordStudy(user.id, "challenge");
  return { ...(out.error ? { error: out.error } : {}), sprint: sprintPublic(out.attempt, now) };
}

export const LEADERBOARD_SCOPES = ["track", "global", "friends"];

function compareRows(a, b) {
  return b.dailies - a.dailies || b.correct - a.correct || a.timeMs - b.timeMs || a.username.localeCompare(b.username);
}

export function rankRows(rows) {
  const sorted = [...rows].sort(compareRows);
  let rank = 0;
  return sorted.map((r, i) => {
    const prev = sorted[i - 1];
    if (!prev || prev.dailies !== r.dailies || prev.correct !== r.correct || prev.timeMs !== r.timeMs) rank = i + 1;
    return { ...r, rank };
  });
}

export async function friendIds(userId) {
  const [convs, duels] = await Promise.all([readAll("conversations"), readAll("duels")]);
  const ids = new Set();
  for (const c of convs) if (c.lastSeq > 0 && c.members.includes(userId)) c.members.forEach((m) => m !== userId && ids.add(m));
  for (const d of duels) {
    if (d.status === "declined") continue;
    if (d.a?.id === userId && d.b?.id) ids.add(d.b.id);
    if (d.b?.id === userId && d.a?.id) ids.add(d.a.id);
  }
  return ids;
}

export async function leaderboard(user, scope = "track", limit = 50) {
  const today = todayIso();
  const monday = weekStart(today);
  const sunday = shiftDay(monday, 6);
  const track = await userTrack(user);
  const [attempts, users, blocks] = await Promise.all([readAll(ATTEMPTS), readAll("users"), allBlocks()]);
  const hidden = new Set(blocks.filter((b) => b.userId === user.id || b.blockedId === user.id).map((b) => (b.userId === user.id ? b.blockedId : b.userId)));
  const friends = scope === "friends" ? await friendIds(user.id) : null;
  const agg = new Map();
  for (const a of attempts) {
    if (a.mode !== "daily" || !a.finishedAt || a.date < monday || a.date > sunday) continue;
    if (scope === "track" && a.track !== track) continue;
    if (scope === "friends" && a.userId !== user.id && !friends.has(a.userId)) continue;
    if (hidden.has(a.userId)) continue;
    const r = agg.get(a.userId) ?? { dailies: 0, correct: 0, timeMs: 0 };
    agg.set(a.userId, { track: scope === "global" ? a.track : undefined, dailies: r.dailies + 1, correct: r.correct + (a.score ?? 0), timeMs: r.timeMs + (a.timeMs ?? 0) });
  }
  const byId = new Map(users.map((u) => [u.id, u]));
  const privacy = await privacyMap([...agg.keys()]);
  const rows = [];
  for (const [id, r] of agg) {
    const u = byId.get(id);
    if (!u) continue;
    if (id !== user.id && !privacy.get(id)?.leaderboard) continue;
    rows.push({ ...personOf(u), ...r, me: id === user.id });
  }
  const ranked = rankRows(rows);
  const mine = ranked.find((r) => r.me) ?? null;
  return {
    scope,
    track,
    week: { start: monday, end: sunday },
    count: ranked.length,
    rows: ranked.slice(0, limit),
    me: mine ?? { ...personOf(user), dailies: 0, correct: 0, timeMs: 0, rank: null, me: true },
  };
}

export const BADGES = [
  { id: "first_daily", goal: 1 },
  { id: "streak_7", goal: 7 },
  { id: "streak_30", goal: 30 },
  { id: "perfect_daily", goal: 1 },
  { id: "sprint_16", goal: 16 },
  { id: "first_win", goal: 1 },
  { id: "duels_10", goal: 10 },
  { id: "all_subjects", goal: null },
  { id: "practice_100", goal: 100 },
  { id: "streak_3", goal: 3 },
  { id: "daily_10", goal: 10 },
  { id: "perfect_5", goal: 5 },
  { id: "speedy", goal: 1 },
  { id: "streak_14", goal: 14 },
  { id: "daily_30", goal: 30 },
  { id: "duels_3", goal: 3 },
  { id: "duels_25", goal: 25 },
];

export async function achievements(user, duelWins = 0) {
  const [attempts, stats, streak, track] = await Promise.all([myAttempts(user.id), getStatsRow(user.id), dailyStreak(user.id), userTrack(user)]);
  const dailies = attempts.filter((a) => a.mode === "daily" && a.finishedAt);
  const perfect = dailies.some((a) => a.total > 0 && a.score === a.total);
  const perfectCount = dailies.filter((a) => a.total > 0 && a.score === a.total).length;
  const speedy = dailies.some((a) => a.total > 0 && a.score >= a.total - 1 && (a.timeMs ?? 0) > 0 && a.timeMs <= 60_000);
  const bestSprint = Math.max(0, ...attempts.filter((a) => a.mode === "sprint" && a.status !== "open" && a.total >= SPRINT_SIZE).map((a) => a.score ?? 0));
  const subjects = trackSources(track).map((s) => sourceKey("c", s.slug));
  const practised = subjects.filter((k) => (stats.practice[k]?.sessions ?? 0) > 0).length;
  const answered = Object.values(stats.practice).reduce((n, p) => n + (p.answered ?? 0), 0);
  const progress = {
    first_daily: dailies.length,
    streak_7: streak.best,
    streak_30: streak.best,
    perfect_daily: perfect ? 1 : 0,
    sprint_16: bestSprint,
    first_win: duelWins,
    duels_10: duelWins,
    all_subjects: practised,
    practice_100: answered,
    streak_3: streak.best,
    daily_10: dailies.length,
    perfect_5: perfectCount,
    speedy: speedy ? 1 : 0,
    streak_14: streak.best,
    daily_30: dailies.length,
    duels_3: duelWins,
    duels_25: duelWins,
  };
  return BADGES.map((b) => {
    const goal = b.id === "all_subjects" ? Math.max(1, subjects.length) : b.goal;
    const value = Math.min(goal, progress[b.id]);
    return { id: b.id, goal, value, earned: progress[b.id] >= goal };
  });
}

export async function exportChallenges(userId) {
  const [attempts, stats] = await Promise.all([myAttempts(userId), getStatsRow(userId)]);
  return {
    attempts: attempts.map((a) => ({
      ...attemptSummary(a),
      track: a.track ?? null,
      deadline: a.deadline ?? null,
      answers: a.items.map((it) => ({ question: it.ref, picked: it.picked ?? null, correct: it.correct ?? null, ms: it.ms ?? null, flagged: it.flagged ?? undefined })),
    })),
    stats: { practice: stats.practice, bestDailyStreak: stats.bestDailyStreak ?? 0 },
  };
}

export async function deleteChallengeData(userId) {
  await mutate(ATTEMPTS, (rows) => {
    const next = rows.filter((r) => r.userId !== userId);
    return { rows: next.length === rows.length ? null : next, result: true };
  });
  await mutate(STATS, (rows) => {
    const next = rows.filter((r) => r.userId !== userId);
    return { rows: next.length === rows.length ? null : next, result: true };
  });
}

