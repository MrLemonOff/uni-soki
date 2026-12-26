"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import Button from "../../components/Button";
import Icon from "../../components/Icon";
import { useI18n } from "../../i18n/I18nProvider";
import { riseItem, stagger } from "../../motion/springs";
import SokiMascot from "../../mascot/SokiMascot";
import styles from "./Quiz.module.css";

const SIZE = 20;

export default function QuizHome({ groups, scores, start }) {
  const { t } = useI18n();
  const router = useRouter();
  const [subject, setSubject] = useState(start);
  const [code, setCode] = useState("");
  const group = groups.find((g) => g.subject === subject);
  const parts = useMemo(() => groups.flatMap((g) => g.lessons.flatMap((l) => l.parts)), [groups]);
  const done = parts.filter((p) => scores[p.id]).length;
  const next = group.lessons.flatMap((l) => l.parts.map((p) => ({ ...p, lesson: l }))).find((p) => !scores[p.id]);
  const join = (e) => {
    e.preventDefault();
    if (code.trim()) router.push(`/arena/live?code=${encodeURIComponent(code.trim())}`);
  };
  const choose = (id) => {
    setSubject(id);
    window.history.replaceState(null, "", `/arena?subject=${id}`);
  };
  return (
    <motion.div className={styles.page} initial="initial" animate="animate" variants={stagger(0.04, 0.02)}>
      <motion.section className={styles.hero} variants={riseItem}>
        <div>
          <h1 className="headline-medium">{t("quiz.title")}</h1>
          <p className="body-large muted">{t("quiz.lead", { n: parts.length * SIZE })}</p>
          <div className={styles.total}>
            <span>
              <i style={{ width: `${(done / parts.length) * 100}%` }} />
            </span>
            <b>{t("quiz.done", { done, total: parts.length })}</b>
          </div>
          {next && (
            <Button icon="play" onClick={() => router.push(`/arena/quiz/${next.id}`)}>
              {t(done ? "quiz.continue" : "quiz.start")}
            </Button>
          )}
        </div>
        <SokiMascot variant="full" className={styles.cat} />
      </motion.section>

      <motion.section className={styles.live} variants={riseItem}>
        <span className={styles.liveIcon}>
          <Icon name="swords" size={26} />
        </span>
        <div>
          <h2 className="title-medium">{t("quiz.live.title")}</h2>
          <p className="body-medium muted">{t("quiz.live.body")}</p>
        </div>
        <form onSubmit={join}>
          <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} maxLength={8} placeholder={t("quiz.live.code")} aria-label={t("quiz.live.code")} dir="ltr" autoComplete="off" />
          <Button size="small" type="submit" disabled={!code.trim()}>
            {t("quiz.live.join")}
          </Button>
          <Button size="small" variant="tonal" onClick={() => router.push("/arena/live?host=1")}>
            {t("quiz.live.host")}
          </Button>
        </form>
      </motion.section>

      <motion.nav className={styles.subjects} variants={riseItem} role="tablist">
        {groups.map((g) => (
          <button key={g.subject} type="button" role="tab" aria-selected={g.subject === subject} onClick={() => choose(g.subject)} style={{ "--c": g.color }}>
            <img src={`/subjects/${g.subject}.png?v=1`} alt="" width="34" height="34" />
            <span>{t(`courses.subjects.${g.subject}`)}</span>
          </button>
        ))}
      </motion.nav>

      <ul className={styles.lessons} style={{ "--c": group.color }}>
        {group.lessons.map((l, i) => (
          <motion.li key={l.id} variants={riseItem}>
            <span className={styles.num}>{i + 1}</span>
            <div className={styles.lessonText}>
              <h3 className="title-medium" lang="fr">
                {l.title}
              </h3>
              <Link href={l.path}>
                <Icon name="book" size={16} />
                {t("quiz.lesson")}
              </Link>
            </div>
            <div className={styles.parts}>
              {l.parts.map((p) => {
                const s = scores[p.id];
                return (
                  <Link key={p.id} href={`/arena/quiz/${p.id}`} data-done={s ? (s.best >= 16 ? "good" : "some") : undefined}>
                    <b>{l.parts.length > 1 ? t("quiz.part", { n: p.part }) : t("quiz.one")}</b>
                    <small>{s ? `${s.best}/${p.count}` : t("quiz.count", { n: p.count })}</small>
                  </Link>
                );
              })}
            </div>
          </motion.li>
        ))}
      </ul>
    </motion.div>
  );
}
