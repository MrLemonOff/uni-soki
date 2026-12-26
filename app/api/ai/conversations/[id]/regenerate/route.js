import { getSite } from "@/backend/admin/site.js";
import { fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { accessFor } from "@/backend/ai/access.js";
import { replyStream } from "@/backend/ai/chat.js";
import { claimStream, findConversation, readMessages, usageToday } from "@/backend/ai/store.js";

export async function POST(request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const { id } = await params;
  const conv = await findConversation(auth.user.id, id);
  if (!conv) return fail(404, null, "not_found");
  if (!(await getSite()).aiOn) return fail(503, null, "not_configured");
  const body = await readBody(request);
  const access = await accessFor(auth.user.id, body?.model);
  if (access.error) return fail(503, null, access.error);
  const messages = await readMessages(conv.id);
  if (!messages.some((m) => m.role === "user")) return fail(400, null, "nothing");
  const usage = await usageToday(auth.user.id);
  if (usage.left <= 0) return fail(429, null, "daily_limit");
  if (!claimStream(auth.user.id)) return fail(409, null, "busy_user");
  return replyStream({ user: auth.user, conv, request, access, at: body?.at, first: { t: "start", message: null } });
}
