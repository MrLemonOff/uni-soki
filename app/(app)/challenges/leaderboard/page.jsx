import { redirect } from "next/navigation";
import { getCurrentUser } from "@/backend/auth/currentUser.js";
import { leaderboard } from "@/backend/challenges/challenges.js";
import { getPrivacy } from "@/backend/messages/privacy.js";
import LeaderboardScreen from "@/frontend/features/challenges/LeaderboardScreen";

export const metadata = { title: "Soki · Leaderboard" };

export default async function LeaderboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const [board, privacy] = await Promise.all([leaderboard(user, "track"), getPrivacy(user.id)]);
  return <LeaderboardScreen board={board} hidden={!privacy.leaderboard} />;
}
