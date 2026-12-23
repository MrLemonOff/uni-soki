"use client";

import Link from "next/link";
import { useI18n } from "../../i18n/I18nProvider";
import { formatDate } from "../../lib/format";
import { LANGUAGES } from "../../../backend/config.js";
import { LOCALIZED_OWNER, PLAIN_OWNER } from "../../legal/owner.js";
import { Card, Field, useCard } from "./parts";
import styles from "./Admin.module.css";

const OPTIONAL = ["companyId", "host", "hostCountry", "cndp"];

const toForm = (legal) => ({
  ...Object.fromEntries(LOCALIZED_OWNER.map((k) => [k, { ...legal[k] }])),
  ...Object.fromEntries(PLAIN_OWNER.map((k) => [k, legal[k] ?? ""])),
});

export default function Legal({ site, onSaved }) {
  const { t, lang } = useI18n();
  const card = useCard(site, (s) => ({ legal: toForm(s.legal) }), { onSaved, confirmText: () => t("admin.legalForm.confirm") });
  const form = card.value.legal;
  return (
    <>
      <Card>
        <p>{t("admin.legalForm.version", { date: formatDate(site.legalVersion, lang, { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }) })}</p>
        <p className="body-small muted">{t("admin.legalForm.bump")}</p>
        <Link href="/legal/notice" className={styles.textButton} target="_blank">
          {t("admin.legalForm.preview")}
        </Link>
      </Card>
      <Card>
        {LOCALIZED_OWNER.map((key) => (
          <fieldset key={key} className={styles.group}>
            <legend>{t(`admin.legalForm.fields.${key}`)}</legend>
            {LANGUAGES.map((code) => (
              <Field key={code} label={t(`admin.legalForm.inLang.${code}`)} error={code === "en" ? card.error(key) : null} dir={code === "ar" ? "rtl" : "ltr"} maxLength={200} value={form[key][code] ?? ""} onChange={(e) => card.set("legal", { [key]: { ...form[key], [code]: e.target.value } })} />
            ))}
          </fieldset>
        ))}
        {PLAIN_OWNER.map((key) => (
          <Field key={key} label={t(`admin.legalForm.fields.${key}`)} help={OPTIONAL.includes(key) ? t("admin.legalForm.optional") : null} error={card.error(key)} type={key === "contact" ? "email" : "text"} dir="auto" maxLength={200} value={form[key]} onChange={(e) => card.set("legal", { [key]: e.target.value })} />
        ))}
        {card.bar}
      </Card>
    </>
  );
}
