import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { publicUser, updateUser } from "@/backend/auth/users.js";
import { SEMESTERS, isOpenFiliere } from "@/backend/auth/filieres.js";

export async function PATCH(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const filiere = String((await readBody(request)).filiere ?? "");
  if (!SEMESTERS.includes(filiere) || !isOpenFiliere("1", filiere)) return fail(400, { filiere: "filiere_required" });
  const user = await updateUser(auth.user.id, { bacYear: 1, filiere });
  return json({ ok: true, user: publicUser(user) });
}
