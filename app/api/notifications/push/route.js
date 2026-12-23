import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { publicKey, subscribe, unsubscribe } from "@/backend/notifications/webpush.js";

export async function GET() {
  if (!(await getAuth())) return unauthorized();
  return json({ ok: true, key: await publicKey() });
}

export async function POST(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const saved = await subscribe(auth.user.id, auth.session.id, (await readBody(request)).subscription);
  return saved ? json({ ok: true }) : fail(400, { push: "invalid" });
}

export async function DELETE(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  await unsubscribe(auth.user.id, String((await readBody(request)).endpoint ?? ""));
  return json({ ok: true });
}
