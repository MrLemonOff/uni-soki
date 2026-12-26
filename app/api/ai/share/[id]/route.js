import { fail, json, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { keepShared } from "@/backend/ai/shares.js";

export async function POST(_request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const { id } = await params;
  const res = await keepShared(auth.user, id);
  if (res.error) return fail(res.status, null, res.error);
  return json({ ok: true, id: res.conversation.id });
}
