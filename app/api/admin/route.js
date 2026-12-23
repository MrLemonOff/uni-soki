import { json, fail, readBody } from "@/backend/http.js";
import { getAdmin } from "@/backend/admin/guard.js";
import { overview } from "@/backend/admin/admin.js";
import { logAction, saveSection } from "@/backend/admin/site.js";

export async function GET() {
  if (!(await getAdmin())) return fail(404);
  return json({ ok: true, ...(await overview()) });
}

export async function PATCH(request) {
  const admin = await getAdmin();
  if (!admin) return fail(404);
  const body = await readBody(request);
  const section = String(body.section ?? "");
  const res = await saveSection(section, body.values ?? {});
  if (!res.ok) return fail(res.status ?? 400, res.errors);
  if (res.changed.length) await logAction(admin, `settings.${section}`, "", `${res.changed.join(", ")}${res.bumped ? " (legal version bumped)" : ""}`);
  return json({ ok: true, ...(await overview()), changed: res.changed, bumped: res.bumped });
}

