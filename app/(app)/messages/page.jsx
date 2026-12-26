import MessagesHome from "@/frontend/features/messages/MessagesHome";
import { pageTitle } from "@/frontend/site/title";

export const generateMetadata = pageTitle("nav.messages");

export default function MessagesPage() {
  return <MessagesHome />;
}
