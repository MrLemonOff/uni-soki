import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { serverKey } from "@/backend/ai/claude.js";
import { cleanKey, listKeys, removeKey, saveKey } from "@/backend/ai/keys.js";
import { PROVIDERS } from "@/backend/ai/providers/models.js";

export async function GET() {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  return json({ ok: true, keys: await listKeys(auth.user.id), server: { anthropic: Boolean(serverKey()) } });
}

export async function PUT(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const body = await readBody(request);
  if (!PROVIDERS.includes(body?.provider)) return fail(400, null, "provider");
  const key = cleanKey(body.key);
  if (!key) return fail(400, null, "format");
  return json({ ok: true, key: await saveKey(auth.user.id, body.provider, key) });
}

export async function DELETE(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const body = await readBody(request);
  if (!PROVIDERS.includes(body?.provider)) return fail(400, null, "provider");
  await removeKey(auth.user.id, body.provider);
  return json({ ok: true });
}
