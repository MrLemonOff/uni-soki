import { fail, json, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { connOf } from "@/backend/live/hub.js";
import { act } from "@/backend/live/actions.js";

export async function POST(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const body = await readBody(request);
  const conn = connOf(String(body.tab ?? ""));
  if (!conn || conn.userId !== auth.user.id) return fail(409, null, "reconnect");
  if (!Array.isArray(body.out)) return fail(400, null, "invalid");
  return json({ ok: true, out: await act(conn, auth.user, body.out) });
}
