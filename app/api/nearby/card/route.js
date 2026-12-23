import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { issueCard } from "@/backend/nearby/nearby.js";

export async function POST(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const result = await issueCard(auth.user, await readBody(request));
  return result ? json(result) : fail(400, { nearby: "key" });
}
