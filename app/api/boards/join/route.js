import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { joinBoard } from "@/backend/boards/invites.js";

export async function POST(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const body = await readBody(request);
  const res = await joinBoard(auth.user.id, String(body.code ?? ""));
  if (res.error) return fail(400, { invite: res.error });
  return json({ ok: true, boardId: res.boardId });
}
