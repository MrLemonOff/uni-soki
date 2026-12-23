import i18n from "@razzia/web/i18n"

const LANGUAGES = ["en", "fr", "ar"]

const RTL = ["ar"]

const sokiRoot = (): HTMLElement | null => {
  try {
    return window.parent !== window ? window.parent.document.documentElement : null
  } catch {
    return null
  }
}

const copyTheme = (from: HTMLElement) => {
  const computed = getComputedStyle(from)
  const root = document.documentElement

  for (const name of Array.from(computed)) {
    if (name.startsWith("--md-sys-color-") || name.startsWith("--app-")) {
      root.style.setProperty(name, computed.getPropertyValue(name))
    }
  }

  const theme = from.getAttribute("data-theme")

  if (theme) {
    root.setAttribute("data-theme", theme)
  } else {
    root.removeAttribute("data-theme")
  }
}

const copyLanguage = (from: HTMLElement) => {
  const lang = (from.getAttribute("lang") ?? "en").slice(0, 2)
  const next = LANGUAGES.includes(lang) ? lang : "en"
  const root = document.documentElement

  root.lang = next
  root.dir = RTL.includes(next) ? "rtl" : "ltr"

  if (i18n.language !== next) {
    void i18n.changeLanguage(next)
  }
}

export const startSokiSync = () => {
  const from = sokiRoot()

  if (!from) {
    return
  }

  const apply = () => {
    copyTheme(from)
    copyLanguage(from)
  }

  apply()

  const observer = new MutationObserver(apply)

  observer.observe(from, { attributes: true })
  observer.observe(from.ownerDocument.head, { childList: true, subtree: true, characterData: true })

  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    requestAnimationFrame(apply)
  })
}
