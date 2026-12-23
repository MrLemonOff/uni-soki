"use client";

import { useI18n } from "../../i18n/I18nProvider";
import Icon from "../../components/Icon";
import { LANGUAGES } from "../../../backend/config.js";
import { Card, Field, Toggle, useCard } from "./parts";
import styles from "./Admin.module.css";

function toLocal(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export default function Maintenance({ site, onSaved }) {
  const { t } = useI18n();
  const card = useCard(site, (s) => ({ maintenance: { ...s.maintenance, until: toLocal(s.maintenance.until) } }), {
    onSaved,
    encode: (v) => ({ ...v, until: v.until ? new Date(v.until).toISOString() : "" }),
    confirmText: (v, before) => (v.maintenance.on && !before.maintenance.on ? t("admin.maintenance.confirmOn") : null),
  });
  const m = card.value.maintenance;
  const ended = site.maintenance.on && !site.maintenanceActive;
  return (
    <>
      <p className={styles.banner} data-closed={site.maintenanceActive || undefined} role="status">
        <Icon name={site.maintenanceActive ? "warning" : "checkCircle"} size={22} />
        <span>{t(`admin.maintenance.${site.maintenanceActive ? "activeNow" : ended ? "ended" : "openNow"}`)}</span>
      </p>
      <Card>
        <Toggle icon="construction" label={t("admin.maintenance.on")} help={t("admin.maintenance.onHelp")} checked={m.on} onChange={(on) => card.set("maintenance", { on })} />
        <Field label={t("admin.maintenance.until")} help={t("admin.maintenance.untilHelp")} error={card.error("until")} type="datetime-local" value={m.until} onChange={(e) => card.set("maintenance", { until: e.target.value })} />
        <h3 className="title-small">{t("admin.maintenance.message")}</h3>
        {LANGUAGES.map((code) => (
          <Field key={code} label={t(`admin.note.lang.${code}`)} multiline rows={2} maxLength={300} dir={code === "ar" ? "rtl" : "ltr"} value={m[code]} onChange={(e) => card.set("maintenance", { [code]: e.target.value })} />
        ))}
        {card.bar}
      </Card>
    </>
  );
}
