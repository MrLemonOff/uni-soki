import { json, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { cardFor } from "@/backend/embeds/embeds.js";

const hits = (globalThis.__sokiEmbedRate ??= new Map());

export async function GET(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const now = Date.now();
  const recent = (hits.get(auth.user.id) ?? []).filter((t) => now - t < 60_000);
  if (recent.length > 120) return json({ ok: false, message: "rate" }, 429);
  hits.set(auth.user.id, [...recent, now]);
  const url = new URL(request.url).searchParams.get("url");
  const host = request.headers.get("x-forwarded-host")?.split(",")[0].trim() || request.headers.get("host");
  return json({ ok: true, card: await cardFor(auth.user, url, host).catch(() => null) });
}
