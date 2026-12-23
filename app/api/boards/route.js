import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { createBoard, listBoards, publicBoard } from "@/backend/boards/boards.js";

export async function GET() {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const boards = await listBoards(auth.user.id);
  return json({ ok: true, boards: boards.map(publicBoard) });
}

export async function POST(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const body = await readBody(request);
  const elements = Array.isArray(body.elements) ? body.elements : [];
  const files = body.files && typeof body.files === "object" ? body.files : {};
  const { board, error } = await createBoard(auth.user.id, { name: body.name, theme: body.theme, elements, files });
  if (error) return fail(400, { board: error });
  return json({ ok: true, board: publicBoard(board) }, 201);
}
