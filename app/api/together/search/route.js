import { json, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { videoId, youtubeInfo } from "@/backend/embeds/embeds.js";
import { canSearchVideos, searchVideos, searchWeb } from "@/backend/together/extras.js";

const hits = (globalThis.__sokiSearchRate ??= new Map());

export async function GET(request) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const params = new URL(request.url).searchParams;
  const q = String(params.get("q") ?? "").trim();
  if (!q) return json({ ok: true, items: [], off: params.get("kind") === "video" && !canSearchVideos() });
  const now = Date.now();
  const recent = (hits.get(auth.user.id) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= 20) return json({ ok: false, message: "rate" }, 429);
  hits.set(auth.user.id, [...recent, now]);
  if (params.get("kind") === "video") {
    const id = videoId(q);
    if (id) {
      const info = await youtubeInfo(id);
      return json({ ok: true, items: [{ video: id, title: info.title, by: info.site.replace("YouTube · ", ""), image: `https://i.ytimg.com/vi/${id}/mqdefault.jpg` }] });
    }
    return json({ ok: true, ...(await searchVideos(q)) });
  }
  return json({ ok: true, ...(await searchWeb(q, params.get("lang"))) });
}
