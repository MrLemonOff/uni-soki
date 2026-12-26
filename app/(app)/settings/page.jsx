import { redirect } from "next/navigation";
import { getCurrentUser } from "@/backend/auth/currentUser.js";
import SettingsScreen from "@/frontend/features/settings/SettingsScreen";
import { pageTitle } from "@/frontend/site/title";

export const generateMetadata = pageTitle("nav.settings");

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return <SettingsScreen user={user} />;
}
