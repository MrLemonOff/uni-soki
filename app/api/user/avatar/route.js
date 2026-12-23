import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { publicUser, updateUser } from "@/backend/auth/users.js";
import { defaultChoice, deleteUploadFile, randomDefault, saveUpload } from "@/backend/auth/avatars.js";

async function apply(auth, avatar) {
  const old = auth.user.avatar;
  const { user } = await updateUser(auth.user.id, { avatar });
  await deleteUploadFile(old);
  return json({ ok: true, user: publicUser(user) });
}

export async function PUT(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const body = await readBody(request);

  if (body.type === "upload") {
    const { avatar, error } = await saveUpload(auth.user.id, body.dataUrl);
    if (error) return fail(400, { avatar: error });
    return apply(auth, avatar);
  }
  const choice = defaultChoice(body);
  if (!choice) return fail(400, { avatar: "avatar_type" });
  return apply(auth, choice);
}

export async function DELETE() {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  return apply(auth, randomDefault());
}
