import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { getDuel, respondDuel } from "@/backend/challenges/duels.js";

export async function GET(request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const { id } = await params;
  const duel = await getDuel(auth.user, id);
  if (!duel) return fail(404, { duel: "notFound" });
  return json({ ok: true, duel });
}

export async function POST(request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const { id } = await params;
  const body = await readBody(request);
  const action = ["accept", "decline", "cancel"].includes(body.action) ? body.action : null;
  if (!action) return fail(400, { duel: "badAction" });
  const res = await respondDuel(auth.user, id, action);
  if (res.error) return fail(res.error === "notFound" ? 404 : 409, { duel: res.error });
  return json({ ok: true, duel: await getDuel(auth.user, id) });
}
