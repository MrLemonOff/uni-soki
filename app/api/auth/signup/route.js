import { getSite } from "@/backend/admin/site.js";
import { json, fail, readBody } from "@/backend/http.js";
import { normalizeSignup, validateSignup } from "@/backend/auth/validation.js";
import { createUser } from "@/backend/auth/users.js";
import { startSession } from "@/backend/auth/signin.js";
import { LANGUAGES } from "@/backend/config.js";
import { clientIp, isLocked, recordFailure } from "@/backend/auth/rateLimit.js";
import { claimKey, settleKey } from "@/backend/auth/signupKeys.js";

export async function POST(request) {
  if (!(await getSite()).signupsOpen) return fail(403, null, "signups_closed");
  const limit = `key:${clientIp(request)}`;
  if (isLocked(limit, 20, 15)) return fail(429, null, "too_many_attempts");
  const data = normalizeSignup(await readBody(request));

  const errors = validateSignup(data);
  if (errors) return fail(400, errors);

  const keyId = await claimKey(data.key);
  if (!keyId) {
    recordFailure(limit, 15);
    return fail(400, { key: "key_invalid" });
  }

  const prefs = LANGUAGES.includes(data.language) ? { language: data.language } : {};
  const { user, errors: taken } = await createUser({ ...data, displayName: data.username, prefs }).catch(async (error) => {
    await settleKey(keyId, null);
    throw error;
  });
  if (taken) {
    await settleKey(keyId, null);
    return fail(409, taken);
  }
  await settleKey(keyId, user.username, user.id);

  return json({ ok: true, user: await startSession(user, request) }, 201);
}
