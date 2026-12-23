import { json, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { deleteSessionById, deleteUserSessions, listSessions } from "@/backend/auth/sessions.js";

export async function GET() {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  return json({ ok: true, sessions: await listSessions(auth.user.id, auth.token) });
}

export async function DELETE(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const id = new URL(request.url).searchParams.get("id");
  if (id && id !== auth.session.id) await deleteSessionById(auth.user.id, id);
  else if (!id) await deleteUserSessions(auth.user.id, { exceptToken: auth.token });
  return json({ ok: true, sessions: await listSessions(auth.user.id, auth.token) });
}
