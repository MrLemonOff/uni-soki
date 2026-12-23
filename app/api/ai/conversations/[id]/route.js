import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { deleteConversation, detachLesson, getConversation, renameConversation } from "@/backend/ai/store.js";

export async function GET(_request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const { id } = await params;
  const data = await getConversation(auth.user.id, id);
  if (!data) return fail(404, null, "not_found");
  return json({ ok: true, ...data });
}

export async function PATCH(request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const { id } = await params;
  const body = await readBody(request);
  const res = body && "lessonRef" in body && body.lessonRef === null && body.title === undefined ? await detachLesson(auth.user.id, id) : await renameConversation(auth.user.id, id, body?.title);
  if (res.error) return fail(res.status, null, res.error);
  return json({ ok: true, conversation: res.conversation });
}

export async function DELETE(_request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const { id } = await params;
  const res = await deleteConversation(auth.user.id, id);
  if (res.error) return fail(res.status, null, res.error);
  return json({ ok: true });
}
