import { redirect } from "next/navigation";
import { getCurrentUser } from "@/backend/auth/currentUser.js";
import { getPlanner } from "@/backend/planner/planner.js";
import PlannerScreen from "@/frontend/features/planner/PlannerScreen";
import { pageTitle } from "@/frontend/site/title";

export const generateMetadata = pageTitle("nav.planner");

export default async function PlannerPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return <PlannerScreen initial={await getPlanner(user.id)} />;
}
