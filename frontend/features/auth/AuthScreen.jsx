"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { pushDir, pushVariants, sheetIn, spring } from "../../motion/springs";
import LanguageMenu from "../../components/LanguageMenu";
import Logo from "../../components/Logo";
import AuthMascot from "./AuthMascot";
import LoginForm from "./LoginForm";
import SignupFlow from "./SignupFlow";
import styles from "./Auth.module.css";

function AutoHeight({ children }) {
  const inner = useRef(null);
  const [height, setHeight] = useState("auto");

  useLayoutEffect(() => {
    const ro = new ResizeObserver(([entry]) => setHeight(entry.target.offsetHeight));
    ro.observe(inner.current);
    return () => ro.disconnect();
  }, []);

  return (
    <motion.div className={styles.autoHeight} initial={false} animate={{ height }} transition={spring.ios}>
      <div ref={inner} className={styles.autoHeightInner}>
        {children}
      </div>
    </motion.div>
  );
}

export default function AuthScreen({ initialMode = "login" }) {
  const { t, rtl } = useI18n();
  const [mode, setMode] = useState(initialMode);
  const [dir, setDir] = useState(1);
  const cardRef = useRef(null);

  const go = (next) => {
    setDir(next === "signup" ? 1 : -1);
    setMode(next);
  };
  const d = pushDir(dir, rtl);

  return (
    <main className={styles.screen}>
      <div className={styles.topBar}>
        <motion.div
          className={styles.brand}
          initial={{ y: -12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={spring.bouncy}
        >
          <Logo size={36} />
          <span className={styles.brandText}>
            <span className="title-large wordmark">Soki</span>
            <span className={`label-medium muted ${styles.tagline}`}>{t("common.tagline")}</span>
          </span>
        </motion.div>
        <LanguageMenu />
      </div>

      <motion.section ref={cardRef} className={styles.card} {...sheetIn}>
        <AuthMascot cardRef={cardRef} mode={mode} />
        <AutoHeight>
          <AnimatePresence mode="popLayout" custom={d} initial={false}>
            <motion.div
              key={mode}
              custom={d}
              variants={pushVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={spring.ios}
              className={styles.pane}
            >
              {mode === "login" ? (
                <LoginForm onSignup={() => go("signup")} />
              ) : (
                <SignupFlow onLogin={() => go("login")} />
              )}
            </motion.div>
          </AnimatePresence>
        </AutoHeight>
      </motion.section>
    </main>
  );
}
