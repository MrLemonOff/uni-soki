import { json, fail, readBody } from "@/backend/http.js";
import { getAdmin } from "@/backend/admin/guard.js";
import { editUser, userAction, userDetail } from "@/backend/admin/admin.js";

export async function GET(_request, { params }) {
  if (!(await getAdmin())) return fail(404);
  const user = await userDetail((await params).id);
  return user ? json({ ok: true, user }) : fail(404);
}

export async function PATCH(request, { params }) {
  const admin = await getAdmin();
  if (!admin) return fail(404);
  const res = await editUser(admin, (await params).id, await readBody(request));
  return res.ok ? json(res) : fail(res.status, res.errors);
}

export async function POST(request, { params }) {
  const admin = await getAdmin();
  if (!admin) return fail(404);
  const body = await readBody(request);
  const res = await userAction(admin, (await params).id, String(body.action ?? ""));
  return res.ok ? json(res) : fail(res.status, res.errors);
}
