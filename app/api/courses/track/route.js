import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { setTrack } from "@/backend/courses/progress.js";

export async function PUT(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const body = await readBody(request);
  const res = await setTrack(auth.user.id, typeof body.track === "string" ? body.track : "");
  if (res?.error) return fail(400, { track: res.error });
  return json({ ok: true, ...res });
}
