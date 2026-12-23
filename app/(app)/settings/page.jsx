import { redirect } from "next/navigation";
import { getCurrentUser } from "@/backend/auth/currentUser.js";
import SettingsScreen from "@/frontend/features/settings/SettingsScreen";

export const metadata = { title: "Soki · Settings" };

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return <SettingsScreen user={user} />;
}
