import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { createConversation, listConversations } from "@/backend/messages/messages.js";

export async function GET() {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  return json({ ok: true, conversations: await listConversations(auth.user) });
}

export async function POST(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const result = await createConversation(auth.user, await readBody(request));
  if (result.error) return fail(result.status ?? 400, { messages: result.error, ...(result.username ? { username: result.username } : {}) });
  return json(result);
}
