import { notFound, redirect } from "next/navigation";
import { getAuth } from "@/backend/auth/currentUser.js";
import { getPublicProfile } from "@/backend/messages/people.js";
import { duelRelation } from "@/backend/challenges/duels.js";
import PublicProfile from "@/frontend/features/people/PublicProfile";
import { titled } from "@/frontend/site/title";

export async function generateMetadata({ params }) {
  const { username } = await params;
  const auth = await getAuth();
  const found = auth ? await getPublicProfile(auth.user, username) : null;
  return { title: titled(found?.profile.displayName), robots: { index: false } };
}

export default async function UserPage({ params }) {
  const { username } = await params;
  const auth = await getAuth();
  if (!auth) redirect("/login");
  const found = await getPublicProfile(auth.user, username);
  if (!found) notFound();
  const duel = found.relation.self ? { canChallenge: false } : await duelRelation(auth.user.id, found.targetId);
  return <PublicProfile key={found.profile.username} profile={found.profile} relation={found.relation} canChallenge={duel.canChallenge} />;
}
