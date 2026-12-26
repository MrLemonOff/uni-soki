import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { friendScores, saveScore } from "@/backend/arena/quizScores.js";

export async function POST(request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const { id } = await params;
  const body = await readBody(request);
  const result = await saveScore(auth.user.id, id, body.answers);
  if (!result) return fail(404, { quiz: "notFound" });
  return json({ ok: true, result, friends: await friendScores(auth.user.id, id) });
}
