"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import { patchJSON } from "../../lib/api";
import { filiereTrack } from "../../../backend/auth/filieres.js";
import { riseItem } from "../../motion/springs";
import FilierePicker from "../../components/FilierePicker";
import styles from "./Settings.module.css";

export default function FiliereSettings({ user, onUser }) {
  const { t } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const [value, setValue] = useState(filiereTrack(user) ?? "s1");

  const choose = async (next) => {
    if (next === value) return;
    const res = await patchJSON("/api/user/filiere", { filiere: next });
    if (!res.ok) return toast(t("courses.error"), { icon: "error" });
    setValue(next);
    onUser?.(res.user);
    router.refresh();
  };

  return (
    <motion.section className={styles.section} variants={riseItem}>
      <h2 className={`label-large ${styles.sectionTitle}`}>{t("filiere.title")}</h2>
      <div className={styles.card} style={{ padding: 12 }}>
        <FilierePicker value={value} onChange={choose} openOnly />
      </div>
    </motion.section>
  );
}
