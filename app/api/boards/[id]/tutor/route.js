import { json, fail, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { recordStudy } from "@/backend/activity/studyDays.js";
import { canEdit, findBoardAccess } from "@/backend/boards/boards.js";
import { accessFor, aiStatus } from "@/backend/ai/access.js";
import { boardReply, cleanBoard } from "@/backend/ai/board/reply.js";
import { clearChat, readChat, startTurn } from "@/backend/ai/boardChat.js";
import { claimStream, cleanMessageText, decodeAiImage, releaseStream, usageToday } from "@/backend/ai/store.js";
import { getSite } from "@/backend/admin/site.js";

async function guard(params) {
  const auth = await getAuth();
  if (!auth) return { response: unauthorized() };
  const { id } = await params;
  const access = await findBoardAccess(auth.user.id, id);
  if (!access) return { response: fail(404, null, "not_found") };
  if (!canEdit(access.role)) return { response: fail(403, null, "viewer") };
  return { auth, boardId: access.board.id };
}

export async function GET(_request, { params }) {
  const { auth, boardId, response } = await guard(params);
  if (response) return response;
  const chat = await readChat(auth.user.id, boardId);
  const messages = chat.messages.map((m) => (m.role === "user" ? { role: "user", turn: m.turn, text: m.text, selected: m.selected ?? 0 } : { role: "assistant", turn: m.turn, expl: m.expl, text: m.text, steps: m.steps, stop: m.stop }));
  return json({ ok: true, messages, status: await aiStatus(auth.user.id) });
}

export async function POST(request, { params }) {
  const { auth, boardId, response } = await guard(params);
  if (response) return response;
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return fail(400, null, "body");
  const cleaned = cleanMessageText(body.text);
  if (cleaned.error) return fail(400, null, cleaned.error);
  if (!cleaned.text) return fail(400, null, "empty");
  let picture = null;
  if (body.picture) {
    const image = decodeAiImage(body.picture);
    if (image.error) return fail(400, null, image.error);
    picture = { mediaType: image.mediaType, data: image.buf.toString("base64") };
  }
  if (!(await getSite()).aiOn) return fail(503, null, "not_configured");
  const access = await accessFor(auth.user.id, body.model);
  if (access.error) return fail(503, null, access.error);
  const usage = await usageToday(auth.user.id);
  if (usage.left <= 0) return fail(429, null, "daily_limit");
  if (!claimStream(auth.user.id)) return fail(409, null, "busy_user");

  try {
    const items = cleanBoard(body.board);
    const history = (await readChat(auth.user.id, boardId)).messages;
    const turn = await startTurn(auth.user.id, boardId, { text: cleaned.text, selected: items.filter((i) => i.selected).length, createdAt: new Date().toISOString() });
    await recordStudy(auth.user.id, "ai");
    return boardReply({ user: auth.user, boardId, access, request, turn, history, text: cleaned.text, items, picture });
  } catch (err) {
    releaseStream(auth.user.id);
    console.warn("[soki-ai] Could not start the board tutor:", err?.message ?? "unknown");
    return fail(500, null, "failed");
  }
}

export async function DELETE(_request, { params }) {
  const { auth, boardId, response } = await guard(params);
  if (response) return response;
  await clearChat(auth.user.id, boardId);
  return json({ ok: true });
}
