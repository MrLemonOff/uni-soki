import { redirect } from "next/navigation";
import { getCurrentUser } from "@/backend/auth/currentUser.js";
import { dailyState } from "@/backend/challenges/challenges.js";
import DailyScreen from "@/frontend/features/challenges/DailyScreen";
import { pageTitle } from "@/frontend/site/title";

export const generateMetadata = pageTitle("challenges.home.dailyKicker");

export default async function DailyPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const daily = await dailyState(user);
  return <DailyScreen key={daily.date} daily={daily} />;
}
