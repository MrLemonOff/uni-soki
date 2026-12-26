import { redirect } from "next/navigation";
import { getAuth } from "@/backend/auth/currentUser.js";
import ArenaFrame from "@/frontend/features/arena/ArenaFrame";
import { pageTitle } from "@/frontend/site/title";

export const generateMetadata = pageTitle("quiz.live.title");

export default async function ArenaLivePage({ searchParams }) {
  const auth = await getAuth();
  if (!auth) redirect("/login");
  const { code, host } = await searchParams;
  const pin = String((Array.isArray(code) ? code[0] : code) ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
  return <ArenaFrame code={pin} host={host === "1"} />;
}
