import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { answerDuel } from "@/backend/challenges/duels.js";

export async function POST(request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const { id } = await params;
  const res = await answerDuel(auth.user, id, await readBody(request));
  if (res.error) return fail(res.error === "notFound" ? 404 : 409, { answer: res.error });
  return json({ ok: true, ...res });
}
