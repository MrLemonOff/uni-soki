import { redirect } from "next/navigation";
import { getCurrentUser } from "@/backend/auth/currentUser.js";
import { getScreenDetail } from "@/backend/activity/screenTime.js";
import ScreenTime from "@/frontend/features/profile/ScreenTime";

export const metadata = { title: "Soki · Screen time" };

export default async function ScreenTimePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return <ScreenTime data={await getScreenDetail(user.id)} />;
}
