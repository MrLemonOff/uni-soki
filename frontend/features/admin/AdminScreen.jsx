"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "../../i18n/I18nProvider";
import Icon from "../../components/Icon";
import { confirmLeave } from "../../components/Unsaved";
import { getJSON } from "../../lib/api";
import Overview from "./Overview";
import Users from "./Users";
import Content from "./Content";
import Settings from "./Settings";
import Legal from "./Legal";
import Maintenance from "./Maintenance";
import Logs from "./Logs";
import Keys from "./Keys";
import MessageReports from "../messages/MessageReports";
import styles from "./Admin.module.css";

const SECTIONS = [
  ["overview", "home"],
  ["users", "person"],
  ["keys", "lock"],
  ["reports", "flag"],
  ["content", "files"],
  ["settings", "tune"],
  ["legal", "gavel"],
  ["maintenance", "construction"],
  ["logs", "history"],
];

export default function AdminScreen({ initial, initialUsers }) {
  const { t } = useI18n();
  const router = useRouter();
  const [section, setSection] = useState("overview");
  const [data, setData] = useState(initial);
  const [person, setPerson] = useState(null);

  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (SECTIONS.some(([key]) => key === hash)) setSection(hash);
  }, []);

  const go = (key) => {
    if (key === section && !(key === "users" && person)) return;
    confirmLeave(() => {
      if (key !== "users" || section === "users") setPerson(null);
      setSection(key);
      window.history.replaceState(null, "", `#${key}`);
      window.scrollTo({ top: 0 });
    });
  };

  const reload = async () => {
    const res = await getJSON("/api/admin");
    if (res.ok) setData(res);
  };

  const onSaved = (res) => {
    setData(res);
    router.refresh();
  };

  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <h1 className="headline-medium">{t("admin.title")}</h1>
        <p className="body-medium muted">{t("admin.lead")}</p>
      </header>
      <div className={styles.layout}>
        <nav className={styles.nav} aria-label={t("admin.title")}>
          {SECTIONS.map(([key, icon]) => (
            <button key={key} type="button" className={styles.navItem} aria-current={section === key ? "page" : undefined} onClick={() => go(key)}>
              <Icon name={icon} size={20} />
              <span>{t(`admin.sections.${key}`)}</span>
            </button>
          ))}
        </nav>
        <div className={styles.body}>
          <div className={styles.sectionHead}>
            <h2 className="title-large">{t(`admin.sections.${section}`)}</h2>
            <p className="body-medium muted">{t(`admin.sectionHelp.${section}`)}</p>
          </div>
          {section === "overview" && <Overview data={data} go={go} />}
          {section === "users" && <Users key={person ?? ""} start={person} initial={initialUsers} onChanged={reload} />}
          {section === "keys" && <Keys onPerson={(id) => (setPerson(id), go("users"))} />}
          {section === "reports" && <MessageReports />}
          {section === "content" && <Content onChanged={reload} />}
          {section === "settings" && <Settings site={data.site} onSaved={onSaved} />}
          {section === "legal" && <Legal site={data.site} onSaved={onSaved} />}
          {section === "maintenance" && <Maintenance site={data.site} onSaved={onSaved} />}
          {section === "logs" && <Logs />}
        </div>
      </div>
    </div>
  );
}
