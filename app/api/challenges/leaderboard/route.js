import { json, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { LEADERBOARD_SCOPES, leaderboard } from "@/backend/challenges/challenges.js";

export async function GET(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const scope = new URL(request.url).searchParams.get("scope");
  return json({ ok: true, board: await leaderboard(auth.user, LEADERBOARD_SCOPES.includes(scope) ? scope : "track") });
}
