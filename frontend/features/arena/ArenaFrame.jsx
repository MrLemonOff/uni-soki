"use client";

import { useEffect, useState } from "react";
import { useI18n } from "../../i18n/I18nProvider";
import SokiMascot from "../../mascot/SokiMascot";
import styles from "./ArenaFrame.module.css";

const FIT_CSS = 'input[maxlength="1"]{width:0;min-width:0;padding-inline:0}';

function fit(e) {
  try {
    const doc = e.currentTarget.contentDocument;
    const style = doc.createElement("style");
    style.textContent = FIT_CSS;
    doc.head.appendChild(style);
  } catch {}
}

export default function ArenaFrame({ code }) {
  const { t } = useI18n();
  const [state, setState] = useState("checking");

  useEffect(() => {
    let live = true;
    fetch("/arena-app/api/health", { cache: "no-store" })
      .then((res) => live && setState(res.ok ? "ready" : "down"))
      .catch(() => live && setState("down"));
    return () => {
      live = false;
    };
  }, []);

  if (state === "down")
    return (
      <div className={styles.down}>
        <SokiMascot variant="full" className={styles.cat} />
        <p className="title-medium" style={{ margin: 0 }}>
          {t("arena.down.title")}
        </p>
        <p className="body-medium muted" style={{ margin: 0 }}>
          {t("arena.down.body")}
        </p>
      </div>
    );

  if (state === "checking") return <div className={styles.frame} aria-busy="true" />;

  return (
    <iframe
      className={styles.frame}
      title={t("arena.title")}
      src={code ? `/arena-app/?pin=${encodeURIComponent(code)}` : "/arena-app/"}
      allow="fullscreen; autoplay"
      onLoad={fit}
    />
  );
}
