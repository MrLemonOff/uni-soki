import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { sprintOverview, startSprint } from "@/backend/challenges/challenges.js";

export async function GET() {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  return json({ ok: true, ...(await sprintOverview(auth.user)) });
}

export async function POST(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const res = await startSprint(auth.user, await readBody(request));
  if (res.error) return fail(400, { sprint: res.error });
  return json({ ok: true, ...res });
}
