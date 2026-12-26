import { fail, json, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { joinPerson } from "@/backend/live/actions.js";

export async function POST(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const body = await readBody(request);
  const result = await joinPerson(auth.user, body.username);
  return result.error ? fail(result.status, { join: result.error }) : json(result);
}
