import { json, fail, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { getStreak, restoreStreak } from "@/backend/activity/studyDays.js";

export async function POST() {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const out = await restoreStreak(auth.user.id);
  if (out.error) return fail(400, { streak: out.error });
  return json({ ok: true, streak: await getStreak(auth.user.id) });
}
