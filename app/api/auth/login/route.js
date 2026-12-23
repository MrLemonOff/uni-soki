import { json, fail, readBody } from "@/backend/http.js";
import { authenticate } from "@/backend/auth/users.js";
import { startSession } from "@/backend/auth/signin.js";
import { getSite } from "@/backend/admin/site.js";
import { clearFailures, clientIp, isLocked, recordFailure } from "@/backend/auth/rateLimit.js";

export async function POST(request) {
  const body = await readBody(request);
  const identifier = String(body.identifier ?? "").trim();
  const password = String(body.password ?? "");

  const errors = {};
  if (!identifier) errors.identifier = "identifier_required";
  if (!password) errors.password = "password_required";
  if (Object.keys(errors).length) return fail(400, errors);

  const name = identifier.toLowerCase();
  const ip = clientIp(request);
  const { limits } = await getSite();
  const guards = [
    [`${name}|${ip}`, limits.maxLogins],
    [`id:${name}`, limits.maxLogins * 6],
    [`ip:${ip}`, limits.maxLogins * 5],
  ];
  if (guards.some(([key, max]) => isLocked(key, max, limits.lockMinutes))) return fail(429, null, "too_many_attempts");

  const user = await authenticate(identifier, password);
  if (!user) {
    for (const [key] of guards) recordFailure(key, limits.lockMinutes);
    return fail(401, null, "invalid_credentials");
  }

  clearFailures(guards[0][0]);
  clearFailures(guards[1][0]);
  if (user.blocked) return fail(403, null, "account_blocked");
  return json({ ok: true, user: await startSession(user, request) });
}

