import { json, fail } from "@/backend/http.js";
import { getAdmin } from "@/backend/admin/guard.js";
import { listUsers } from "@/backend/admin/admin.js";

export async function GET(request) {
  if (!(await getAdmin())) return fail(404);
  const params = new URL(request.url).searchParams;
  return json({ ok: true, ...(await listUsers(params.get("q") ?? "", params.get("page"), params.get("filter") ?? "all")) });
}

