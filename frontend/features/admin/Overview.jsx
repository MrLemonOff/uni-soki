"use client";

import { useI18n } from "../../i18n/I18nProvider";
import Icon from "../../components/Icon";
import { Card } from "./parts";
import LogList from "./LogList";
import styles from "./Admin.module.css";

const GROUPS = {
  people: ["users", "newUsers", "activeToday", "activeWeek", "sessions", "blocked"],
  community: ["boards"],
};

export default function Overview({ data, go }) {
  const { t } = useI18n();
  const { stats, site, log } = data;
  const offCount = Object.values(site.features).filter((on) => on === false).length;
  const status = [
    { to: "maintenance", ok: !site.maintenanceActive, text: t(`admin.status.${site.maintenanceActive ? "closed" : "open"}`) },
    { to: "settings", ok: site.signupsOpen, text: t(`admin.status.${site.signupsOpen ? "signupsOn" : "signupsOff"}`) },
    { to: "settings", ok: site.aiOn, text: t(`admin.status.${site.aiOn ? "aiOn" : "aiOff"}`) },
    { to: "settings", ok: offCount === 0, text: offCount ? t("admin.status.featuresOff", { n: offCount }) : t("admin.status.featuresAll") },
    { to: "settings", ok: true, text: t(`admin.status.${site.announcement.on ? "noteOn" : "noteOff"}`) },
  ];
  return (
    <>
      <ul className={styles.status}>
        {status.map((s, i) => (
          <li key={i}>
            <button type="button" data-ok={s.ok || undefined} onClick={() => go(s.to)}>
              <Icon name={s.ok ? "checkCircle" : "warning"} size={20} />
              <span>{s.text}</span>
              <Icon name="chevronRight" size={18} flipRtl />
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className={styles.wide} data-attention={stats.reports > 0 || undefined} onClick={() => go("reports")}>
        <Icon name="flag" size={20} />
        <span>{stats.reports ? t("admin.reportsSome", { n: stats.reports }) : t("admin.reportsNone")}</span>
        <Icon name="chevronRight" size={20} flipRtl />
      </button>
      {Object.entries(GROUPS).map(([group, keys]) => (
        <Card key={group} title={t(`admin.groups.${group}`)}>
          <ul className={styles.stats}>
            {keys.map((key) => (
              <li key={key} className={styles.stat}>
                <strong>{stats[key]}</strong>
                <span>{t(`admin.stats.${key}`)}</span>
              </li>
            ))}
          </ul>
        </Card>
      ))}
      <Card title={t("admin.recent")}>
        <LogList entries={log.slice(0, 6)} />
        <button type="button" className={styles.textButton} onClick={() => go("logs")}>
          {t("admin.seeAll")}
        </button>
      </Card>
    </>
  );
}
