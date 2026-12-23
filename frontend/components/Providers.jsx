"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { I18nProvider } from "../i18n/I18nProvider";
import { PREF_COOKIES, applyPalette, applyTheme, applyVision, saveToAccount, setCookie } from "../lib/prefs";
import { spring } from "../motion/springs";
import { customCss, customToCookie } from "../theme/scheme";

function applyCustomCss(css) {
  let el = document.getElementById("soki-custom-theme");
  if (!el) {
    el = document.createElement("style");
    el.id = "soki-custom-theme";
    document.head.appendChild(el);
  }
  el.textContent = css;
}
import ContextMenuHost from "./ContextMenu";
import UnsavedGuard from "./Unsaved";
import Icon from "./Icon";
import styles from "./Toast.module.css";

const PrefsContext = createContext(null);
const ToastContext = createContext(() => {});

export function usePrefs() {
  return useContext(PrefsContext);
}

export function useToast() {
  return useContext(ToastContext);
}

export default function Providers({ prefs, children }) {
  const [theme, setThemeState] = useState(prefs.theme || "dark");
  const [palette, setPaletteState] = useState(prefs.palette || "graphite");
  const [custom, setCustomState] = useState(prefs.custom);
  const [reduceMotion, setReduceMotionState] = useState(Boolean(prefs.reduceMotion));

  useEffect(() => setThemeState(prefs.theme || "dark"), [prefs.theme]);
  useEffect(() => setPaletteState(prefs.palette || "graphite"), [prefs.palette]);
  useEffect(() => setReduceMotionState(Boolean(prefs.reduceMotion)), [prefs.reduceMotion]);
  const [vision, setVisionState] = useState(prefs.vision || "none");
  useEffect(() => setVisionState(prefs.vision || "none"), [prefs.vision]);
  const setVision = useCallback((value) => {
    setVisionState(value);
    applyVision(value);
    setCookie(PREF_COOKIES.vision, value);
    saveToAccount({ vision: value });
  }, []);

  const setTheme = useCallback((value) => {
    setThemeState(value);
    applyTheme(value);
    setCookie(PREF_COOKIES.theme, value);
    saveToAccount({ theme: value });
  }, []);

  const setPalette = useCallback((value) => {
    if (value === "custom" && !document.getElementById("soki-custom-theme")) applyCustomCss(customCss(customRef.current));
    setPaletteState(value);
    applyPalette(value);
    setCookie(PREF_COOKIES.palette, value);
    saveToAccount({ palette: value });
  }, []);

  const customRef = useRef(prefs.custom);
  const saveTimer = useRef(null);
  const setCustom = useCallback((value) => {
    customRef.current = value;
    setCustomState(value);
    applyCustomCss(customCss(value));
    setCookie(PREF_COOKIES.custom, customToCookie(value));
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => saveToAccount({ custom: value }), 500);
  }, []);

  const setReduceMotion = useCallback((value) => {
    setReduceMotionState(value);
    document.documentElement.toggleAttribute("data-reduce-motion", value);
    setCookie(PREF_COOKIES.reduceMotion, value ? "reduce" : "system");
    saveToAccount({ reduceMotion: value });
  }, []);

  const [toastItem, setToastItem] = useState(null);
  const timer = useRef(null);
  const toast = useCallback((message, { icon = "check" } = {}) => {
    clearTimeout(timer.current);
    setToastItem({ id: Date.now(), message, icon });
    timer.current = setTimeout(() => setToastItem(null), 3200);
  }, []);

  const prefsValue = useMemo(
    () => ({ theme, setTheme, palette, setPalette, custom, setCustom, reduceMotion, setReduceMotion, vision, setVision }),
    [theme, setTheme, palette, setPalette, custom, setCustom, reduceMotion, setReduceMotion, vision, setVision]
  );

  return (
    <I18nProvider initialLang={prefs.language}>
      <PrefsContext.Provider value={prefsValue}>
        <ToastContext.Provider value={toast}>
          <MotionConfig reducedMotion={reduceMotion ? "always" : "user"}>
            {children}
            <ContextMenuHost />
            <UnsavedGuard />
            <div className={styles.region} aria-live="polite">
              <AnimatePresence>
                {toastItem && (
                  <motion.div
                    key={toastItem.id}
                    className={styles.toast}
                    initial={{ y: 40, opacity: 0, scale: 0.9 }}
                    animate={{ y: 0, opacity: 1, scale: 1 }}
                    exit={{ y: 20, opacity: 0, scale: 0.95 }}
                    transition={spring.bouncy}
                  >
                    <Icon name={toastItem.icon} size={20} />
                    <span>{toastItem.message}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </MotionConfig>
        </ToastContext.Provider>
      </PrefsContext.Provider>
    </I18nProvider>
  );
}
