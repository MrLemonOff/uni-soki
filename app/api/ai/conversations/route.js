import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { createConversation, deleteAllConversations, listConversations } from "@/backend/ai/store.js";

export async function GET() {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  return json({ ok: true, conversations: await listConversations(auth.user.id) });
}

export async function POST(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const body = await readBody(request);
  const res = await createConversation(auth.user.id, body?.lessonRef ? String(body.lessonRef) : null);
  if (res.error) return fail(res.status, null, res.error);
  return json({ ok: true, conversation: res.conversation }, 201);
}

export async function DELETE() {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const res = await deleteAllConversations(auth.user.id);
  return json({ ok: true, count: res.count });
}
