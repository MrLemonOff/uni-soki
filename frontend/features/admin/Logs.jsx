"use client";

import { useEffect, useState } from "react";
import { useI18n } from "../../i18n/I18nProvider";
import { getJSON } from "../../lib/api";
import { Card } from "./parts";
import LogList from "./LogList";
import { logDetail, logLabel } from "./logText";
import styles from "./Admin.module.css";

export default function Logs() {
  const { t } = useI18n();
  const [log, setLog] = useState(null);
  const [query, setQuery] = useState("");
  const [who, setWho] = useState("");

  useEffect(() => {
    getJSON("/api/admin/log").then((res) => setLog(res.ok ? res.log : []));
  }, []);

  const q = query.trim().toLowerCase();
  const admins = [...new Set((log ?? []).map((e) => e.admin))];
  const shown = (log ?? []).filter(
    (e) => (!who || e.admin === who) && (!q || `${logLabel(t, e.action)} ${e.target} ${e.detail ? logDetail(t, e.detail) : ""}`.toLowerCase().includes(q)),
  );

  return (
    <Card>
      <input type="search" className={styles.input} value={query} placeholder={t("admin.logs.search")} aria-label={t("admin.logs.search")} onChange={(e) => setQuery(e.target.value)} />
      <div className={styles.chips} role="radiogroup" aria-label={t("admin.logs.allAdmins")}>
        {["", ...admins].map((name) => (
          <button key={name || "all"} type="button" role="radio" aria-checked={who === name} className={styles.chip} onClick={() => setWho(name)}>
            {name ? <bdi dir="ltr">@{name}</bdi> : t("admin.logs.allAdmins")}
          </button>
        ))}
      </div>
      {log ? <LogList entries={shown} /> : <p className="muted">{t("admin.loading")}</p>}
    </Card>
  );
}
