import { redirect } from "next/navigation";
import { getCurrentUser } from "@/backend/auth/currentUser.js";
import { getHomeData } from "@/backend/courses/progress.js";
import CoursesHome from "@/frontend/features/courses/CoursesHome";
import { pageTitle } from "@/frontend/site/title";

export const generateMetadata = pageTitle("nav.courses");

export default async function CoursesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const study = { bacYear: user.bacYear, free: user.free, other: user.other, filiere: user.filiere, stream: user.stream };
  const data = await getHomeData(user);
  return <CoursesHome data={data} study={study} />;
}
