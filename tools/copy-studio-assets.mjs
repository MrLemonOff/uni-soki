import { cpSync, copyFileSync, existsSync, mkdirSync } from "node:fs";
import path from "node:path";

const nm = "node_modules";
const out = path.join("public", "studio");

if (!existsSync(path.join(nm, "jsxgraph"))) {
  console.log("Studio packages are not installed, nothing to copy.");
  process.exit(0);
}

mkdirSync(out, { recursive: true });
copyFileSync(path.join(nm, "jsxgraph", "distrib", "jsxgraph.css"), path.join(out, "jsxgraph.css"));
if (existsSync(path.join(nm, "mathlive"))) {
  cpSync(path.join(nm, "mathlive", "fonts"), path.join(out, "mathlive", "fonts"), { recursive: true });
  copyFileSync(path.join(nm, "mathlive", "LICENSE.txt"), path.join(out, "mathlive", "LICENSE.txt"));
}
console.log(`Copied Studio assets to ${out}`);
