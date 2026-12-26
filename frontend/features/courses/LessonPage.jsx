"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import { postJSON } from "../../lib/api";
import { smoothScrollTo } from "../../lib/smoothScroll";
import { riseItem, spring, stagger } from "../../motion/springs";
import Button from "../../components/Button";
import Icon from "../../components/Icon";
import { ChoiceQuestion, Inline, LessonBody, SubjectBadge, parseBody, sectionsOf } from "./parts";
import { COURSES_AREA } from "./areas";
import OfflineButton from "../offline/OfflineButton";
import { guess, inApp, later } from "../offline/sync";
import { keepEntry } from "../offline/store";
import { openAi } from "../soki-ai/aiWindow";
import styles from "./Courses.module.css";

export default function LessonPage({ view, area = COURSES_AREA, renderBlock }) {
  const { t } = useI18n();
  const router = useRouter();
  const toast = useToast();
  const { course, chapter, lesson, prev, next } = view;
  const [entry, setEntry] = useState(view.entry);
  const [busy, setBusy] = useState(false);
  const blocks = useMemo(() => parseBody(lesson.body), [lesson.body]);
  const sections = useMemo(() => sectionsOf(blocks), [blocks]);
  const toc = lesson.quiz.length ? [...sections, { id: "quiz", title: t("courses.quiz.title") }] : sections;
  const active = useActiveSection(toc);

  useEffect(() => {
    postJSON(`${area.api}/lessons`, { [area.key]: course.slug, lesson: lesson.id, action: "open" });
  }, [area.api, area.key, course.slug, lesson.id]);

  const labels = {
    def: t("courses.blocks.def"),
    thm: t("courses.blocks.thm"),
    warn: t("courses.blocks.warn"),
    tip: t("courses.blocks.tip"),
    example: t("courses.blocks.example"),
    solution: t("courses.blocks.solution"),
    copy: t("courses.blocks.copy"),
    copied: t("courses.blocks.copied"),
    langs: t("courses.blocks.langs"),
  };

  const toggleDone = async () => {
    setBusy(true);
    const res = await postJSON(`${area.api}/lessons`, { [area.key]: course.slug, lesson: lesson.id, action: entry.done ? "uncomplete" : "complete" });
    setBusy(false);
    if (res.status === 0 && inApp()) {
      const action = entry.done ? "uncomplete" : "complete";
      const next = guess(entry, { action });
      later(`${area.api}/lessons`, { [area.key]: course.slug, lesson: lesson.id, action });
      setEntry(next);
      keepEntry(offlineId, next);
      return toast(t("offline.willSync"), { icon: "cloudOff" });
    }
    if (!res.ok) return toast(t("courses.error"), { icon: "error" });
    setEntry(res.entry);
    keepEntry(offlineId, res.entry);
    if (res.entry.done) toast(t("courses.markedDone"), { icon: "checkCircle" });
    router.refresh();
  };

  const onQuizSaved = (res) => {
    const wasDone = entry.done;
    setEntry(res.entry);
    keepEntry(offlineId, res.entry);
    if (res.queued) return;
    if (!wasDone && res.entry.done) toast(t("courses.quiz.unlockedDone"), { icon: "checkCircle" });
    router.refresh();
  };

  const onEntry = (next, doneMessage) => {
    const wasDone = entry.done;
    setEntry(next);
    if (!wasDone && next.done && doneMessage) toast(doneMessage, { icon: "checkCircle" });
    router.refresh();
  };

  const offlineId = `${area.api === "/api/skills" ? "skill" : "lesson"}/${course.slug}/${lesson.id}`;

  const jump = (id) => (e) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) smoothScrollTo(el, { offset: 84 });
  };

  return (
    <motion.div className={styles.page} initial="initial" animate="animate" variants={stagger(0.05, 0.03)}>
      <motion.nav className={styles.crumbs} variants={riseItem} aria-label={t("courses.breadcrumb")}>
        <Link href={area.base} className={styles.crumb}>
          {t(area.title)}
        </Link>
        <Icon name="chevronRight" size={16} flipRtl />
        <Link href={`${area.base}/${course.slug}`} className={styles.crumb}>
          {area.name(course, t)}
        </Link>
        <Icon name="chevronRight" size={16} flipRtl />
        <span className={styles.crumbHere} lang={course.lang} dir="auto">
          {chapter.title}
        </span>
      </motion.nav>

      <div className={styles.lessonLayout}>
        <div className={styles.lessonMain}>
          <motion.header className={styles.lessonHead} variants={riseItem} style={{ "--c": course.color }}>
            <SubjectBadge icon={course.icon} image={course.image} imageBg={course.imageBg} color={course.color} size={48} artSize={64} subject={course.subject} />
            <div className={styles.lessonHeadText}>
              <span className={styles.heroKicker}>
                {t(area.unitN, { n: chapter.index })}
                <span className={styles.dot}>{t("courses.minutes", { n: lesson.minutes })}</span>
                {lesson.quiz.length > 0 && <span className={styles.dot}>{t("courses.quizCount", { n: lesson.quiz.length })}</span>}
              </span>
              <h1 className={styles.lessonTitleBig} lang={course.lang} dir="auto">
                {lesson.title}
              </h1>
              <AnimatePresence initial={false}>
                {entry.done && (
                  <motion.span className={styles.doneBadge} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={spring.ios}>
                    <Icon name="checkCircle" size={16} />
                    {t("courses.done")}
                  </motion.span>
                )}
              </AnimatePresence>
              {(area.api === "/api/skills" || area.api === "/api/courses") && <OfflineButton ids={[offlineId]} />}
              {area.ai && (
                <button type="button" onClick={() => openAi()} className={styles.askAi} data-needs-net="" data-part="ai">
                  <Icon name="sparkle" size={18} />
                  {t("sokiAi.askButton")}
                </button>
              )}
            </div>
          </motion.header>

          {sections.length > 2 && (
            <motion.details className={styles.tocMobile} variants={riseItem}>
              <summary>
                <Icon name="toc" size={20} />
                {t("courses.toc")}
              </summary>
              <nav>
                {toc.map((s) => (
                  <a key={s.id} href={`#${s.id}`} onClick={jump(s.id)} lang={s.id === "quiz" ? undefined : course.lang} dir="auto">
                    <Inline text={s.title} />
                  </a>
                ))}
              </nav>
            </motion.details>
          )}

          <motion.article className={styles.reader} variants={riseItem} lang={course.lang} dir={course.dir} style={{ "--c": course.color }}>
            <LessonBody blocks={blocks} labels={labels} renderBlock={renderBlock ? (b) => renderBlock(b, { entry, onEntry }) : undefined} />
          </motion.article>

          {lesson.quiz.length > 0 && (
            <motion.section id="quiz" className={styles.quizSection} variants={riseItem} style={{ "--c": course.color }}>
              <Quiz area={area} course={course} lesson={lesson} entry={entry} onSaved={onQuizSaved} />
            </motion.section>
          )}

          <motion.footer className={styles.lessonFoot} variants={riseItem}>
            <div className={styles.markRow}>
              <Button variant={entry.done ? "tonal" : "filled"} icon={entry.done ? "checkCircle" : "check"} onClick={toggleDone} loading={busy}>
                {entry.done ? t("courses.markedDoneBtn") : t("courses.markDone")}
              </Button>
              <span className={styles.small}>{entry.done ? t("courses.undoHint") : t("courses.markHint")}</span>
            </div>
            <div className={styles.navRow}>
              {prev ? (
                <Link href={`${area.base}/${course.slug}/${prev.id}`} className={styles.navCard} data-dir="prev">
                  <Icon name="arrowBack" size={20} flipRtl />
                  <span>
                    <span className="label-medium muted">{t("courses.prev")}</span>
                    <span className={styles.navTitle} lang={course.lang} dir="auto">
                      {prev.title}
                    </span>
                  </span>
                </Link>
              ) : (
                <span />
              )}
              {next ? (
                <Link href={`${area.base}/${course.slug}/${next.id}`} className={styles.navCard} data-dir="next">
                  <span>
                    <span className="label-medium muted">{t("courses.next")}</span>
                    <span className={styles.navTitle} lang={course.lang} dir="auto">
                      {next.title}
                    </span>
                  </span>
                  <Icon name="arrowForward" size={20} flipRtl />
                </Link>
              ) : (
                <Link href={`${area.base}/${course.slug}`} className={styles.navCard} data-dir="next">
                  <span>
                    <span className="label-medium muted">{t("courses.next")}</span>
                    <span className={styles.navTitle}>{t("courses.backToSubject")}</span>
                  </span>
                  <Icon name="arrowForward" size={20} flipRtl />
                </Link>
              )}
            </div>
          </motion.footer>
        </div>

        {toc.length > 1 && (
          <aside className={styles.tocAside}>
            <nav className={styles.toc} aria-label={t("courses.toc")}>
              <span className={styles.tocHead}>
                <Icon name="toc" size={18} />
                {t("courses.toc")}
              </span>
              {toc.map((s) => (
                <a key={s.id} href={`#${s.id}`} onClick={jump(s.id)} data-on={active === s.id || undefined} lang={s.id === "quiz" ? undefined : course.lang} dir="auto">
                  <Inline text={s.title} />
                </a>
              ))}
            </nav>
          </aside>
        )}
      </div>
    </motion.div>
  );
}

export function useActiveSection(toc) {
  const [active, setActive] = useState(toc[0]?.id ?? null);
  const ids = toc.map((s) => s.id).join(",");
  useEffect(() => {
    const list = ids ? ids.split(",") : [];
    const onScroll = () => {
      let cur = list[0] ?? null;
      for (const id of list) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < 140) cur = id;
      }
      setActive(cur);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [ids]);
  return active;
}

export function Quiz({ area, course, lesson, entry, onSaved, tabbed = false, tt }) {
  const { t: siteT } = useI18n();
  const t = tt ?? siteT;
  const toast = useToast();
  const qs = lesson.quiz;
  const total = qs.length;
  const [state, setState] = useState({ phase: "intro", index: 0, picked: null, score: 0 });
  const [saving, setSaving] = useState(false);
  const q = qs[state.index];

  const start = () => setState({ phase: "play", index: 0, picked: null, score: 0 });
  const pick = (i) => {
    if (state.picked !== null) return;
    setState((s) => ({ ...s, picked: i, score: s.score + (i === q.answer ? 1 : 0) }));
  };
  const advance = async () => {
    if (state.index + 1 < total) return setState((s) => ({ ...s, index: s.index + 1, picked: null }));
    setState((s) => ({ ...s, phase: "done" }));
    setSaving(true);
    const res = await postJSON(`${area.api}/quiz`, { [area.key]: course.slug, lesson: lesson.id, score: state.score });
    setSaving(false);
    if (res.status === 0 && inApp()) {
      later(`${area.api}/quiz`, { [area.key]: course.slug, lesson: lesson.id, score: state.score });
      toast(t("offline.willSync"), { icon: "cloudOff" });
      return onSaved({ queued: true, entry: { ...entry, best: Math.max(entry.best ?? 0, state.score) } });
    }
    if (!res.ok) return toast(t("courses.error"), { icon: "error" });
    onSaved(res);
  };

  return (
    <div className={styles.quizCard}>
      <AnimatePresence mode="wait" initial={false}>
        {state.phase === "intro" && (
          <motion.div key="intro" className={styles.quizIntro} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
            <span className={styles.quizBadge}>
              <Icon name="help" size={28} />
            </span>
            <h2 className={styles.quizHeading}>{t("courses.quiz.title")}</h2>
            <p className="body-medium muted" style={{ margin: 0 }}>
              {t(tabbed ? "courses.parts.quizIntro" : "courses.quiz.intro", { n: total })}
            </p>
            {entry.best !== null && (
              <p className={styles.quizBest}>
                <Icon name="star" size={16} />
                {t("courses.bestScore", { score: entry.best, total })}
              </p>
            )}
            <Button icon="play" onClick={start}>
              {entry.best !== null ? t("courses.quiz.again") : t("courses.quiz.start")}
            </Button>
          </motion.div>
        )}

        {state.phase === "play" && (
          <motion.div key="play" className={styles.quizPlay} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
            <div className={styles.quizTop}>
              <span className="label-large muted">{t("courses.quiz.questionOf", { n: state.index + 1, total })}</span>
              <span className={styles.quizBar}>
                <motion.span animate={{ width: `${((state.index + (state.picked !== null ? 1 : 0)) / total) * 100}%` }} transition={spring.ios} />
              </span>
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={state.index} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }} lang={course.lang} dir={course.dir}>
                <ChoiceQuestion
                  q={q.q}
                  choices={q.choices}
                  picked={state.picked}
                  answer={q.answer}
                  why={q.why}
                  reveal={state.picked !== null}
                  onPick={pick}
                  labels={{ right: t("courses.quiz.right"), wrong: t("courses.quiz.wrong") }}
                />
              </motion.div>
            </AnimatePresence>
            <div className={styles.quizFoot}>
              <Button onClick={advance} disabled={state.picked === null} icon={state.index + 1 < total ? "arrowForward" : "flag"}>
                {state.index + 1 < total ? t("courses.quiz.next") : t("courses.quiz.finish")}
              </Button>
            </div>
          </motion.div>
        )}

        {state.phase === "done" && (
          <motion.div key="done" className={styles.quizIntro} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={spring.iosSoft}>
            <span className={styles.quizScore} data-good={state.score / total >= 0.6 || undefined}>
              {state.score}
              <small>/{total}</small>
            </span>
            <p className="title-medium" style={{ margin: 0 }}>
              {state.score === total ? t("courses.quiz.perfect") : state.score / total >= 0.6 ? t(tabbed ? "courses.parts.quizGood" : "courses.quiz.good") : t("courses.quiz.retryMsg")}
            </p>
            <p className="body-medium muted" style={{ margin: 0 }}>
              {saving ? t("courses.quiz.saving") : t("courses.bestScore", { score: Math.max(entry.best ?? 0, state.score), total })}
            </p>
            <Button icon="restart" variant="tonal" onClick={start}>
              {t("courses.quiz.again")}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
