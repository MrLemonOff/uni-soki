import { json, unauthorized, fail, readBody } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { findBoardAccess, publicBoard, readPreview, saveCover } from "@/backend/boards/boards.js";

export async function GET(request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const { id } = await params;
  const access = await findBoardAccess(auth.user.id, id);
  const image = access?.board.hasPreview ? await readPreview(id) : null;
  if (!image) return fail(404, null, "not_found");
  return new Response(image, { headers: { "Content-Type": "image/png", "Cache-Control": "private, no-cache" } });
}

export async function PUT(request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const { id } = await params;
  const body = await readBody(request);
  const { board, error } = await saveCover(auth.user.id, id, body.preview);
  if (error === "not_found") return fail(404, null, "not_found");
  if (error) return fail(400, { board: error });
  return json({ ok: true, board: publicBoard(board) });
}
