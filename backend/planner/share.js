const COLORS = new Set(["blue", "green", "orange", "red", "purple", "pink", "teal", "yellow"]);
const REPEATS = ["none", "weekly", "monthly", "yearly"];

export function readCountdown(token) {
  const raw = String(token ?? "");
  if (!/^[A-Za-z0-9_-]{8,900}$/.test(raw)) return null;
  try {
    const [title, target, color, icon, repeat] = JSON.parse(Buffer.from(raw, "base64url").toString("utf8"));
    const at = Date.parse(target);
    if (!Number.isFinite(at)) return null;
    return { title: String(title ?? "").replace(/\s+/g, " ").trim().slice(0, 80) || "-", target: new Date(at).toISOString(), color: COLORS.has(color) ? color : "blue", icon: /^[a-z]{2,12}$/.test(icon) ? icon : "hourglass", repeat: REPEATS.includes(repeat) ? repeat : "none" };
  } catch {
    return null;
  }
}
