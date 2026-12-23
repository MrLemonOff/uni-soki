import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { markRead } from "@/backend/messages/messages.js";

export async function POST(request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const { id } = await params;
  const body = await readBody(request);
  const result = await markRead(auth.user, id, body.seq);
  if (result.error) return fail(result.status ?? 400, { messages: result.error });
  return json({ ok: true });
}
