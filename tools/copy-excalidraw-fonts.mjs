import { cpSync, existsSync, rmSync } from "node:fs";
import path from "node:path";

const from = path.join("node_modules", "@excalidraw", "excalidraw", "dist", "prod", "fonts");
const to = path.join("public", "excalidraw", "fonts");

if (!existsSync(from)) {
  console.log("Excalidraw is not installed, nothing to copy.");
  process.exit(0);
}
rmSync(to, { recursive: true, force: true });
cpSync(from, to, { recursive: true });
console.log(`Copied Excalidraw fonts to ${to}`);
