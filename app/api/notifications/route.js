import { json, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { clearNotifications, listNotifications, markRead } from "@/backend/notifications/notifications.js";

export async function GET() {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  return json({ ok: true, notifications: await listNotifications(auth.user.id) });
}

export async function POST(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const body = await readBody(request);
  await markRead(auth.user.id, body.all ? "all" : (Array.isArray(body.ids) ? body.ids : []).map(String).slice(0, 200));
  return json({ ok: true });
}

export async function DELETE() {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  await clearNotifications(auth.user.id);
  return json({ ok: true });
}
