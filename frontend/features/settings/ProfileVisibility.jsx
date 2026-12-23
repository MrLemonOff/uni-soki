"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import { getJSON, patchJSON } from "../../lib/api";
import { riseItem } from "../../motion/springs";
import Icon from "../../components/Icon";
import SegmentedButton from "../../components/SegmentedButton";
import styles from "./Settings.module.css";

const ROWS = [
  { key: "streakWho", icon: "flame", id: "streak", modes: ["everyone", "friends", "nobody"] },
  { key: "badgesWho", icon: "star", id: "badges", modes: ["everyone", "friends", "nobody"] },
  { key: "mutualFriendsWho", icon: "person", id: "mutualFriends", modes: ["everyone", "friends", "nobody"] },
];

export default function ProfileVisibility({ username }) {
  const { t } = useI18n();
  const toast = useToast();
  const [prefs, setPrefs] = useState(null);

  useEffect(() => {
    getJSON("/api/messages/privacy").then((res) => res.ok && setPrefs(res.privacy));
  }, []);

  const save = async (patch) => {
    const prev = prefs;
    setPrefs((p) => ({ ...p, ...patch }));
    const res = await patchJSON("/api/messages/privacy", patch);
    if (!res.ok) {
      setPrefs(prev);
      toast(t("messages.toasts.error"), { icon: "error" });
    } else toast(t("messages.toasts.saved"), { icon: "check" });
  };

  return (
    <motion.section className={styles.section} variants={riseItem} id="profile-visibility">
      <h2 className={`label-large ${styles.sectionTitle}`}>{t("messages.visibility.title")}</h2>
      <div className={styles.card}>
        {prefs === null ? (
          <div className={styles.loadingRow}>
            <span className={styles.skeleton} />
          </div>
        ) : (
          ROWS.map((r) => (
            <div key={r.key} className={styles.stackRow}>
              <span className={styles.rowHead}>
                <Icon name={r.icon} className={styles.rowIcon} />
                <span className={styles.rowText}>
                  <span className="title-medium">{t(`messages.visibility.${r.id}`)}</span>
                  <span className="body-medium muted">{t(`messages.visibility.${r.id}Sub`)}</span>
                </span>
              </span>
              <SegmentedButton label={t(`messages.visibility.${r.id}`)} value={prefs[r.key]} onChange={(v) => v !== prefs[r.key] && save({ [r.key]: v })} options={r.modes.map((v) => ({ value: v, label: t(`messages.visibility.${v}`) }))} />
            </div>
          ))
        )}
        <Link href={`/u/${username}`} className={styles.rowLink}>
          <div className={`${styles.row} ${styles.clickable}`}>
            <Icon name="visibility" className={styles.rowIcon} />
            <span className={styles.rowText}>
              <span className="title-medium">{t("messages.visibility.preview")}</span>
              <span className="body-medium muted">{t("messages.visibility.previewSub")}</span>
            </span>
            <Icon name="chevronRight" flipRtl className={styles.chevron} />
          </div>
        </Link>
      </div>
    </motion.section>
  );
}
