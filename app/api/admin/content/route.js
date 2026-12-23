import { json, fail, readBody } from "@/backend/http.js";
import { getAdmin } from "@/backend/admin/guard.js";
import { listContent, removeContent } from "@/backend/admin/admin.js";

export async function GET(request) {
  if (!(await getAdmin())) return fail(404);
  const items = await listContent(new URL(request.url).searchParams.get("type") ?? "");
  return items ? json({ ok: true, items }) : fail(400);
}

export async function DELETE(request) {
  const admin = await getAdmin();
  if (!admin) return fail(404);
  const body = await readBody(request);
  const res = await removeContent(admin, String(body.type ?? ""), String(body.id ?? ""));
  return res.ok ? json(res) : fail(res.status);
}
