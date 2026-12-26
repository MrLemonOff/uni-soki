import { redirect } from "next/navigation";
import { getCurrentUser } from "@/backend/auth/currentUser.js";
import { getScreenTime } from "@/backend/activity/screenTime.js";
import { dailyState } from "@/backend/challenges/challenges.js";
import { countCompletedLessons, getHomeData } from "@/backend/courses/progress.js";
import { finalList } from "@/backend/courses/finals.js";
import { getFriends } from "@/backend/social/friends.js";
import HomeScreen from "@/frontend/features/home/HomeScreen";
import { pageTitle } from "@/frontend/site/title";

export const generateMetadata = pageTitle("nav.home");

export default async function HomePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const [study, daily, screenTime, courseLessons, friends] = await Promise.all([
    getHomeData(user),
    dailyState(user),
    getScreenTime(user.id),
    countCompletedLessons(user.id),
    getFriends(user),
  ]);
  const card = study.resume ?? study.start ?? null;
  return (
    <HomeScreen
      friends={friends}
      questions={finalList().reduce((n, g) => n + g.questions, 0)}
      subjects={(study.subjects ?? []).map((s) => ({ slug: s.slug, subject: s.subject, color: s.color, icon: s.icon, done: s.done, total: s.total }))}
      stats={{
        streak: study.streak,
        lessonsDone: courseLessons,
        overall: study.overall?.total ? study.overall : null,
        daily: { status: daily.status, streak: daily.streak.current, best: daily.streak.best, week: daily.week },
        screenTime,
      }}
      next={card ? { ...card, resume: Boolean(study.resume) } : null}
    />
  );
}
