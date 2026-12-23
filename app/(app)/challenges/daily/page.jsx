import { redirect } from "next/navigation";
import { getCurrentUser } from "@/backend/auth/currentUser.js";
import { dailyState } from "@/backend/challenges/challenges.js";
import DailyScreen from "@/frontend/features/challenges/DailyScreen";

export const metadata = { title: "Soki · Daily challenge" };

export default async function DailyPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const daily = await dailyState(user);
  return <DailyScreen key={daily.date} daily={daily} />;
}
