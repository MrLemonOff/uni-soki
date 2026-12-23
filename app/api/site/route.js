import { json } from "@/backend/http.js";
import { getSite, publicStatus } from "@/backend/admin/site.js";

export const dynamic = "force-dynamic";

export async function GET() {
  return json({ ok: true, ...publicStatus(await getSite()) });
}
