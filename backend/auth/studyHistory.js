import { mutate, readAll } from "../db/jsonStore.js";
import { applySnapshot, countSnapshotDone, hasLessonProgress, takeSnapshot } from "../courses/progress.js";
import { isOpenFiliere, levelKey, streamOf, studyKey, validStudy } from "./filieres.js";
import { updateUser } from "./users.js";

const STORE = "studyHistory";
const MAX_ENTRIES = 40;

const studyOf = (u) => ({ bacYear: u.bacYear, free: u.free === true, other: u.other === true, filiere: u.filiere ?? null, stream: u.stream });

const rowOf = (rows, userId) => rows.find((r) => r.userId === userId) ?? null;

export async function listFrozen(userId) {
  const row = rowOf(await readAll(STORE), userId);
  return (row?.entries ?? [])
    .filter((e) => e.exams > 0 || hasLessonProgress(e.snapshot))
    .map((e) => ({
      key: e.key,
      bacYear: e.bacYear,
      free: e.free === true,
      other: e.other === true,
      filiere: e.filiere,
      stream: e.stream,
      frozenAt: e.frozenAt,
      lessonsDone: countSnapshotDone(e.snapshot),
      examsDone: e.exams ?? 0,
    }))
    .sort((a, b) => b.frozenAt.localeCompare(a.frozenAt));
}

async function moveTo(user, next, exams) {
  const fromKey = studyKey(user);
  if (fromKey === studyKey(next)) return { same: true };
  const snapshot = await takeSnapshot(user.id);
  const now = new Date().toISOString();
  const toKey = studyKey(next);

  const restored = await mutate(STORE, (rows) => {
    const i = rows.findIndex((r) => r.userId === user.id);
    let entries = i === -1 ? [] : [...rows[i].entries];
    const hit = entries.findIndex((e) => e.key === toKey);
    const found = hit === -1 ? null : entries.splice(hit, 1)[0];
    entries = entries.filter((e) => e.key !== fromKey);
    if (exams > 0 || hasLessonProgress(snapshot)) entries.push({ key: fromKey, ...studyOf(user), frozenAt: now, snapshot, exams });
    if (entries.length > MAX_ENTRIES) entries = entries.sort((a, b) => b.frozenAt.localeCompare(a.frozenAt)).slice(0, MAX_ENTRIES);
    const row = { userId: user.id, entries };
    const nextRows = i === -1 ? [...rows, row] : rows.map((r, n) => (n === i ? row : r));
    return { rows: nextRows, result: found?.snapshot ?? null };
  });

  await applySnapshot(user.id, restored);
  const out = await updateUser(user.id, { bacYear: next.bacYear, free: next.free, other: next.other === true, filiere: next.filiere, stream: next.stream });
  return { user: out.user, restored: Boolean(restored), from: fromKey, to: toKey };
}

export async function hasFreezable(userId) {
  return hasLessonProgress(await takeSnapshot(userId));
}

export async function changeStudy(user, { level, filiere }, exams = 0) {
  if (level === "other") return moveTo(user, { bacYear: 2, free: false, other: true, filiere: null, stream: "science" }, exams);
  const free = level === "free";
  const bacYear = free ? 2 : Number(level);
  const check = validStudy({ bacYear, free, other: false, filiere });
  if (check.error) return { error: check.error };
  const next = { bacYear, free, other: false, filiere, stream: streamOf(filiere) };
  if (!isOpenFiliere(level, filiere) && studyKey(next) !== studyKey(user)) return { error: "filiere_soon" };
  return moveTo(user, next, exams);
}

export async function unfreezeStudy(user, key, exams = 0) {
  const row = rowOf(await readAll(STORE), user.id);
  const entry = row?.entries.find((e) => e.key === key);
  if (!entry) return { error: "not_found" };
  if (entry.other !== true && !isOpenFiliere(levelKey(entry), entry.filiere)) return { error: "filiere_soon" };
  return moveTo(user, { bacYear: entry.bacYear, free: entry.free === true, other: entry.other === true, filiere: entry.filiere, stream: entry.stream }, exams);
}

export async function exportStudyHistory(userId) {
  const row = rowOf(await readAll(STORE), userId);
  return row?.entries ?? [];
}

export function deleteStudyHistory(userId) {
  return mutate(STORE, (rows) => {
    const next = rows.filter((r) => r.userId !== userId);
    return { rows: next.length === rows.length ? null : next, result: true };
  });
}
