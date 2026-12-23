"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { spring } from "../../motion/springs";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import Icon from "../../components/Icon";
import { isOpenFiliere } from "../../../backend/auth/filieres.js";
import styles from "./Courses.module.css";

const SUBJECT_ICONS = { analyse: "functions", algebre: "calculate", electrostatique: "bolt", mecanique: "science", architecture: "apps", programmation: "code" };

export default function TrackPicker({ open, onClose, tracks, current, title, body, firstTime, onSave, saving }) {
  const { t } = useI18n();
  const [value, setValue] = useState(current);
  const [lastOpen, setLastOpen] = useState(false);

  if (open !== lastOpen) {
    setLastOpen(open);
    if (open) setValue(current);
  }

  const isOpen = (id) => isOpenFiliere("1", id);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      icon="school"
      title={title ?? t("courses.picker.title")}
      wide
      actions={
        <>
          {!firstTime && (
            <Button type="button" variant="text" onClick={onClose}>
              {t("common.cancel")}
            </Button>
          )}
          <Button type="button" size="small" onClick={() => onSave(value)} loading={saving} disabled={!isOpen(value)}>
            {firstTime ? t("courses.picker.confirm") : t("common.save")}
          </Button>
        </>
      }
    >
      <p className="body-medium muted" style={{ margin: "0 0 14px", textAlign: "center" }}>
        {body ?? (firstTime ? t("courses.picker.bodyFirst") : t("courses.picker.body"))}
      </p>
      <div className={styles.pickerList} role="radiogroup" aria-label={t("courses.picker.title")}>
        {tracks.map((tr) => {
          const on = tr.id === value;
          return (
            <button key={tr.id} type="button" role="radio" aria-checked={on} className={styles.pickerItem} data-on={on || undefined} disabled={!isOpen(tr.id)} onClick={() => setValue(tr.id)}>
              <span className={styles.pickerText}>
                <span className={styles.pickerName}>
                  {t(`courses.tracks.${tr.id}.name`)}
                  {!isOpen(tr.id) && ` · ${t("filiere.soon")}`}
                </span>
                {tr.subjects.length > 0 && (
                  <span className={styles.pickerSubjects}>
                    {tr.subjects.map((s) => (
                      <span key={s} className={styles.pickerSubject} title={t(`courses.subjects.${s}`)}>
                        <Icon name={SUBJECT_ICONS[s]} size={14} />
                        {t(`courses.subjects.${s}`)}
                      </span>
                    ))}
                  </span>
                )}
              </span>
              <motion.span className={styles.pickerCheck} initial={false} animate={on ? { scale: 1, opacity: 1 } : { scale: 0.4, opacity: 0 }} transition={spring.ios}>
                <Icon name="check" size={18} />
              </motion.span>
            </button>
          );
        })}
      </div>
    </Dialog>
  );
}
