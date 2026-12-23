import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/backend/auth/currentUser.js";
import { getCourseView } from "@/backend/courses/progress.js";
import SubjectPage from "@/frontend/features/courses/SubjectPage";

export const metadata = { title: "Soki · Lessons" };

export default async function CoursePage({ params }) {
  const { course } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const view = await getCourseView(user, course);
  if (!view) notFound();
  return <SubjectPage key={course} view={view} />;
}
