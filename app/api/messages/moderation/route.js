import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { isModerator } from "@/backend/social/shared.js";
import { getMessageQueue, moderateMessage } from "@/backend/messages/messages.js";

export async function GET() {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  if (!isModerator(auth.user)) return fail(403, null, "forbidden");
  return json({ ok: true, ...(await getMessageQueue(auth.user)) });
}

export async function POST(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  if (!isModerator(auth.user)) return fail(403, null, "forbidden");
  const result = await moderateMessage(auth.user, await readBody(request));
  if (result.error) return fail(result.status ?? 400, { community: result.error });
  return json({ ok: true });
}
