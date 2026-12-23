import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { dirname, extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.MASCOT_PORT) || 3100;
const HOME = "Soki Mascot Studio.dc.html";
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".gif": "image/gif",
};

createServer(async (req, res) => {
  try {
    let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (path === "/") path = "/" + HOME;
    const file = normalize(join(ROOT, path));
    if (!file.startsWith(ROOT + sep) || file === fileURLToPath(import.meta.url)) throw new Error("forbidden");
    if (!(await stat(file)).isFile()) throw new Error("not a file");
    const body = await readFile(file);
    res.writeHead(200, {
      "Content-Type": TYPES[extname(file).toLowerCase()] ?? "application/octet-stream",
      "Cache-Control": "no-store",
    });
    res.end(body);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
  }
})
  .on("error", (err) => {
    if (err.code === "EADDRINUSE") console.log(`Soki Mascot Studio is already running: http://localhost:${PORT}`);
    else console.error("Soki Mascot Studio:", err.message);
  })
  .listen(PORT, "127.0.0.1", () => {
    console.log(`Soki Mascot Studio: http://localhost:${PORT}`);
  });
