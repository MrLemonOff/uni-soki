import i18n, { type Resource, type ResourceKey } from "i18next"
import { initReactI18next } from "react-i18next"

const modules = import.meta.glob("./locales/*/*.json", { eager: true })

const resources = Object.entries(modules).reduce<Resource>(
  (acc, [path, mod]) => {
    const match = /\.\/locales\/(\w+)\/(\w+)\.json$/u.exec(path)

    if (!match) {
      return acc
    }

    const [, lang, ns] = match
    acc[lang] ??= {}
    acc[lang][ns] = (mod as { default: ResourceKey }).default

    return acc
  },
  {},
)

const detect = () => {
  try {
    const lang = (
      window.parent !== window
        ? window.parent.document.documentElement.lang
        : navigator.language
    ).slice(0, 2)

    return ["en", "fr", "ar"].includes(lang) ? lang : "en"
  } catch {
    return "en"
  }
}

i18n.use(initReactI18next).init({
  lng: detect(),
  fallbackLng: "en",
  defaultNS: "common",
  resources,
  interpolation: { escapeValue: false },
})

export default i18n
