export const LIMITS = { title: 140, body: 10000, comment: 4000, note: 500, imageBytes: 1.5 * 1024 * 1024, imageSide: 1600 };
export const SPACE = { owned: 3, title: 60, summary: 240, rules: 6, rule: 160, pinned: 3, roles: 8, roleName: 24 };
export const PERMS = ["post", "delete", "pin", "kick", "ban"];
export const ROLE_COLORS = { blue: "#4c8dff", green: "#2fb36d", red: "#e5484d", orange: "#f08a24", purple: "#8e6bf2", pink: "#e255a1", teal: "#12a8a8", yellow: "#d9a406" };
export const REASONS = ["spam", "harassment", "cheating", "wrong", "other"];
export const SORTS = ["hot", "new", "top"];
export const FILTERS = ["all", "questions", "unanswered"];

const STEPS = [
  [60, "second", 1],
  [3600, "minute", 60],
  [86400, "hour", 3600],
  [604800, "day", 86400],
  [2629800, "week", 604800],
  [31557600, "month", 2629800],
  [Infinity, "year", 31557600],
];

export function timeAgo(iso, locale) {
  const diff = (Date.parse(iso) - Date.now()) / 1000;
  for (const [limit, unit, div] of STEPS) {
    if (Math.abs(diff) < limit) {
      try {
        const value = unit === "second" ? 0 : Math.round(diff / div);
        return new Intl.RelativeTimeFormat(locale, { numeric: "auto", style: "short" }).format(value, unit);
      } catch {
        return "";
      }
    }
  }
  return "";
}

export function compact(n, locale) {
  try {
    return new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 }).format(n);
  } catch {
    return String(n);
  }
}

export function hueOf(id) {
  let h = 0;
  for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return h;
}

export function initialOf(title) {
  const ch = [...String(title).trim()].find((c) => /\p{L}|\p{N}/u.test(c));
  return (ch ?? "S").toUpperCase();
}

const bytesOf = (dataUrl) => Math.floor(((dataUrl.length - dataUrl.indexOf(",") - 1) * 3) / 4);

async function decode(file) {
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {}
  }
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("decode"));
    };
    img.src = url;
  });
}

export async function resizeImage(file) {
  if (!file || !String(file.type).startsWith("image/")) throw new Error("type");
  const img = await decode(file);
  const w0 = img.width;
  const h0 = img.height;
  if (!w0 || !h0) throw new Error("decode");
  let side = Math.min(LIMITS.imageSide, Math.max(w0, h0));
  for (let round = 0; round < 5; round++) {
    const k = side / Math.max(w0, h0);
    const w = Math.max(1, Math.round(w0 * k));
    const h = Math.max(1, Math.round(h0 * k));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, w, h);
    for (const q of [0.86, 0.76, 0.64]) {
      let data = canvas.toDataURL("image/webp", q);
      if (!data.startsWith("data:image/webp")) data = canvas.toDataURL("image/jpeg", q);
      if (bytesOf(data) <= LIMITS.imageBytes) return { dataUrl: data, w, h };
    }
    side = Math.round(side * 0.75);
  }
  throw new Error("size");
}
