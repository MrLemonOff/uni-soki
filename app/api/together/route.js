import { fail, json, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { createRoom, listRooms } from "@/backend/together/rooms.js";

export async function GET() {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  return json({ ok: true, ...(await listRooms(auth.user)) });
}

export async function POST(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const result = await createRoom(auth.user, await readBody(request));
  return result.error ? fail(result.status, { room: result.error }) : json(result);
}
