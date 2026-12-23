"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import ar from "./dictionaries/ar";
import fr from "./dictionaries/fr";
import en from "./dictionaries/en";
import { getLanguage } from "./languages";
import { PREF_COOKIES, saveToAccount, setCookie } from "../lib/prefs";

const DICTS = { ar, fr, en };
const I18nContext = createContext(null);

function lookup(dict, key) {
  return key.split(".").reduce((node, part) => (node == null ? node : node[part]), dict);
}

export function I18nProvider({ initialLang, children }) {
  const router = useRouter();
  const [lang, setLangState] = useState(getLanguage(initialLang).code);

  useEffect(() => setLangState(getLanguage(initialLang).code), [initialLang]);

  const meta = getLanguage(lang);

  const t = useCallback(
    (key, vars) => {
      let text = lookup(DICTS[lang], key) ?? lookup(DICTS.en, key) ?? key;
      if (typeof text === "string" && vars)
        text = text.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`));
      return text;
    },
    [lang]
  );

  const setLang = useCallback(
    (code) => {
      const next = getLanguage(code);
      setLangState(next.code);
      document.documentElement.lang = next.code;
      document.documentElement.dir = next.dir;
      setCookie(PREF_COOKIES.language, next.code);
      saveToAccount({ language: next.code });
      router.refresh();
    },
    [router]
  );

  const value = useMemo(
    () => ({ lang, dir: meta.dir, locale: meta.locale, rtl: meta.dir === "rtl", t, setLang }),
    [lang, meta, t, setLang]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <I18nProvider>");
  return ctx;
}

export function useErrorText() {
  const { t } = useI18n();
  return useCallback((code) => (code ? t(`errors.${code}`) : undefined), [t]);
}
