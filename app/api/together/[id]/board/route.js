import { fail, json, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { roomBoard } from "@/backend/together/extras.js";
import { getRoom } from "@/backend/together/rooms.js";

export async function POST(_request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const result = await roomBoard(auth.user, await getRoom((await params).id));
  return result.error ? fail(result.status, { room: result.error }) : json(result);
}
