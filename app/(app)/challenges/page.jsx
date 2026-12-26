import { redirect } from "next/navigation";
import { getCurrentUser } from "@/backend/auth/currentUser.js";
import { challengesHome } from "@/backend/challenges/home.js";
import ChallengesHome from "@/frontend/features/challenges/ChallengesHome";
import { pageTitle } from "@/frontend/site/title";

export const generateMetadata = pageTitle("nav.challenges");

export default async function ChallengesPage({ searchParams }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { duel } = await searchParams;
  const duelWith = typeof duel === "string" && /^[a-z0-9._]{3,30}$/.test(duel.toLowerCase()) ? duel.toLowerCase() : null;
  return <ChallengesHome data={await challengesHome(user)} duelWith={duelWith} />;
}
