import { redirect } from "next/navigation";
import { getCurrentUser } from "@/backend/auth/currentUser.js";
import AuthScreen from "@/frontend/features/auth/AuthScreen";
import { pageTitle } from "@/frontend/site/title";

export const generateMetadata = pageTitle("login.submit");

export default async function LoginPage({ searchParams }) {
  if (await getCurrentUser()) redirect("/");
  const { mode } = await searchParams;
  return <AuthScreen initialMode={mode === "signup" ? "signup" : "login"} />;
}
