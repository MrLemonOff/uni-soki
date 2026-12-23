import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { validatePassword } from "@/backend/auth/validation.js";
import { checkPassword, setPassword } from "@/backend/auth/users.js";
import { deleteUserSessions } from "@/backend/auth/sessions.js";

export async function POST(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const body = await readBody(request);
  const newPassword = String(body.newPassword ?? "");

  if (!(await checkPassword(auth.user, String(body.currentPassword ?? ""))))
    return fail(400, { currentPassword: "wrong_password" });
  const bad = validatePassword(newPassword);
  if (bad) return fail(400, { newPassword: bad });

  await setPassword(auth.user.id, newPassword);
  await deleteUserSessions(auth.user.id, { exceptToken: auth.token });
  return json({ ok: true });
}
