import { mutate, readAll } from "../db/jsonStore.js";
import { findQuiz } from "../courses/quizzes.js";
import { friendIdsOf } from "../social/friends.js";
import { publicAvatar } from "../social/shared.js";

const STORE = "quizScores";

export async function scoresOf(userId) {
  const row = (await readAll(STORE)).find((r) => r.userId === userId);
  return row?.scores ?? {};
}

export async function saveScore(userId, id, answers) {
  const quiz = findQuiz(id);
  if (!quiz || !Array.isArray(answers)) return null;
  const score = quiz.questions.reduce((n, q, i) => n + (answers[i] === q.answer ? 1 : 0), 0);
  return mutate(STORE, (rows) => {
    let row = rows.find((r) => r.userId === userId);
    if (!row) rows.push((row = { userId, scores: {} }));
    const old = row.scores[id] ?? { best: 0, tries: 0 };
    row.scores[id] = { best: Math.max(old.best, score), last: score, tries: old.tries + 1, at: new Date().toISOString() };
    return { rows, result: { score, total: quiz.questions.length, ...row.scores[id] } };
  });
}

export async function friendScores(userId, id) {
  const ids = new Set(await friendIdsOf(userId));
  const rows = (await readAll(STORE)).filter((r) => ids.has(r.userId) && r.scores[id]);
  if (!rows.length) return [];
  const users = new Map((await readAll("users")).map((u) => [u.id, u]));
  return rows
    .map((r) => ({ user: users.get(r.userId), best: r.scores[id].best }))
    .filter((r) => r.user && !r.user.blocked)
    .map((r) => ({ username: r.user.username, displayName: r.user.displayName, avatar: publicAvatar(r.user.avatar), best: r.best }))
    .sort((a, b) => b.best - a.best)
    .slice(0, 10);
}

export const deleteQuizScores = (userId) => mutate(STORE, (rows) => ({ rows: rows.filter((r) => r.userId !== userId), result: true }));
