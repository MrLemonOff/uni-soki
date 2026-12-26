import { fail, json, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { shareChat, unshareChat } from "@/backend/ai/shares.js";

export async function POST(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const body = await readBody(request);
  const res = await shareChat(auth.user, String(body?.id ?? ""));
  if (res.error) return fail(res.status, null, res.error);
  return json(res);
}

export async function DELETE(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const body = await readBody(request);
  return json(await unshareChat(auth.user, String(body?.id ?? "")));
}
