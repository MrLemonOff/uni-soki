import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { normalizeProfilePatch } from "@/backend/auth/validation.js";
import { publicUser, updateUser } from "@/backend/auth/users.js";

export async function PATCH(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();

  const { data, errors } = normalizeProfilePatch(await readBody(request));
  if (errors) return fail(400, errors);

  const { user, errors: taken } = await updateUser(auth.user.id, data);
  if (taken) return fail(409, taken);
  return json({ ok: true, user: publicUser(user) });
}
