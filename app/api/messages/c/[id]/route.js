import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { hideConversation, openConversation, updateConversation } from "@/backend/messages/messages.js";

export async function GET(_request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const { id } = await params;
  const data = await openConversation(auth.user, id);
  if (!data) return fail(404, { messages: "notFound" });
  return json({ ok: true, ...data });
}

export async function PATCH(request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const { id } = await params;
  const result = await updateConversation(auth.user, id, await readBody(request));
  if (result.error) return fail(result.status ?? 400, { messages: result.error, ...(result.username ? { username: result.username } : {}) });
  return json({ ok: true });
}

export async function DELETE(_request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const { id } = await params;
  const result = await hideConversation(auth.user, id);
  if (result.error) return fail(result.status ?? 400, { messages: result.error });
  return json({ ok: true });
}
