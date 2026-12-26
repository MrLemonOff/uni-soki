import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/backend/auth/currentUser.js";
import { getDuel } from "@/backend/challenges/duels.js";
import { userTrack } from "@/backend/challenges/challenges.js";
import { trackSources } from "@/backend/challenges/bank.js";
import { personOf } from "@/backend/social/shared.js";
import DuelScreen from "@/frontend/features/challenges/DuelScreen";
import { pageTitle } from "@/frontend/site/title";

export const generateMetadata = pageTitle("challenges.home.duels");

export default async function DuelPage({ params }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { id } = await params;
  const duel = await getDuel(user, id, { serveQuestion: false });
  if (!duel) notFound();
  const subjects = trackSources(await userTrack(user)).map(({ chapters, ...s }) => s);
  return <DuelScreen key={duel.id} duel={duel} me={personOf(user)} subjects={subjects} />;
}
