import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { dailyState, startDaily } from "@/backend/challenges/challenges.js";

export async function GET() {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  return json({ ok: true, daily: await dailyState(auth.user) });
}

export async function POST() {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const res = await startDaily(auth.user);
  if (res.error) return fail(400, { daily: res.error });
  return json({ ok: true, ...res });
}
