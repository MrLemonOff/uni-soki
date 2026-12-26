import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/backend/auth/currentUser.js";
import { getCourseView } from "@/backend/courses/progress.js";
import SubjectPage from "@/frontend/features/courses/SubjectPage";
import { finalList } from "@/backend/courses/finals.js";
import { tdList } from "@/backend/courses/tds.js";
import { pageTitle } from "@/frontend/site/title";

export const generateMetadata = pageTitle("nav.courses");

export default async function CoursePage({ params }) {
  const { course } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const view = await getCourseView(user, course);
  if (!view) notFound();
  const count = (groups, key) => groups.find((g) => g.subject === view.course.subject)?.[key].length ?? 0;
  return <SubjectPage key={course} view={view} more={{ tds: count(tdList(), "sheets"), finals: count(finalList(), "exams") }} />;
}
