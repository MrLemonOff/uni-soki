export const LANGUAGES = [
  { code: "ar", name: "العربية", dir: "rtl", flag: "ma", locale: "ar-MA" },
  { code: "fr", name: "Français", dir: "ltr", flag: "fr", locale: "fr-FR" },
  { code: "en", name: "English", dir: "ltr", flag: "gb", locale: "en-GB" },
];

export const DEFAULT_LANGUAGE = "ar";

export const getLanguage = (code) => LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];
