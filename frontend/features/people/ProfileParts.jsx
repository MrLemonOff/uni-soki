"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { riseItem } from "../../motion/springs";
import Avatar from "../../components/Avatar";
import Icon from "../../components/Icon";
import styles from "./People.module.css";

const GROUPS = ["study", "challenges", "soki"];

function Sees({ mode }) {
  const { t } = useI18n();
  return (
    <Link href="/settings#profile-visibility" className={styles.sees}>
      <Icon name={mode === "nobody" ? "lock" : "visibility"} size={15} />
      {t(`messages.profile.sees.${mode}`)}
    </Link>
  );
}

export function StreakCard({ profile, self }) {
  const { t, locale } = useI18n();
  return (
    <motion.section className={styles.card} variants={riseItem}>
      <span className={styles.flame}>
        <Icon name="flame" size={26} />
      </span>
      {profile.streak ? (
        <span className={`${styles.streakText} ${styles.cardGrow}`}>
          <span className={styles.streakValue}>{profile.streak.current.toLocaleString(locale)}</span>
          <span className="body-medium muted">
            {t("messages.profile.streak")} · {t("messages.profile.best", { n: profile.streak.best.toLocaleString(locale) })}
          </span>
        </span>
      ) : (
        <span className={`${styles.streakText} ${styles.cardGrow}`}>
          <span className="title-small">{t("messages.profile.streak")}</span>
          <span className="body-medium muted">{t("messages.profile.streakHidden")}</span>
        </span>
      )}
      {self && profile.sees && <Sees mode={profile.sees.streak} />}
    </motion.section>
  );
}

export function Together({ profile }) {
  const { t, locale } = useI18n();
  const friends = profile.mutualFriends;
  if (!friends) return null;
  return (
    <motion.section className={styles.section} variants={riseItem}>
      <h2 className={`title-medium ${styles.sectionTitle}`}>{t("messages.profile.inCommon")}</h2>
      <div className={styles.together}>
        {friends && (
          <div className={styles.togetherBlock} data-testid="mutual-friends">
            <h3 className={`label-large ${styles.togetherTitle}`}>
              <Icon name="person" size={18} />
              {t("messages.profile.mutualFriends")}
            </h3>
            {friends.count ? (
              <>
                <span className={styles.togetherCount}>{friends.count.toLocaleString(locale)}</span>
                <div className={styles.stack}>
                  {friends.people.map((p) => (
                    <Link key={p.username} href={`/u/${p.username}`} className={styles.stackItem} title={p.displayName}>
                      <Avatar avatar={p.avatar} name={p.displayName} size={36} alt={p.displayName} />
                    </Link>
                  ))}
                  {friends.count > friends.people.length && <span className={styles.stackMore}>+{(friends.count - friends.people.length).toLocaleString(locale)}</span>}
                </div>
                <p className="body-small muted" style={{ margin: 0 }} dir="auto">
                  {friends.people
                    .slice(0, 3)
                    .map((p) => p.displayName)
                    .join(t("messages.profile.listSep"))}
                </p>
              </>
            ) : (
              <p className="body-medium muted" style={{ margin: 0 }}>
                {t("messages.profile.noMutualFriends")}
              </p>
            )}
          </div>
        )}
      </div>
    </motion.section>
  );
}

function Badge({ b, self }) {
  const { t, locale } = useI18n();
  const multi = b.tiers > 1;
  const target = b.next ?? b.goal;
  const pct = self && b.value != null && target ? Math.min(100, Math.round((b.value / target) * 100)) : 0;
  return (
    <li className={styles.badge} data-earned={b.earned} data-badge={b.id}>
      <span className={styles.medal} data-tier={b.tier} aria-hidden="true">
        <Icon name={b.icon} size={30} />
      </span>
      <span className={styles.badgeName}>{t(`messages.profile.badge.${b.id}.name`)}</span>
      {b.earned && multi && (
        <>
          <span className={styles.tierName}>{t(`messages.profile.tier.${b.tier}`)}</span>
          <span className={styles.pips} aria-hidden="true">
            {Array.from({ length: b.tiers }, (_, i) => (
              <span key={i} className={styles.pip} data-on={i < b.tier} />
            ))}
          </span>
        </>
      )}
      <p className={styles.badgeDesc}>{t(`messages.profile.badge.${b.id}.${b.earned ? "desc" : "how"}`, { n: b.n.toLocaleString(locale) })}</p>
      {self && b.next != null && (
        <>
          <span className={styles.progress} role="progressbar" aria-valuemin={0} aria-valuemax={target} aria-valuenow={b.value}>
            <span style={{ width: `${pct}%` }} />
          </span>
          <span className={styles.progressText} dir="ltr">
            {b.value.toLocaleString(locale)} / {target.toLocaleString(locale)}
          </span>
        </>
      )}
    </li>
  );
}

export function BadgesCard({ profile, self }) {
  const { t } = useI18n();
  if (profile.badgesHidden)
    return (
      <motion.section className={styles.section} variants={riseItem}>
        <h2 className={`title-medium ${styles.sectionTitle}`}>{t("messages.profile.badges")}</h2>
        <p className="body-medium muted" style={{ margin: 0 }}>
          {t("messages.profile.badgesHidden")}
        </p>
      </motion.section>
    );
  const list = profile.badges.badges;
  const earned = list.filter((b) => b.earned).length;
  return (
    <motion.section className={styles.section} variants={riseItem} id="badges">
      <div className={styles.sectionHead}>
        <h2 className={`title-medium ${styles.sectionTitle}`}>
          {t("messages.profile.badges")} <span className={styles.badgeCount}>{t("messages.profile.badgesCount", { n: earned, total: profile.badges.total })}</span>
        </h2>
        {self && profile.sees && <Sees mode={profile.sees.badges} />}
      </div>
      {self && <p className={`body-small muted ${styles.sectionSub}`}>{t("messages.profile.badgesSelf")}</p>}
      {earned === 0 && !self ? (
        <p className="body-medium muted" style={{ margin: 0 }}>
          {t("messages.profile.noBadges")}
        </p>
      ) : (
        <div className={styles.badgeGroups}>
          {GROUPS.map((g) => {
            const items = list.filter((b) => b.group === g);
            if (!items.length) return null;
            return (
              <div key={g} className={styles.badgeGroup}>
                <h3 className={`label-large ${styles.badgeGroupTitle}`}>{t(`messages.profile.badgeGroups.${g}`)}</h3>
                <ul className={styles.badges}>
                  {items.map((b) => (
                    <Badge key={b.id} b={b} self={self} />
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </motion.section>
  );
}

