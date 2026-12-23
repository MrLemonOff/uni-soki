import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { createDuel, listDuels } from "@/backend/challenges/duels.js";

const STATUS = { notFound: 404, self: 400, badSubject: 400, empty: 400, youBlocked: 403, unavailable: 403, exists: 409, limitOpen: 429, opponentBusy: 429, limitDay: 429 };

export async function GET() {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  return json({ ok: true, duels: await listDuels(auth.user) });
}

export async function POST(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const res = await createDuel(auth.user, await readBody(request));
  if (res.error) return json({ ok: false, errors: { duel: res.error }, id: res.id ?? null }, STATUS[res.error] ?? 400);
  return json({ ok: true, id: res.id });
}
