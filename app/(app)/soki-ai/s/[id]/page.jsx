import { notFound, redirect } from "next/navigation";
import { getAuth } from "@/backend/auth/currentUser.js";
import { sharedChat } from "@/backend/ai/shares.js";
import SharedChat from "@/frontend/features/soki-ai/SharedChat";
import { pageTitle } from "@/frontend/site/title";

export const generateMetadata = pageTitle("nav.sokiAi");

export default async function SharedChatPage({ params }) {
  const auth = await getAuth();
  if (!auth) redirect("/login");
  const { id } = await params;
  const chat = await sharedChat(id);
  if (!chat) notFound();
  return <SharedChat chat={chat} />;
}
