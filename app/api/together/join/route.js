import { fail, json, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { getRoom, joinRoom, roomByCode } from "@/backend/together/rooms.js";

const tries = (globalThis.__sokiRoomTries ??= new Map());

export async function POST(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const now = Date.now();
  const recent = (tries.get(auth.user.id) ?? []).filter((t) => now - t < 600_000);
  if (recent.length >= 30) return fail(429, { room: "rate" });
  tries.set(auth.user.id, [...recent, now]);
  const body = await readBody(request);
  const result = await joinRoom(auth.user, body.id ? await getRoom(body.id) : await roomByCode(body.code), { friend: Boolean(body.id) });
  return result.error ? fail(result.status, { room: result.error }) : json(result);
}
