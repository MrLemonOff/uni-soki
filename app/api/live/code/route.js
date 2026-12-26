import { fail, json, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { openCode } from "@/backend/live/code.js";

export async function POST(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const result = await openCode(auth.user, await readBody(request));
  return result.error ? fail(result.status, { code: result.error }) : json(result);
}
