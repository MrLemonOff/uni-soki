import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { ensureInvite, getInviteState, leaveBoard, ownerAction } from "@/backend/boards/invites.js";

export async function GET(request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const { id } = await params;
  await ensureInvite(auth.user.id, id);
  const state = await getInviteState(auth.user.id, id);
  if (!state) return fail(404, null, "not_found");
  return json({ ok: true, invite: state });
}

export async function POST(request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const { id } = await params;
  const res = await ownerAction(auth.user, id, await readBody(request));
  if (res.error === "not_found") return fail(404, null, "not_found");
  if (res.error) return fail(400, { invite: res.error });
  return json({ ok: true, invite: await getInviteState(auth.user.id, id) });
}

export async function DELETE(request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const { id } = await params;
  const ok = await leaveBoard(auth.user.id, id);
  return ok ? json({ ok: true }) : fail(404, null, "not_found");
}
