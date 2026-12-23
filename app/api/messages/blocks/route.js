import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { listBlocked, setBlock } from "@/backend/messages/privacy.js";
import { findByUsername } from "@/backend/messages/people.js";
import { personOf } from "@/backend/social/shared.js";
import { dropFriendship } from "@/backend/social/friends.js";

export async function GET() {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const list = await listBlocked(auth.user.id);
  return json({ ok: true, blocked: list.map((b) => ({ ...personOf(b.user), createdAt: b.createdAt })) });
}

export async function POST(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const body = await readBody(request);
  const target = await findByUsername(body.username);
  if (!target) return fail(404, { messages: "user" });
  const result = await setBlock(auth.user.id, target.id, Boolean(body.on));
  if (result.error) return fail(result.status ?? 400, { messages: result.error });
  if (body.on) await dropFriendship(auth.user.id, target.id);
  return json(result);
}
