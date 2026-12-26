import FinalsScreen from "@/frontend/features/finals/FinalsScreen";
import { finalList } from "@/backend/courses/finals.js";
import { pageTitle } from "@/frontend/site/title";

export const generateMetadata = pageTitle("nav.finals");

export default async function FinalsPage({ searchParams }) {
  const { subject } = await searchParams;
  const groups = finalList();
  return <FinalsScreen groups={groups} start={groups.some((g) => g.subject === subject) ? subject : "all"} />;
}
