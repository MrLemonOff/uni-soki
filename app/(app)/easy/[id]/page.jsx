import { notFound, redirect } from "next/navigation";
import { getAuth } from "@/backend/auth/currentUser.js";
import { findEasy } from "@/backend/courses/easy.js";
import EasyLesson from "@/frontend/features/easy/EasyLesson";
import { titled } from "@/frontend/site/title";

export async function generateMetadata({ params }) {
  return { title: titled(findEasy((await params).id)?.title) };
}

export default async function EasyLessonPage({ params }) {
  if (!(await getAuth())) redirect("/login");
  const lesson = findEasy((await params).id);
  if (!lesson) notFound();
  return <EasyLesson key={lesson.id} lesson={lesson} />;
}
