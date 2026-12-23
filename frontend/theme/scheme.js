import * as m from "@material/material-color-utilities";

const ROLES = [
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

const SUCCESS = m.TonalPalette.fromInt(m.argbFromHex("#58cc02"));
const kebab = (s) => s.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());

export function scheme(theme, isDark) {
  const seed = m.Hct.fromInt(m.argbFromHex(theme.seed));
  const accent = m.Hct.fromInt(m.argbFromHex(theme.accent));
  const nc = theme.neutral[isDark ? 1 : 0];
  return new m.DynamicScheme({
    sourceColorArgb: seed.toInt(),
    variant: new m.SchemeTonalSpot(seed, isDark, 0).variant,
    contrastLevel: 0,
    isDark,
    primaryPalette: m.TonalPalette.fromHueAndChroma(seed.hue, theme.primaryChroma ?? Math.max(48, seed.chroma)),
    secondaryPalette: m.TonalPalette.fromHueAndChroma(seed.hue, theme.primaryChroma ? 8 : 18),
    tertiaryPalette: m.TonalPalette.fromHueAndChroma(accent.hue, theme.accentChroma ?? Math.max(40, accent.chroma)),
    neutralPalette: m.TonalPalette.fromHueAndChroma(seed.hue, nc),
    neutralVariantPalette: m.TonalPalette.fromHueAndChroma(seed.hue, nc + 6),
  });
}

export const roleColor = (s, role) => m.hexFromArgb(m.MaterialDynamicColors[role].getArgb(s));

function vars(theme, isDark) {
  const s = scheme(theme, isDark);
  const t = isDark ? { c: 78, on: 15, lip: 55, cont: 30, onCont: 90 } : { c: 62, on: 100, lip: 48, cont: 90, onCont: 20 };
  return [
    ...ROLES.map((r) => `--md-sys-color-${kebab(r)}: ${roleColor(s, r)};`),
    `--app-success: ${m.hexFromArgb(SUCCESS.tone(t.c))};`,
    `--app-on-success: ${m.hexFromArgb(SUCCESS.tone(t.on))};`,
    `--app-success-lip: ${m.hexFromArgb(SUCCESS.tone(t.lip))};`,
    `--app-success-container: ${m.hexFromArgb(SUCCESS.tone(t.cont))};`,
    `--app-on-success-container: ${m.hexFromArgb(SUCCESS.tone(t.onCont))};`,
  ];
}

export function paletteCss(selector, theme, extra = []) {
  const block = (isDark, indent) => [...vars(theme, isDark), ...(typeof extra === "function" ? extra(isDark) : extra)].map((l) => indent + l).join("\n");
  return `${selector},
${selector}[data-theme="light"] {
  color-scheme: light;
${block(false, "  ")}
}
@media (prefers-color-scheme: dark) {
  ${selector}:not([data-theme="light"]) {
    color-scheme: dark;
${block(true, "    ")}
  }
}
${selector}[data-theme="dark"] {
  color-scheme: dark;
${block(true, "  ")}
}
`;
}

export function swatch(theme, isDark) {
  const s = scheme(theme, isDark);
  return { primary: roleColor(s, "primary"), tertiary: roleColor(s, "tertiary"), surface: roleColor(s, "surfaceContainerHigh") };
}

export const DEFAULT_CUSTOM = { a: "7b61ff", b: "00c6ff", c: "", angle: 135, mix: 70 };

const HEX = /^[0-9a-f]{6}$/;

export function parseCustom(value) {
  const [a, b, angle, mix, c] = String(value ?? "").split("-");
  const deg = Number(angle);
  if (!HEX.test(a) || !HEX.test(b) || !Number.isInteger(deg) || deg < 0 || deg >= 360) return null;
  const m = mix === undefined || mix === "" ? DEFAULT_CUSTOM.mix : Number(mix);
  return { a, b, c: HEX.test(c) ? c : "", angle: deg, mix: Number.isInteger(m) && m >= 20 && m <= 100 ? m : DEFAULT_CUSTOM.mix };
}

export const customToCookie = (c) => `${c.a}-${c.b}-${c.angle}-${c.mix ?? DEFAULT_CUSTOM.mix}${c.c ? `-${c.c}` : ""}`;

export const customStops = (c) => [c.a, ...(c.c ? [c.c] : []), c.b];

export const customGradient = (c) => `linear-gradient(${c.angle}deg, ${customStops(c).map((h) => `#${h}`).join(", ")})`;

export function customCss(c) {
  const mix = c.mix ?? DEFAULT_CUSTOM.mix;
  const theme = { seed: `#${c.a}`, accent: `#${c.c || c.b}`, neutral: [10, 14] };
  return paletteCss(':root[data-palette="custom"]', theme, (isDark) => {
    const s = scheme(theme, isDark);
    const pct = Math.round(mix * (isDark ? 0.72 : 0.88));
    const stops = customStops(c).map((h) => `color-mix(in srgb, #${h} ${pct}%, var(--md-sys-color-surface))`);
    const glass = ["surfaceContainerLowest", "surfaceContainerLow", "surfaceContainer"].map((r) => `--md-sys-color-${kebab(r)}: ${roleColor(s, r)}d1;`);
    return [`--grad-bg: linear-gradient(${c.angle}deg, ${stops.join(", ")});`, `--grad-angle: ${c.angle}deg;`, ...glass];
  });
}