import { json, fail, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { setTyping } from "@/backend/messages/messages.js";

export async function POST(_request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const { id } = await params;
  const result = await setTyping(auth.user, id);
  if (result.error) return fail(result.status ?? 400, { messages: result.error });
  return json({ ok: true });
}
