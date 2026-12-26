import { redirect } from "next/navigation";
import { getCurrentUser } from "@/backend/auth/currentUser.js";
import { sprintOverview, sprintView } from "@/backend/challenges/challenges.js";
import SprintScreen from "@/frontend/features/challenges/SprintScreen";
import { pageTitle } from "@/frontend/site/title";

export const generateMetadata = pageTitle("challenges.home.sprint");

export default async function SprintPage({ searchParams }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { id } = await searchParams;
  const data = await sprintOverview(user);
  const sprint = typeof id === "string" && id.length <= 60 ? await sprintView(user.id, id) : null;
  return <SprintScreen key={sprint?.id ?? "setup"} data={data} initialSprint={sprint} />;
}
