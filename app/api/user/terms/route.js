import { json, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { updateUser } from "@/backend/auth/users.js";
import { currentLegalVersion } from "@/backend/admin/site.js";

export async function POST() {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  await updateUser(auth.user.id, { termsVersion: await currentLegalVersion(), termsAcceptedAt: new Date().toISOString() });
  return json({ ok: true });
}
