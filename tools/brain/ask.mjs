import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const { nodes } = JSON.parse(fs.readFileSync(path.join(ROOT, "brain/graph.json"), "utf8"));
const words = process.argv.slice(2).map((w) => w.toLowerCase());

if (!words.length) {
  console.log("usage: node tools/brain/ask.mjs <word> [word]   (file name, function, area, /api/ path or data file)");
  process.exit(1);
}

const score = (n) =>
  words.reduce((sum, w) => {
    const base = n.f.split("/").pop().toLowerCase().replace(/\.\w+$/, "");
    let s = 0;
    if (base === w) s += 10;
    if (n.exports.some(([e]) => e.toLowerCase() === w)) s += 10;
    if (n.route?.toLowerCase().includes(w)) s += 5;
    if (n.f.toLowerCase().includes(w)) s += 3;
    if (n.exports.some(([e]) => e.toLowerCase().includes(w))) s += 3;
    if (n.data.some((d) => d.toLowerCase().includes(w))) s += 3;
    if (n.area === w) s += 2;
    return sum + s;
  }, 0);

const hits = nodes
  .map((n) => [score(n), n])
  .filter(([s]) => s > 0)
  .sort((a, b) => b[0] - a[0] || b[1].usedBy.length - a[1].usedBy.length);

if (!hits.length) {
  console.log("no match: use Grep with a precise pattern");
  process.exit(0);
}

const short = (list, max = 6) => list.slice(0, max).join(", ") + (list.length > max ? ` +${list.length - max}` : "");

for (const [, n] of hits.slice(0, 5)) {
  console.log(`\n${n.f}  (${n.lines} lines, area ${n.area})`);
  if (n.route) console.log(`  route: ${n.methods.join("/")} ${n.route}`);
  if (n.exports.length) console.log(`  exports: ${n.exports.map(([e, l]) => `${e}:${l}`).slice(0, 20).join(" ")}`);
  if (n.imports.length) console.log(`  imports: ${short(n.imports)}`);
  if (n.calls.length) console.log(`  calls: ${short(n.calls)}`);
  if (n.usedBy.length) console.log(`  used by: ${short(n.usedBy)}`);
  if (n.data.length) console.log(`  data: ${n.data.join(", ")}`);
}
if (hits.length > 5) console.log(`\nalso: ${short(hits.slice(5).map(([, n]) => n.f), 10)}`);
