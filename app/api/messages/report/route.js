import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { reportContent } from "@/backend/messages/messages.js";

export async function POST(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const result = await reportContent(auth.user, await readBody(request));
  if (result.error) return fail(result.status ?? 400, { community: result.error });
  return json({ ok: true });
}
