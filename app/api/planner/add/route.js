import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { addCountdown } from "@/backend/planner/planner.js";
import { readCountdown } from "@/backend/planner/share.js";

export async function POST(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const shared = readCountdown((await readBody(request)).token);
  if (!shared) return fail(404, { countdown: "notFound" });
  const result = await addCountdown(auth.user.id, shared);
  return result.error ? fail(409, { countdown: result.error }) : json(result);
}
