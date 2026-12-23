import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { deleteBoard, findBoardAccess, publicBoard, readScene, renameBoard, saveBoard } from "@/backend/boards/boards.js";
import { touchPresence } from "@/backend/boards/invites.js";

export async function GET(request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const { id } = await params;
  const access = await findBoardAccess(auth.user.id, id);
  if (!access) return fail(404, null, "not_found");
  touchPresence(id, auth.user.id);
  const since = new URL(request.url).searchParams.get("since");
  if (since && since === access.board.updatedAt) return json({ ok: true, unchanged: true });
  return json({ ok: true, board: publicBoard(access.board, { role: access.role }), scene: await readScene(id) });
}

export async function PUT(request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const { id } = await params;
  const { board, error } = await saveBoard(auth.user.id, id, await readBody(request));
  if (error === "not_found") return fail(404, null, "not_found");
  if (error) return fail(400, { board: error });
  touchPresence(id, auth.user.id);
  return json({ ok: true, board: publicBoard(board) });
}

export async function PATCH(request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const { id } = await params;
  const body = await readBody(request);
  const { board, error } = await renameBoard(auth.user.id, id, body.name);
  if (error === "not_found") return fail(404, null, "not_found");
  if (error) return fail(400, { name: "required" });
  return json({ ok: true, board: publicBoard(board) });
}

export async function DELETE(request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const { id } = await params;
  const ok = await deleteBoard(auth.user.id, id);
  return ok ? json({ ok: true }) : fail(404, null, "not_found");
}
