import { randomBytes } from "node:crypto";
import { mutate, readAll } from "../db/jsonStore.js";
import { updateUser, findUserById, setPassword } from "../auth/users.js";
import { deleteUserSessions } from "../auth/sessions.js";
import { deleteAccount } from "../auth/deleteAccount.js";
import { deleteStudyHistory } from "../auth/studyHistory.js";
import { defaultChoice, deleteUploadFile, randomDefault } from "../auth/avatars.js";
import { normalizeProfilePatch, normalizeStudy } from "../auth/validation.js";
import { validStudy } from "../auth/filieres.js";
import { deleteStudyDays, getStreak } from "../activity/studyDays.js";
import { deleteCourseProgress } from "../courses/progress.js";
import { deleteChallengeData } from "../challenges/challenges.js";
import { deleteBoard } from "../boards/boards.js";
import { isAdminName } from "./admins.js";
import { logAction, readLog, getSite } from "./site.js";

const PAGE = 31;
const DAY = 86_400_000;

const avatarOf = (u) => (u.avatar?.type === "cat" ? defaultChoice(u.avatar) : u.avatar ?? null);

const row = (u) => ({
  id: u.id,
  username: u.username,
  displayName: u.displayName,
  email: u.email ?? "",
  avatar: avatarOf(u),
  createdAt: u.createdAt,
  blocked: Boolean(u.blocked),
  admin: isAdminName(u.username),
});

const count = (rows, test) => rows.reduce((n, r) => n + (test(r) ? 1 : 0), 0);

export async function overview() {
  const names = ["users", "sessions", "studyDays", "boards", "messageReports"];
  const data = Object.fromEntries(await Promise.all(names.map(async (n) => [n, await readAll(n)])));
  const since = (days) => new Date(Date.now() - days * DAY).toISOString();
  const active = (days) => new Set(data.studyDays.filter((r) => r.updatedAt >= since(days)).map((r) => r.userId)).size;
  const open = (rows) => count(rows, (r) => !r.resolved);
  return {
    stats: {
      users: data.users.length,
      newUsers: count(data.users, (u) => u.createdAt >= since(7)),
      blocked: count(data.users, (u) => u.blocked),
      activeToday: active(1),
      activeWeek: active(7),
      sessions: count(data.sessions, (s) => s.expiresAt > new Date().toISOString()),
      boards: data.boards.length,
      reports: open(data.messageReports),
    },
    site: await getSite(),
    log: await readLog(8),
  };
}

const USER_FILTERS = Object.freeze({
  new: (u) => u.createdAt >= new Date(Date.now() - 7 * DAY).toISOString(),
  blocked: (u) => Boolean(u.blocked),
  admins: (u) => isAdminName(u.username),
});

export async function listUsers(query = "", page = 0, filter = "all") {
  const q = String(query).trim().toLowerCase();
  const users = await readAll("users");
  const keep = Object.hasOwn(USER_FILTERS, filter) ? USER_FILTERS[filter] : () => true;
  const found = users
    .filter(keep)
    .filter((u) => !q || [u.username, u.displayName].some((v) => String(v ?? "").toLowerCase().includes(q)))
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  const from = Math.max(0, Number(page) || 0) * PAGE;
  return { users: found.slice(from, from + PAGE).map(row), total: found.length, more: from + PAGE < found.length };
}

export async function userDetail(id) {
  const user = await findUserById(id);
  if (!user) return null;
  const names = ["sessions", "boards", "courseProgress"];
  const [sessions, boards, courses] = await Promise.all(names.map(readAll));
  const streak = await getStreak(id);
  return {
    ...row(user),
    bio: user.bio ?? "",
    bacYear: user.bacYear,
    filiere: user.filiere ?? "",
    free: user.free === true,
    other: user.other === true,
    counts: {
      sessions: count(sessions, (s) => s.userId === id),
      boards: count(boards, (b) => b.userId === id),
      done: courses.filter((c) => c.userId === id).reduce((n, c) => n + count(Object.values(c.lessons ?? {}), (l) => l.completedAt), 0),
      streak: streak.current ?? 0,
    },
  };
}

export async function editUser(admin, id, body = {}) {
  const user = await findUserById(id);
  if (!user) return { status: 404, errors: { user: "not_found" } };
  const profile = Object.fromEntries(["displayName", "username", "bio"].filter((k) => typeof body[k] === "string").map((k) => [k, body[k]]));
  const { data, errors } = normalizeProfilePatch(profile);
  if (errors) return { status: 400, errors };
  if (data.username && data.username !== user.username && isAdminName(user.username)) return { status: 400, errors: { username: "username_taken" } };
  if (body.study) {
    const study = normalizeStudy(body.study);
    const { error } = validStudy(study);
    if (error) return { status: 400, errors: { filiere: error } };
    Object.assign(data, study, { filiere: study.filiere || null });
  }
  if (body.removeAvatar) {
    await deleteUploadFile(user.avatar);
    data.avatar = randomDefault();
  }
  const saved = await updateUser(id, data);
  if (saved.errors) return { status: 409, errors: saved.errors };
  await logAction(admin, "edit", saved.user.username);
  return { ok: true };
}

const ACTIONS = {
  block: async (user) => {
    await updateUser(user.id, { blocked: true });
    await deleteUserSessions(user.id);
  },
  unblock: (user) => updateUser(user.id, { blocked: false }),
  signout: (user) => deleteUserSessions(user.id),
  resetPassword: async (user) => {
    const password = randomBytes(9).toString("base64url");
    await setPassword(user.id, password);
    await deleteUserSessions(user.id);
    return { password };
  },
  resetStreak: (user) => deleteStudyDays(user.id),
  resetProgress: async (user) => {
    await deleteCourseProgress(user.id);
    await deleteStudyHistory(user.id);
  },
  resetChallenges: (user) => deleteChallengeData(user.id),
  delete: (user) => deleteAccount(user),
};

export async function userAction(admin, id, action) {
  const user = await findUserById(id);
  if (!user) return { status: 404, errors: { user: "not_found" } };
  if (!Object.hasOwn(ACTIONS, action)) return { status: 400, errors: { action: "unknown" } };
  if ((action === "block" || action === "delete" || action === "resetPassword") && isAdminName(user.username)) return { status: 403, errors: { user: "admin" } };
  const result = await ACTIONS[action](user);
  await logAction(admin, action, user.username);
  return action === "resetPassword" ? { ok: true, password: result.password } : { ok: true };
}

const CONTENT = {
  boards: { store: "boards", owner: "userId", title: "name", remove: (admin, item) => deleteBoard(item.userId, item.id) },
};

export async function listContent(type) {
  const kind = CONTENT[type];
  if (!kind) return null;
  const [rows, users] = await Promise.all([readAll(kind.store), readAll("users")]);
  const names = new Map(users.map((u) => [u.id, u.username]));
  return rows
    .filter(kind.keep ?? (() => true))
    .map((r) => ({ id: r.id, title: r[kind.title] || "", owner: names.get(r[kind.owner]) ?? "", at: r.updatedAt ?? r.editedAt ?? r.createdAt ?? r.lastActiveAt ?? null }))
    .sort((a, b) => String(b.at).localeCompare(String(a.at)))
    .slice(0, 200);
}

export async function removeContent(admin, type, id) {
  const kind = CONTENT[type];
  if (!kind) return { status: 400 };
  const item = (await readAll(kind.store)).find((r) => r.id === id);
  if (!item || (kind.keep && !kind.keep(item))) return { status: 404 };
  const result = await kind.remove(admin, item);
  if (result === false || result?.error) return { status: result?.status ?? 400 };
  await logAction(admin, `remove ${type}`, item[kind.title] || id);
  return { ok: true };
}

