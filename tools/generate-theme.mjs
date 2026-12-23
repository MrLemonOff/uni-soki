import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import * as m from "@material/material-color-utilities";

const SEED = process.argv[2] || "#2d5f7f";
const ACCENT = "#d4af37";
const SUCCESS = "#58cc02";
const NEUTRAL_CHROMA = { light: 7, dark: 16 };

const roles = [
  "primary", "onPrimary", "primaryContainer", "onPrimaryContainer",
  "secondary", "onSecondary", "secondaryContainer", "onSecondaryContainer",
  "tertiary", "onTertiary", "tertiaryContainer", "onTertiaryContainer",
  "error", "onError", "errorContainer", "onErrorContainer",
  "background", "onBackground", "surface", "onSurface",
  "surfaceVariant", "onSurfaceVariant", "surfaceDim", "surfaceBright",
  "surfaceContainerLowest", "surfaceContainerLow", "surfaceContainer",
  "surfaceContainerHigh", "surfaceContainerHighest",
  "outline", "outlineVariant", "inverseSurface", "inverseOnSurface",
  "inversePrimary", "scrim", "shadow",
];

const kebab = (s) => s.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
const seed = m.Hct.fromInt(m.argbFromHex(SEED));
const accent = m.Hct.fromInt(m.argbFromHex(ACCENT));
const success = m.TonalPalette.fromInt(m.argbFromHex(SUCCESS));

function scheme(isDark) {
  const nc = isDark ? NEUTRAL_CHROMA.dark : NEUTRAL_CHROMA.light;
  return new m.DynamicScheme({
    sourceColorArgb: seed.toInt(),
    variant: new m.SchemeTonalSpot(seed, isDark, 0).variant,
    contrastLevel: 0,
    isDark,
    primaryPalette: m.TonalPalette.fromHueAndChroma(seed.hue, Math.max(48, seed.chroma)),
    secondaryPalette: m.TonalPalette.fromHueAndChroma(seed.hue, 18),
    tertiaryPalette: m.TonalPalette.fromHueAndChroma(accent.hue, Math.max(40, accent.chroma)),
    neutralPalette: m.TonalPalette.fromHueAndChroma(seed.hue, nc),
    neutralVariantPalette: m.TonalPalette.fromHueAndChroma(seed.hue, nc + 6),
  });
}

function block(isDark, indent = "  ") {
  const s = scheme(isDark);
  const lines = roles.map(
    (r) => `--md-sys-color-${kebab(r)}: ${m.hexFromArgb(m.MaterialDynamicColors[r].getArgb(s))};`
  );
  const t = isDark ? { c: 78, on: 15, lip: 55, cont: 30, onCont: 90 } : { c: 62, on: 100, lip: 48, cont: 90, onCont: 20 };
  lines.push(
    `--app-success: ${m.hexFromArgb(success.tone(t.c))};`,
    `--app-on-success: ${m.hexFromArgb(success.tone(t.on))};`,
    `--app-success-lip: ${m.hexFromArgb(success.tone(t.lip))};`,
    `--app-success-container: ${m.hexFromArgb(success.tone(t.cont))};`,
    `--app-on-success-container: ${m.hexFromArgb(success.tone(t.onCont))};`
  );
  return lines.map((l) => indent + l).join("\n");
}

const css = `:root,
:root[data-theme="light"] {
  color-scheme: light;
${block(false)}
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    color-scheme: dark;
${block(true, "    ")}
  }
}

:root[data-theme="dark"] {
  color-scheme: dark;
${block(true)}
}
`;

const out = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "frontend", "styles", "tokens.css");
writeFileSync(out, css);
console.log(`Theme written to ${out} (seed ${SEED})`);
