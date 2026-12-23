import { publicQuestion, resolveRef, revealQuestion } from "./bank.js";

export const PER_QUESTION_CAP_MS = 5 * 60_000;

export function newRun(refs, now = new Date().toISOString()) {
  return { items: refs.map((ref) => ({ ref, picked: null, correct: null, ms: null })), cursor: 0, servedAt: null, startedAt: now, finishedAt: null, score: 0, total: refs.length, timeMs: 0 };
}

export function summarize(items) {
  let score = 0;
  let total = 0;
  let timeMs = 0;
  for (const it of items) {
    if (it.missing) continue;
    total += 1;
    if (it.correct === true) score += 1;
    timeMs += Number.isFinite(it.ms) ? it.ms : 0;
  }
  return { score, total, timeMs };
}

export function serve(run, now = new Date().toISOString()) {
  if (!run || run.finishedAt || run.cursor >= run.items.length || run.servedAt) return run;
  return { ...run, servedAt: now };
}

export function answerRun(run, index, picked, now = new Date().toISOString()) {
  if (!run) return { error: "not_found" };
  if (run.finishedAt) return { error: "finished" };
  if (!Number.isInteger(index) || index !== run.cursor) return { error: "order" };
  const item = run.items[index];
  const res = resolveRef(item.ref);
  if (res && (!Number.isInteger(picked) || picked < 0 || picked >= res.choices.length)) return { error: "bad_choice" };
  const started = Date.parse(run.servedAt ?? now);
  const ms = Math.min(PER_QUESTION_CAP_MS, Math.max(0, Date.parse(now) - (Number.isFinite(started) ? started : Date.parse(now))));
  const correct = res ? picked === res.answer : null;
  const items = [...run.items];
  items[index] = res ? { ref: item.ref, picked, correct, ms } : { ref: item.ref, picked: null, correct: null, ms: 0, missing: true };
  const cursor = index + 1;
  const done = cursor >= items.length;
  const next = { ...run, items, cursor, servedAt: null, ...summarize(items), finishedAt: done ? now : null };
  return { run: next, feedback: { index, picked: res ? picked : null, correct, answer: res ? res.answer : null, why: res ? res.why : "", missing: !res }, done };
}

export function reviewItems(items) {
  return items.map((it, index) => {
    const res = resolveRef(it.ref);
    return { index, question: revealQuestion(res), picked: it.picked ?? null, correct: it.correct ?? null, ms: it.ms ?? null, missing: !res || Boolean(it.missing) };
  });
}

export function runView(run) {
  if (!run) return null;
  const answered = run.items.slice(0, run.cursor).map((it, index) => {
    const res = resolveRef(it.ref);
    return { index, question: revealQuestion(res), picked: it.picked ?? null, correct: it.correct ?? null, answer: res ? res.answer : null, why: res ? res.why : "", ms: it.ms ?? null, missing: !res || Boolean(it.missing) };
  });
  const current = !run.finishedAt && run.cursor < run.items.length ? { index: run.cursor, question: publicQuestion(resolveRef(run.items[run.cursor].ref)), servedAt: run.servedAt } : null;
  return { count: run.items.length, cursor: run.cursor, done: Boolean(run.finishedAt), startedAt: run.startedAt, finishedAt: run.finishedAt, score: run.score, total: run.total, timeMs: run.timeMs, answered, current, now: new Date().toISOString() };
}
