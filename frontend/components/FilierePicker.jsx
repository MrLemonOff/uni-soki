"use client";

import { useI18n } from "../i18n/I18nProvider";
import { SEMESTERS, isOpenFiliere } from "../../backend/auth/filieres.js";
import Icon from "./Icon";
import styles from "./FilierePicker.module.css";

export default function FilierePicker({ value, onChange, label, openOnly }) {
  const { t } = useI18n();
  return (
    <div className={styles.picker}>
      <div className={styles.list} role="radiogroup" aria-label={label}>
        {SEMESTERS.map((id) => {
          const selected = value === id;
          const soon = openOnly && !isOpenFiliere("1", id);
          return (
            <button key={id} type="button" role="radio" aria-checked={selected} className={styles.option} data-selected={selected || undefined} disabled={soon} onClick={() => onChange(id)}>
              <span className={styles.name}>{t(`semesters.${id}`)}</span>
              {soon ? (
                <small className={styles.soon}>{t("filiere.soon")}</small>
              ) : (
                <span className={styles.check} aria-hidden="true">
                  <Icon name="check" size={18} />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
