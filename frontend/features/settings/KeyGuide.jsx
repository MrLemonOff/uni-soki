"use client";

import { useI18n } from "../../i18n/I18nProvider";
import { PROVIDER_INFO } from "../../../backend/ai/providers/models";
import Button from "../../components/Button";
import Icon from "../../components/Icon";
import styles from "./KeyGuide.module.css";

const STEPS = [1, 2, 3, 4, 5];

export default function KeyGuide({ providers, onAdd }) {
  const { t } = useI18n();
  return (
    <div className={styles.guide}>
      <div className={styles.head}>
        <h3 className="title-medium">{t("sokiAi.keys.guide.title")}</h3>
        <p className="body-medium muted">{t("sokiAi.keys.guide.lead")}</p>
      </div>
      {providers.map((id, i) => (
        <details key={id} className={styles.item} name="key-guide" open={i === 0}>
          <summary className={styles.summary}>
            <span className="title-medium">{PROVIDER_INFO[id].name}</span>
            <span className={styles.tag} data-free={PROVIDER_INFO[id].free || undefined}>
              {t(PROVIDER_INFO[id].free ? "sokiAi.keys.guide.free" : "sokiAi.keys.guide.paid")}
            </span>
            <Icon name="chevronRight" flipRtl className={styles.chevron} />
          </summary>
          <div className={styles.body}>
            <ol className={`body-medium ${styles.steps}`}>
              {STEPS.map((n) => (
                <li key={n}>{t(`sokiAi.keys.guide.${id}.s${n}`)}</li>
              ))}
            </ol>
            <p className={`body-small ${styles.note}`}>{t(`sokiAi.keys.notes.${id}`)}</p>
            <div className={styles.actions}>
              <a className={styles.link} href={PROVIDER_INFO[id].keyUrl} target="_blank" rel="noopener noreferrer">
                {t("sokiAi.keys.steps.open", { name: PROVIDER_INFO[id].name })}
                <Icon name="openNew" size={16} />
              </a>
              <Button size="small" variant="tonal" icon="lock" onClick={() => onAdd(id)}>
                {t("sokiAi.keys.guide.add")}
              </Button>
            </div>
          </div>
        </details>
      ))}
      <p className={`body-small muted ${styles.safety}`}>{t("sokiAi.keys.guide.safety")}</p>
    </div>
  );
}
