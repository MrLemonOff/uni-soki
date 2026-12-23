import { notFound, redirect } from "next/navigation";
import { getAuth } from "@/backend/auth/currentUser.js";
import { openConversation } from "@/backend/messages/messages.js";
import Thread from "@/frontend/features/messages/Thread";

export const metadata = { title: "Soki · Messages" };

export default async function ConversationPage({ params }) {
  const { id } = await params;
  const auth = await getAuth();
  if (!auth) redirect("/login");
  const data = await openConversation(auth.user, id);
  if (!data) notFound();
  return <Thread key={id} initial={data} />;
}
