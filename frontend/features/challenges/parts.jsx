"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { spring } from "../../motion/springs";
import Avatar from "../../components/Avatar";
import Icon from "../../components/Icon";
import { Inline } from "../courses/parts";
import styles from "./Challenges.module.css";

export function fmtTime(ms) {
  const total = Math.max(0, Math.round((ms ?? 0) / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n) => String(n).padStart(2, "0");
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

export function useNow(every = 1000) {
  const [now, setNow] = useState(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), every);
    return () => clearInterval(id);
  }, [every]);
  return now;
}

export function Countdown({ to, onDone, className }) {
  const now = useNow();
  const fired = useRef(false);
  const left = now === null ? null : Math.max(0, Date.parse(to) - now);
  useEffect(() => {
    if (left === 0 && !fired.current) {
      fired.current = true;
      onDone?.();
    }
  }, [left, onDone]);
  return (
    <span className={className} dir="ltr">
      {left === null ? "--:--" : fmtTime(left)}
    </span>
  );
}

export function subjectLabel(t, s) {
  if (!s) return t("challenges.mixed");
  return t(`courses.subjects.${s.subject}`);
}

export function useQuizKeys({ count = 0, onPick, onNext, enabled = true }) {
  const ref = useRef({ onPick, onNext, count, enabled });
  ref.current = { onPick, onNext, count, enabled };
  useEffect(() => {
    const onKey = (e) => {
      const cur = ref.current;
      if (!cur.enabled || e.altKey || e.ctrlKey || e.metaKey) return;
      const tag = e.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || e.target?.isContentEditable) return;
      if (document.querySelector('[role="dialog"]')) return;
      const n = Number(e.key);
      if (Number.isInteger(n) && n >= 1 && n <= Math.min(9, cur.count)) {
        e.preventDefault();
        cur.onPick?.(n - 1);
      } else if (e.key === "Enter" && tag !== "BUTTON" && tag !== "A") {
        e.preventDefault();
        cur.onNext?.();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}

export function SubjectDot({ s, size = 40 }) {
  return (
    <span className={styles.subjectDot} style={{ "--c": s?.color ?? "var(--md-sys-color-primary)", width: size, height: size }}>
      <Icon name={s?.icon ?? "shuffle"} size={Math.round(size * 0.55)} />
    </span>
  );
}

export function Person({ person, size = 40, t, sub, link = true }) {
  if (!person || person.deleted) {
    return (
      <span className={styles.person}>
        <span className={styles.ghost} style={{ width: size, height: size }}>
          <Icon name="person" size={Math.round(size * 0.55)} />
        </span>
        <span className={styles.personText}>
          <span className={styles.personName}>{t("challenges.deleted")}</span>
          {sub && <span className={styles.personSub}>{sub}</span>}
        </span>
      </span>
    );
  }
  const body = (
    <>
      <Avatar avatar={person.avatar} name={person.displayName} size={size} />
      <span className={styles.personText}>
        <span className={styles.personName} dir="auto">
          {person.displayName}
        </span>
        <span className={styles.personSub}>
          <span dir="ltr">@{person.username}</span>
          {sub && <span className={styles.dot}>{sub}</span>}
        </span>
      </span>
    </>
  );
  return link ? (
    <Link href={`/u/${person.username}`} className={`${styles.person} ${styles.personLink}`}>
      {body}
    </Link>
  ) : (
    <span className={styles.person}>{body}</span>
  );
}

export function ScoreRing({ score, total, size = 112, good }) {
  const r = (size - 10) / 2;
  const c = 2 * Math.PI * r;
  const pct = total ? score / total : 0;
  return (
    <span className={styles.scoreRing} style={{ width: size, height: size }} data-good={good ?? pct >= 0.6 ? true : undefined}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth="8" className={styles.scoreTrack} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          className={styles.scoreFill}
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - pct) }}
          transition={{ ...spring.iosSoft, delay: 0.2 }}
          style={{ opacity: pct > 0 ? 1 : 0 }}
        />
      </svg>
      <span className={styles.scoreText}>
        {score}
        <small>/{total}</small>
      </span>
    </span>
  );
}

export function ReviewItem({ item, t, theirs, mine, index }) {
  const [open, setOpen] = useState(false);
  const q = item.question;
  if (item.missing || q?.missing) {
    return (
      <li className={styles.reviewItem} data-state="missing">
        <span className={styles.reviewNum}>{index + 1}</span>
        <span className="body-medium muted">{t("challenges.questionGone")}</span>
      </li>
    );
  }
  const picked = mine ? mine.picked : item.picked;
  const correct = mine ? mine.correct : item.correct;
  const state = correct === true ? "right" : picked === null || picked === undefined ? "skipped" : "wrong";
  return (
    <li className={styles.reviewItem} data-state={state}>
      <button type="button" className={styles.reviewHead} onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        <span className={styles.reviewNum}>
          <Icon name={state === "right" ? "check" : state === "wrong" ? "close" : "skipNext"} size={16} />
        </span>
        <span className={styles.reviewQ} lang={q.lang} dir="auto">
          <Inline text={q.q} />
        </span>
        {theirs !== undefined && (
          <span className={styles.reviewVs}>
            <span className={styles.vsMark} data-ok={mine?.correct === true || undefined}>
              <Icon name={mine?.correct === true ? "check" : "close"} size={14} />
              <span dir="ltr">{mine?.ms != null ? fmtTime(mine.ms) : "--"}</span>
            </span>
            <span className={styles.vsMark} data-ok={theirs?.correct === true || undefined}>
              <Icon name={theirs?.correct === true ? "check" : "close"} size={14} />
              <span dir="ltr">{theirs?.ms != null ? fmtTime(theirs.ms) : "--"}</span>
            </span>
          </span>
        )}
        <Icon name="expand" size={20} className={styles.reviewChevron} data-open={open || undefined} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div className={styles.reviewBody} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ height: spring.iosSoft, opacity: { duration: 0.18 } }}>
            <div className={styles.reviewInner} lang={q.lang} dir={q.dir}>
              <ul className={styles.reviewChoices}>
                {q.choices.map((c, i) => (
                  <li key={i} data-right={i === q.answer || undefined} data-picked={i === picked || undefined}>
                    <span className={styles.reviewKey}>{String.fromCharCode(65 + i)}</span>
                    <span className={styles.reviewChoiceText}>
                      <Inline text={c} />
                    </span>
                    {i === q.answer && <Icon name="checkCircle" size={18} />}
                    {i === picked && i !== q.answer && <Icon name="close" size={18} />}
                  </li>
                ))}
              </ul>
              {q.why && (
                <p className={styles.reviewWhy}>
                  <Inline text={q.why} />
                </p>
              )}
              <p className={styles.reviewMeta} dir="auto">
                <span>{q.chapter}</span>
                {q.href && (
                  <Link href={q.href} className={styles.reviewLink}>
                    {t("challenges.openLesson")}
                    <Icon name="arrowForward" size={16} flipRtl />
                  </Link>
                )}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

export function ReviewList({ items, t }) {
  return (
    <ol className={styles.reviewList}>
      {items.map((it, i) => (
        <ReviewItem key={i} item={it} index={i} t={t} />
      ))}
    </ol>
  );
}

export function EmptyNote({ icon, title, body, children }) {
  return (
    <div className={styles.emptyNote}>
      <span className={styles.emptyIcon}>
        <Icon name={icon} size={26} />
      </span>
      <span className={styles.emptyText}>
        <span className="title-small">{title}</span>
        {body && <span className="body-medium muted">{body}</span>}
      </span>
      {children}
    </div>
  );
}

export function PageHead({ title, sub, back = "/challenges", backLabel, children }) {
  return (
    <header className={styles.pageHead}>
      <Link href={back} className={styles.back}>
        <Icon name="arrowBack" size={20} flipRtl />
        <span>{backLabel}</span>
      </Link>
      <div className={styles.pageHeadRow}>
        <div className={styles.pageHeadText}>
          <h1 className="headline-small" style={{ margin: 0 }}>
            {title}
          </h1>
          {sub && <p className="body-medium muted" style={{ margin: 0 }}>{sub}</p>}
        </div>
        {children}
      </div>
    </header>
  );
}

export function StreakPill({ streak, t }) {
  return (
    <span className={styles.streakPill} data-on={streak.today || undefined} title={t("challenges.streak.best", { n: streak.best })}>
      <Icon name="bolt" size={18} />
      <b>{streak.current}</b>
      <span>{t("challenges.streak.label", { n: streak.current })}</span>
    </span>
  );
}
