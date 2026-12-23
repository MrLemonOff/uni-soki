import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { saveSprint, sprintView } from "@/backend/challenges/challenges.js";

export async function GET(request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const { id } = await params;
  const sprint = await sprintView(auth.user.id, id);
  if (!sprint) return fail(404, { sprint: "not_found" });
  return json({ ok: true, sprint });
}

async function save(request, params, submit) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const { id } = await params;
  const res = await saveSprint(auth.user, id, await readBody(request), submit);
  if (res.error === "not_found") return fail(404, { sprint: res.error });
  if (res.error) return json({ ok: false, errors: { sprint: res.error }, sprint: res.sprint ?? null }, 409);
  return json({ ok: true, ...res });
}

export function PATCH(request, ctx) {
  return save(request, ctx.params, false);
}

export function POST(request, ctx) {
  return save(request, ctx.params, true);
}
