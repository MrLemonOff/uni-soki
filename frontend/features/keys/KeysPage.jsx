"use client";

import { useState } from "react";
import { useI18n } from "../../i18n/I18nProvider";
import { PROVIDER_INFO, PROVIDERS } from "../../../backend/ai/providers/models";
import { useSite } from "../../site/SiteContext";
import Icon from "../../components/Icon";
import KeyDialog from "../soki-ai/KeyDialog";
import styles from "./Keys.module.css";

const SITE = {
  google: { host: "aistudio.google.com", path: "/apikey", ways: ["Google"], page: "API keys", create: "Create API key", field: "Gemini API Key", key: "AIza" },
  groq: { host: "console.groq.com", path: "/keys", ways: ["Google", "GitHub", "Email"], page: "API Keys", create: "Create API Key", field: "Display name", key: "gsk_" },
  openrouter: { host: "openrouter.ai", path: "/keys", ways: ["Google", "GitHub", "Email"], page: "API Keys", create: "Create Key", field: "Name", key: "sk-or-v1-" },
};

function Hand() {
  return (
    <svg className={styles.hand} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 3l14 8-6 1.6L10 19z" />
    </svg>
  );
}

const Target = ({ children, wide }) => (
  <span className={styles.target} data-wide={wide || undefined}>
    {children}
    <Hand />
  </span>
);

function Screen({ id, step, save }) {
  const site = SITE[id];
  const name = PROVIDER_INFO[id].name;
  const mine = step === 5;
  return (
    <div className={styles.screen} dir="ltr" aria-hidden="true">
      <div className={styles.bar}>
        <i />
        <i />
        <i />
        <span>{step === 1 ? <Target wide>{`${site.host}${site.path}`}</Target> : mine ? "Soki" : `${site.host}${step === 2 ? "/login" : site.path}`}</span>
      </div>
      <div className={styles.view} data-step={step}>
        {step === 1 && (
          <>
            <b className={styles.logo}>{name}</b>
            <span className={styles.line} />
            <span className={styles.line} data-short="" />
          </>
        )}
        {step === 2 && (
          <div className={styles.box}>
            <b>Sign in</b>
            {site.ways.map((way, i) => (i === 0 ? <Target key={way} wide>{`Continue with ${way}`}</Target> : <span key={way} className={styles.fake}>{`Continue with ${way}`}</span>))}
          </div>
        )}
        {step === 3 && (
          <>
            <div className={styles.row}>
              <b>{site.page}</b>
              <Target>{site.create}</Target>
            </div>
            <span className={styles.line} />
            <span className={styles.line} data-short="" />
          </>
        )}
        {step === 4 && (
          <div className={styles.box}>
            <b>{site.field}</b>
            <div className={styles.row}>
              <span className={styles.fake}>{`${site.key}••••••••••`}</span>
              <Target>Copy</Target>
            </div>
          </div>
        )}
        {mine && (
          <div className={styles.box}>
            <b>{name}</b>
            <span className={styles.fake}>••••••••••••••••••</span>
            <Target>{save}</Target>
          </div>
        )}
      </div>
    </div>
  );
}

export default function KeysPage() {
  const { t } = useI18n();
  const { providersOff } = useSite();
  const list = PROVIDERS.filter((id) => !providersOff.includes(id));
  const [id, setId] = useState(list[0] ?? "google");
  const [adding, setAdding] = useState(null);
  const info = PROVIDER_INFO[id];
  return (
    <div className={styles.page}>
      <header>
        <h1 className="headline-medium">{t("sokiAi.keys.guide.title")}</h1>
        <p className="body-large muted">{t("sokiAi.keys.guide.lead")}</p>
      </header>
      <div className={styles.tabs} role="tablist">
        {list.map((p) => (
          <button key={p} type="button" role="tab" aria-selected={p === id} onClick={() => setId(p)}>
            {PROVIDER_INFO[p].name}
          </button>
        ))}
      </div>
      <p className={`body-medium ${styles.note}`}>{t(`sokiAi.keys.notes.${id}`)}</p>
      <ol className={styles.steps}>
        {[1, 2, 3, 4, 5].map((n) => (
          <li key={n}>
            <Screen id={id} step={n} save={t("sokiAi.keys.save")} />
            <p>
              <b>{n}</b>
              <span>{t(`sokiAi.keys.guide.${id}.s${n}`)}</span>
            </p>
            {n === 1 && (
              <a href={info.keyUrl} target="_blank" rel="noopener noreferrer" className={styles.action}>
                {t("sokiAi.keys.steps.open", { name: info.name })}
                <Icon name="openNew" size={18} />
              </a>
            )}
            {n === 5 && (
              <button type="button" className={styles.action} onClick={() => setAdding(id)}>
                {t("sokiAi.keys.guide.add")}
              </button>
            )}
          </li>
        ))}
      </ol>
      <p className="body-medium muted">{t("sokiAi.keys.guide.drawn")}</p>
      <p className={`body-medium ${styles.note}`}>{t("sokiAi.keys.guide.safety")}</p>
      <KeyDialog provider={adding} onClose={() => setAdding(null)} onSaved={() => setAdding(null)} onRemoved={() => setAdding(null)} />
    </div>
  );
}
