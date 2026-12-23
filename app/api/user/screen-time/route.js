import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { addScreenTime } from "@/backend/activity/screenTime.js";
import { touchOnline } from "@/backend/social/presence.js";

export async function POST(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  touchOnline(auth.user.id);
  const body = await readBody(request);
  const ok = await addScreenTime(auth.user.id, body.date, body.seconds, body.parts, body.hour);
  return ok ? json({ ok: true }) : fail(400, { screenTime: "invalid" });
}
