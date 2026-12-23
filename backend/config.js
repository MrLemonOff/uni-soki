
export const SECURE_COOKIES = process.env.NODE_ENV === "production";
export const SESSION_COOKIE = SECURE_COOKIES ? "__Host-sokiuni_session" : "sokiuni_session";
export const SESSION_DAYS = 30;


export const LANGUAGES = ["ar", "fr", "en"];
export const THEMES = ["system", "light", "dark"];
export const PALETTES = ["soki", "mint", "forest", "citrus", "sunset", "crimson", "rose", "lavender", "midnight", "sand", "graphite", "custom"];
export const PREF_COOKIES = { language: "soki_lang", theme: "soki_theme", palette: "soki_palette", custom: "soki_custom", reduceMotion: "soki_motion", vision: "soki_vision" };
export const DEFAULT_PREFS = { language: "ar", theme: "dark", palette: "graphite", reduceMotion: false, vision: "none" };
export const VISION_MODES = ["none", "inverted", "protanopia", "deuteranopia", "tritanopia", "contrast"];

export const DEFAULT_PICTURE_COUNT = 14;
export const MAX_AVATAR_BYTES = 1.5 * 1024 * 1024;
export const BIO_MAX = 160;

export const TERMS_VERSION = "2026-12-23T18:00:00.000Z";

export const MAX_FAILED_LOGINS = 8;
export const LOCK_MINUTES = 10;

export const siteOrigin = (request) => (process.env.SITE_URL || new URL(request.url).origin).replace(/\/+$/, "");
