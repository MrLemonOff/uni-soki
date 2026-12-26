import { fail, json, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { inviteFriend } from "@/backend/together/extras.js";
import { getRoom } from "@/backend/together/rooms.js";

export async function POST(request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const result = await inviteFriend(auth.user, await getRoom((await params).id), (await readBody(request)).username);
  return result.error ? fail(result.status, { room: result.error }) : json(result);
}
