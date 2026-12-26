import { notFound, redirect } from "next/navigation";
import { getAuth } from "@/backend/auth/currentUser.js";
import { findQuiz } from "@/backend/courses/quizzes.js";
import { friendScores, scoresOf } from "@/backend/arena/quizScores.js";
import QuizPlayer from "@/frontend/features/quiz/QuizPlayer";
import { titled } from "@/frontend/site/title";

export async function generateMetadata({ params }) {
  return { title: titled(findQuiz((await params).id)?.lesson.title) };
}

export default async function QuizPage({ params }) {
  const auth = await getAuth();
  if (!auth) redirect("/login");
  const quiz = findQuiz((await params).id);
  if (!quiz) notFound();
  const [scores, friends] = await Promise.all([scoresOf(auth.user.id), friendScores(auth.user.id, quiz.id)]);
  return <QuizPlayer key={quiz.id} quiz={quiz} saved={scores[quiz.id] ?? null} friends={friends} />;
}
