import { json, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { canFrame } from "@/backend/embeds/embeds.js";

export async function GET(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  return json({ ok: true, site: await canFrame(new URL(request.url).searchParams.get("url")) });
}
