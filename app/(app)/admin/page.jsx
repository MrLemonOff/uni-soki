import { notFound, redirect } from "next/navigation";
import { getAuth } from "@/backend/auth/currentUser.js";
import { isAdmin } from "@/backend/admin/admins.js";
import { listUsers, overview } from "@/backend/admin/admin.js";
import AdminScreen from "@/frontend/features/admin/AdminScreen";

export const metadata = { title: "Soki · Admin" };

export default async function AdminPage() {
  const auth = await getAuth();
  if (!auth) redirect("/login");
  if (!isAdmin(auth.user)) notFound();
  const [initial, users] = await Promise.all([overview(), listUsers()]);
  return <AdminScreen initial={initial} initialUsers={users} />;
}
