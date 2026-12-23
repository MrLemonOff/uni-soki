import { redirect } from "next/navigation";
import { getCurrentUser } from "@/backend/auth/currentUser.js";
import { practiceOverview } from "@/backend/challenges/challenges.js";
import PracticeScreen from "@/frontend/features/challenges/PracticeScreen";

export const metadata = { title: "Soki · Practice" };

export default async function PracticePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return <PracticeScreen data={await practiceOverview(user)} />;
}
