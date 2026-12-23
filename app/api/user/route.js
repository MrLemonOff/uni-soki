import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { clearSessionCookie, getAuth } from "@/backend/auth/currentUser.js";
import { checkPassword } from "@/backend/auth/users.js";
import { deleteAccount } from "@/backend/auth/deleteAccount.js";

export async function DELETE(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const body = await readBody(request);
  if (!(await checkPassword(auth.user, String(body.password ?? ""))))
    return fail(400, { password: "wrong_password" });

  await deleteAccount(auth.user);
  await clearSessionCookie();
  return json({ ok: true });
}
