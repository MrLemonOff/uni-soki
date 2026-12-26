"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import { postJSON } from "../../lib/api";
import { formatDate } from "../../lib/format";
import { riseItem, stagger } from "../../motion/springs";
import Avatar from "../../components/Avatar";
import AdminBadge from "../../components/AdminBadge";
import Button from "../../components/Button";
import Icon from "../../components/Icon";
import MoreMenu from "../../components/MoreMenu";
import ShareSheet from "../../components/ShareSheet";
import { ReportDialog } from "../social/parts";
import { BadgesCard, StreakCard, Together } from "./ProfileParts";
import { Confirm } from "../messages/parts";
import { REPORT_REASONS, errorKey } from "../messages/msgUtils";
import { filiereLabel } from "../../lib/study";
import base from "../profile/Profile.module.css";
import Status from "../../live/Status";
import { useVisit } from "../../live/LiveProvider";
import styles from "./People.module.css";

export default function PublicProfile({ profile, relation: initialRelation, canChallenge = false }) {
  const { t, locale } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const { visit } = useVisit();
  const [relation, setRelation] = useState(initialRelation);
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState(null);
  const [opening, setOpening] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const joined = formatDate(profile.joinedAt, locale, { month: "long", year: "numeric" });

  const message = async () => {
    setOpening(true);
    const res = await postJSON("/api/messages", { kind: "dm", username: profile.username });
    if (!res.ok) {
      setOpening(false);
      return toast(t(errorKey(res.errors?.messages), { name: profile.displayName }), { icon: "error" });
    }
    router.push(`/messages/${res.id}`);
  };

  const toggleBlock = async () => {
    const on = confirm === "block";
    setBusy(true);
    const res = await postJSON("/api/messages/blocks", { username: profile.username, on });
    setBusy(false);
    setConfirm(null);
    if (!res.ok) return toast(t("messages.toasts.error"), { icon: "error" });
    setRelation((r) => ({ ...r, iBlocked: on, canMessage: on ? false : r.canMessage, reason: on ? "youBlocked" : null }));
    toast(t(on ? "messages.toasts.blocked" : "messages.toasts.unblocked", { name: profile.displayName }), { icon: "block" });
    router.refresh();
  };

  return (
    <div className={base.page}>
      <motion.div className={base.content} initial="initial" animate="animate" variants={stagger(0.06, 0.04)}>
        {relation.self && (
          <motion.section className={styles.selfBanner} variants={riseItem}>
            <span className={styles.selfBannerText}>
              <Icon name="visibility" size={22} />
              <p className="body-medium">{t("messages.profile.self")}</p>
            </span>
            <span className={styles.selfBannerLinks}>
              <Link href="/settings#profile-visibility" className={styles.bannerLink}>
                <Icon name="lock" size={16} />
                {t("messages.profile.visibilitySettings")}
              </Link>
            </span>
          </motion.section>
        )}
        <motion.section className={`${base.hero} ${styles.hero}`} variants={riseItem}>
          <Avatar avatar={profile.avatar} name={profile.displayName} size={112} alt={t("avatar.alt", { name: profile.displayName })} />
          <div className={base.identity}>
            <h1 className={`headline-small ${base.name}`} dir="auto">
              {profile.displayName}
              {profile.admin && <AdminBadge size={22} />}
            </h1>
            <p className={`body-large muted ${base.handle}`} dir="ltr">
              @{profile.username}
            </p>
            {profile.status && <Status online={profile.status.online} place={profile.status.place} />}
            {profile.bio && (
              <p className={`body-large ${base.bio}`} dir="auto">
                {profile.bio}
              </p>
            )}
            <div className={base.meta}>
              <span className={base.chip}>
                <Icon name="school" size={16} />
                {filiereLabel(t, profile)}
              </span>
              <span className={`${base.metaText} body-medium muted`}>
                <Icon name="calendar" size={16} />
                {t("messages.profile.joined", { date: joined })}
              </span>
              {!relation.self && profile.isFriend && (
                <span className={`${base.chip} ${styles.friendChip}`}>
                  <Icon name="handshake" size={16} />
                  {t("messages.profile.friend")}
                </span>
              )}
            </div>
            <div className={styles.actions}>
              {relation.self ? (
                <Button variant="tonal" icon="edit" onClick={() => router.push("/profile")}>
                  {t("messages.profile.edit")}
                </Button>
              ) : relation.iBlocked ? (
                <Button variant="tonal" icon="block" onClick={() => setConfirm("unblock")}>
                  {t("messages.profile.unblock")}
                </Button>
              ) : (
                <>
                  <Button icon="chat" onClick={message} loading={opening} disabled={!relation.canMessage}>
                    {t("messages.profile.message")}
                  </Button>
                  {profile.status?.joinable && (
                    <Button variant="tonal" icon="visibility" onClick={() => visit(profile.username)}>
                      {t("live.join")}
                    </Button>
                  )}
                  {canChallenge && (
                    <Button variant="tonal" icon="swords" onClick={() => router.push(`/challenges?duel=${encodeURIComponent(profile.username)}`)}>
                      {t("challenges.profileButton")}
                    </Button>
                  )}
                  <MoreMenu
                    label={t("messages.profile.profileMenu")}
                    items={[
                      { icon: "block", label: t("messages.profile.block"), onSelect: () => setConfirm("block"), danger: true },
                      { icon: "flag", label: t("messages.profile.report"), onSelect: () => setReport({ type: "user" }), danger: true },
                    ]}
                  />
                </>
              )}
              <Button variant="tonal" icon="qrCode" onClick={() => setShareOpen(true)}>
                {t("share.profile")}
              </Button>
            </div>
            <ShareSheet open={shareOpen} onClose={() => setShareOpen(false)} url={`/u/${profile.username}`} title={profile.displayName} subtitle={`@${profile.username}`} />
            {relation.iBlocked && <p className={`body-small muted ${styles.note}`}>{t("messages.profile.youBlocked")}</p>}
            {!relation.self && !relation.iBlocked && !relation.canMessage && <p className={`body-small muted ${styles.note}`}>{t(relation.reason === "notFriends" ? "messages.profile.addFriendFirst" : "messages.profile.cantMessage", { name: profile.displayName })}</p>}
          </div>
        </motion.section>

        <StreakCard profile={profile} self={relation.self} />
        {!relation.self && <Together profile={profile} />}
        <BadgesCard profile={profile} self={relation.self} />
      </motion.div>

      <Confirm
        open={Boolean(confirm)}
        onClose={() => !busy && setConfirm(null)}
        title={t(confirm === "unblock" ? "messages.confirm.unblockTitle" : "messages.confirm.blockTitle", { name: profile.displayName })}
        body={t(confirm === "unblock" ? "messages.confirm.unblockBody" : "messages.confirm.blockBody")}
        confirm={t(confirm === "unblock" ? "messages.confirm.unblock" : "messages.confirm.block")}
        icon="block"
        tone={confirm === "unblock" ? "neutral" : "danger"}
        busy={busy}
        onConfirm={toggleBlock}
      />
      <ReportDialog target={report} onClose={() => setReport(null)} url="/api/messages/report" reasons={REPORT_REASONS} reasonPrefix="messages.report" payload={{ type: "user", username: profile.username }} title={t("messages.report.titleUser", { name: profile.displayName })} />
    </div>
  );
}
