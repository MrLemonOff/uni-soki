import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { getPlanner, savePlanner } from "@/backend/planner/planner.js";

export async function GET() {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  return json({ ok: true, planner: await getPlanner(auth.user.id) });
}

export async function PUT(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const result = await savePlanner(auth.user.id, await readBody(request));
  if (result.error) return fail(413, { planner: result.error });
  return json({ ok: true, updatedAt: result.planner.updatedAt });
}
