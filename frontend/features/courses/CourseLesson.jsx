"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import ar from "../../i18n/dictionaries/ar";
import fr from "../../i18n/dictionaries/fr";
import en from "../../i18n/dictionaries/en";
import { useToast } from "../../components/Providers";
import { postJSON } from "../../lib/api";
import { smoothScrollTo } from "../../lib/smoothScroll";
import { riseItem, spring, stagger } from "../../motion/springs";
import Button from "../../components/Button";
import Icon from "../../components/Icon";
import { Inline } from "./Inline";
import { LessonBody, SubjectBadge, parseBody } from "./parts";
import { Quiz, useActiveSection } from "./LessonPage";
import Animation from "./Animation";
import LanguageMenu from "../../components/LanguageMenu";
import DownloadPdf, { ShareLesson, ToBoard } from "./DownloadPdf";
import { COURSES_AREA } from "./areas";
import OfflineButton from "../offline/OfflineButton";
import { guess, inApp, later } from "../offline/sync";
import { keepEntry } from "../offline/store";
import { openAi } from "../soki-ai/aiWindow";
import { StudyTogether } from "../embeds/PageLinks";
import styles from "./Courses.module.css";
import { experimentsOfLesson } from "../lab/experiments";
import LessonLab, { hasCode } from "../lab/LessonLab";
import { useRoomProgress, useSharedState } from "../../live/shared";
import { scriptOf } from "../tds/script";
import { useSite } from "../../site/SiteContext";

const DICTS = { ar, fr, en };
const TAB_ICONS = { lesson: "book", animation: "play", exercises: "checklist", quiz: "help", lab: "science" };
const LANG_KEY = "soki_lesson_lang";

const lookup = (dict, key) => key.split(".").reduce((node, part) => (node == null ? node : node[part]), dict);

function makeLt(lang) {
  return (key, vars) => {
    let text = lookup(DICTS[lang], key) ?? lookup(DICTS.en, key) ?? key;
    if (typeof text === "string" && vars) text = text.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? `{${k}}`);
    return text;
  };
}

function groupSections(blocks) {
  const groups = [];
  let cur = null;
  for (const b of blocks) {
    if (b.type === "h") {
      cur = { title: b.text, blocks: [] };
      groups.push(cur);
    } else if (cur) cur.blocks.push(b);
    else {
      cur = { title: null, blocks: [b] };
      groups.push(cur);
    }
  }
  return groups;
}

export default function CourseLesson({ view, area = COURSES_AREA }) {
  const { t, lang: siteLang } = useI18n();
  const { off } = useSite();
  const router = useRouter();
  const toast = useToast();
  const { course, chapter, lesson, prev, next } = view;
  const [entry, setEntry] = useState(view.entry);
  const [tab, setTab] = useState("lesson");
  const [busy, setBusy] = useState(null);

  const langs = useMemo(() => [course.lang, ...Object.keys(lesson.translations ?? {})], [course.lang, lesson.translations]);
  const [lang, setLang] = useState(() => (langs.includes(siteLang) ? siteLang : course.lang));
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved && langs.includes(saved)) setLang(saved);
    } catch {}
  }, [langs]);
  const pickLang = (code) => {
    setLang(code);
    try {
      localStorage.setItem(LANG_KEY, code);
    } catch {}
  };

  const variant = lang === course.lang ? { title: lesson.title, body: lesson.body, quiz: lesson.quiz, exercises: lesson.exercises } : lesson.translations[lang];
  const dir = lang === "ar" ? "rtl" : "ltr";
  const lt = useMemo(() => makeLt(lang), [lang]);
  const labels = useMemo(() => ({ ...DICTS[lang].courses.blocks, ...DICTS[lang].courses.parts }), [lang]);

  const hasAnimation = lesson.animation.length > 0;
  const deckLesson = useMemo(() => ({ title: variant.title, body: variant.body, kick: lang === course.lang ? chapter.title : "" }), [variant.title, variant.body, lang, course.lang, chapter.title]);
  const experiments = useMemo(() => experimentsOfLesson(course.slug, lesson.id), [course.slug, lesson.id]);
  const tabs = useMemo(() => {
    const list = ["lesson"];
    if (hasAnimation) list.push("animation");
    if (variant.exercises.length) list.push("exercises");
    if (variant.quiz.length) list.push("quiz");
    if ((experiments.length || hasCode(course.slug, lesson.body)) && !off.includes("lab")) list.push("lab");
    return list;
  }, [hasAnimation, variant.exercises.length, variant.quiz.length, experiments.length, course.slug, lesson.body, off]);
  const tracked = lesson.parts;
  const isChecked = (p) => entry.done || entry.parts[p];
  const doneCount = tracked.filter(isChecked).length;
  const sectionDone = (i) => entry.done || entry.sections.includes(`s${i}`);

  useEffect(() => {
    postJSON(`${area.api}/lessons`, { [area.key]: course.slug, lesson: lesson.id, action: "open" });
  }, [area.api, area.key, course.slug, lesson.id]);

  const apply = (res) => {
    const wasDone = entry.done;
    setEntry(res.entry);
    keepEntry(offlineId, res.entry);
    if (res.queued) return;
    if (!wasDone && res.entry.done) toast(t("courses.parts.autoDone"), { icon: "checkCircle" });
    router.refresh();
  };

  const offlineId = `lesson/${course.slug}/${lesson.id}`;
  const keepForLater = (payload) => {
    const next = guess(entry, payload);
    later(`${area.api}/lessons`, { [area.key]: course.slug, lesson: lesson.id, ...payload });
    setEntry(next);
    keepEntry(offlineId, next);
    toast(t("offline.willSync"), { icon: "cloudOff" });
  };

  const send = async (key, payload) => {
    setBusy(key);
    const res = await postJSON(`${area.api}/lessons`, { [area.key]: course.slug, lesson: lesson.id, ...payload });
    setBusy(null);
    if (res.status === 0 && inApp()) return keepForLater(payload);
    if (!res.ok) return toast(t("courses.error"), { icon: "error" });
    apply(res);
  };

  const togglePart = (part) => send(part, { action: isChecked(part) ? "part_off" : "part_on", part });
  const toggleSection = (i) => send(`s${i}`, { action: sectionDone(i) ? "section_off" : "section_on", section: `s${i}` });

  const toggleWhole = async () => {
    setBusy("whole");
    const res = await postJSON(`${area.api}/lessons`, { [area.key]: course.slug, lesson: lesson.id, action: entry.done ? "uncomplete" : "complete" });
    setBusy(null);
    if (res.status === 0 && inApp()) return keepForLater({ action: entry.done ? "uncomplete" : "complete" });
    if (!res.ok) return toast(t("courses.error"), { icon: "error" });
    setEntry(res.entry);
    keepEntry(offlineId, res.entry);
    if (res.entry.done) toast(t("courses.markedDone"), { icon: "checkCircle" });
    router.refresh();
  };

  const goTab = (id) => {
    setTab(id);
    const el = document.getElementById("lesson-tabs");
    if (el) smoothScrollTo(el, { offset: 84 });
  };

  const onWatched = () => {
    if (!isChecked("animation")) send("animation", { action: "part_on", part: "animation" });
  };

  const partLabel = (p) => t(`courses.parts.${p}`);
  const nextTab = tabs[tabs.indexOf(tab) + 1] ?? null;
  const sectionTotal = lesson.sectionCount;
  const sectionsDone = entry.done ? sectionTotal : entry.sections.length;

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

      <div className={styles.partsMain}>
        <motion.header className={styles.lessonHead} variants={riseItem} style={{ "--c": course.color }}>
          <SubjectBadge icon={course.icon} image={course.image} imageBg={course.imageBg} color={course.color} size={48} artSize={64} subject={course.subject} />
          <div className={styles.lessonHeadText}>
            <span className={styles.heroKicker}>
              {t(area.unitN, { n: chapter.index })}
              <span className={styles.dot}>{t("courses.minutes", { n: lesson.minutes })}</span>
              <span className={styles.dot}>{t("courses.parts.progress", { done: doneCount, total: tracked.length })}</span>
            </span>
            <h1 className={styles.lessonTitleBig} lang={lang} dir={dir}>
              {variant.title}
            </h1>
            <AnimatePresence initial={false}>
              {entry.done && (
                <motion.span className={styles.doneBadge} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={spring.ios}>
                  <Icon name="checkCircle" size={16} />
                  {t("courses.done")}
                </motion.span>
              )}
            </AnimatePresence>
            <div className={styles.headActions}>
              {area.api === "/api/courses" && <OfflineButton ids={[offlineId]} />}
              <span data-needs-net="" style={{ display: "flex", flexWrap: "wrap", gap: "inherit" }}>
              {area.api === "/api/courses" && <DownloadPdf course={course} lesson={lesson} langs={langs} lang={lang} tab={tab} hasExercises={Boolean(variant.exercises?.length)} hasQuiz={Boolean(variant.quiz?.length)} />}
              {area.ai && (
                <button type="button" onClick={() => openAi()} className={styles.askAi} data-needs-net="" data-part="ai">
                  <Icon name="sparkle" size={18} />
                  {t("sokiAi.askButton")}
                </button>
              )}
              {area.api === "/api/courses" && <ToBoard title={variant.title} body={variant.body} lang={lang} labels={labels} />}
              <ShareLesson title={variant.title} />
              {area === COURSES_AREA && <StudyTogether className={styles.askAi} />}
              {area === COURSES_AREA && (
                <Link href={`/easy/${lesson.id}`} className={styles.askAi} data-part="easy">
                  <Icon name="lightbulb" size={18} />
                  {t("nav.easy")}
                </Link>
              )}
              </span>
              {langs.length > 1 && (
                <span className={styles.langInline}>
                  <LanguageMenu codes={langs} value={lang} onSelect={pickLang} label={t("courses.parts.lessonLang")} />
                </span>
              )}
            </div>
          </div>
        </motion.header>

        <motion.div className={styles.wholeCard} variants={riseItem} data-on={entry.done || undefined} style={{ "--c": course.color }}>
          <button type="button" className={styles.wholeBtn} onClick={toggleWhole} disabled={busy === "whole"} aria-pressed={entry.done} data-on={entry.done || undefined}>
            <Icon name={entry.done ? "checkCircle" : "circle"} size={26} />
            <span>{entry.done ? t("courses.parts.wholeChecked") : t("courses.parts.wholeCheck")}</span>
          </button>
          <span className={styles.small}>{t("courses.parts.wholeHint")}</span>
        </motion.div>

        <motion.div id="lesson-tabs" className={styles.partTabs} role="tablist" aria-label={t("courses.parts.nav")} variants={riseItem} style={{ "--c": course.color }}>
          {tabs.map((p) => {
            const trackedPart = tracked.includes(p);
            const checked = trackedPart && isChecked(p);
            return (
              <button key={p} type="button" role="tab" id={`tab-${p}`} aria-selected={tab === p} className={styles.partTab} data-on={tab === p || undefined} onClick={() => setTab(p)}>
                <Icon name={TAB_ICONS[p]} size={20} />
                <span>{partLabel(p)}</span>
                {trackedPart && (
                  <span className={styles.partMark} data-on={checked || undefined} title={t(checked ? "courses.parts.checked" : "courses.parts.unchecked", { part: partLabel(p) })}>
                    <Icon name={checked ? "checkCircle" : "circle"} size={18} />
                  </span>
                )}
              </button>
            );
          })}
        </motion.div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={`${tab}-${lang}`} role="tabpanel" aria-labelledby={`tab-${tab}`} className={styles.partPanel} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}>
            {tab === "lesson" && (
              <LessonPart
                body={variant.body}
                lang={lang}
                dir={dir}
                color={course.color}
                labels={labels}
                lt={lt}
                sectionDone={sectionDone}
                onToggle={toggleSection}
                busy={busy}
                done={sectionsDone}
                total={sectionTotal}
                tocLabel={t("courses.toc")}
                progressLabel={t("courses.parts.sectionsProgress", { done: sectionsDone, total: sectionTotal })}
              />
            )}
            {tab === "animation" && (
              <Animation id={lesson.animation} lang={lang} dir={dir} onWatched={onWatched} lesson={deckLesson} />
            )}
            {tab === "exercises" && <ExercisesPart exercises={variant.exercises} lang={lang} dir={dir} color={course.color} labels={labels} lt={lt} />}
            {tab === "quiz" && (
              <section className={styles.quizSection} style={{ "--c": course.color }}>
                <Quiz area={area} course={{ ...course, lang, dir }} lesson={{ ...lesson, quiz: variant.quiz }} entry={entry} onSaved={apply} tabbed tt={lt} />
                {lesson.quizzes > 0 && (
                  <p className={styles.moreQuiz}>
                    {Array.from({ length: lesson.quizzes }, (_, i) => (
                      <Link key={i} href={`/arena/quiz/${lesson.id}-${i + 1}`} data-part="arena">
                        <Icon name="target" size={18} />
                        {lt("quiz.part", { n: i + 1 })}
                      </Link>
                    ))}
                    <span>{lt("courses.parts.moreQuiz")}</span>
                  </p>
                )}
              </section>
            )}

            {tab === "lab" && (
              <LessonLab experiments={experiments} body={lesson.body} />
            )}

            {tab !== "lesson" && tracked.includes(tab) && (
              <div className={styles.markRow}>
                <Button variant={isChecked(tab) ? "tonal" : "filled"} icon={isChecked(tab) ? "checkCircle" : "check"} onClick={() => togglePart(tab)} loading={busy === tab}>
                  {isChecked(tab) ? t("courses.parts.partDone") : t("courses.parts.markPart")}
                </Button>
                {nextTab && (
                  <Button variant="text" icon="arrowForward" onClick={() => goTab(nextTab)}>
                    {t("courses.parts.next")}
                  </Button>
                )}
                {isChecked(tab) && <span className={styles.small}>{t("courses.parts.partHint")}</span>}
              </div>
            )}
            {(tab === "lesson" || !tracked.includes(tab)) && nextTab && (
              <div className={styles.markRow}>
                <Button variant="tonal" icon="arrowForward" onClick={() => goTab(nextTab)}>
                  {t("courses.parts.next")}
                </Button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {(prev || next) && (
          <motion.footer className={styles.navRow} variants={riseItem}>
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
              <span />
            )}
          </motion.footer>
        )}
      </div>
    </motion.div>
  );
}

function LessonPart({ body, lang, dir, color, labels, lt, sectionDone, onToggle, busy, done, total, tocLabel, progressLabel }) {
  const groups = useMemo(() => groupSections(parseBody(body)), [body]);
  const toc = groups.map((g, i) => ({ id: `s-${i + 1}`, title: g.title })).filter((x) => x.title);
  const active = useActiveSection(toc);
  const jump = (id) => (e) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) smoothScrollTo(el, { offset: 84 });
  };
    return (
    <div className={styles.partBox}>
    <div className={styles.partLayout} style={{ "--c": color }}>
      <div className={styles.secColumn} lang={lang} dir={dir}>
        <div className={styles.secProgress}>
          <span className={styles.secProgressText}>{progressLabel}</span>
          <span className={styles.secProgressBar}>
            <motion.span animate={{ width: `${total ? (done / total) * 100 : 0}%` }} transition={spring.ios} />
          </span>
        </div>
        {groups.map((g, i) => {
          const n = i + 1;
          const checked = sectionDone(n);
          return (
            <motion.section key={n} id={`s-${n}`} className={styles.secCard} data-done={checked || undefined} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-30px" }} transition={{ duration: 0.3 }}>
              <header className={styles.secHead}>
                <span className={styles.secIcon}>
                  <Icon name="book" size={22} />
                </span>
                <h2 className={styles.secCardTitle}>
                  <span className={styles.secNum}>{n}</span>
                  <Inline text={g.title ?? ""} />
                </h2>
                <button type="button" className={styles.secCheck} data-on={checked || undefined} aria-pressed={checked} onClick={() => onToggle(n)} disabled={busy === `s${n}`} title={checked ? lt("courses.parts.sectionChecked") : lt("courses.parts.sectionCheck")}>
                  <Icon name={checked ? "checkCircle" : "circle"} size={32} />
                </button>
              </header>
              <div className={`${styles.secBody} ${styles.reader}`} dir={dir} lang={lang}>
                <LessonBody blocks={g.blocks} labels={labels} />
              </div>
              <footer className={styles.secFoot}>
                <button type="button" className={styles.secDoneBtn} data-on={checked || undefined} onClick={() => onToggle(n)} disabled={busy === `s${n}`}>
                  <Icon name={checked ? "checkCircle" : "check"} size={18} />
                  {checked ? lt("courses.parts.sectionChecked") : lt("courses.parts.sectionCheck")}
                </button>
              </footer>
            </motion.section>
          );
        })}
      </div>
      {toc.length > 1 && (
        <aside className={styles.tocAside}>
          <nav className={styles.toc} aria-label={tocLabel}>
            <span className={styles.tocHead}>
              <Icon name="toc" size={18} />
              {tocLabel}
            </span>
            {groups.map((g, i) =>
              g.title ? (
                <a key={i} href={`#s-${i + 1}`} onClick={jump(`s-${i + 1}`)} data-on={active === `s-${i + 1}` || undefined} lang={lang} dir="auto">
                  <span className={styles.tocMark} data-on={sectionDone(i + 1) || undefined}>
                    <Icon name={sectionDone(i + 1) ? "checkCircle" : "circle"} size={16} />
                  </span>
                  <Inline text={g.title} />
                </a>
              ) : null,
            )}
          </nav>
        </aside>
      )}
    </div>
    </div>
  );
}

const MiniIde = dynamic(() => import("../lab/ide/MiniIde"), { ssr: false, loading: () => null });

function ExercisesPart({ exercises, lang, dir, color, labels, lt }) {
  const [state, setState] = useState({ open: {}, code: {}, done: {} });
  const { open, code, done } = state;
  useSharedState(state, setState, { maps: ["open", "code", "done"], part: "#exercises" });
  useRoomProgress(Object.values(done).filter(Boolean).length, exercises.length);
  const setOpen = (v) => setState((s) => ({ ...s, open: typeof v === "function" ? v(s.open) : v }));
  const allOpen = exercises.every((_, i) => open[i]);
  const setAll = (v) => setOpen(Object.fromEntries(exercises.map((_, i) => [i, v])));
  return (
    <div className={styles.exList} lang={lang} dir={dir} style={{ "--c": color }}>
      <div className={styles.exTop}>
        <p className="body-medium muted" style={{ margin: 0 }}>
          {lt("courses.parts.exercisesLead")}
        </p>
        <Button variant="text" size="small" icon={allOpen ? "visibilityOff" : "visibility"} onClick={() => setAll(!allOpen)}>
          {allOpen ? lt("courses.parts.hideAllSolutions") : lt("courses.parts.showAllSolutions")}
        </Button>
      </div>
      {exercises.map((ex, i) => {
        const script = scriptOf({ a: ex.solution });
        return (
        <article key={i} className={styles.exCard} data-done={done[i] || undefined}>
          <header className={styles.exHead}>
            <span className={styles.exNum}>{i + 1}</span>
            <span>
              <span className="label-medium muted">
                {lt("courses.parts.exerciseN", { n: i + 1 })}
                {ex.level && ` · ${lt(`courses.parts.level${ex.level}`)}`}
              </span>
              {ex.title && <strong className={styles.exTitle}>{ex.title}</strong>}
            </span>
            <button type="button" className={styles.exDone} aria-pressed={Boolean(done[i])} aria-label={lt("courses.parts.exDone")} title={lt("courses.parts.exDone")} onClick={() => setState((s) => ({ ...s, done: { ...s.done, [i]: !s.done[i] } }))}>
              <Icon name={done[i] ? "checkCircle" : "check"} size={22} />
            </button>
          </header>
          <p className={styles.exStatement}>
            <Inline text={ex.q} />
          </p>
          {ex.img && <img className={styles.exFigure} src={ex.img} alt="Figure" loading="lazy" />}
          {script && <MiniIde value={code[i] ?? null} lang={script} onChange={(v) => setState((s) => ({ ...s, code: { ...s.code, [i]: v } }))} label={ex.title} />}
          <Button variant="tonal" icon={open[i] ? "visibilityOff" : "visibility"} onClick={() => setOpen((o) => ({ ...o, [i]: !o[i] }))}>
            {open[i] ? lt("courses.parts.hideSolution") : lt("courses.parts.showSolution")}
          </Button>
          <AnimatePresence initial={false}>
            {open[i] && (
              <motion.div className={styles.exAnswer} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ height: spring.iosSoft, opacity: { duration: 0.2 } }}>
                <div className={styles.exAnswerInner}>
                  <span className={styles.exSolLabel}>{labels.solution}</span>
                  <SolutionBody text={ex.solution} labels={labels} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </article>
        );
      })}
    </div>
  );
}

function SolutionBody({ text, labels }) {
  const blocks = useMemo(() => parseBody(text), [text]);
  return <LessonBody blocks={blocks} labels={labels} />;
}
