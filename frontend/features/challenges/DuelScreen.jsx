"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import { getJSON, postJSON } from "../../lib/api";
import { riseItem, stagger } from "../../motion/springs";
import Avatar from "../../components/Avatar";
import Button from "../../components/Button";
import Celebration from "../../components/Celebration";
import Icon from "../../components/Icon";
import RunPlayer from "./RunPlayer";
import NewDuelDialog from "./NewDuelDialog";
import { Countdown, PageHead, ReviewItem, SubjectDot, fmtTime, subjectLabel } from "./parts";
import styles from "./Challenges.module.css";

function Side({ person, me, t, finished, score, total, timeMs, winner, showScore }) {
  return (
    <div className={styles.side} data-winner={winner || undefined}>
      {person?.deleted ? (
        <span className={styles.ghost} style={{ width: 64, height: 64 }}>
          <Icon name="person" size={34} />
        </span>
      ) : (
        <Avatar avatar={person.avatar} name={person.displayName} size={64} />
      )}
      <span className={styles.sideName} dir="auto">
        {person?.deleted ? t("challenges.deleted") : me ? t("challenges.duel.you") : person.displayName}
      </span>
      {!person?.deleted && !me && (
        <Link href={`/u/${person.username}`} className={styles.sideHandle} dir="ltr">
          @{person.username}
        </Link>
      )}
      {showScore ? (
        <>
          <span className={styles.sideScore}>
            {score}
            <small>/{total}</small>
          </span>
          <span className="body-small muted" dir="ltr">
            {fmtTime(timeMs)}
          </span>
        </>
      ) : (
        <span className={styles.sideState} data-done={finished || undefined}>
          <Icon name={finished ? "checkCircle" : "hourglass"} size={16} />
          {finished ? t("challenges.duel.finished") : t("challenges.duel.notYet")}
        </span>
      )}
    </div>
  );
}

export default function DuelScreen({ duel: initial, me, subjects }) {
  const { t } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const [duel, setDuel] = useState(initial);
  const [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState(null);
  const [rematch, setRematch] = useState(false);
  const [justDone, setJustDone] = useState(false);
  const opp = duel.opponent;
  const oppName = opp.deleted ? t("challenges.deleted") : opp.displayName;
  const done = duel.status === "done";

  const act = async (action) => {
    setBusy(action);
    const res = await postJSON(`/api/challenges/duels/${duel.id}`, { action });
    setBusy(null);
    if (!res.ok) return toast(t("challenges.errors.generic"), { icon: "error" });
    setDuel(res.duel);
    if (action === "decline") toast(t("challenges.duel.declinedToast"), { icon: "close" });
    if (action === "cancel") toast(t("challenges.duel.cancelledToast"), { icon: "close" });
    router.refresh();
  };

  const play = async () => {
    const res = await getJSON(`/api/challenges/duels/${duel.id}`);
    if (!res.ok) return toast(t("challenges.errors.generic"), { icon: "error" });
    setDuel(res.duel);
    if (res.duel.canPlay && res.duel.run) setPlaying(true);
  };

  const finished = (run, res) => {
    setPlaying(false);
    setDuel(res.duel);
    setJustDone(true);
    router.refresh();
  };

  const message = async () => {
    setBusy("message");
    const res = await postJSON("/api/messages", { kind: "dm", username: opp.username });
    setBusy(null);
    if (!res.ok) return toast(t("challenges.duel.cantMessage", { name: oppName }), { icon: "error" });
    router.push(`/messages/${res.id}`);
  };

  const headline = (() => {
    if (done) return duel.outcome === "won" ? t("challenges.duel.won") : duel.outcome === "lost" ? t("challenges.duel.lost") : t("challenges.duel.draw");
    if (duel.status === "declined") return t("challenges.duel.declined", { name: oppName });
    if (duel.status === "expired") return t("challenges.duel.expired");
    if (duel.status === "cancelled") return duel.cancelReason === "deleted" ? t("challenges.duel.cancelledDeleted") : t("challenges.duel.cancelled");
    if (duel.canAccept) return t("challenges.duel.invited", { name: oppName });
    if (duel.canPlay) return duel.mine.started ? t("challenges.duel.continueTurn") : t("challenges.duel.yourTurn");
    if (duel.status === "pending") return t("challenges.duel.waitAccept", { name: oppName });
    return t("challenges.duel.waitPlay", { name: oppName });
  })();

  return (
    <motion.div className={styles.page} initial="initial" animate="animate" variants={stagger(0.06, 0.04)}>
      <motion.div variants={riseItem}>
        <PageHead title={t("challenges.duel.title")} sub={subjectLabel(t, duel.subject)} backLabel={t("challenges.title")} />
      </motion.div>

      <AnimatePresence mode="wait" initial={false}>
        {playing && duel.run ? (
          <motion.div key="play" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <RunPlayer run={duel.run} answerUrl={`/api/challenges/duels/${duel.id}/answer`} pickRun={(res) => res.duel.run} onFinished={finished} color={duel.subject?.color} label={<Icon name="swords" size={16} />} />
          </motion.div>
        ) : (
          <motion.div key="board" className={styles.stack} initial="initial" animate="animate" exit={{ opacity: 0 }} variants={stagger(0.06, 0.02)}>
            <motion.section variants={riseItem} className={styles.duelCard} style={{ "--c": duel.subject?.color ?? "var(--md-sys-color-primary)" }}>
              {done && justDone && duel.outcome === "won" && duel.mine.score === duel.mine.total ? (
                <Celebration title={headline} subtitle={t("challenges.duel.perfectWin")} />
              ) : (
                <h2 className={styles.duelHeadline} data-outcome={duel.outcome || undefined}>
                  {headline}
                </h2>
              )}
              <div className={styles.versus}>
                <Side person={me} me t={t} finished={duel.mine.finished} score={duel.mine.score} total={duel.mine.total} timeMs={duel.mine.timeMs} winner={done && duel.outcome === "won"} showScore={done || duel.mine.finished} />
                <span className={styles.vs}>
                  <Icon name="swords" size={22} />
                </span>
                <Side person={opp} t={t} finished={duel.theirs.finished} score={duel.theirs.score} total={duel.theirs.total} timeMs={duel.theirs.timeMs} winner={done && duel.outcome === "lost"} showScore={done} />
              </div>
              {done && duel.forfeit && <p className="body-small muted" style={{ margin: 0 }}>{duel.forfeit === "them" ? t("challenges.duel.forfeitThem", { name: oppName }) : t("challenges.duel.forfeitMe")}</p>}
              {done && !duel.forfeit && duel.mine.score === duel.theirs.score && duel.outcome !== "draw" && <p className="body-small muted" style={{ margin: 0 }}>{t("challenges.duel.tieBreak")}</p>}
              {(duel.status === "pending" || duel.status === "active") && (
                <p className={styles.expires}>
                  <Icon name="hourglass" size={16} />
                  {t("challenges.duel.expiresIn")} <Countdown to={duel.expiresAt} className={styles.countdownText} onDone={() => router.refresh()} />
                </p>
              )}
              <div className={styles.resultActions}>
                {duel.canAccept && (
                  <>
                    <Button icon="check" onClick={() => act("accept")} loading={busy === "accept"}>
                      {t("challenges.duel.accept")}
                    </Button>
                    <Button variant="tonal" icon="close" onClick={() => act("decline")} loading={busy === "decline"}>
                      {t("challenges.duel.decline")}
                    </Button>
                  </>
                )}
                {duel.canPlay && (
                  <Button icon="play" onClick={play}>
                    {duel.mine.started ? t("challenges.duel.continue") : t("challenges.duel.play")}
                  </Button>
                )}
                {duel.canCancel && (
                  <Button variant="text" onClick={() => act("cancel")} loading={busy === "cancel"}>
                    {t("challenges.duel.cancel")}
                  </Button>
                )}
                {!duel.canAccept && !duel.canPlay && !opp.deleted && (duel.status === "done" || duel.status === "expired" || duel.status === "declined" || duel.status === "cancelled") && (
                  <Button variant={done ? "filled" : "tonal"} icon="swords" onClick={() => setRematch(true)}>
                    {t("challenges.duel.rematch")}
                  </Button>
                )}
                {!opp.deleted && (
                  <Button variant="text" icon="chat" onClick={message} loading={busy === "message"}>
                    {t("challenges.duel.message", { name: oppName })}
                  </Button>
                )}
              </div>
              {duel.canAccept && <p className="body-small muted" style={{ margin: 0 }}>{t("challenges.duel.acceptNote")}</p>}
            </motion.section>

            {done && duel.review && (
              <motion.section variants={riseItem}>
                <div className={styles.reviewHeadRow}>
                  <h2 className={styles.sectionTitle} style={{ margin: 0 }}>
                    {t("challenges.duel.sideBySide")}
                  </h2>
                  <span className={styles.vsLegend}>
                    <span>{t("challenges.duel.you")}</span>
                    <span dir="auto">{oppName}</span>
                  </span>
                </div>
                <ol className={styles.reviewList}>
                  {duel.review.map((r) => (
                    <ReviewItem key={r.index} item={{ ...r, picked: r.mine?.picked ?? null, correct: r.mine?.correct ?? null }} mine={r.mine ?? { picked: null, correct: false, ms: null }} theirs={r.theirs} index={r.index} t={t} />
                  ))}
                </ol>
              </motion.section>
            )}

            {!done && duel.mine.finished && duel.run && (
              <motion.section variants={riseItem}>
                <h2 className={styles.sectionTitle}>{t("challenges.duel.yourAnswers")}</h2>
                <ol className={styles.reviewList}>
                  {duel.run.answered.map((r) => (
                    <ReviewItem key={r.index} item={r} index={r.index} t={t} />
                  ))}
                </ol>
              </motion.section>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {!opp.deleted && <NewDuelDialog open={rematch} onClose={() => setRematch(false)} subjects={subjects} initialUsername={opp.username} />}
    </motion.div>
  );
}
