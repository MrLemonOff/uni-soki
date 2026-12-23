
import { adminAccounts, isAdminName } from "../admin/admins.js";
import { deleteUserSessions } from "./sessions.js";
import { randomUUID } from "node:crypto";
import { mutate, readAll } from "../db/jsonStore.js";
import { DEFAULT_PREFS } from "../config.js";
import { currentLegalVersion } from "../admin/site.js";
import { hashPassword, verifyPassword } from "./password.js";
import { defaultChoice, randomDefault } from "./avatars.js";

const USERS = "users";

export function publicUser(user) {
  if (!user) return null;
  const { id, username, displayName, email, bacYear, stream, free, other, filiere, bio, avatar, prefs, createdAt, passwordHash, oauth } = user;
  return {
    id,
    username,
    displayName,
    email,
    bacYear,
    stream,
    free: free === true,
    other: other === true,
    filiere: filiere ?? null,
    bio: bio ?? "",
    avatar: avatar?.type === "cat" ? defaultChoice(avatar) : avatar ?? null,
    prefs: { ...DEFAULT_PREFS, ...prefs },
    createdAt,
    hasPassword: Boolean(passwordHash),
    emailConfirmed: user.emailConfirmed === true,
    loginCode: user.loginCode === true,
    linked: Object.keys(oauth ?? {}),
  };
}

export async function findUserById(id) {
  const users = await readAll(USERS);
  return users.find((u) => u.id === id) ?? null;
}

export async function checkTaken({ username, email, exceptId }) {
  const users = (await readAll(USERS)).filter((u) => u.id !== exceptId);
  const mine = (await readAll(USERS)).find((u) => u.id === exceptId)?.username;
  return {
    username: Boolean(username) && (users.some((u) => u.username === username) || (isAdminName(username) && username !== mine)),
    email: Boolean(email) && users.some((u) => u.email === email),
  };
}

function takenErrors(users, { username, email }, exceptId) {
  const others = users.filter((u) => u.id !== exceptId);
  const errors = {};
  const mine = users.find((u) => u.id === exceptId)?.username;
  if (username && (others.some((u) => u.username === username) || (isAdminName(username) && username !== mine))) errors.username = "username_taken";
  if (email && others.some((u) => u.email === email)) errors.email = "email_taken";
  return Object.keys(errors).length ? errors : null;
}

export async function createUser(data) {
  const passwordHash = data.password ? await hashPassword(data.password) : null;

  const termsVersion = data.acceptTerms ? await currentLegalVersion() : null;
  return mutate(USERS, (users) => {
    const errors = takenErrors(users, data);
    if (errors) return { rows: null, result: { errors } };

    const now = new Date().toISOString();
    const user = {
      id: randomUUID(),
      username: data.username,
      displayName: data.displayName,
      email: data.email || null,
      passwordHash,
      oauth: data.oauth ?? {},
      emailConfirmed: data.emailConfirmed ?? null,
      bacYear: data.bacYear,
      stream: data.stream,
      free: data.free === true,
      other: data.other === true,
      filiere: data.filiere ?? null,
      bio: "",
      avatar: data.avatar ?? randomDefault(),
      prefs: { ...DEFAULT_PREFS, ...data.prefs },
      termsAcceptedAt: data.acceptTerms ? now : null,
      termsVersion,
      createdAt: now,
      updatedAt: now,
    };
    return { rows: [...users, user], result: { user } };
  });
}

export function updateUser(id, patch) {
  return mutate(USERS, (users) => {
    const i = users.findIndex((u) => u.id === id);
    if (i === -1) return { rows: null, result: { errors: { user: "not_found" } } };
    const changes = typeof patch === "function" ? patch(users[i]) : patch;

    const errors = takenErrors(users, changes, id);
    if (errors) return { rows: null, result: { errors } };

    const user = { ...users[i], ...changes, updatedAt: new Date().toISOString() };
    const rows = [...users];
    rows[i] = user;
    return { rows, result: { user } };
  });
}

export async function setPassword(id, newPassword) {
  const passwordHash = await hashPassword(newPassword);
  return updateUser(id, { passwordHash });
}

export function deleteUser(id) {
  return mutate(USERS, (users) => ({ rows: users.filter((u) => u.id !== id), result: true }));
}

export const checkPassword = (user, password) =>
  user.passwordHash ? verifyPassword(password, user.passwordHash) : Promise.resolve(true);

async function syncAdmin({ username, password }) {
  const found = (await readAll(USERS)).find((u) => u.username === username);
  if (found?.envAdmin && found.passwordHash && (await verifyPassword(password, found.passwordHash))) return;
  const passwordHash = await hashPassword(password);
  const termsVersion = await currentLegalVersion();
  const id = await mutate(USERS, (users) => {
    const now = new Date().toISOString();
    const i = users.findIndex((u) => u.username === username);
    if (i >= 0) {
      const rows = [...users];
      rows[i] = { ...rows[i], ...(rows[i].envAdmin ? {} : { oauth: {}, email: null }), envAdmin: true, passwordHash, updatedAt: now };
      return { rows, result: rows[i].id };
    }
    const user = {
      id: randomUUID(),
      username,
      displayName: username,
      email: null,
      passwordHash,
      oauth: {},
      envAdmin: true,
      emailConfirmed: null,
      bacYear: 1,
      stream: "science",
      free: false,
      other: false,
      filiere: "s1",
      bio: "",
      avatar: randomDefault(),
      prefs: { ...DEFAULT_PREFS },
      termsAcceptedAt: now,
      termsVersion,
      createdAt: now,
      updatedAt: now,
    };
    return { rows: [...users, user], result: user.id };
  });
  if (found) await deleteUserSessions(id);
}

export async function authenticate(identifier, password) {
  const id = String(identifier ?? "").trim().toLowerCase();
  const admin = adminAccounts().find((a) => a.username === id);
  if (admin) await syncAdmin(admin);
  const users = await readAll(USERS);
  const user = users.find((u) => u.username === id);
  if (!user || !user.passwordHash) {
    await verifyPassword(password, "scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA==$AAAA");
    return null;
  }
  return (await verifyPassword(password, user.passwordHash)) ? user : null;
}

