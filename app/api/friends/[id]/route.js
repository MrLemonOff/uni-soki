import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { answerRequest, removeRow } from "@/backend/social/friends.js";

export async function PATCH(request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const { id } = await params;
  const body = await readBody(request);
  const result = await answerRequest(auth.user, id, body.action);
  return result.error ? fail(result.status ?? 400, { friends: result.error }) : json(result);
}

export async function DELETE(_request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const { id } = await params;
  const result = await removeRow(auth.user, id);
  return result.error ? fail(result.status ?? 400, { friends: result.error }) : json(result);
}
