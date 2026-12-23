import { LOCK_MINUTES, MAX_FAILED_LOGINS } from "../config.js";

const attempts = new Map();

export function isLocked(key, max = MAX_FAILED_LOGINS, minutes = LOCK_MINUTES) {
  const a = attempts.get(key);
  if (!a) return false;
  if (Date.now() - a.firstAt > minutes * 60000) {
    attempts.delete(key);
    return false;
  }
  return a.count >= max;
}

export function recordFailure(key, minutes = LOCK_MINUTES) {
  if (attempts.size > 20000) attempts.clear();
  const a = attempts.get(key);
  if (!a || Date.now() - a.firstAt > minutes * 60000) attempts.set(key, { count: 1, firstAt: Date.now() });
  else a.count += 1;
}

const PRIVATE = /^(10\.|127\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|169\.254\.|::1$|f[cd]|fe80:|::ffff:(10\.|127\.|192\.168\.))/i;

export function clientIp(request) {
  const h = request.headers;
  const chain = (h.get("x-forwarded-for") ?? "").split(",").map((v) => v.trim()).filter(Boolean);
  return h.get("cf-connecting-ip") || [...chain].reverse().find((ip) => !PRIVATE.test(ip)) || h.get("x-real-ip") || chain[0] || "local";
}

export function tooMany(key, max, minutes) {
  if (isLocked(key, max, minutes)) return true;
  recordFailure(key, minutes);
  return false;
}

export function clearFailures(key) {
  attempts.delete(key);
}

