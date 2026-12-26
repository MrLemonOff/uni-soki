"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { riseItem, spring, stagger } from "../../motion/springs";
import Button from "../../components/Button";
import Icon from "../../components/Icon";
import SokiMascot from "../../mascot/SokiMascot";
import { useToast } from "../../components/Providers";
import { postJSON } from "../../lib/api";
import { ProgressRing, SubjectBadge } from "./parts";
import { COURSES_AREA } from "./areas";
import { findLab } from "../lab/experiments";
import OfflineButton from "../offline/OfflineButton";
import styles from "./Courses.module.css";

export default function SubjectPage({ view, area = COURSES_AREA, more }) {
  const { t } = useI18n();
  const router = useRouter();
  const toast = useToast();
  const [marks, setMarks] = useState({});
  const [busyId, setBusyId] = useState(null);
  const { course, progress, stats, resume, started } = view;
  const resumeChapter = course.lessons.find((l) => l.id === resume)?.chapter ?? null;
  const [openIds, setOpenIds] = useState(() => new Set(resumeChapter ? [resumeChapter] : course.chapters.find((c) => c.lessons.length) ? [course.chapters.find((c) => c.lessons.length).id] : []));
  const pct = stats.total ? stats.done / stats.total : 0;
  const empty = course.chapters.length === 0;

  const toggle = (id) =>
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const setDone = async (lessonId, done) => {
    setBusyId(lessonId);
    const res = await postJSON(`${area.api}/lessons`, { [area.key]: course.slug, lesson: lessonId, action: done ? "complete" : "uncomplete" });
    setBusyId(null);
    if (!res.ok) return toast(t("courses.error"), { icon: "error" });
    setMarks((m) => ({ ...m, [lessonId]: Boolean(res.entry?.done) }));
    if (res.entry?.done) toast(t("courses.markedDone"), { icon: "checkCircle" });
    router.refresh();
  };

  const [kickerMain, ...kickerRest] = area.kicker(course, t);
  const name = area.name(course, t);
  let lastPart = null;

  const renderLesson = (l) => {
    const e = progress[l.id] ?? {};
    const done = marks[l.id] ?? Boolean(e.done);
    return (
      <li key={l.id} data-menu-item>
        <div className={styles.lessonRow} data-done={done || undefined} data-current={l.id === resume || undefined}>
          <button
            type="button"
            className={styles.lessonTick}
            data-menu="checkCircle"
            onClick={() => setDone(l.id, !done)}
            disabled={busyId === l.id}
            aria-pressed={done}
            aria-label={t(done ? "courses.parts.wholeChecked" : "courses.parts.wholeCheck")}
            title={t(done ? "courses.parts.wholeChecked" : "courses.parts.wholeCheck")}
          >
            {done ? <Icon name="check" size={16} /> : <Icon name={area.lessonIcon ? area.lessonIcon(l) : "book"} size={16} />}
          </button>
          <Link data-menu="play" data-menu-label={t("ctx.open")} href={`${area.base}/${course.slug}/${l.id}`} className={styles.lessonLink}>
            <span className={styles.lessonText}>
              <span className={styles.lessonTitle} lang={course.lang} dir="auto">
                {l.title}
              </span>
              <span className={styles.lessonMeta}>
                {t("courses.minutes", { n: l.minutes })}
                {area.lessonMeta?.(l, e, t)?.map((m) => (
                  <span key={m} className={styles.dot}>
                    {m}
                  </span>
                ))}
                {l.quizCount > 0 && (
                  <span className={styles.dot}>
                    {e.best !== null && e.best !== undefined ? t("courses.bestScore", { score: e.best, total: l.quizCount }) : t("courses.quizCount", { n: l.quizCount })}
                  </span>
                )}
              </span>
            </span>
            {l.id === resume && <span className={styles.upNext}>{started ? t("courses.upNext") : t("courses.startHere")}</span>}
            <Icon name="chevronRight" size={20} flipRtl className={styles.lessonArrow} />
          </Link>
        </div>
      </li>
    );
  };

  return (
    <motion.div className={styles.page} initial="initial" animate="animate" variants={stagger(0.05, 0.03)}>
      <motion.nav className={styles.crumbs} variants={riseItem} aria-label={t("courses.breadcrumb")}>
        <Link href={area.base} className={styles.crumb}>
          {t(area.title)}
        </Link>
        <Icon name="chevronRight" size={16} flipRtl />
        <span className={styles.crumbHere}>{name}</span>
      </motion.nav>

      <motion.header className={styles.subjectHero} variants={riseItem} style={{ "--c": course.color }}>
        <div className={styles.subjectHeroMain}>
          <SubjectBadge icon={course.icon} image={course.image} imageBg={course.imageBg} color={course.color} size={64} artSize={88} subject={course.subject} />
          <div className={styles.subjectHeroText}>
            <span className={styles.heroKicker}>
              {kickerMain}
              {kickerRest.map((k) => (
                <span key={k} className={styles.dot}>
                  {k}
                </span>
              ))}
            </span>
            <h1 className={styles.subjectTitle}>{name}</h1>
            {area.describe && <p className={styles.subjectLead}>{area.describe(course, t)}</p>}
            {empty ? (
              <span className={styles.soonChip}>{t("courses.soonCourse")}</span>
            ) : (
              <span className="body-medium muted">
                {t(area.unitsCount, { n: stats.chapters })}
                <span className={styles.dot}>{t("courses.lessonsCount", { n: stats.total })}</span>
              </span>
            )}
          </div>
        </div>
        {!empty && (
        <div className={styles.subjectHeroSide}>
          <ProgressRing value={pct} size={88} stroke={7} color={course.color} label={t("courses.progressLabel", { pct: Math.round(pct * 100) })}>
            <span className={styles.ringBig}>{Math.round(pct * 100)}%</span>
            <span className={styles.ringCaption}>{t("courses.lessonsOf", { done: stats.done, total: stats.total })}</span>
          </ProgressRing>
          {resume && (
            <Button icon={started ? "play" : "flag"} onClick={() => router.push(`${area.base}/${course.slug}/${resume}`)}>
              {started ? t("courses.resume") : t("courses.start")}
            </Button>
          )}
        </div>
        )}
      </motion.header>

      {!empty && (
        <nav className={styles.moreRow} aria-label={t("courses.more.title")}>
          {more?.tds > 0 && (
            <Link href={`/tds?subject=${course.subject}`} data-part="tds">
              <Icon name="exam" size={18} />
              {t("courses.more.tds", { n: more.tds })}
            </Link>
          )}
          {more?.finals > 0 && (
            <Link href={`/finals?subject=${course.subject}`} data-part="finals">
              <Icon name="history" size={18} />
              {t("courses.more.finals", { n: more.finals })}
            </Link>
          )}
          {findLab(course.subject) && (
            <Link href={`/lab/${course.subject}`} data-part="lab">
              <Icon name={course.subject === "programmation" ? "code" : "science"} size={18} />
              {t(course.subject === "programmation" ? "courses.more.editor" : "courses.more.lab")}
            </Link>
          )}
          <OfflineButton ids={course.lessons.map((l) => `lesson/${course.slug}/${l.id}`)} />
        </nav>
      )}

      {empty && (
        <motion.div className={styles.courseEmpty} variants={riseItem}>
          <SokiMascot variant="full" className={styles.courseEmptyCat} />
          <p className="title-medium" style={{ margin: 0 }}>
            {t("courses.emptyCourseTitle")}
          </p>
          <p className="body-medium muted" style={{ margin: 0 }}>
            {t("courses.emptyCourseBody")}
          </p>
          <Link href={area.base} className={styles.courseEmptyLink}>
            <Icon name="arrowBack" size={18} flipRtl />
            {t(area.title)}
          </Link>
        </motion.div>
      )}

      {!empty && <motion.ol className={styles.path} variants={riseItem} style={{ "--c": course.color }}>
        {course.chapters.map((c, index) => {
          const soon = c.lessons.length === 0;
          const done = c.lessons.filter((l) => progress[l.id]?.done).length;
          const complete = !soon && done === c.lessons.length;
          const open = openIds.has(c.id);
          const single = c.lessons.length === 1;
          const showPart = c.part && c.part !== lastPart;
          lastPart = c.part;
          return (
            <li key={c.id} className={styles.pathItem} data-soon={soon || undefined} data-complete={complete || undefined} data-current={c.id === resumeChapter || undefined} data-part={showPart || undefined}>
              {showPart && (
                <span className={styles.pathPart} lang={course.lang} dir="auto">
                  {c.part}
                </span>
              )}
              {single ? (
                <div className={styles.pathRow} data-single="">
                  <span className={styles.pathNode} aria-hidden="true">
                    {complete ? <Icon name="check" size={20} /> : index + 1}
                  </span>
                  <ul className={styles.lessons}>
                    {renderLesson(c.lessons[0])}
                  </ul>
                </div>
              ) : (
              <div className={styles.pathRow}>
                <span className={styles.pathNode} aria-hidden="true">
                  {complete ? <Icon name="check" size={20} /> : soon ? <Icon name="lock" size={16} /> : index + 1}
                </span>
                <button type="button" className={styles.chapterBtn} onClick={() => !soon && toggle(c.id)} disabled={soon} aria-expanded={soon ? undefined : open}>
                  <span className={styles.chapterText}>
                    <span className={styles.chapterTitle} lang={course.lang} dir="auto">
                      {c.title}
                    </span>
                    <span className={styles.chapterMeta}>
                      {soon ? (
                        <span className={styles.soonChip}>{t("courses.soon")}</span>
                      ) : (
                        <>
                          <span>{t("courses.lessonsOf", { done, total: c.lessons.length })}</span>
                          <span className={styles.miniBar}>
                            <motion.span initial={false} animate={{ width: `${(done / c.lessons.length) * 100}%` }} transition={spring.iosSoft} />
                          </span>
                        </>
                      )}
                    </span>
                  </span>
                  {!soon && (
                    <motion.span className={styles.chapterChevron} animate={{ rotate: open ? 180 : 0 }} transition={spring.ios}>
                      <Icon name="expand" size={22} />
                    </motion.span>
                  )}
                </button>
              </div>
              )}
              <AnimatePresence initial={false}>
                {open && !soon && !single && (
                  <motion.div
                    className={styles.lessonsWrap}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ height: spring.iosSoft, opacity: { duration: 0.18 } }}
                  >
                    <ul className={styles.lessons}>
                      {c.lessons.map((l) => {
                        return renderLesson(l);
                      })}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </motion.ol>}
    </motion.div>
  );
}
