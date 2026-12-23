import { json, fail } from "@/backend/http.js";
import { getAdmin } from "@/backend/admin/guard.js";
import { readLog } from "@/backend/admin/site.js";

export async function GET() {
  if (!(await getAdmin())) return fail(404);
  return json({ ok: true, log: await readLog(500) });
}
