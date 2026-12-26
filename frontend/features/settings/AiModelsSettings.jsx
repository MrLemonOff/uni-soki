"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { getJSON } from "../../lib/api";
import { riseItem } from "../../motion/springs";
import Icon from "../../components/Icon";
import { MODELS, PROVIDER_INFO, PROVIDERS } from "../../../backend/ai/providers/models";
import KeyDialog from "../soki-ai/KeyDialog";
import styles from "./Settings.module.css";
import { useSite } from "../../site/SiteContext";

const ORDER = ["google", "groq", "openrouter"].filter((id) => PROVIDERS.includes(id));

export default function AiModelsSettings() {
  const { providersOff, off } = useSite();
  const order = ORDER.filter((id) => !providersOff.includes(id));
  const { t } = useI18n();
  const [data, setData] = useState({ keys: {}, server: {} });
  const [open, setOpen] = useState(null);

  useEffect(() => {
    let alive = true;
    getJSON("/api/ai/keys").then((res) => {
      if (!alive || !res.ok) return;
      setData({ keys: res.keys, server: res.server });
      if (window.location.hash === "#ai-models") document.getElementById("ai-models")?.scrollIntoView({ block: "start" });
    });
    return () => {
      alive = false;
    };
  }, []);

  const status = (id) => {
    if (data.keys[id]) return t("sokiAi.keys.saved", { last4: data.keys[id].last4 });
    return t("sokiAi.keys.none");
  };

  const onSaved = (id, key) => {
    setData((d) => ({ ...d, keys: { ...d.keys, [id]: key } }));
    setOpen(null);
  };

  const onRemoved = (id) => {
    setData((d) => {
      const keys = { ...d.keys };
      delete keys[id];
      return { ...d, keys };
    });
    setOpen(null);
  };

  return (
    <motion.section className={styles.section} id="ai-models" variants={riseItem}>
      <h2 className={`label-large ${styles.sectionTitle}`}>{t("sokiAi.keys.title")}</h2>
      <div className={styles.card}>
        {order.map((id) => (
          <button key={id} type="button" className={`${styles.row} ${styles.clickable}`} onClick={() => setOpen(id)}>
            <Icon name={data.keys[id] ? "checkCircle" : "lock"} className={styles.rowIcon} />
            <span className={styles.rowText}>
              <span className="title-medium">{PROVIDER_INFO[id].name}</span>
              <span className="body-medium muted">{status(id)}</span>
              <span className="body-small muted">
                <bdi>{MODELS.filter((m) => m.provider === id).map((m) => m.name).join(", ")}</bdi>
              </span>
            </span>
            <Icon name="chevronRight" flipRtl className={styles.chevron} />
          </button>
        ))}
      </div>
      <p className="body-small muted" style={{ margin: 0, padding: "0 16px" }}>
        {t("sokiAi.keys.intro")}
      </p>
      {!off?.includes("keys") && (
        <Link href="/keys" className={styles.keysLink}>
          {t("sokiAi.keys.guide.link")}
          <Icon name="chevronRight" flipRtl size={18} />
        </Link>
      )}
      <KeyDialog provider={open} onClose={() => setOpen(null)} onSaved={onSaved} onRemoved={onRemoved} />
    </motion.section>
  );
}
