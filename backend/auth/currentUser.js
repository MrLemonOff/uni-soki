
import { cookies } from "next/headers";
import { PREF_COOKIES, SESSION_COOKIE } from "../config.js";
import { getSession } from "./sessions.js";
import { findUserById, publicUser } from "./users.js";

export async function getAuth() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  const session = await getSession(token);
  if (!session) return null;
  const user = await findUserById(session.userId);
  return user && !user.blocked ? { user, session, token } : null;
}

export async function getCurrentUser() {
  const auth = await getAuth();
  return auth ? publicUser(auth.user) : null;
}

export async function setSessionCookie(token, expiresAt) {
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(expiresAt),
  });
}

export async function readSessionToken() {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value ?? null;
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 0 });
}

export async function setPrefCookies(prefs = {}) {
  const store = await cookies();
  const opts = { path: "/", sameSite: "lax", maxAge: 365 * 86400 };
  if (prefs.language) store.set(PREF_COOKIES.language, prefs.language, opts);
  if (prefs.theme) store.set(PREF_COOKIES.theme, prefs.theme, opts);
  if (prefs.palette) store.set(PREF_COOKIES.palette, prefs.palette, opts);
  if (prefs.custom) store.set(PREF_COOKIES.custom, `${prefs.custom.a}-${prefs.custom.b}-${prefs.custom.angle}-${prefs.custom.mix ?? 70}${prefs.custom.c ? `-${prefs.custom.c}` : ""}`, opts);
  if (prefs.vision) store.set(PREF_COOKIES.vision, prefs.vision, opts);
  if (typeof prefs.reduceMotion === "boolean")
    store.set(PREF_COOKIES.reduceMotion, prefs.reduceMotion ? "reduce" : "system", opts);
}

export async function readPrefCookies() {
  const store = await cookies();
  return {
    language: store.get(PREF_COOKIES.language)?.value,
    theme: store.get(PREF_COOKIES.theme)?.value,
    palette: store.get(PREF_COOKIES.palette)?.value,
    custom: store.get(PREF_COOKIES.custom)?.value,
    reduceMotion: store.get(PREF_COOKIES.reduceMotion)?.value === "reduce",
    vision: store.get(PREF_COOKIES.vision)?.value,
  };
}
