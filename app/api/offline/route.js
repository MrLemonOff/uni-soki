import { fail, json, unauthorized } from "@/backend/http.js";
import { getCurrentUser } from "@/backend/auth/currentUser.js";
import { appVersion, offlineCatalog, offlineItem } from "@/backend/offline/offline.js";

export async function GET(request) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  const params = new URL(request.url).searchParams;
  if (params.has("version")) return json({ ok: true, version: await appVersion(), user: user.username });
  const id = params.get("item");
  if (!id) return json({ ok: true, ...(await offlineCatalog(user)) });
  const [kind, a, b] = id.split("/");
  const item = await offlineItem(user, kind, a, b);
  if (!item) return fail(404, null, "notFound");
  return json({ ok: true, item });
}
