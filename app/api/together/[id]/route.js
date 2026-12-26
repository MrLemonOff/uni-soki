import { fail, json, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { readAll } from "@/backend/db/jsonStore.js";
import { iceServers } from "@/backend/together/extras.js";
import { editRoom, endRoom, getRoom, leaveRoom, memberOf, shapeRoom } from "@/backend/together/rooms.js";

async function load(params) {
  const auth = await getAuth();
  if (!auth) return { stop: unauthorized() };
  const room = await getRoom((await params).id);
  if (!memberOf(room, auth.user.id)) return { stop: fail(404, { room: "notFound" }) };
  return { auth, room };
}

export async function GET(_request, { params }) {
  const { stop, auth, room } = await load(params);
  if (stop) return stop;
  const users = new Map((await readAll("users")).map((u) => [u.id, u]));
  return json({ ok: true, room: shapeRoom(room, auth.user.id, users), ice: iceServers() });
}

export async function PATCH(request, { params }) {
  const { stop, auth, room } = await load(params);
  if (stop) return stop;
  const result = await editRoom(auth.user, room, await readBody(request));
  return result.error ? fail(result.status, { room: result.error }) : json(result);
}

export async function DELETE(request, { params }) {
  const { stop, auth, room } = await load(params);
  if (stop) return stop;
  const body = await readBody(request);
  const result = await (body.end ? endRoom : leaveRoom)(auth.user, room);
  return result.error ? fail(result.status, { room: result.error }) : json(result);
}
