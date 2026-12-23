import { json, fail, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { changesSince } from "@/backend/messages/messages.js";

export async function GET(request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const { id } = await params;
  const data = await changesSince(auth.user, id, new URL(request.url).searchParams.get("rev"));
  if (!data) return fail(404, { messages: "notFound" });
  return json({ ok: true, ...data });
}
