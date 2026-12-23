import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { answerAttempt } from "@/backend/challenges/challenges.js";

export async function POST(request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const { id } = await params;
  const res = await answerAttempt(auth.user, id, await readBody(request));
  if (res.error) return fail(res.error === "not_found" ? 404 : 409, { answer: res.error });
  return json({ ok: true, ...res });
}
