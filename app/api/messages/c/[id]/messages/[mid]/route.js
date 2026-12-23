import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { deleteMessage, editMessage } from "@/backend/messages/messages.js";

export async function PATCH(request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const { id, mid } = await params;
  const result = await editMessage(auth.user, id, mid, await readBody(request));
  if (result.error) return fail(result.status ?? 400, { messages: result.error });
  return json(result);
}

export async function DELETE(_request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const { id, mid } = await params;
  const result = await deleteMessage(auth.user, id, mid);
  if (result.error) return fail(result.status ?? 400, { messages: result.error });
  return json(result);
}
