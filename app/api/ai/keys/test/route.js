import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { isLocked, recordFailure } from "@/backend/auth/rateLimit.js";
import { getSite } from "@/backend/admin/site.js";
import { cleanKey, readKey } from "@/backend/ai/keys.js";
import { testKey } from "@/backend/ai/providers/index.js";
import { PROVIDERS } from "@/backend/ai/providers/models.js";

export async function POST(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const body = await readBody(request);
  if (!PROVIDERS.includes(body?.provider)) return fail(400, null, "provider");
  if (!(await getSite()).aiOn) return fail(503, null, "not_configured");
  const limit = `aitest:${auth.user.id}`;
  if (isLocked(limit)) return fail(429, null, "too_many");
  const key = body.key ? cleanKey(body.key) : await readKey(auth.user.id, body.provider);
  if (!key) return fail(400, null, body.key ? "format" : "no_key");
  const result = await testKey(body.provider, key, request.signal);
  recordFailure(limit);
  return json({ ok: true, valid: result.ok, code: result.code ?? null });
}
