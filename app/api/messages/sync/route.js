import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { syncDevice } from "@/backend/messages/messages.js";

export async function POST(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const result = await syncDevice(auth.user, await readBody(request));
  if (result.error) return fail(result.status ?? 400, { messages: result.error });
  return json(result);
}
