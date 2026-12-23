"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { getJSON } from "../../lib/api";
import { formatDate } from "../../lib/format";
import { riseItem, stagger } from "../../motion/springs";
import SegmentedButton from "../../components/SegmentedButton";
import Icon from "../../components/Icon";
import SokiMascot from "../../mascot/SokiMascot";
import { PageHead, Person, fmtTime } from "./parts";
import styles from "./Challenges.module.css";

export function BoardRows({ board, t, locale, compact = false }) {
  const meIn = board.rows.some((r) => r.me);
  const fmt = (n) => Number(n).toLocaleString(locale);
  const row = (r, pinned) => (
    <motion.li key={`${r.username}-${pinned ? "pin" : "row"}`} variants={riseItem} className={styles.boardRow} data-me={r.me || undefined} data-pinned={pinned || undefined} data-top={r.rank && r.rank <= 3 ? r.rank : undefined}>
      <span className={styles.rank}>{r.rank ? fmt(r.rank) : "–"}</span>
      <Person person={r} size={compact ? 34 : 40} t={t} sub={[r.me ? t("challenges.board.you") : null, r.track ? t(`courses.tracks.${r.track}.name`) : null].filter(Boolean).join(" · ") || null} />
      <span className={styles.boardStats}>
        <span className={styles.boardMain}>{t("challenges.board.dailies", { n: fmt(r.dailies) })}</span>
        <span className={styles.boardSub}>
          {t("challenges.board.correct", { n: fmt(r.correct) })}
          {!compact && (
            <span className={styles.dot} dir="ltr">
              {fmtTime(r.timeMs)}
            </span>
          )}
        </span>
      </span>
    </motion.li>
  );
  return (
    <motion.ol className={styles.board} initial="initial" animate="animate" variants={stagger(0.03, 0.02)}>
      {board.rows.map((r) => row(r, false))}
      {!meIn && row(board.me, true)}
    </motion.ol>
  );
}

export default function LeaderboardScreen({ board: initial, hidden }) {
  const { t, locale } = useI18n();
  const [scope, setScope] = useState(initial.scope);
  const [boards, setBoards] = useState({ [initial.scope]: initial });
  const [loading, setLoading] = useState(false);
  const board = boards[scope];

  const change = async (v) => {
    setScope(v);
    if (boards[v]) return;
    setLoading(true);
    const res = await getJSON(`/api/challenges/leaderboard?scope=${v}`);
    setLoading(false);
    if (res.ok) setBoards((b) => ({ ...b, [v]: res.board }));
  };

  const week = `${formatDate(`${initial.week.start}T12:00:00Z`, locale, { day: "numeric", month: "short" })} – ${formatDate(`${initial.week.end}T12:00:00Z`, locale, { day: "numeric", month: "short" })}`;

  return (
    <motion.div className={styles.page} initial="initial" animate="animate" variants={stagger(0.06, 0.04)}>
      <motion.div variants={riseItem}>
        <PageHead title={t("challenges.board.title")} sub={t("challenges.board.week", { range: week })} backLabel={t("challenges.title")} />
      </motion.div>
      <motion.div variants={riseItem} className={styles.boardTabs}>
        <SegmentedButton
          label={t("challenges.board.title")}
          value={scope}
          onChange={change}
          options={[
            { value: "track", label: t(`courses.tracks.${initial.track}.name`) },
            { value: "global", label: t("challenges.board.global") },
            { value: "friends", label: t("challenges.board.friends") },
          ]}
        />
      </motion.div>
      <motion.p variants={riseItem} className={`${styles.boardRule} body-small muted`}>
        <Icon name="info" size={16} />
        {scope === "friends" ? t("challenges.board.friendsRule") : scope === "global" ? t("challenges.board.globalRule") : t("challenges.board.rule")}
      </motion.p>
      {hidden && (
        <motion.p variants={riseItem} className={styles.hiddenNote}>
          <Icon name="visibilityOff" size={18} />
          <span>
            {t("challenges.board.hiddenNote")}{" "}
            <Link href="/settings" className={styles.inlineLink}>
              {t("challenges.board.settings")}
            </Link>
          </span>
        </motion.p>
      )}
      <AnimatePresence mode="wait" initial={false}>
        {!board || loading ? (
          <motion.div key="loading" className={styles.skeletonCard} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} className={styles.skel} style={{ height: 52 }} />
            ))}
          </motion.div>
        ) : board.count === 0 ? (
          <motion.div key={`empty-${scope}`} className={styles.emptyBig} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <SokiMascot variant="full" className={styles.emptyCat} />
            <p className="title-medium" style={{ margin: 0 }}>
              {scope === "friends" ? t("challenges.board.emptyFriends") : scope === "global" ? t("challenges.board.emptyGlobal") : t("challenges.board.empty")}
            </p>
            <Link href="/challenges/daily" className={styles.linkBtn}>
              <Icon name="play" size={18} />
              {t("challenges.board.playDaily")}
            </Link>
          </motion.div>
        ) : (
          <motion.div key={`rows-${scope}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
            <BoardRows board={board} t={t} locale={locale} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
