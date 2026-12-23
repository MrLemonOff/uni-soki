import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { PARTS, openLesson, setLessonComplete, setLessonPart, setLessonSection } from "@/backend/courses/progress.js";

const ACTIONS = ["open", "complete", "uncomplete", "part_on", "part_off", "section_on", "section_off"];

export async function POST(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const body = await readBody(request);
  const course = typeof body.course === "string" ? body.course : "";
  const lesson = typeof body.lesson === "string" ? body.lesson : "";
  if (!ACTIONS.includes(body.action)) return fail(400, { action: "bad_action" });
  let res;
  if (body.action === "open") res = await openLesson(auth.user.id, course, lesson);
  else if (body.action === "part_on" || body.action === "part_off") {
    if (!PARTS.includes(body.part)) return fail(400, { part: "bad_part" });
    res = await setLessonPart(auth.user.id, course, lesson, body.part, body.action === "part_on");
  } else if (body.action === "section_on" || body.action === "section_off") {
    res = await setLessonSection(auth.user.id, course, lesson, typeof body.section === "string" ? body.section : "", body.action === "section_on");
  } else res = await setLessonComplete(auth.user.id, course, lesson, body.action === "complete");
  if (res?.error) return fail(res.error === "not_found" ? 404 : 400, { lesson: res.error });
  return json({ ok: true, ...res });
}
