import { json, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { aiStatus } from "@/backend/ai/access.js";

export async function GET() {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  return json({ ok: true, ...(await aiStatus(auth.user.id)) });
}
