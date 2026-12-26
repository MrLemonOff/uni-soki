import { redirect } from "next/navigation";
import { getAuth } from "@/backend/auth/currentUser.js";
import { quizList } from "@/backend/courses/quizzes.js";
import { scoresOf } from "@/backend/arena/quizScores.js";
import QuizHome from "@/frontend/features/quiz/QuizHome";
import { pageTitle } from "@/frontend/site/title";

export const generateMetadata = pageTitle("nav.arena");

export default async function ArenaPage({ searchParams }) {
  const auth = await getAuth();
  if (!auth) redirect("/login");
  const { code, subject } = await searchParams;
  const raw = String((Array.isArray(code) ? code[0] : code) ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
  if (raw) redirect(`/arena/live?code=${raw}`);
  const groups = quizList();
  return <QuizHome groups={groups} scores={await scoresOf(auth.user.id)} start={groups.some((g) => g.subject === subject) ? subject : groups[0].subject} />;
}
