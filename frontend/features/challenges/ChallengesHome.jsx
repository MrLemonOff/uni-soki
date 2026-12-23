"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { riseItem, stagger } from "../../motion/springs";
import Button from "../../components/Button";
import Icon from "../../components/Icon";
import SegmentedButton from "../../components/SegmentedButton";
import SokiMascot from "../../mascot/SokiMascot";
import BadgeStrip from "./Badges";
import NewDuelDialog from "./NewDuelDialog";
import { BoardRows } from "./LeaderboardScreen";
import { Countdown, Person, StreakPill, SubjectDot, fmtTime, subjectLabel } from "./parts";
import styles from "./Challenges.module.css";

function Pips({ done, a, daily }) {
  const total = a?.total ?? 5;
  return (
    <span className={styles.pips} aria-hidden="true">
      {Array.from({ length: total }, (_, i) => (
        <span key={i} data-on={(done ? i < (a?.score ?? 0) : daily.status === "started" && i < 1) || undefined} />
      ))}
    </span>
  );
}

function DailyCat() {
  return (
    <span className={styles.heroArt} aria-hidden="true">
      <span className={styles.catPlate}>
        <SokiMascot variant="full" className={styles.heroCat} />
      </span>
      <svg className={styles.clock} viewBox="0 0 64 64" width="58" height="58">
        <circle cx="32" cy="36" r="22" className={styles.clockFace} />
        <circle cx="32" cy="36" r="22" className={styles.clockRim} />
        <path d="M14 14l8 5M50 14l-8 5" className={styles.clockBell} />
        <path d="M32 36V22" className={styles.clockHour} />
        <path d="M32 36l11 6" className={styles.clockMinute} />
        <circle cx="32" cy="36" r="2.6" className={styles.clockPin} />
      </svg>
    </span>
  );
}

function DailyHero({ daily, t }) {
  const router = useRouter();
  const a = daily.attempt;
  const done = daily.status === "done";
  const body = (
    <>
      <DailyCat />
      <span className={styles.heroText}>
        <span className={styles.heroKicker}>
          <Icon name="event" size={16} />
          {t("challenges.home.dailyKicker")}
        </span>
        {done ? (
          <>
            <span className={styles.heroTitle}>{t("challenges.home.doneTitle", { score: a.score, total: a.total })}</span>
            <span className={styles.heroSub}>
              {t("challenges.home.doneTime", { time: fmtTime(a.timeMs) })}
              <span className={styles.dot}>
                {t("challenges.home.next")} <Countdown to={daily.nextResetAt} className={styles.countdownText} onDone={() => router.refresh()} />
              </span>
            </span>
          </>
        ) : (
          <>
            <span className={styles.heroTitle}>{daily.status === "started" ? t("challenges.home.continueTitle") : t("challenges.home.newTitle")}</span>
            <span className={styles.heroSub}>{t("challenges.home.newSub", { track: t(`courses.tracks.${daily.track}.name`) })}</span>
          </>
        )}
        <Pips done={done} a={a} daily={daily} />
      </span>
      <span className={styles.heroBtn}>
        <span>{done ? t("challenges.home.seeResult") : daily.status === "started" ? t("challenges.home.continue") : t("challenges.home.start")}</span>
        <Icon name="arrowForward" size={20} flipRtl />
      </span>
    </>
  );
  return (
    <Link href="/challenges/daily" className={styles.hero} data-done={done || undefined}>
      {body}
    </Link>
  );
}

function DuelRow({ d, t }) {
  const status = (() => {
    if (d.bucket === "result") return d.outcome === "won" ? t("challenges.home.duelWon") : d.outcome === "lost" ? t("challenges.home.duelLost") : t("challenges.home.duelDraw");
    if (d.bucket === "closed") return t(`challenges.home.duelClosed.${d.status}`);
    if (d.status === "pending" && d.role === "opponent") return t("challenges.home.duelInvite");
    if (d.bucket === "yourTurn") return t("challenges.home.duelYourTurn");
    return d.status === "pending" ? t("challenges.home.duelWaitAccept") : t("challenges.home.duelWaitPlay");
  })();
  return (
    <li>
      <Link href={`/challenges/duels/${d.id}`} className={styles.duelRow} data-bucket={d.bucket} data-outcome={d.outcome || undefined}>
        <Person person={d.opponent} size={40} t={t} link={false} sub={subjectLabel(t, d.subject)} />
        <span className={styles.duelStatus}>
          {d.bucket === "result" && (
            <span className={styles.duelScore} dir="ltr">
              {d.mine.score}–{d.theirs.score}
            </span>
          )}
          <span className={styles.duelStatusText}>{status}</span>
        </span>
        <Icon name="chevronRight" size={20} flipRtl className={styles.chev} />
      </Link>
    </li>
  );
}

const DUEL_TABS = ["yourTurn", "theirTurn", "result"];

export default function ChallengesHome({ data, duelWith }) {
  const { t, locale } = useI18n();
  const [newDuel, setNewDuel] = useState(Boolean(duelWith));
  const counts = Object.fromEntries(DUEL_TABS.map((k) => [k, data.duels.filter((d) => (k === "result" ? d.bucket === "result" || d.bucket === "closed" : d.bucket === k)).length]));
  const [tab, setTab] = useState(counts.yourTurn ? "yourTurn" : counts.theirTurn ? "theirTurn" : "result");
  const list = data.duels.filter((d) => (tab === "result" ? d.bucket === "result" || d.bucket === "closed" : d.bucket === tab)).slice(0, 8);

  return (
    <motion.div className={styles.page} initial="initial" animate="animate" variants={stagger(0.06, 0.04)}>
      <motion.header className={styles.homeHead} variants={riseItem}>
        <div>
          <h1 className="headline-medium" style={{ margin: 0 }}>
            {t("challenges.title")}
          </h1>
          <p className="body-medium muted" style={{ margin: "4px 0 0" }}>
            {t("challenges.home.lead")}
          </p>
        </div>
        <StreakPill streak={data.daily.streak} t={t} />
      </motion.header>

      <motion.section variants={riseItem}>
        <DailyHero daily={data.daily} t={t} />
      </motion.section>

      <motion.section variants={riseItem} id="duels">
        <div className={styles.sectionRow}>
          <h2 className={styles.sectionTitle} style={{ margin: 0 }}>
            {t("challenges.home.duels")}
          </h2>
          {data.duels.length > 0 && (
            <span className={styles.duelTools}>
              <Button variant="tonal" size="small" icon="swords" onClick={() => setNewDuel(true)}>
                {t("challenges.home.duel")}
              </Button>
              <SegmentedButton label={t("challenges.home.duels")} value={tab} onChange={setTab} check={false} options={DUEL_TABS.map((k) => ({ value: k, label: `${t(`challenges.home.tab.${k}`)}${counts[k] ? ` · ${counts[k]}` : ""}` }))} />
            </span>
          )}
        </div>
        {data.duels.length === 0 ? (
          <div className={styles.emptyRow}>
            <SokiMascot variant="full" className={styles.emptyCatSmall} />
            <span className={styles.emptyText}>
              <span className="title-small">{t("challenges.home.noDuels")}</span>
              <span className="body-medium muted">{t("challenges.home.noDuelsBody")}</span>
            </span>
            <Button variant="tonal" icon="swords" onClick={() => setNewDuel(true)}>
              {t("challenges.home.duel")}
            </Button>
          </div>
        ) : (
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={tab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }}>
              {list.length === 0 ? (
                <p className="body-medium muted" style={{ margin: "8px 0" }}>
                  {t(`challenges.home.tabEmpty.${tab}`)}
                </p>
              ) : (
                <ul className={styles.duelList}>
                  {list.map((d) => (
                    <DuelRow key={d.id} d={d} t={t} />
                  ))}
                </ul>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </motion.section>

      <motion.section variants={riseItem}>
        <div className={styles.sectionRow}>
          <h2 className={styles.sectionTitle} style={{ margin: 0 }}>
            {t("challenges.home.board")}
          </h2>
          <Link href="/challenges/leaderboard" className={styles.inlineLink}>
            {t("challenges.home.seeBoard")}
            <Icon name="arrowForward" size={16} flipRtl />
          </Link>
        </div>
        {data.board.count === 0 ? (
          <p className="body-medium muted" style={{ margin: "8px 0" }}>
            {t("challenges.home.boardEmpty")}
          </p>
        ) : (
          <BoardRows board={data.board} t={t} locale={locale} compact />
        )}
      </motion.section>

      <motion.section variants={riseItem}>
        <h2 className={styles.sectionTitle}>{t("challenges.home.badges")}</h2>
        <BadgeStrip badges={data.badges} compact />
      </motion.section>


      <NewDuelDialog open={newDuel} onClose={() => setNewDuel(false)} subjects={data.subjects} initialUsername={duelWith ?? ""} />
    </motion.div>
  );
}
