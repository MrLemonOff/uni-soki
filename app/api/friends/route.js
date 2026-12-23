import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { friendsOverview, requestFriend } from "@/backend/social/friends.js";

export async function GET() {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  return json({ ok: true, ...(await friendsOverview(auth.user)) });
}

export async function POST(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const body = await readBody(request);
  const result = await requestFriend(auth.user, body.username);
  return result.error ? fail(result.status ?? 400, { friends: result.error }) : json(result);
}
