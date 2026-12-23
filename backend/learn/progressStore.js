import { mutate, readAll } from "../db/jsonStore.js";

const MAX_ENTRIES = 2000;

export function createProgressStore(store, extra = () => ({})) {
  const emptyRow = (userId) => ({ userId, ...extra(), lessons: {}, last: null, updatedAt: null });

  async function getRow(userId) {
    const rows = await readAll(store);
    return rows.find((r) => r.userId === userId) ?? emptyRow(userId);
  }

  function update(userId, fn) {
    return mutate(store, (rows) => {
      const i = rows.findIndex((r) => r.userId === userId);
      const row = i === -1 ? emptyRow(userId) : { ...rows[i], lessons: { ...rows[i].lessons } };
      const result = fn(row);
      if (result === undefined) return { rows: null, result: null };
      const keys = Object.keys(row.lessons);
      if (keys.length > MAX_ENTRIES) {
        keys
          .sort((a, b) => String(row.lessons[a].openedAt).localeCompare(String(row.lessons[b].openedAt)))
          .slice(0, keys.length - MAX_ENTRIES)
          .forEach((k) => delete row.lessons[k]);
      }
      row.updatedAt = new Date().toISOString();
      const next = [...rows];
      if (i === -1) next.push(row);
      else next[i] = row;
      return { rows: next, result };
    });
  }

  function deleteRow(userId) {
    return mutate(store, (rows) => {
      const next = rows.filter((r) => r.userId !== userId);
      return { rows: next.length === rows.length ? null : next, result: true };
    });
  }

  return { getRow, update, deleteRow };
}

export const lessonEntry = (row, key) => row.lessons[key] ?? { openedAt: null, completedAt: null, best: null };

export function quizBest(score, total, prevBest) {
  return Math.max(score, Math.min(total, prevBest ?? 0));
}

export function clampScore(raw, total) {
  const n = Math.round(Number(raw));
  if (!Number.isFinite(n)) return null;
  return Math.min(total, Math.max(0, n));
}

export const PASS_RATIO = 0.6;
