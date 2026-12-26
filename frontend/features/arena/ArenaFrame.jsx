"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Icon from "../../components/Icon";
import { useToast } from "../../components/Providers";
import { useI18n } from "../../i18n/I18nProvider";
import SokiMascot from "../../mascot/SokiMascot";
import SendTo from "../embeds/SendTo";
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

export default function ArenaFrame({ code, host }) {
  const { t } = useI18n();
  const toast = useToast();
  const frame = useRef(null);
  const [state, setState] = useState("checking");
  const [invite, setInvite] = useState(null);

  useEffect(() => {
    let live = true;
    fetch("/arena-app/api/health", { cache: "no-store" })
      .then((res) => live && setState(res.ok ? "ready" : "down"))
      .catch(() => live && setState("down"));
    return () => {
      live = false;
    };
  }, []);

  const pinOf = () => {
    try {
      const found = [...frame.current.contentDocument.querySelectorAll("bdi")].map((b) => b.textContent.trim()).find((x) => /^[A-Z0-9]{4,8}$/.test(x) && /\d/.test(x));
      return found ?? (code || null);
    } catch {
      return code || null;
    }
  };
  const ask = () => {
    const pin = pinOf();
    if (!pin) return toast(t("quiz.live.first"), { icon: "info" });
    return setInvite(`${window.location.origin}/arena/live?code=${pin}`);
  };

  return (
    <div className={styles.page}>
      <header className={styles.bar}>
        <Link href="/arena" className={styles.back} aria-label={t("common.back")}>
          <Icon name="arrowBack" size={22} flipRtl />
        </Link>
        <h1 className="title-large">{t("quiz.live.title")}</h1>
        {state === "ready" && (
          <button type="button" className={styles.invite} onClick={ask}>
            <Icon name="personAdd" size={20} />
            {t("quiz.live.invite")}
          </button>
        )}
      </header>
      {state === "down" && (
        <div className={styles.down}>
          <SokiMascot variant="full" className={styles.cat} />
          <p className="title-medium" style={{ margin: 0 }}>
            {t("arena.down.title")}
          </p>
          <p className="body-medium muted" style={{ margin: 0 }}>
            {t("arena.down.body")}
          </p>
        </div>
      )}
      {state === "checking" && <div className={styles.frame} aria-busy="true" />}
      {state === "ready" && (
        <iframe
          ref={frame}
          className={styles.frame}
          title={t("arena.title")}
          src={code ? `/arena-app/?pin=${encodeURIComponent(code)}` : host ? "/arena-app/manager/config" : "/arena-app/"}
          allow="fullscreen; autoplay"
          onLoad={fit}
        />
      )}
      <SendTo open={Boolean(invite)} onClose={() => setInvite(null)} url={invite} title={t("quiz.live.invite")} />
    </div>
  );
}
