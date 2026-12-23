"use client";

import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import Button from "../../components/Button";
import { postJSON } from "../../lib/api";
import { LANGUAGES } from "../../../backend/config.js";
import { AI_PROVIDERS, FEATURES } from "../../../backend/admin/features.js";
import { Card, Field, Toggle, useCard } from "./parts";
import styles from "./Admin.module.css";

const LINKS = ["website", "instagram", "discord", "other"];
const dirOf = (code) => (code === "ar" ? "rtl" : "ltr");

function Parts({ site, onSaved }) {
  const { t } = useI18n();
  const card = useCard(site, (s) => ({ access: { features: s.features } }), {
    onSaved,
    confirmText: (v, before) => {
      const off = FEATURES.filter((f) => v.access.features[f.key] === false && before.access.features[f.key] !== false);
      return off.length ? t("admin.confirmOff", { list: off.map((f) => t(`admin.features.names.${f.key}`)).join(", ") }) : null;
    },
  });
  const { features } = card.value.access;
  return (
    <Card title={t("admin.features.title")} help={t("admin.features.help")}>
      <div className={styles.grid}>
        {FEATURES.map((f) => (
          <Toggle key={f.key} icon={f.icon} label={t(`admin.features.names.${f.key}`)} checked={features[f.key] !== false} onChange={(on) => card.set("access", { features: { ...features, [f.key]: on } })} />
        ))}
      </div>
      {card.bar}
    </Card>
  );
}

function Ai({ site, onSaved }) {
  const { t } = useI18n();
  const card = useCard(site, (s) => ({ access: { aiOn: s.aiOn, providers: s.providers }, limits: { aiDaily: s.limits.aiDaily } }), {
    onSaved,
    confirmText: (v, before) => {
      const off = AI_PROVIDERS.filter((p) => v.access.providers[p] === false && before.access.providers[p] !== false).map((p) => t(`admin.providers.${p}.name`));
      if (!v.access.aiOn && before.access.aiOn) off.unshift("Soki AI");
      return off.length ? t("admin.confirmOff", { list: off.join(", ") }) : null;
    },
  });
  const { aiOn, providers } = card.value.access;
  return (
    <Card title={t("admin.ai.title")}>
      <Toggle icon="sparkle" label={t("admin.ai.master")} help={t("admin.ai.masterHelp")} checked={aiOn} onChange={(on) => card.set("access", { aiOn: on })} />
      <div className={styles.cardHead}>
        <h3 className="title-small">{t("admin.ai.providers")}</h3>
        <p className="body-small muted">{t("admin.ai.providersHelp")}</p>
      </div>
      <div className={styles.grid}>
        {AI_PROVIDERS.map((p) => (
          <Toggle key={p} label={t(`admin.providers.${p}.name`)} help={t(`admin.providers.${p}.help`)} checked={providers[p] !== false} onChange={(on) => card.set("access", { providers: { ...providers, [p]: on } })} />
        ))}
      </div>
      <Field label={t("admin.ai.daily")} help={t("admin.ai.dailyHelp")} type="number" min="0" max="10000" value={card.value.limits.aiDaily} onChange={(e) => card.set("limits", { aiDaily: e.target.value })} />
      {card.bar}
    </Card>
  );
}

function Accounts({ site, onSaved }) {
  const { t } = useI18n();
  const toast = useToast();
  const card = useCard(site, (s) => ({ access: { signupsOpen: s.signupsOpen }, limits: { maxLogins: s.limits.maxLogins, lockMinutes: s.limits.lockMinutes } }), {
    onSaved,
    confirmText: (v, before) => (!v.access.signupsOpen && before.access.signupsOpen ? t("admin.confirmOff", { list: t("admin.accounts.signups") }) : null),
  });
  const { access, limits } = card.value;
  return (
    <Card title={t("admin.accounts.title")}>
      <Toggle icon="personAdd" label={t("admin.accounts.signups")} help={t("admin.accounts.signupsHelp")} checked={access.signupsOpen} onChange={(on) => card.set("access", { signupsOpen: on })} />
      <div className={styles.pair}>
        <Field label={t("admin.accounts.maxLogins")} type="number" min="3" max="50" value={limits.maxLogins} onChange={(e) => card.set("limits", { maxLogins: e.target.value })} />
        <Field label={t("admin.accounts.lockMinutes")} type="number" min="1" max="240" value={limits.lockMinutes} onChange={(e) => card.set("limits", { lockMinutes: e.target.value })} />
      </div>
      {card.bar}
    </Card>
  );
}

function Banner({ site, onSaved }) {
  const { t, lang } = useI18n();
  const card = useCard(site, (s) => ({ announcement: s.announcement }), { onSaved });
  const note = card.value.announcement;
  const preview = note[lang] || note.ar || note.fr || note.en;
  return (
    <Card title={t("admin.note.title")} help={t("admin.note.help")}>
      <Toggle icon="notifications" label={t("admin.note.show")} checked={note.on} onChange={(on) => card.set("announcement", { on })} />
      {LANGUAGES.map((code) => (
        <Field key={code} label={t(`admin.note.lang.${code}`)} multiline rows={2} maxLength={300} dir={dirOf(code)} value={note[code]} onChange={(e) => card.set("announcement", { [code]: e.target.value })} />
      ))}
      {note.on && preview && (
        <p className={styles.preview} dir="auto">
          {preview}
        </p>
      )}
      {card.bar}
    </Card>
  );
}

function Identity({ site, onSaved }) {
  const { t } = useI18n();
  const card = useCard(site, (s) => ({ identity: s.identity }), { onSaved });
  const { siteName, links } = card.value.identity;
  return (
    <Card title={t("admin.identity.title")}>
      <Field label={t("admin.identity.siteName")} help={t("admin.identity.siteNameHelp")} error={card.error("siteName")} maxLength={40} value={siteName} onChange={(e) => card.set("identity", { siteName: e.target.value })} />
      <p className="body-small muted">{t("admin.identity.linksHelp")}</p>
      {LINKS.map((key) => (
        <Field key={key} label={t(`admin.identity.links.${key}`)} error={card.error(key)} type="url" dir="ltr" maxLength={200} value={links[key]} onChange={(e) => card.set("identity", { links: { ...links, [key]: e.target.value } })} />
      ))}
      {card.bar}
    </Card>
  );
}

export default function Settings({ site, onSaved }) {
  return (
    <>
      <Parts site={site} onSaved={onSaved} />
      <Ai site={site} onSaved={onSaved} />
      <Accounts site={site} onSaved={onSaved} />
      <Banner site={site} onSaved={onSaved} />
      <Identity site={site} onSaved={onSaved} />
    </>
  );
}
