import { redirect } from "next/navigation";
import { getAuth } from "@/backend/auth/currentUser.js";
import ArenaFrame from "@/frontend/features/arena/ArenaFrame";

export const metadata = { title: "Soki · Arena" };

export default async function ArenaPage({ searchParams }) {
  const auth = await getAuth();
  if (!auth) redirect("/login");
  const { code } = await searchParams;
  const raw = Array.isArray(code) ? code[0] : code;
  const pin = typeof raw === "string" ? raw.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8) : "";
  return <ArenaFrame code={pin} />;
}
