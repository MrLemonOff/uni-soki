import { json, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { challengesHome } from "@/backend/challenges/home.js";

export async function GET() {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  return json({ ok: true, ...(await challengesHome(auth.user)) });
}
