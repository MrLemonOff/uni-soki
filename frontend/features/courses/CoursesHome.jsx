"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import { putJSON } from "../../lib/api";

import { riseItem, stagger } from "../../motion/springs";
import Button from "../../components/Button";
import Icon from "../../components/Icon";
import SokiMascot from "../../mascot/SokiMascot";
import TrackPicker from "./TrackPicker";
import { Bar, ProgressRing, StreakChip, SubjectBadge } from "./parts";
import styles from "./Courses.module.css";

export default function CoursesHome({ data }) {
  const { t } = useI18n();
  const router = useRouter();
  const toast = useToast();
  const [pickerOpen, setPickerOpen] = useState(!data.noLessons && !data.trackChosen);
  const [saving, setSaving] = useState(false);

  const saveTrack = async (track) => {
    setSaving(true);
    const res = await putJSON("/api/courses/track", { track });
    setSaving(false);
    if (!res.ok) return toast(t("courses.error"), { icon: "error" });
    setPickerOpen(false);
    if (track !== data.track || !data.trackChosen) {
      if (data.trackChosen) toast(t("courses.trackSaved", { track: t(`courses.tracks.${track}.name`) }), { icon: "check" });
      router.refresh();
    }
  };

  const closePicker = () => {
    if (!data.trackChosen && !data.noLessons) return saveTrack(data.track);
    setPickerOpen(false);
  };

  if (data.noLessons) {
    return (
      <motion.div className={styles.page} initial="initial" animate="animate" variants={stagger(0.06, 0.04)}>
        <motion.header className={styles.homeHead} variants={riseItem}>
          <h1 className="headline-medium" style={{ margin: 0 }}>
            {t("courses.title")}
          </h1>
          <StreakChip streak={data.streak} t={t} />
        </motion.header>
        <motion.section className={styles.empty} variants={riseItem}>
          <SokiMascot variant="full" className={styles.emptyCat} />
          <p className="title-medium" style={{ margin: 0 }}>
            {t("courses.comingSoon.title")}
          </p>
          <p className="body-medium muted" style={{ margin: 0, maxWidth: 420 }}>
            {t("courses.comingSoon.body", { track: t(`courses.tracks.${data.track}.name`) })}
          </p>
          <Button variant="tonal" onClick={() => setPickerOpen(true)}>
            {t("courses.picker.change")}
          </Button>
        </motion.section>
        <TrackPicker open={pickerOpen} onClose={closePicker} tracks={data.tracks} current={data.track} firstTime={false} onSave={saveTrack} saving={saving} />
      </motion.div>
    );
  }

  const card = data.resume ?? data.start;
  const overallPct = data.overall.total ? data.overall.done / data.overall.total : 0;

  return (
    <motion.div className={styles.page} initial="initial" animate="animate" variants={stagger(0.06, 0.04)}>
      <motion.header className={styles.homeHead} variants={riseItem}>
        <div className={styles.homeTitle}>
          <h1 className="headline-medium" style={{ margin: 0 }}>
            {t("courses.title")}
          </h1>
          <button type="button" className={styles.trackChip} onClick={() => setPickerOpen(true)}>
            <Icon name="school" size={18} />
            <span>{t(`courses.tracks.${data.track}.name`)}</span>
            <span className={styles.trackChange}>
              <Icon name="swap" size={16} />
              {t("courses.changeTrack")}
            </span>
          </button>
        </div>
        <StreakChip streak={data.streak} t={t} />
      </motion.header>

      {card ? (
        <motion.section variants={riseItem}>
          <Link href={`/courses/${card.course}/${card.lesson}`} className={styles.resume} style={{ "--c": card.color }}>
            <span className={styles.resumeGlow} aria-hidden="true" />
            <SubjectBadge icon={card.icon} color={card.color} size={56} artSize={84} subject={card.subject} />
            <span className={styles.resumeText}>
              <span className={styles.resumeKicker}>
                {data.resume ? t("courses.continueTitle") : t("courses.startTitle")}
                <span className={styles.dot}>{t(`courses.subjects.${card.subject}`)}</span>
              </span>
              <span className={styles.resumeLesson} lang={card.lang} dir="auto">
                {card.title}
              </span>
              <span className={styles.resumeChapter} lang={card.lang} dir="auto">
                {card.chapter}
              </span>
              <span className={styles.resumeBar}>
                <Bar value={card.stats.total ? card.stats.done / card.stats.total : 0} color={card.color} />
                <span className="label-medium muted">{t("courses.lessonsOf", { done: card.stats.done, total: card.stats.total })}</span>
              </span>
            </span>
            <span className={styles.resumeBtn}>
              <span className={styles.resumeBtnLabel}>{data.resume ? t("courses.continue") : t("courses.start")}</span>
              <Icon name="arrowForward" size={20} flipRtl />
            </span>
          </Link>
        </motion.section>
      ) : (
        data.subjects.length > 0 &&
        data.overall.total > 0 && (
          <motion.section className={styles.allDone} variants={riseItem}>
            <Icon name="trophy" size={28} />
            <div>
              <p className="title-medium" style={{ margin: 0 }}>
                {t("courses.allDoneTitle")}
              </p>
              <p className="body-medium muted" style={{ margin: 0 }}>
                {t("courses.allDoneBody")}
              </p>
            </div>
          </motion.section>
        )
      )}

      <motion.section className={styles.summary} variants={riseItem}>
        <div className={styles.summaryItem}>
          <ProgressRing value={overallPct} size={52} stroke={5} label={t("courses.overall")}>
            <span className={styles.ringPct}>{Math.round(overallPct * 100)}%</span>
          </ProgressRing>
          <span className={styles.summaryText}>
            <span className={styles.sumTitle}>{t("courses.overall")}</span>
            <span className={styles.small}>{t("courses.lessonsOf", { done: data.overall.done, total: data.overall.total })}</span>
          </span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryIcon} data-kind="done">
            <Icon name="checkCircle" size={24} />
          </span>
          <span className={styles.summaryText}>
            <span className={styles.sumTitle}>{t("courses.completedCount", { n: data.completedAll })}</span>
            <span className={`${styles.small} ${styles.summaryHint}`}>{t("courses.completedHint")}</span>
          </span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryIcon} data-kind="streak" data-on={data.streak.today || undefined}>
            <Icon name="flame" size={24} />
          </span>
          <span className={styles.summaryText}>
            <span className={styles.sumTitle}>{t("courses.streakDays", { n: data.streak.current })}</span>
            <span className={`${styles.small} ${styles.summaryHint}`}>{data.streak.today ? t("courses.streakToday") : t("courses.streakKeep")}</span>
          </span>
        </div>
      </motion.section>

      <motion.section variants={riseItem}>
        <h2 className={styles.sectionHead}>{t("courses.subjectsTitle")}</h2>
        {data.subjects.length === 0 ? (
          <div className={styles.empty}>
            <SokiMascot variant="full" className={styles.emptyCat} />
            <p className="title-medium" style={{ margin: 0 }}>
              {t("courses.emptyTitle")}
            </p>
          </div>
        ) : (
          <motion.div className={styles.subjectGrid} initial="initial" animate="animate" variants={stagger(0.05, 0.08)}>
            {data.subjects.map((s) => {
              const pct = s.total ? s.done / s.total : 0;
              return (
                <motion.div key={s.slug} variants={riseItem}>
                  <Link href={`/courses/${s.slug}`} className={styles.subjectCard} style={{ "--c": s.color }}>
                    <span className={styles.subjectTop}>
                      <SubjectBadge icon={s.icon} color={s.color} size={48} artSize={104} subject={s.subject} />
                      <ProgressRing value={pct} size={48} stroke={4} color={s.color} label={t("courses.progressLabel", { pct: Math.round(pct * 100) })}>
                        <span className={styles.ringSmall}>{Math.round(pct * 100)}%</span>
                      </ProgressRing>
                    </span>
                    <span className={styles.subjectName}>{t(`courses.subjects.${s.subject}`)}</span>
                    <span className={styles.small}>
                      {t("courses.chaptersCount", { n: s.chapters })}
                      <span className={styles.dot}>{s.total ? t("courses.lessonsOf", { done: s.done, total: s.total }) : t("courses.soonAll")}</span>
                    </span>
                    {s.readyChapters < s.chapters && s.total > 0 && (
                      <span className={styles.subjectSoon}>{t("courses.readyOf", { ready: s.readyChapters, total: s.chapters })}</span>
                    )}
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </motion.section>

      <TrackPicker open={pickerOpen} onClose={closePicker} tracks={data.tracks} current={data.track} firstTime={!data.trackChosen} onSave={saveTrack} saving={saving} />
    </motion.div>
  );
}
