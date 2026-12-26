"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { riseItem, stagger } from "../../motion/springs";
import Icon from "../../components/Icon";
import SegmentedButton from "../../components/SegmentedButton";
import ShareSheet from "../../components/ShareSheet";
import SokiMascot from "../../mascot/SokiMascot";
import { DONE_KEY, formatDuration, formatNumber, OUT_OF, readJson, scoreOf, sheetKey, writeJson } from "./tdStore";
import SubjectPicture from "./SubjectPicture";
import styles from "./Tds.module.css";

const hasAnswer = (v) => (typeof v === "string" ? v.trim().length > 0 : v && typeof v === "object" ? Object.keys(v).length > 0 : v != null);

const stampOf = (sheet, t) => sheet.title.match(/^TD \d+/)?.[0] ?? sheet.title.match(/série (\d+)/)?.[0].replace("série ", "TD ") ?? t(sheet.kind === "practice" ? "tds.stamp.practice" : sheet.kind === "homework" ? "tds.stamp.homework" : "tds.stamp.td");

function SheetCard({ sheet, subject, done, progress, onToggle, onShare, t, locale }) {
  const started = !!progress && (progress.graded > 0 || progress.answered > 0);
  const pct = progress ? Math.round((progress.graded / sheet.questions) * 100) : 0;
  return (
    <motion.article className={styles.card} data-subject={subject} data-done={done || undefined} data-menu-item variants={riseItem}>
      <div className={styles.band} data-art="">
        <span className={styles.floor} aria-hidden="true" />
        <img className={styles.bandArt} src={`/subjects/${subject}.png?v=1`} alt="" width={112} height={112} />
        <div className={styles.stamp}>
          <span className={styles.year}>
            <bdi>{stampOf(sheet, t)}</bdi>
          </span>
          <span className={styles.session}>{t(`tds.kind.${sheet.kind}`)}</span>
        </div>
        <div className={styles.cardTools}>
          <button type="button" className={styles.tool} data-menu="share" onClick={onShare} aria-label={t("exams.share")} title={t("exams.share")}>
            <Icon name="share" size={18} />
          </button>
          <button type="button" className={styles.tool} data-menu="checkCircle" data-on={done || undefined} aria-pressed={done} onClick={onToggle} aria-label={t(done ? "exams.markUndone" : "exams.markDone")} title={t(done ? "exams.markUndone" : "exams.markDone")}>
            <Icon name={done ? "checkCircle" : "check"} size={18} />
          </button>
        </div>
      </div>
      <div className={styles.cardBody}>
        <h3 className={`title-medium ${styles.cardTitle}`}>
          <bdi lang="fr">{sheet.title}</bdi>
        </h3>
        <ul className={styles.meta}>
          <li>
            <Icon name="timer" size={16} />
            {formatDuration(sheet.duration, t)}
          </li>
          <li>
            <Icon name="toc" size={16} />
            {t("exams.exercises", { n: sheet.exercises })}
          </li>
          <li>
            <Icon name="check" size={16} />
            {t("tds.questions", { n: sheet.questions })}
          </li>
        </ul>
        <div className={styles.progress} data-empty={!started || undefined}>
          <div className={styles.progressTop}>
            <span className="label-medium">{started ? (progress.graded ? t("exams.scored", { score: formatNumber(progress.note, locale), total: OUT_OF }) : t("exams.inProgress")) : t("exams.notStarted")}</span>
            {progress?.graded > 0 && <span className="label-medium">{pct}%</span>}
          </div>
          <span className={styles.meter} aria-hidden="true">
            <i style={{ width: `${pct}%` }} />
          </span>
        </div>
        <Link className={styles.open} data-menu="play" href={`/tds/${sheet.id}`} data-started={started || undefined}>
          <Icon name={started ? "play" : "exam"} size={18} />
          {t(started ? "exams.resume" : "exams.start")}
        </Link>
      </div>
    </motion.article>
  );
}

export default function TdsScreen({ groups, start = "all" }) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const [done, setDone] = useState({});
  const [progress, setProgress] = useState({});
  const [subject, setSubject] = useState(start);
  const [kind, setKind] = useState("all");
  const [query, setQuery] = useState("");
  const [share, setShare] = useState(null);

  const all = useMemo(() => groups.flatMap((g) => g.sheets.map((s) => ({ ...s, subject: g.subject }))), [groups]);

  useEffect(() => {
    setDone(readJson(DONE_KEY) || {});
    const next = {};
    for (const s of all) {
      const saved = readJson(sheetKey(s.id));
      if (saved) next[s.id] = { ...scoreOf(saved.marks, s.questions), answered: Object.values(saved.answers || {}).filter(hasAnswer).length, at: saved.at || 0 };
    }
    setProgress(next);
  }, [all]);

  const toggleDone = (id) =>
    setDone((prev) => {
      const next = { ...prev };
      if (next[id]) delete next[id];
      else next[id] = 1;
      writeJson(DONE_KEY, next);
      return next;
    });

  const name = (s) => t(`courses.subjects.${s}`);
  const q = query.trim().toLowerCase();
  const shown = groups
    .filter((g) => subject === "all" || g.subject === subject)
    .map((g) => ({ ...g, list: g.sheets.filter((s) => (kind === "all" || (kind === "practice") === (s.kind === "practice")) && (!q || s.title.toLowerCase().includes(q))) }))
    .filter((g) => g.list.length);

  const doneCount = all.filter((s) => done[s.id]).length;
  const graded = all.filter((s) => progress[s.id]?.graded > 0);
  const points = graded.reduce((n, s) => n + progress[s.id].points, 0);
  const marked = graded.reduce((n, s) => n + progress[s.id].graded, 0);
  const resume = all.filter((s) => !done[s.id] && (progress[s.id]?.answered > 0 || progress[s.id]?.graded > 0)).sort((a, b) => progress[b.id].at - progress[a.id].at)[0];
  const sharing = share && all.find((s) => s.id === share);

  return (
    <motion.div className={styles.page} initial="initial" animate="animate" variants={stagger(0.05, 0.03)}>
      <motion.header className={styles.hero} variants={riseItem}>
        <div className={styles.heroText}>
          <span className={styles.heroKicker}>{t("semesters.s1")}</span>
          <h1 className="headline-medium" style={{ margin: 0 }}>
            {t("tds.title")}
          </h1>
          <p className="body-medium" style={{ margin: 0 }}>
            {t("tds.lead")}
          </p>
          <div className={styles.stats}>
            <div className={styles.stat}>
              <b>{formatNumber(all.length, locale)}</b>
              <span>{t("tds.statSheets")}</span>
            </div>
            <div className={styles.stat}>
              <b>{formatNumber(doneCount, locale)}</b>
              <span>{t("exams.statDone")}</span>
            </div>
            <div className={styles.stat}>
              <b>{marked ? formatNumber(Math.round((points / marked) * OUT_OF * 10) / 10, locale) : "-"}</b>
              <span>{t("exams.statAverage")}</span>
            </div>
          </div>
        </div>
        <SokiMascot variant="full" className={styles.heroCat} />
      </motion.header>

      {resume && (
        <motion.div variants={riseItem}>
          <Link href={`/tds/${resume.id}`} className={styles.resume} data-subject={resume.subject}>
            <span className={styles.resumeIcon}>
              <SubjectPicture subject={resume.subject} size={34} />
            </span>
            <span className={styles.resumeText}>
              <span className="label-medium">{t("exams.resumeTitle")}</span>
              <span className="title-medium">
                <bdi lang="fr">{resume.title}</bdi>
              </span>
            </span>
            <Icon name="arrowForward" size={22} flipRtl />
          </Link>
        </motion.div>
      )}

      <motion.section className={styles.mock} variants={riseItem}>
        <div className={styles.mockText}>
          <h2 className="title-large" style={{ margin: 0 }}>
            {t("tds.mockTitle")}
          </h2>
          <p className="body-medium" style={{ margin: 0 }}>
            {t("tds.mockBody")}
          </p>
        </div>
        <div className={styles.mockPick}>
          {groups.map((g) => (
            <button key={g.subject} type="button" onClick={() => router.push(`/tds/blanc-${g.subject}-${1 + Math.floor(Math.random() * 9999)}`)}>
              <SubjectPicture subject={g.subject} size={30} />
              {name(g.subject)}
            </button>
          ))}
        </div>
      </motion.section>

      <motion.div className={styles.bar} variants={riseItem}>
        <div className={styles.filters} role="radiogroup" aria-label={t("exams.subjectLabel")}>
          {[{ subject: "all" }, ...groups].map((g) => (
            <button key={g.subject} type="button" role="radio" aria-checked={subject === g.subject} data-on={subject === g.subject || undefined} onClick={() => setSubject(g.subject)}>
              {g.subject !== "all" && <SubjectPicture subject={g.subject} size={22} />}
              {g.subject === "all" ? t("tds.all") : name(g.subject)}
              <span className={styles.count}>{g.subject === "all" ? all.length : g.sheets.length}</span>
            </button>
          ))}
        </div>
        <div className={styles.barRow}>
          <div className={styles.sessions}>
            <SegmentedButton
              label={t("tds.kindLabel")}
              value={kind}
              onChange={setKind}
              options={[
                { value: "all", label: t("tds.all") },
                { value: "td", label: t("tds.fromTeachers") },
                { value: "practice", label: t("tds.kind.practice") },
              ]}
            />
          </div>
          <label className={styles.search}>
            <Icon name="search" size={20} />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("exams.search")} aria-label={t("exams.searchLabel")} />
          </label>
        </div>
      </motion.div>

      {shown.length === 0 && (
        <p className="body-medium" style={{ margin: 0, color: "var(--md-sys-color-on-surface-variant)" }}>
          {t("exams.noMatch")}
        </p>
      )}

      {shown.map((g) => (
        <motion.section key={g.subject} className={styles.subject} data-subject={g.subject} variants={riseItem}>
          <header className={styles.subjectHead}>
            <span className={styles.subjectIcon}>
              <SubjectPicture subject={g.subject} size={40} />
            </span>
            <h2 className="title-large" style={{ margin: 0 }}>
              {name(g.subject)}
            </h2>
            <span className={`label-large ${styles.subjectCount}`}>{t("exams.doneOf", { done: g.sheets.filter((s) => done[s.id]).length, total: g.sheets.length })}</span>
          </header>
          <motion.div className={styles.grid} initial="initial" animate="animate" variants={stagger(0.03, 0)}>
            {g.list.map((s) => (
              <SheetCard key={s.id} sheet={s} subject={g.subject} done={!!done[s.id]} progress={progress[s.id]} onToggle={() => toggleDone(s.id)} onShare={() => setShare(s.id)} t={t} locale={locale} />
            ))}
          </motion.div>
        </motion.section>
      ))}

      <ShareSheet open={!!sharing} onClose={() => setShare(null)} url={sharing ? `/tds/${sharing.id}` : ""} title={sharing?.title ?? ""} subtitle={sharing ? name(sharing.subject) : ""} />
    </motion.div>
  );
}
