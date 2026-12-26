import { redirect } from "next/navigation";
import { getAuth } from "@/backend/auth/currentUser.js";
import { easyList } from "@/backend/courses/easy.js";
import EasyHome from "@/frontend/features/easy/EasyHome";
import { pageTitle } from "@/frontend/site/title";

export const generateMetadata = pageTitle("nav.easy");

export default async function EasyPage() {
  if (!(await getAuth())) redirect("/login");
  return <EasyHome groups={easyList().map((g) => ({ ...g, lessons: g.lessons.map(({ id, title, name }) => ({ id, title, name })) }))} />;
}
