"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Tex from "../../../courses/Tex";
import Icon from "../../../../components/Icon";
import { spring } from "../../../../motion/springs";
import { ABC_ROWS, MATH_TABS } from "./mathKeys";
import { suggestKeys } from "./suggest";
import useHoldKeys from "../../../tds/useHoldKeys";
import styles from "./MathKeyboard.module.css";

let loading = null;

export function loadMathLive() {
  if (!loading)
    loading = import("mathlive").then((m) => {
      m.MathfieldElement.fontsDirectory = "/studio/mathlive/fonts";
      m.MathfieldElement.soundsDirectory = null;
      return m;
    });
  return loading;
}

const KbContext = createContext(null);

export function useMathKeyboard() {
  return useContext(KbContext);
}

export function MathKeyboardProvider({ children, t }) {
  const [target, setTarget] = useState(null);
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const blurTimer = useRef(null);

  const focus = useCallback((entry) => {
    clearTimeout(blurTimer.current);
    setTarget(entry);
    setOpen(true);
  }, []);

  const blur = useCallback(() => {
    clearTimeout(blurTimer.current);
    blurTimer.current = setTimeout(() => {
      const el = document.activeElement;
      if (el && el.tagName === "MATH-FIELD") return;
      setOpen(false);
    }, 120);
  }, []);

  useEffect(() => () => clearTimeout(blurTimer.current), []);

  const value = useMemo(() => ({ focus, blur }), [focus, blur]);

  return (
    <KbContext.Provider value={value}>
      {children}
      <AnimatePresence>
        {open && target && (
          <Keyboard key="kb" target={target} collapsed={collapsed} setCollapsed={setCollapsed} onClose={() => { target.mf.blur(); setOpen(false); }} t={t} />
        )}
      </AnimatePresence>
      {open && <div className={styles.spacer} data-collapsed={collapsed || undefined} aria-hidden="true" />}
    </KbContext.Provider>
  );
}

function KeyLabel({ k }) {
  if (k.text) return <span className={styles.plain}>{k.label}</span>;
  if (/^[0-9.,;()<>=+\-xyzkenr]$/.test(k.label)) return <span className={styles.plain}>{k.label === "-" ? "−" : k.label}</span>;
  return <Tex src={k.label} />;
}

export function Keyboard({ target, collapsed, setCollapsed, onClose, t, tabs = MATH_TABS, inline = false, suggest = true, textMode = true, extra = [] }) {
  const suggested = useMemo(() => (suggest ? suggestKeys(target.context, target.subject) : []), [suggest, target.context?.q, target.context?.ctx, target.subject]);
  const [tab, setTab] = useState(suggest ? "suggest" : tabs[0].id);
  const [shift, setShift] = useState(false);
  const [mode, setMode] = useState(() => target.mf.mode || "math");

  useEffect(() => {
    const mf = target.mf;
    const sync = () => setMode(mf.mode || "math");
    sync();
    mf.addEventListener("mode-change", sync);
    mf.addEventListener("selection-change", sync);
    return () => {
      mf.removeEventListener("mode-change", sync);
      mf.removeEventListener("selection-change", sync);
    };
  }, [target]);

  const press = (k) => {
    const mf = target.mf;
    if (k.text) {
      const ch = shift ? k.insert.toUpperCase() : k.insert;
      mf.executeCommand(["typedText", ch, { focus: true, feedback: false, simulateKeystroke: true }]);
      if (shift) setShift(false);
      return;
    }
    mf.insert(k.insert, { focus: true, scrollIntoView: true, selectionMode: "placeholder", format: "latex" });
  };

  const cmd = (name) => {
    const mf = target.mf;
    if (name === "enter") return target.onEnter?.();
    if (name === "mode") {
      mf.executeCommand(["switchMode", mode === "text" ? "math" : "text"]);
      setMode(mf.mode);
      return;
    }
    if (name === "space") {
      mf.insert(mode === "text" ? " " : "\\:", { focus: true, format: "latex" });
      return;
    }
    mf.executeCommand(name);
    mf.focus();
  };

  const keep = (e) => e.preventDefault();
  const isSuggest = tab === "suggest";
  const current = isSuggest ? { rows: suggested } : tabs.find((x) => x.id === tab);
  const isAbc = tab === "abc";
  const pages = [...(suggest ? ["suggest"] : []), ...tabs.map((x) => x.id)];
  const hold = useHoldKeys(
    (row, col) => {
      const k = (isAbc ? ABC_ROWS : current.rows)[row]?.[col];
      if (k && !collapsed) press(k);
    },
    () => setTab(pages[(pages.indexOf(tab) + 1) % pages.length]),
    mode !== "text",
  );

  const Shell = inline ? "div" : motion.div;
  const motionProps = inline ? {} : { initial: { y: "100%", opacity: 0 }, animate: { y: 0, opacity: 1 }, exit: { y: "100%", opacity: 0 }, transition: spring.ios };
  return (
    <Shell
      className={styles.kb}
      data-inline={inline || undefined}
      data-collapsed={collapsed || undefined}
      data-held={hold.held || undefined}
      onPointerDown={keep}
      onMouseDown={keep}
      {...motionProps}
      role="toolbar"
      aria-label={t("exams.kb.title")}
      dir="ltr"
    >
      <div className={styles.top}>
        <div className={styles.tabs} role="tablist">
          {suggest && (
          <button type="button" role="tab" aria-selected={isSuggest} data-on={isSuggest || undefined} onClick={() => { setTab("suggest"); setCollapsed(false); }} title={t("exams.kb.tabs.suggest")}>
            <Icon name="sparkle" size={18} />
            <span className={styles.plain}>{t("exams.kb.tabs.suggest")}</span>
          </button>
          )}
          {tabs.map((x) => (
            <button key={x.id} type="button" role="tab" aria-selected={tab === x.id} data-on={tab === x.id || undefined} onClick={() => { setTab(x.id); setCollapsed(false); }} title={t(`exams.kb.tabs.${x.id}`)}>
              {x.id === "main" ? <span className={styles.plain}>123</span> : <Tex src={x.label} />}
            </button>
          ))}
          <button type="button" role="tab" aria-selected={isAbc} data-on={isAbc || undefined} onClick={() => { setTab("abc"); setCollapsed(false); }} title={t("exams.kb.tabs.abc")}>
            <span className={styles.plain}>abc</span>
          </button>
        </div>
        {hold.pc && !collapsed && (
          <span className={styles.hold} title={t("exams.kb.hold")}>
            {t("exams.kb.holdShort")}
          </span>
        )}
        {!inline && (
        <button type="button" className={styles.icon} onClick={() => setCollapsed(!collapsed)} aria-label={t(collapsed ? "exams.kb.expand" : "exams.kb.collapse")} title={t(collapsed ? "exams.kb.expand" : "exams.kb.collapse")}>
          <Icon name={collapsed ? "expandLess" : "expand"} size={22} />
        </button>
        )}
        {onClose && (
        <button type="button" className={styles.icon} onClick={onClose} aria-label={t("exams.kb.close")} title={t("exams.kb.close")}>
          <Icon name="keyboardHide" size={22} />
        </button>
        )}
      </div>
      {!collapsed && (
        <div className={styles.body}>
          <div className={styles.grid} data-abc={isAbc || undefined}>
            {isAbc
              ? ABC_ROWS.map((row, i) => (
                  <div key={i} className={styles.row}>
                    {i === 2 && (
                      <button type="button" className={styles.key} data-tone="nav" data-on={shift || undefined} onClick={() => setShift(!shift)} aria-label={t("exams.kb.shift")}>
                        <Icon name="arrowUp" size={18} />
                      </button>
                    )}
                    {row.map((k, j) => (
                      <button key={k.label} type="button" className={styles.key} onClick={() => press(k)}>
                        <span className={styles.plain}>{shift ? k.label.toUpperCase() : k.label}</span>
                        {hold.nameOf(i, j) && <kbd>{hold.nameOf(i, j)}</kbd>}
                      </button>
                    ))}
                    {i === 2 && (
                      <button type="button" className={styles.key} data-tone="nav" onClick={() => press({ text: true, insert: "'" })}>
                        <span className={styles.plain}>'</span>
                      </button>
                    )}
                  </div>
                ))
              : current.rows.map((row, i) => (
                  <div key={i} className={styles.row}>
                    {row.map((k, j) => (
                      <button key={j} type="button" className={styles.key} data-tone={k.tone} onClick={() => press(k)}>
                        <KeyLabel k={k} />
                        {hold.nameOf(i, j) && <kbd>{hold.nameOf(i, j)}</kbd>}
                      </button>
                    ))}
                  </div>
                ))}
          </div>
          <div className={styles.nav}>
            {extra.map((x) => (
              <button key={x.id} type="button" className={styles.key} data-tone="mode" onClick={x.onClick} title={x.title}>
                <Icon name={x.icon} size={18} />
                <span className={styles.navLabel}>{x.title}</span>
              </button>
            ))}
            {textMode && (
            <button type="button" className={styles.key} data-tone="mode" data-on={mode === "text" || undefined} onClick={() => cmd("mode")} title={t("exams.kb.modeHint")}>
              <Icon name={mode === "text" ? "functions" : "textFields"} size={18} />
              <span className={styles.navLabel}>{t(mode === "text" ? "exams.kb.math" : "exams.kb.text")}</span>
            </button>
            )}
            <button type="button" className={`${styles.key} ${styles.space}`} data-tone="nav" onClick={() => cmd("space")} aria-label={t("exams.kb.space")}>
              <Icon name="spaceBar" size={20} />
            </button>
            <button type="button" className={styles.key} data-tone="nav" onClick={() => cmd("moveToPreviousChar")} aria-label={t("exams.kb.left")}>
              <Icon name="chevronLeft" size={22} />
            </button>
            <button type="button" className={styles.key} data-tone="nav" onClick={() => cmd("moveToNextChar")} aria-label={t("exams.kb.right")}>
              <Icon name="chevronRight" size={22} />
            </button>
            <button type="button" className={styles.key} data-tone="nav" onClick={() => cmd("deleteBackward")} aria-label={t("exams.kb.backspace")}>
              <Icon name="backspace" size={20} />
            </button>
            <button type="button" className={styles.key} data-tone="enter" onClick={() => cmd("enter")} aria-label={t("exams.kb.newLine")} title={t("exams.kb.newLine")}>
              <Icon name="keyboardReturn" size={20} />
            </button>
          </div>
        </div>
      )}
    </Shell>
  );
}
