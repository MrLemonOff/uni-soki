import TdsScreen from "@/frontend/features/tds/TdsScreen";
import { tdList } from "@/backend/courses/tds.js";
import { pageTitle } from "@/frontend/site/title";

export const generateMetadata = pageTitle("nav.tds");

export default async function TdsPage({ searchParams }) {
  const { subject } = await searchParams;
  const groups = tdList();
  return <TdsScreen groups={groups} start={groups.some((g) => g.subject === subject) ? subject : "all"} />;
}
