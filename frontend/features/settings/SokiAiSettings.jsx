"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import { deleteJSON } from "../../lib/api";
import { riseItem } from "../../motion/springs";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import Icon from "../../components/Icon";
import styles from "./Settings.module.css";

export default function SokiAiSettings() {
  const { t } = useI18n();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    setBusy(true);
    const res = await deleteJSON("/api/ai/conversations");
    setBusy(false);
    if (!res.ok) return toast(t("sokiAi.settings.error"), { icon: "error" });
    setOpen(false);
    toast(res.count ? t("sokiAi.settings.done") : t("sokiAi.settings.none"), { icon: "delete" });
  };

  return (
    <motion.section className={styles.section} variants={riseItem}>
      <h2 className={`label-large ${styles.sectionTitle}`}>{t("sokiAi.settings.title")}</h2>
      <div className={styles.card}>
        <button type="button" className={`${styles.row} ${styles.clickable}`} onClick={() => setOpen(true)}>
          <Icon name="sparkle" className={styles.rowIcon} />
          <span className={styles.rowText}>
            <span className="title-medium">{t("sokiAi.settings.deleteAll")}</span>
            <span className="body-medium muted">{t("sokiAi.settings.deleteAllSub")}</span>
          </span>
          <Icon name="chevronRight" flipRtl className={styles.chevron} />
        </button>
      </div>
      <Dialog
        open={open}
        onClose={() => !busy && setOpen(false)}
        icon="delete"
        title={t("sokiAi.settings.confirmTitle")}
        actions={
          <>
            <Button variant="text" onClick={() => setOpen(false)} disabled={busy}>
              {t("common.cancel")}
            </Button>
            <Button variant="danger" size="small" onClick={confirm} loading={busy}>
              {t("sokiAi.settings.confirm")}
            </Button>
          </>
        }
      >
        <p className="body-medium muted" style={{ margin: 0, textAlign: "center" }}>
          {t("sokiAi.settings.confirmBody")}
        </p>
      </Dialog>
    </motion.section>
  );
}
