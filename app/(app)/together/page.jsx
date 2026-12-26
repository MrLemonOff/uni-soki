import { redirect } from "next/navigation";
import { getAuth } from "@/backend/auth/currentUser.js";
import { cleanPath } from "@/backend/live/places.js";
import { listRooms } from "@/backend/together/rooms.js";
import Lobby from "@/frontend/features/together/Lobby";
import { pageTitle } from "@/frontend/site/title";

export const generateMetadata = pageTitle("nav.together");

export default async function TogetherPage({ searchParams }) {
  const auth = await getAuth();
  if (!auth) redirect("/login");
  const { open } = await searchParams;
  return <Lobby initial={await listRooms(auth.user)} start={typeof open === "string" ? cleanPath(open) : null} />;
}
