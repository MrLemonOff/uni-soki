import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/backend/auth/currentUser.js";
import { findLesson } from "@/backend/courses/catalog.js";
import { getLessonView } from "@/backend/courses/progress.js";
import CourseLesson from "@/frontend/features/courses/CourseLesson";
import { titled } from "@/frontend/site/title";

export async function generateMetadata({ params }) {
  const { course, lesson } = await params;
  const found = findLesson(course, lesson);
  return { title: titled(found?.lesson.title) };
}

export default async function CourseLessonPage({ params }) {
  const { course, lesson } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const view = await getLessonView(user, course, lesson);
  if (!view) notFound();
  return <CourseLesson key={`${course}/${lesson}`} view={view} />;
}
