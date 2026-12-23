import { json, fail, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { getAttempt } from "@/backend/challenges/challenges.js";

export async function GET(request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const { id } = await params;
  const res = await getAttempt(auth.user.id, id);
  if (!res) return fail(404, { attempt: "not_found" });
  return json({ ok: true, ...res });
}
