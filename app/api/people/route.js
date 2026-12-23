import { json, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { searchPeople } from "@/backend/messages/people.js";

export async function GET(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const q = new URL(request.url).searchParams.get("q") ?? "";
  return json({ ok: true, people: await searchPeople(auth.user, q.slice(0, 60)) });
}
