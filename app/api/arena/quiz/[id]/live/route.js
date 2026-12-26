import { json, fail, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { findQuiz } from "@/backend/courses/quizzes.js";
import { addArenaQuiz } from "@/backend/arena/data.js";

export async function POST(request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const quiz = findQuiz((await params).id);
  if (!quiz) return fail(404, { quiz: "notFound" });
  const count = await addArenaQuiz(auth.user.id, `${quiz.id}`, `${quiz.lesson.title} (${quiz.part})`, quiz.questions);
  return count ? json({ ok: true, count }) : fail(409, { quiz: "notPlayable" });
}
