
import { BIO_MAX, LANGUAGES, PALETTES, THEMES, VISION_MODES } from "../config.js";
import { isOpenFiliere, validStudy } from "./filieres.js";
import { KEY_RE, cleanKey } from "./signupKeys.js";

const USERNAME_RE = /^[a-z0-9_.]{3,20}$/;

export const cleanUsername = (v) => String(v ?? "").trim().toLowerCase();
export const cleanName = (v) => String(v ?? "").trim().replace(/\s+/g, " ");

export function validateUsername(username) {
  if (!username) return "username_required";
  if (!USERNAME_RE.test(username)) return "username_format";
  return null;
}

export function validateDisplayName(name) {
  if (name.length < 2) return "name_short";
  if (name.length > 30) return "name_long";
  return null;
}

export function validatePassword(pw) {
  if (pw.length < 8) return "password_short";
  if (pw.length > 128) return "password_long";
  return null;
}

export function normalizeStudy(body = {}) {
  return { free: false, other: false, bacYear: 1, filiere: String(body.filiere ?? ""), stream: "science" };
}

export function studyErrors(d) {
  const { error } = validStudy(d);
  if (error) return { filiere: error };
  return isOpenFiliere("1", d.filiere) ? {} : { filiere: "filiere_soon" };
}

export function normalizeSignup(body = {}) {
  return {
    key: cleanKey(body.key),
    username: cleanUsername(body.username),
    password: String(body.password ?? ""),
    ...normalizeStudy(body),
    language: String(body.language ?? ""),
    acceptTerms: body.acceptTerms === true,
  };
}

function collect(checks) {
  const errors = {};
  for (const [field, code] of Object.entries(checks)) if (code) errors[field] = code;
  return Object.keys(errors).length ? errors : null;
}

export function validateSignup(d) {
  return collect({
    key: KEY_RE.test(d.key) ? null : "key_format",
    username: validateUsername(d.username),
    password: validatePassword(d.password),
    ...studyErrors(d),
    acceptTerms: d.acceptTerms ? null : "terms_required",
  });
}

export function normalizeProfilePatch(body = {}) {
  const data = {};
  const checks = {};
  if ("displayName" in body) {
    data.displayName = cleanName(body.displayName);
    checks.displayName = validateDisplayName(data.displayName);
  }
  if ("username" in body) {
    data.username = cleanUsername(body.username);
    checks.username = validateUsername(data.username);
  }
  if ("bio" in body) {
    data.bio = String(body.bio ?? "").trim().slice(0, BIO_MAX + 1);
    checks.bio = data.bio.length > BIO_MAX ? "bio_long" : null;
  }
  return { data, errors: collect(checks) };
}

export function normalizePrefs(body = {}) {
  const prefs = {};
  if (LANGUAGES.includes(body.language)) prefs.language = body.language;
  if (THEMES.includes(body.theme)) prefs.theme = body.theme;
  if (PALETTES.includes(body.palette)) prefs.palette = body.palette;
  const c = body.custom;
  if (c && /^[0-9a-f]{6}$/.test(c.a) && /^[0-9a-f]{6}$/.test(c.b) && Number.isInteger(c.angle) && c.angle >= 0 && c.angle < 360) {
    const mix = Number.isInteger(c.mix) && c.mix >= 20 && c.mix <= 100 ? c.mix : 70;
    prefs.custom = { a: c.a, b: c.b, c: /^[0-9a-f]{6}$/.test(c.c) ? c.c : "", angle: c.angle, mix };
  }
  if (typeof body.reduceMotion === "boolean") prefs.reduceMotion = body.reduceMotion;
  if (VISION_MODES.includes(body.vision)) prefs.vision = body.vision;
  return prefs;
}
