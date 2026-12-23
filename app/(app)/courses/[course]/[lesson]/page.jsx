import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/backend/auth/currentUser.js";
import { findLesson } from "@/backend/courses/catalog.js";
import { getLessonView } from "@/backend/courses/progress.js";
import CourseLesson from "@/frontend/features/courses/CourseLesson";

export async function generateMetadata({ params }) {
  const { course, lesson } = await params;
  const found = findLesson(course, lesson);
  return { title: found ? `Soki · ${found.lesson.title}` : "Soki · Lessons" };
}

export default async function CourseLessonPage({ params }) {
  const { course, lesson } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const view = await getLessonView(user, course, lesson);
  if (!view) notFound();
  return <CourseLesson key={`${course}/${lesson}`} view={view} />;
}
