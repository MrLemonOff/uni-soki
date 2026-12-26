import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/backend/auth/currentUser.js";
import { findBoardAccess, publicBoard, readScene } from "@/backend/boards/boards.js";
import WhiteboardScreen from "@/frontend/features/whiteboard/WhiteboardScreen";
import { titled } from "@/frontend/site/title";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const user = await getCurrentUser();
  const access = user ? await findBoardAccess(user.id, id) : null;
  return { title: titled(access?.board.name) };
}

export default async function BoardPage({ params }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const access = await findBoardAccess(user.id, id);
  if (!access) notFound();
  return <WhiteboardScreen board={publicBoard(access.board, { role: access.role })} scene={await readScene(access.board.id)} />;
}
