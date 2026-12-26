import { redirect } from "next/navigation";
import { getCurrentUser } from "@/backend/auth/currentUser.js";
import { previewInvite } from "@/backend/boards/invites.js";
import JoinScreen from "@/frontend/features/whiteboard/JoinScreen";
import { pageTitle } from "@/frontend/site/title";

export const generateMetadata = pageTitle("nav.whiteboard", { robots: { index: false } });

export default async function JoinPage({ params }) {
  const { code } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const info = await previewInvite(user.id, code);
  if (info.state === "member") redirect(`/whiteboard/${info.boardId}`);
  return <JoinScreen code={code} info={{ state: info.state, name: info.name ?? "", owner: info.owner ?? "" }} />;
}
