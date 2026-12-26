import { redirect } from "next/navigation";
import { getAuth } from "@/backend/auth/currentUser.js";
import { readAll } from "@/backend/db/jsonStore.js";
import { pickList } from "@/backend/together/catalog.js";
import { iceServers } from "@/backend/together/extras.js";
import { getRoom, memberOf, shapeRoom } from "@/backend/together/rooms.js";
import Room from "@/frontend/features/together/Room";
import { pageTitle } from "@/frontend/site/title";

export const generateMetadata = pageTitle("nav.together");

export default async function RoomPage({ params }) {
  const auth = await getAuth();
  if (!auth) redirect("/login");
  const room = await getRoom((await params).id);
  if (!memberOf(room, auth.user.id)) redirect("/together");
  const users = new Map((await readAll("users")).map((u) => [u.id, u]));
  return <Room key={room.id} initial={shapeRoom(room, auth.user.id, users)} me={{ id: auth.user.id, username: auth.user.username }} ice={iceServers()} catalog={pickList()} />;
}
