import { getSite } from "@/backend/admin/site.js";
import { fail, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { recordStudy } from "@/backend/activity/studyDays.js";
import { accessFor } from "@/backend/ai/access.js";
import { replyStream } from "@/backend/ai/chat.js";
import { appendUserMessage, claimStream, cleanMessageText, findConversation, publicMessage, releaseStream, usageToday } from "@/backend/ai/store.js";

export async function POST(request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const { id } = await params;
  const conv = await findConversation(auth.user.id, id);
  if (!conv) return fail(404, null, "not_found");
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return fail(400, null, "body");
  const cleaned = cleanMessageText(body.text);
  if (cleaned.error) return fail(400, null, cleaned.error);
  if (Array.isArray(body.images) ? body.images.length : body.images !== undefined && body.images !== null) return fail(400, null, "image_type");
  if (!cleaned.text) return fail(400, null, "empty");

  if (!(await getSite()).aiOn) return fail(503, null, "not_configured");
  const access = await accessFor(auth.user.id, body.model);
  if (access.error) return fail(503, null, access.error);
  const usage = await usageToday(auth.user.id);
  if (usage.left <= 0) return fail(429, null, "daily_limit");
  if (!claimStream(auth.user.id)) return fail(409, null, "busy_user");

  try {
    const { message, conversation } = await appendUserMessage(auth.user.id, conv.id, cleaned.text, []);
    await recordStudy(auth.user.id, "ai");
    return replyStream({ user: auth.user, conv, request, access, at: body.at, first: { t: "start", message: publicMessage(conv.id, message), conversation } });
  } catch (err) {
    releaseStream(auth.user.id);
    console.warn("[soki-ai] Could not save the message:", err?.message ?? "unknown");
    return fail(500, null, "failed");
  }
}
