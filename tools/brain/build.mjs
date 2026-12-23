import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = path.join(ROOT, "brain");
const DIRS = ["app", "backend", "frontend", "tools"];
const CONTENT = ["backend/courses/content/", "frontend/features/courses/decks/", "frontend/i18n/dictionaries/", "frontend/legal/content/"];
const ALIAS = { boards: "whiteboard", invite: "whiteboard", ai: "soki-ai", sokiai: "soki-ai", user: "account", users: "account", profile: "account", settings: "account", u: "account", avatars: "account", login: "auth", db: "core", lib: "core", activity: "core", "http.js": "core", "config.js": "core", motion: "components", mascot: "components", brain: "tools" };

const walk = (dir, out = []) => {
  for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) {
      if (!["node_modules", ".next", "assets", "__pycache__"].includes(e.name)) walk(rel, out);
    } else if (/\.(js|jsx|mjs)$/.test(e.name)) out.push(rel);
  }
  return out;
};

const areaOf = (file) => {
  const p = file.split("/");
  let a = "site";
  if (p[0] === "app" && p[1] === "api") a = p[2];
  else if (p[0] === "app" && p[1] === "(app)") a = p.length > 3 ? p[2] : "site";
  else if (p[0] === "backend") a = p[1];
  else if (p[0] === "frontend" && p[1] === "features") a = p[2];
  else if (p[0] === "frontend") a = p[1];
  else if (p[0] === "tools") a = "tools";
  a = String(a).replace(/[()[\]]/g, "");
  return ALIAS[a] ?? a.replace(/\.(js|jsx)$/, "");
};

const all = DIRS.filter((d) => fs.existsSync(path.join(ROOT, d))).flatMap((d) => walk(d));
const code = all.filter((f) => !CONTENT.some((c) => f.startsWith(c)));
const known = new Set(all);

const resolve = (from, spec) => {
  let base = null;
  if (spec.startsWith("@/")) base = spec.slice(2);
  else if (spec.startsWith(".")) base = path.posix.join(path.posix.dirname(from), spec);
  if (!base) return null;
  return ["", ".js", ".jsx", ".mjs", "/index.js", "/index.jsx"].map((x) => base + x).find((x) => known.has(x)) ?? null;
};

const routes = code
  .filter((f) => f.startsWith("app/api/") && f.endsWith("/route.js"))
  .map((f) => {
    const url = "/" + f.slice(4, -"/route.js".length);
    return { f, url, re: new RegExp("^" + url.replace(/\[[^\]]+\]/g, "[^/]+") + "$") };
  });

const nodes = code.map((f) => {
  const src = fs.readFileSync(path.join(ROOT, f), "utf8");
  const lines = src.split("\n");
  const exports = [];
  lines.forEach((l, i) => {
    const m = l.match(/^export\s+(?:default\s+)?(?:async\s+)?(?:function\*?|const|let|class)\s+(\w+)/) || l.match(/^export\s+default\s+(\w+);/);
    if (m) exports.push([m[1], i + 1]);
  });
  const imports = [...new Set([...src.matchAll(/(?:from\s+|import\s*\(\s*|^import\s+)["']([^"']+)["']/gm)].map((m) => resolve(f, m[1])).filter(Boolean))];
  const consts = Object.fromEntries([...src.matchAll(/const\s+([A-Z_]+)\s*=\s*"([A-Za-z]+)"/g)].map((m) => [m[1], m[2]]));
  const data = [...new Set([...src.matchAll(/(?:readAll|mutate)\(\s*(?:"([A-Za-z]+)"|([A-Z_]+))/g)].map((m) => m[1] ?? consts[m[2]]).filter(Boolean))];
  const api = [...new Set([...src.matchAll(/["'`](\/api\/[^"'`?\s]*)/g)].map((m) => m[1].replace(/\$\{[^}]*\}/g, "x").replace(/\/$/, "")))];
  const calls = [...new Set(api.map((u) => routes.find((r) => r.re.test(u))?.f).filter((x) => x && x !== f))];
  const route = routes.find((r) => r.f === f)?.url ?? null;
  const methods = route ? exports.map((e) => e[0]).filter((n) => /^(GET|POST|PUT|PATCH|DELETE)$/.test(n)) : [];
  return { f, area: areaOf(f), lines: lines.length, exports, imports, calls, data, route, methods };
});

const byFile = new Map(nodes.map((n) => [n.f, n]));
for (const n of nodes) n.usedBy = [];
for (const n of nodes) for (const t of [...n.imports, ...n.calls]) byFile.get(t)?.usedBy.push(n.f);
const edges = nodes.flatMap((n) => [...n.imports, ...n.calls].filter((t) => byFile.has(t)).map((t) => [n.f, t]));

const areas = new Map();
for (const n of nodes) areas.set(n.area, [...(areas.get(n.area) ?? []), n]);

fs.rmSync(path.join(OUT, "map"), { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, "map"), { recursive: true });
fs.writeFileSync(path.join(OUT, "graph.json"), JSON.stringify({ nodes, edges }));

const name = (f) => f.split("/").pop();
const rank = (a, b) => b.usedBy.length - a.usedBy.length;

for (const [area, list] of areas) {
  const rows = [...list].sort((a, b) => a.f.localeCompare(b.f)).map((n) => {
    const bits = [];
    if (n.route) bits.push(`${n.methods.join("/")} ${n.route}`);
    else if (n.exports.length) bits.push(n.exports.slice(0, 8).map(([e, l]) => `${e}:${l}`).join(" ") + (n.exports.length > 8 ? ` +${n.exports.length - 8}` : ""));
    if (n.data.length) bits.push(`data: ${n.data.join(",")}`);
    return `- \`${n.f}\` (${n.lines}) ${bits.join(" | ")}`;
  });
  const out = [...new Set(list.flatMap((n) => [...n.imports, ...n.calls]).map((t) => byFile.get(t)?.area).filter((a) => a && a !== area))].sort();
  fs.writeFileSync(path.join(OUT, "map", `${area}.md`), `# ${area}\n\nUses: ${out.join(", ") || "nothing"}\n\n${rows.join("\n")}\n`);
}

const index = [...areas]
  .sort((a, b) => a[0].localeCompare(b[0]))
  .map(([a, l]) => `| [${a}](map/${a}.md) | ${l.length} | ${[...l].sort(rank).slice(0, 3).map((n) => name(n.f)).join(", ")} |`);
const hubs = [...nodes].sort(rank).slice(0, 12).map((n) => `- \`${n.f}\` used by ${n.usedBy.length}`);
fs.writeFileSync(
  path.join(OUT, "INDEX.md"),
  `# Soki brain: index

Generated by \`node tools/brain/build.mjs\`. Do not edit by hand (edit \`NOTES.md\` instead).

Find things: \`node tools/brain/ask.mjs <word>\`. Open ONE area file below only if that is not enough.

| Area | Files | Main files |
|---|---|---|
${index.join("\n")}

## Hubs (change with care)

${hubs.join("\n")}

## Big content files (never read whole, search them)

${CONTENT.map((c) => `- \`${c}\` (${all.filter((f) => f.startsWith(c)).length} files)`).join("\n")}
`
);

const names = [...areas.keys()].sort();
const idx = new Map(nodes.map((n, i) => [n.f, i]));
const payload = JSON.stringify({ areas: names, n: nodes.map((n) => [n.f, names.indexOf(n.area), n.usedBy.length + n.imports.length]), e: edges.map(([a, b]) => [idx.get(a), idx.get(b)]) });
const page = fs.readFileSync(path.join(ROOT, "tools/brain/graph.template.html"), "utf8");
fs.writeFileSync(path.join(OUT, "graph.html"), page.replace("__DATA__", () => payload));
console.log(`brain: ${nodes.length} files, ${edges.length} links, ${areas.size} areas`);
