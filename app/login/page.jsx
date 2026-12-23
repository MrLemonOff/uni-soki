import { redirect } from "next/navigation";
import { getCurrentUser } from "@/backend/auth/currentUser.js";
import AuthScreen from "@/frontend/features/auth/AuthScreen";

export const metadata = { title: "Soki · تسجيل الدخول" };

export default async function LoginPage({ searchParams }) {
  if (await getCurrentUser()) redirect("/");
  const { mode } = await searchParams;
  return <AuthScreen initialMode={mode === "signup" ? "signup" : "login"} />;
}
