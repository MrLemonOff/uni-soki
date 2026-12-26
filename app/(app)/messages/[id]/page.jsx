import { notFound, redirect } from "next/navigation";
import { getAuth } from "@/backend/auth/currentUser.js";
import { openConversation } from "@/backend/messages/messages.js";
import Thread from "@/frontend/features/messages/Thread";
import { pageTitle } from "@/frontend/site/title";

export const generateMetadata = pageTitle("nav.messages");

export default async function ConversationPage({ params }) {
  const { id } = await params;
  const auth = await getAuth();
  if (!auth) redirect("/login");
  const data = await openConversation(auth.user, id);
  if (!data) notFound();
  return <Thread key={id} initial={data} />;
}
