import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { saveQuizScore } from "@/backend/courses/progress.js";

export async function POST(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const body = await readBody(request);
  const course = typeof body.course === "string" ? body.course : "";
  const lesson = typeof body.lesson === "string" ? body.lesson : "";
  const res = await saveQuizScore(auth.user.id, course, lesson, body.score);
  if (res?.error) return fail(res.error === "not_found" ? 404 : 400, { quiz: res.error });
  return json({ ok: true, ...res });
}
