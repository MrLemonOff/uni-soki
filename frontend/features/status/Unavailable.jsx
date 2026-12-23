"use client";

import Link from "next/link";
import { useI18n } from "../../i18n/I18nProvider";
import Icon from "../../components/Icon";
import styles from "./Status.module.css";

export default function Unavailable() {
  const { t } = useI18n();
  return (
    <section className={styles.unavailable}>
      <Icon name="cloudOff" size={40} />
      <h1 className="headline-medium">{t("siteStatus.offTitle")}</h1>
      <p className="body-large muted">{t("siteStatus.offBody")}</p>
      <Link href="/" className={styles.homeLink}>
        {t("siteStatus.home")}
      </Link>
    </section>
  );
}
