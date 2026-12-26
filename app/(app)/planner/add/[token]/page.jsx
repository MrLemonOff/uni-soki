import { redirect } from "next/navigation";
import { getCurrentUser } from "@/backend/auth/currentUser.js";
import { readCountdown } from "@/backend/planner/share.js";
import AddCountdown from "@/frontend/features/planner/AddCountdown";
import { pageTitle } from "@/frontend/site/title";

export const generateMetadata = pageTitle("nav.planner");

export default async function AddCountdownPage({ params }) {
  if (!(await getCurrentUser())) redirect("/login");
  const { token } = await params;
  return <AddCountdown shared={readCountdown(token)} token={token} />;
}
