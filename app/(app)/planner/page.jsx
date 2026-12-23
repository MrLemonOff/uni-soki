import { redirect } from "next/navigation";
import { getCurrentUser } from "@/backend/auth/currentUser.js";
import { getPlanner } from "@/backend/planner/planner.js";
import PlannerScreen from "@/frontend/features/planner/PlannerScreen";

export const metadata = { title: "Soki · Planner" };

export default async function PlannerPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return <PlannerScreen initial={await getPlanner(user.id)} />;
}
