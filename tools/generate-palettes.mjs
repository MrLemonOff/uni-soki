import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { paletteCss, swatch } from "../frontend/theme/scheme.js";

const THEMES = [
  { key: "soki", seed: "#2d5f7f", accent: "#d4af37", neutral: [7, 16] },
  { key: "mint", seed: "#1f9d8b", accent: "#e9b949", neutral: [6, 10] },
  { key: "forest", seed: "#2f6b4a", accent: "#c9935b", neutral: [6, 10] },
  { key: "citrus", seed: "#d9a400", accent: "#2a9d8f", neutral: [5, 8] },
  { key: "sunset", seed: "#e2603b", accent: "#f2b134", neutral: [6, 10] },
  { key: "crimson", seed: "#c1121f", accent: "#f4a261", neutral: [5, 9] },
  { key: "rose", seed: "#d6336c", accent: "#9b6bff", neutral: [6, 10] },
  { key: "lavender", seed: "#7b61ff", accent: "#ff8fab", neutral: [7, 12] },
  { key: "midnight", seed: "#3d3dbd", accent: "#5ad1e6", neutral: [8, 18] },
  { key: "sand", seed: "#a0703f", accent: "#5f8d4e", neutral: [8, 10] },
  { key: "graphite", seed: "#5f6b73", accent: "#8a96a0", neutral: [2, 4], primaryChroma: 10, accentChroma: 12 },
];

const css = THEMES.filter((t) => t.key !== "soki")
  .map((t) => paletteCss(`:root[data-palette="${t.key}"]`, t))
  .join("\n");

const list = THEMES.map((t) => ({ key: t.key, light: swatch(t, false), dark: swatch(t, true) }));
const js = `export const PALETTES = ${JSON.stringify(list, null, 2)};

export const DEFAULT_PALETTE = "graphite";
export const isPalette = (key) => key === "custom" || PALETTES.some((p) => p.key === key);
`;

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
writeFileSync(path.join(root, "frontend", "styles", "palettes.css"), css);
mkdirSync(path.join(root, "frontend", "theme"), { recursive: true });
writeFileSync(path.join(root, "frontend", "theme", "palettes.js"), js);
console.log(`${THEMES.length} themes written`);
