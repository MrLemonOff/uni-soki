"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useI18n } from "../../i18n/I18nProvider";
import LanguageMenu from "../../components/LanguageMenu";
import Logo from "../../components/Logo";
import Icon from "../../components/Icon";
import { getJSON } from "../../lib/api";
import SiteLinks from "./SiteLinks";
import styles from "./Status.module.css";

export default function MaintenanceScreen({ note, until, siteName, links }) {
  const { t, lang, locale } = useI18n();
  const message = note?.[lang] || note?.ar || note?.fr || note?.en || t("siteStatus.maintenanceBody");
  const end = until ? new Date(until).toLocaleString(locale, { dateStyle: "medium", timeStyle: "short" }) : "";

  useEffect(() => {
    const id = setInterval(async () => {
      const res = await getJSON("/api/site");
      if (res.ok && !res.maintenance.active) window.location.reload();
    }, 20000);
    return () => clearInterval(id);
  }, []);

  return (
    <main className={styles.full}>
      <div className={styles.topRight}>
        <LanguageMenu />
      </div>
      <Logo size={88} />
      <span className="title-large wordmark">{siteName}</span>
      <h1 className="headline-medium">{t("siteStatus.maintenanceTitle")}</h1>
      <p className="body-large" dir="auto">
        {message}
      </p>
      {end && (
        <p className={styles.until} suppressHydrationWarning>
          <Icon name="timer" size={20} />
          <span suppressHydrationWarning>{t("siteStatus.backAt", { date: end })}</span>
        </p>
      )}
      <SiteLinks links={links} />
      <Link href="/login" className={styles.quiet}>
        {t("siteStatus.adminSignIn")}
      </Link>
    </main>
  );
}
