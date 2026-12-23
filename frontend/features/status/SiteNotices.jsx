"use client";

import { useState } from "react";
import Link from "next/link";
import { useI18n } from "../../i18n/I18nProvider";
import Icon from "../../components/Icon";
import { postJSON } from "../../lib/api";
import styles from "./Status.module.css";

export default function SiteNotices({ legalUpdate, maintenance }) {
  const { t } = useI18n();
  const [accepted, setAccepted] = useState(false);
  const accept = async () => {
    const res = await postJSON("/api/user/terms");
    if (res.ok) setAccepted(true);
  };
  return (
    <>
      {maintenance && (
        <div className={styles.notice} data-tone="warn" role="status">
          <Icon name="shield" size={20} />
          <p>{t("siteStatus.adminMaintenance")}</p>
          <Link href="/admin" className={styles.noticeAction}>
            {t("siteStatus.openAdmin")}
          </Link>
        </div>
      )}
      {legalUpdate && !accepted && (
        <div className={styles.notice} role="status">
          <Icon name="gavel" size={20} />
          <p>{t("siteStatus.legalUpdated")}</p>
          <Link href="/legal/terms" className={styles.noticeAction}>
            {t("siteStatus.read")}
          </Link>
          <button type="button" className={styles.noticeAction} data-primary="" onClick={accept}>
            {t("siteStatus.accept")}
          </button>
        </div>
      )}
    </>
  );
}
