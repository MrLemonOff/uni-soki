export const LIMITS = { text: 4000, imagesPerMessage: 2, imagesPerConversation: 10, imageBytes: 5 * 1024 * 1024, imageSide: 1568, conversations: 100, showLeftAt: 10 };

export const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];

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
      reject(new Error("type"));
    };
    img.src = url;
  });
}

export async function prepareImage(file) {
  if (!file || !IMAGE_TYPES.includes(file.type)) throw new Error("type");
  if (file.size > 40 * 1024 * 1024) throw new Error("size");
  const img = await decode(file);
  const w0 = img.width;
  const h0 = img.height;
  if (!w0 || !h0) throw new Error("type");
  let side = Math.min(LIMITS.imageSide, Math.max(w0, h0));
  for (let round = 0; round < 4; round += 1) {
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
    for (const q of [0.88, 0.78]) {
      let data = canvas.toDataURL("image/webp", q);
      if (!data.startsWith("data:image/webp")) data = canvas.toDataURL("image/jpeg", q);
      if (bytesOf(data) <= LIMITS.imageBytes) return { dataUrl: data, w, h };
    }
    side = Math.round(side * 0.75);
  }
  throw new Error("size");
}

const dayFormat = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Casablanca", year: "numeric", month: "2-digit", day: "2-digit" });

export function dayGroup(iso, now = new Date()) {
  const day = dayFormat.format(new Date(iso));
  const today = dayFormat.format(now);
  if (day >= today) return "today";
  const [y, m, d] = today.split("-").map(Number);
  const yesterday = new Date(Date.UTC(y, m - 1, d - 1)).toISOString().slice(0, 10);
  return day === yesterday ? "yesterday" : "earlier";
}

export async function readNdjson(res, onEvent) {
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });
    let cut = buffer.indexOf("\n");
    while (cut !== -1) {
      const line = buffer.slice(0, cut).trim();
      buffer = buffer.slice(cut + 1);
      if (line) {
        try {
          onEvent(JSON.parse(line));
        } catch {}
      }
      cut = buffer.indexOf("\n");
    }
    if (done) break;
  }
  const rest = buffer.trim();
  if (rest) {
    try {
      onEvent(JSON.parse(rest));
    } catch {}
  }
}

