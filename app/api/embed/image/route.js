import { getAuth } from "@/backend/auth/currentUser.js";
import { signed } from "@/backend/embeds/embeds.js";
import { fetchSafe } from "@/backend/embeds/fetchSafe.js";

const TYPES = new Set(["image/png", "image/jpeg", "image/webp", "image/gif", "image/avif"]);
const MAX = 4_000_000;

export async function GET(request) {
  if (!(await getAuth())) return new Response(null, { status: 401 });
  const q = new URL(request.url).searchParams;
  const url = q.get("u") ?? "";
  if (!signed(url, q.get("s"))) return new Response(null, { status: 403 });
  const res = await fetchSafe(url, { max: MAX, accept: "image/*", timeout: 8000 }).catch(() => null);
  const type = String(res?.headers["content-type"] ?? "").split(";")[0].trim();
  if (res?.status !== 200 || res.cut || !TYPES.has(type)) return new Response(null, { status: 404 });
  return new Response(res.body, { headers: { "Content-Type": type, "Cache-Control": "private, max-age=86400", "Content-Security-Policy": "default-src 'none'", "X-Content-Type-Options": "nosniff" } });
}
