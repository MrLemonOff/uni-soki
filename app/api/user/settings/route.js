import { json, readBody, unauthorized } from "@/backend/http.js";
import { getAuth, setPrefCookies } from "@/backend/auth/currentUser.js";
import { normalizePrefs } from "@/backend/auth/validation.js";
import { publicUser, updateUser } from "@/backend/auth/users.js";

export async function PATCH(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();

  const prefs = normalizePrefs(await readBody(request));
  const { user } = await updateUser(auth.user.id, (u) => ({ prefs: { ...u.prefs, ...prefs } }));
  await setPrefCookies(prefs);
  return json({ ok: true, user: publicUser(user) });
}
