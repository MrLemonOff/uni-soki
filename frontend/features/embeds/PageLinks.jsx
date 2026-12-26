"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShareButton } from "../../components/ShareSheet";
import Icon from "../../components/Icon";
import { useI18n } from "../../i18n/I18nProvider";
import styles from "./Embeds.module.css";

export function StudyTogether({ className }) {
  const { t } = useI18n();
  const [path, setPath] = useState("");
  useEffect(() => setPath(window.location.pathname), []);
  return (
    <Link href={`/together?open=${encodeURIComponent(path)}`} className={className} data-part="together" data-needs-net="">
      <Icon name="groups" size={18} />
      {t("quiz.together")}
    </Link>
  );
}

export default function PageLinks({ title }) {
  const { t } = useI18n();
  return (
    <div className={styles.pageLinks}>
      <StudyTogether className={styles.pageLink} />
      <ShareButton title={title} className={styles.pageLink} icon="send">
        {t("courses.parts.pdf.share")}
      </ShareButton>
    </div>
  );
}
