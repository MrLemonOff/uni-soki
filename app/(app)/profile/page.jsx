import { redirect } from "next/navigation";
import { getCurrentUser } from "@/backend/auth/currentUser.js";
import { getScreenTime } from "@/backend/activity/screenTime.js";
import { getStreak } from "@/backend/activity/studyDays.js";
import { countCompletedLessons } from "@/backend/courses/progress.js";
import ProfileScreen from "@/frontend/features/profile/ProfileScreen";
import { pageTitle } from "@/frontend/site/title";

export const generateMetadata = pageTitle("nav.profile");

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const [screenTime, streak, lessonsDone] = await Promise.all([getScreenTime(user.id), getStreak(user.id), countCompletedLessons(user.id)]);
  return <ProfileScreen user={user} screenTime={screenTime} streak={streak} lessonsDone={lessonsDone} />;
}
