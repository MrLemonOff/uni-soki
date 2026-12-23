import { fail, json, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { cleanLessonRef, lessonView } from "@/backend/ai/lessons.js";

export async function GET(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const ref = cleanLessonRef(new URL(request.url).searchParams.get("ref"));
  if (!ref) return fail(400, null, "bad_ref");
  const lesson = lessonView(ref);
  if (!lesson) return fail(404, null, "not_found");
  return json({ ok: true, lesson });
}
