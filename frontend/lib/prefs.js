
export const PREF_COOKIES = { language: "soki_lang", theme: "soki_theme", palette: "soki_palette", custom: "soki_custom", reduceMotion: "soki_motion", vision: "soki_vision" };

export function setCookie(name, value) {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${365 * 86400}; samesite=lax`;
}

export function applyPalette(palette) {
  const root = document.documentElement;
  if (palette && palette !== "soki") root.dataset.palette = palette;
  else delete root.dataset.palette;
}

export function applyTheme(theme) {
  const root = document.documentElement;
  if (theme === "light" || theme === "dark") root.dataset.theme = theme;
  else delete root.dataset.theme;
}

export function applyVision(vision) {
  const root = document.documentElement;
  if (vision && vision !== "none") root.dataset.vision = vision;
  else delete root.dataset.vision;
}

export function saveToAccount(prefs) {
  fetch("/api/user/settings", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(prefs),
  }).catch(() => {});
}
