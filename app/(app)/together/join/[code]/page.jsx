import { redirect } from "next/navigation";
import { getAuth } from "@/backend/auth/currentUser.js";
import { readAll } from "@/backend/db/jsonStore.js";
import { memberOf, roomByCode, roomCard } from "@/backend/together/rooms.js";
import { JoinRoom } from "@/frontend/features/together/Lobby";
import { pageTitle } from "@/frontend/site/title";

export const generateMetadata = pageTitle("nav.together");

export default async function JoinPage({ params }) {
  const auth = await getAuth();
  if (!auth) redirect("/login");
  const { code } = await params;
  const room = await roomByCode(code);
  if (memberOf(room, auth.user.id)) redirect(`/together/${room.id}`);
  const users = new Map((await readAll("users")).map((u) => [u.id, u]));
  return <JoinRoom card={room && !room.banned.includes(auth.user.id) ? roomCard(room, auth.user.id, users) : null} code={code} />;
}
