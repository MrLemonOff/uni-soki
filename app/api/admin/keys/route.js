import { json, fail, readBody } from "@/backend/http.js";
import { getAdmin } from "@/backend/admin/guard.js";
import { logAction } from "@/backend/admin/site.js";
import { createKeys, listKeys, removeKey } from "@/backend/auth/signupKeys.js";

export async function GET() {
  if (!(await getAdmin())) return fail(404);
  return json({ ok: true, keys: await listKeys() });
}

export async function POST(request) {
  const admin = await getAdmin();
  if (!admin) return fail(404);
  const made = await createKeys(Number((await readBody(request)).count), admin.username);
  await logAction(admin, "keys.create", "", String(made.length));
  return json({ ok: true, keys: await listKeys() });
}

export async function DELETE(request) {
  const admin = await getAdmin();
  if (!admin) return fail(404);
  if (!(await removeKey(String((await readBody(request)).id ?? "")))) return fail(404);
  await logAction(admin, "keys.delete", "", "");
  return json({ ok: true, keys: await listKeys() });
}
