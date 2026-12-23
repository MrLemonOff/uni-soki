import { redirect } from "next/navigation";
import { getAuth } from "@/backend/auth/currentUser.js";
import { listConversations } from "@/backend/messages/messages.js";
import MessagesLayout from "@/frontend/features/messages/MessagesLayout";

export default async function Layout({ children }) {
  const auth = await getAuth();
  if (!auth) redirect("/login");
  const conversations = await listConversations(auth.user);
  return <MessagesLayout initial={conversations}>{children}</MessagesLayout>;
}
