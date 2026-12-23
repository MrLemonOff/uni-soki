export const IMAGE_FILE = /^[a-f0-9-]{36}-[a-f0-9]{12}\.(png|jpg|webp)$/;
export const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
export const ICON_SUBJECTS = ["maths", "physics", "svt", "philosophy", "english", "arabic", "french", "history", "engineering", "economics", "accounting", "management", "islamic", "plant"];

export function youtubeId(input) {
  const raw = String(input ?? "").trim();
  if (VIDEO_ID.test(raw)) return raw;
  try {
    const u = new URL(raw);
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    const host = u.hostname.replace(/^www\.|^m\./, "");
    if (host === "youtu.be") return VIDEO_ID.test(u.pathname.slice(1, 12)) ? u.pathname.slice(1, 12) : null;
    if (host === "youtube.com" || host === "youtube-nocookie.com" || host === "music.youtube.com") {
      const v = u.searchParams.get("v");
      if (v && VIDEO_ID.test(v)) return v;
      const m = u.pathname.match(/^\/(?:embed|shorts|live|v)\/([A-Za-z0-9_-]{11})/);
      if (m) return m[1];
    }
  } catch {}
  return null;
}

export const imageUrl = (file) => (IMAGE_FILE.test(file ?? "") ? `/api/studio/images/${file}` : null);

export function iconUrl(icon) {
  if (!icon) return null;
  if (icon.startsWith("subject:")) return ICON_SUBJECTS.includes(icon.slice(8)) ? `/subjects/${icon.slice(8)}.png?v=3` : null;
  return imageUrl(icon);
}
