import { json, fail, readBody } from "@/backend/http.js";
import { clientIp, tooMany } from "@/backend/auth/rateLimit.js";
import { checkTaken } from "@/backend/auth/users.js";
import { cleanUsername, validateUsername } from "@/backend/auth/validation.js";

export async function POST(request) {
  if (tooMany(`available:${clientIp(request)}`, 600, 10)) return fail(429, null, "too_many_attempts");
  const body = await readBody(request);
  const username = cleanUsername(body.username);
  const bad = validateUsername(username);
  const errors = bad ? { username: bad } : (await checkTaken({ username })).username ? { username: "username_taken" } : {};
  return json({ ok: Object.keys(errors).length === 0, errors });
}
