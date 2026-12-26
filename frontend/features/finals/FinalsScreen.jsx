"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { riseItem, stagger } from "../../motion/springs";
import Icon from "../../components/Icon";
import SegmentedButton from "../../components/SegmentedButton";
import SokiMascot from "../../mascot/SokiMascot";
import SubjectPicture from "../tds/SubjectPicture";
import tds from "../tds/Tds.module.css";
import { formatDuration, formatNumber } from "../tds/tdStore";
import { bestOf, readFinal } from "./finalStore";
import { examName, fullName } from "./labels";
import styles from "./Finals.module.css";

const penaltyOf = (rule, t, locale) => (rule.share ? t("finals.penaltyShare", { n: rule.share * 100 }) : rule.wrong ? t("finals.penalty", { n: formatNumber(-rule.wrong, locale) }) : t("finals.noPenalty"));

function ExamCard({ exam, saved, t, locale }) {
  const best = bestOf(saved?.history);
  const running = saved?.mode === "exam" || saved?.mode === "train";
  const status = exam.paper ? t(saved?.read ? "finals.read" : "finals.unread") : running ? t("finals.inProgress") : best != null ? t("finals.bestNote", { n: formatNumber(best, locale) }) : t("finals.notTaken");
  return (
    <motion.article className={`${tds.card} ${styles.card}`} data-subject={exam.subject} data-menu-item variants={riseItem}>
      <div className={tds.band} data-art="">
        <span className={tds.floor} aria-hidden="true" />
        <img className={tds.bandArt} src={`/subjects/${exam.subject}.png?v=1`} alt="" width={112} height={112} />
        <div className={tds.stamp}>
          <span className={`${tds.year} ${styles.year}`} data-words={exam.year ? undefined : ""}>
            <bdi dir={exam.year ? "ltr" : undefined}>{exam.year ?? t("finals.session.notes")}</bdi>
          </span>
          {exam.year && <span className={tds.session}>{t(`finals.session.${exam.session}`)}</span>}
        </div>
      </div>
      <div className={tds.cardBody}>
        <h3 className={`title-medium ${tds.cardTitle}`}>
          <bdi lang="fr">{examName(exam, t)}</bdi>
        </h3>
        <ul className={tds.meta}>
          {exam.duration && (
            <li>
              <Icon name="timer" size={16} />
              {formatDuration(exam.duration, t)}
            </li>
          )}
          {exam.paper ? (
            <li>
              <Icon name="files" size={16} />
              {t("finals.pages", { n: exam.pages })}
            </li>
          ) : (
            <>
              <li>
                <Icon name="check" size={16} />
                {t("tds.questions", { n: exam.total })}
              </li>
              <li>
                <Icon name="close" size={16} />
                {penaltyOf(exam.rule, t, locale)}
              </li>
            </>
          )}
          <li>
            <Icon name="groups" size={16} />
            <bdi>{exam.track}</bdi>
          </li>
        </ul>
        {exam.topics.length > 0 && (
          <p className={styles.cardTopics} lang="fr">
            {exam.topics.join(" · ")}
          </p>
        )}
        <div className={tds.progress} data-empty={!best && !running && !saved?.read ? "" : undefined}>
          <div className={tds.progressTop}>
            <span className="label-medium">{status}</span>
          </div>
          <span className={tds.meter} aria-hidden="true">
            <i style={{ width: `${exam.paper ? (saved?.read ? 100 : 0) : best != null ? (best / 20) * 100 : 0}%` }} />
          </span>
        </div>
        <Link className={tds.open} data-menu="play" href={`/finals/${exam.id}`} data-started={running || undefined}>
          <Icon name={exam.paper ? "description" : running ? "play" : best != null ? "restart" : "timer"} size={18} />
          {t(exam.paper ? "finals.open" : running ? "finals.resume" : best != null ? "finals.again" : "finals.take")}
        </Link>
      </div>
    </motion.article>
  );
}

export default function FinalsScreen({ groups, start = "all" }) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const [saved, setSaved] = useState({});
  const [subject, setSubject] = useState(start);
  const [type, setType] = useState("all");
  const [query, setQuery] = useState("");
  const all = useMemo(() => groups.flatMap((g) => g.exams), [groups]);

  useEffect(() => setSaved(Object.fromEntries(all.map((e) => [e.id, readFinal(e.id)]))), [all]);

  const name = (s) => t(`courses.subjects.${s}`);
  const q = query.trim().toLowerCase();
  const match = (e) => (type === "all" || (type === "paper") === e.paper) && (!q || `${fullName(e, t)} ${e.track} ${e.topics.join(" ")} ${name(e.subject)}`.toLowerCase().includes(q));
  const shown = groups
    .filter((g) => subject === "all" || g.subject === subject)
    .map((g) => ({ ...g, list: g.exams.filter(match) }))
    .filter((g) => g.list.length);
  const running = all.filter((e) => ["exam", "train"].includes(saved[e.id]?.mode)).sort((a, b) => (saved[b.id].at || 0) - (saved[a.id].at || 0))[0];
  const best = bestOf(all.flatMap((e) => saved[e.id]?.history ?? []));
  const questions = groups.reduce((n, g) => n + g.questions, 0);

  return (
    <motion.div className={tds.page} initial="initial" animate="animate" variants={stagger(0.05, 0.03)}>
      <motion.header className={tds.hero} variants={riseItem}>
        <div className={tds.heroText}>
          <span className={tds.heroKicker}>{t("finals.kicker")}</span>
          <h1 className="headline-medium" style={{ margin: 0 }}>
            {t("finals.title")}
          </h1>
          <p className="body-medium" style={{ margin: 0 }}>
            {t("finals.lead")}
          </p>
          <div className={tds.stats}>
            <div className={tds.stat}>
              <b>{formatNumber(all.length, locale)}</b>
              <span>{t("finals.statExams")}</span>
            </div>
            <div className={tds.stat}>
              <b>{formatNumber(questions, locale)}</b>
              <span>{t("finals.statQuestions")}</span>
            </div>
            <div className={tds.stat}>
              <b>{best == null ? "-" : formatNumber(best, locale)}</b>
              <span>{t("finals.statBest")}</span>
            </div>
          </div>
        </div>
        <SokiMascot variant="full" className={tds.heroCat} />
      </motion.header>

      {running && (
        <motion.div variants={riseItem}>
          <Link href={`/finals/${running.id}`} className={tds.resume} data-subject={running.subject}>
            <span className={tds.resumeIcon}>
              <SubjectPicture subject={running.subject} size={34} />
            </span>
            <span className={tds.resumeText}>
              <span className="label-medium">{t("finals.resumeTitle")}</span>
              <span className="title-medium">
                <bdi>{fullName(running, t)}</bdi>
              </span>
            </span>
            <Icon name="arrowForward" size={22} flipRtl />
          </Link>
        </motion.div>
      )}

      <motion.section className={tds.mock} variants={riseItem}>
        <div className={tds.mockText}>
          <h2 className="title-large" style={{ margin: 0 }}>
            {t("finals.mixTitle")}
          </h2>
          <p className="body-medium" style={{ margin: 0 }}>
            {t("finals.mixBody")}
          </p>
        </div>
        <div className={tds.mockPick}>
          {groups
            .filter((g) => g.questions)
            .map((g) => (
              <button key={g.subject} type="button" onClick={() => router.push(`/finals/mix-${g.subject}-${1 + Math.floor(Math.random() * 9999)}`)}>
                <SubjectPicture subject={g.subject} size={30} />
                {name(g.subject)}
              </button>
            ))}
        </div>
      </motion.section>

      <motion.div className={tds.bar} variants={riseItem}>
        <div className={tds.filters} role="radiogroup" aria-label={t("exams.subjectLabel")}>
          {[{ subject: "all" }, ...groups].map((g) => (
            <button key={g.subject} type="button" role="radio" aria-checked={subject === g.subject} data-on={subject === g.subject || undefined} onClick={() => setSubject(g.subject)}>
              {g.subject !== "all" && <SubjectPicture subject={g.subject} size={22} />}
              {g.subject === "all" ? t("tds.all") : name(g.subject)}
              <span className={tds.count}>{g.subject === "all" ? all.length : g.exams.length}</span>
            </button>
          ))}
        </div>
        <div className={tds.barRow}>
          <div className={tds.sessions}>
            <SegmentedButton label={t("finals.typeLabel")} value={type} onChange={setType} options={["all", "qcm", "paper"].map((v) => ({ value: v, label: t(`finals.type.${v}`) }))} />
          </div>
          <label className={tds.search}>
            <Icon name="search" size={20} />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("finals.search")} aria-label={t("finals.search")} />
          </label>
        </div>
      </motion.div>

      {shown.length === 0 && (
        <p className="body-medium" style={{ margin: 0, color: "var(--md-sys-color-on-surface-variant)" }}>
          {t("finals.noMatch")}
        </p>
      )}

      {shown.map((g) => (
        <motion.section key={g.subject} className={tds.subject} data-subject={g.subject} variants={riseItem}>
          <header className={tds.subjectHead}>
            <span className={tds.subjectIcon}>
              <SubjectPicture subject={g.subject} size={40} />
            </span>
            <h2 className="title-large" style={{ margin: 0 }}>
              {name(g.subject)}
            </h2>
          </header>
          <motion.div className={tds.grid} initial="initial" animate="animate" variants={stagger(0.03, 0)}>
            {g.list.map((e) => (
              <ExamCard key={e.id} exam={e} saved={saved[e.id]} t={t} locale={locale} />
            ))}
          </motion.div>
        </motion.section>
      ))}
    </motion.div>
  );
}
