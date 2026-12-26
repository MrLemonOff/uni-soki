export const LIMITS = { title: 140, body: 10000, comment: 4000, note: 500, imageBytes: 1.5 * 1024 * 1024, imageSide: 1600 };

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
