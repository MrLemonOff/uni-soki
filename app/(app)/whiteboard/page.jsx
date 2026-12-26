import { redirect } from "next/navigation";
import { getCurrentUser } from "@/backend/auth/currentUser.js";
import { listBoards, listSharedBoards, publicBoard } from "@/backend/boards/boards.js";
import BoardsScreen from "@/frontend/features/whiteboard/BoardsScreen";
import { pageTitle } from "@/frontend/site/title";

export const generateMetadata = pageTitle("nav.whiteboard");

export default async function WhiteboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const [boards, shared] = await Promise.all([listBoards(user.id), listSharedBoards(user.id)]);
  return <BoardsScreen boards={boards.map((b) => publicBoard(b))} shared={shared} />;
}
