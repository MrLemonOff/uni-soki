import { json, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { getPrivacy, setPrivacy } from "@/backend/messages/privacy.js";

export async function GET() {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  return json({ ok: true, privacy: await getPrivacy(auth.user.id) });
}

export async function PATCH(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  return json({ ok: true, privacy: await setPrivacy(auth.user.id, await readBody(request)) });
}
