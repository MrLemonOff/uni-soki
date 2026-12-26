"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import { getJSON, patchJSON, postJSON } from "../../lib/api";
import { riseItem, spring } from "../../motion/springs";
import Avatar from "../../components/Avatar";
import Button from "../../components/Button";
import Icon from "../../components/Icon";
import SegmentedButton from "../../components/SegmentedButton";
import Switch from "../../components/Switch";
import styles from "./Settings.module.css";

const MODES = ["everyone", "nobody"];
const CHALLENGE_MODES = ["everyone", "contacts", "nobody"];

export default function MessagesPrivacy({ username }) {
  const { t } = useI18n();
  const toast = useToast();
  const [prefs, setPrefs] = useState(null);
  const [blocked, setBlocked] = useState(null);

  useEffect(() => {
    getJSON("/api/messages/privacy").then((res) => res.ok && setPrefs(res.privacy));
    getJSON("/api/messages/blocks").then((res) => res.ok && setBlocked(res.blocked));
  }, []);

  const save = async (patch) => {
    const prev = prefs;
    setPrefs((p) => ({ ...p, ...patch }));
    const res = await patchJSON("/api/messages/privacy", patch);
    if (!res.ok) {
      setPrefs(prev);
      toast(t("messages.toasts.error"), { icon: "error" });
    } else toast(t("messages.toasts.saved"), { icon: "check" });
  };

  const unblock = async (u) => {
    const res = await postJSON("/api/messages/blocks", { username: u.username, on: false });
    if (!res.ok) return toast(t("messages.toasts.error"), { icon: "error" });
    setBlocked((list) => list.filter((x) => x.username !== u.username));
    toast(t("messages.toasts.unblocked", { name: u.displayName }), { icon: "block" });
  };

  return (
    <motion.section className={styles.section} variants={riseItem}>
      <h2 className={`label-large ${styles.sectionTitle}`}>{t("messages.privacy.title")}</h2>
      <div className={styles.card}>
        {prefs === null ? (
          <div className={styles.loadingRow}>
            <span className={styles.skeleton} />
          </div>
        ) : (
          <>
            <div className={styles.stackRow}>
              <span className={styles.rowHead}>
                <Icon name="chat" className={styles.rowIcon} />
                <span className={styles.rowText}>
                  <span className="title-medium">{t("messages.privacy.who")}</span>
                  <span className="body-medium muted">{t("messages.privacy.whoSub")}</span>
                </span>
              </span>
              <SegmentedButton label={t("messages.privacy.who")} value={prefs.dms} onChange={(v) => v !== prefs.dms && save({ dms: v })} options={MODES.map((v) => ({ value: v, label: t(`messages.privacy.${v}`) }))} />
            </div>
            <div className={styles.row}>
              <Icon name="groups" className={styles.rowIcon} />
              <span className={styles.rowText}>
                <span className="title-medium">{t("messages.privacy.online")}</span>
                <span className="body-medium muted">{t("messages.privacy.onlineSub")}</span>
              </span>
              <span className={styles.rowAction}>
                <Switch checked={prefs.showOnline !== false} onChange={(v) => save({ showOnline: v })} label={t("messages.privacy.online")} />
              </span>
            </div>
            <div className={styles.row}>
              <Icon name="place" className={styles.rowIcon} />
              <span className={styles.rowText}>
                <span className="title-medium">{t("live.privacy.page")}</span>
                <span className="body-medium muted">{t("live.privacy.pageSub")}</span>
              </span>
              <span className={styles.rowAction}>
                <Switch checked={prefs.showPage !== false} onChange={(v) => save({ showPage: v })} label={t("live.privacy.page")} />
              </span>
            </div>
            <div className={styles.row}>
              <Icon name="visibility" className={styles.rowIcon} />
              <span className={styles.rowText}>
                <span className="title-medium">{t("live.privacy.join")}</span>
                <span className="body-medium muted">{t("live.privacy.joinSub")}</span>
              </span>
              <span className={styles.rowAction}>
                <Switch checked={prefs.joinWho !== "nobody"} onChange={(v) => save({ joinWho: v ? "friends" : "nobody" })} label={t("live.privacy.join")} />
              </span>
            </div>
            <div className={styles.row}>
              <Icon name="doneAll" className={styles.rowIcon} />
              <span className={styles.rowText}>
                <span className="title-medium">{t("messages.privacy.receipts")}</span>
                <span className="body-medium muted">{t("messages.privacy.receiptsSub")}</span>
              </span>
              <span className={styles.rowAction}>
                <Switch checked={prefs.readReceipts} onChange={(v) => save({ readReceipts: v })} label={t("messages.privacy.receipts")} />
              </span>
            </div>
            <div className={styles.stackRow}>
              <span className={styles.rowHead}>
                <Icon name="swords" className={styles.rowIcon} />
                <span className={styles.rowText}>
                  <span className="title-medium">{t("challenges.privacy.who")}</span>
                  <span className="body-medium muted">
                    {t("challenges.privacy.whoSub")} {t("challenges.privacy.contactsHint")}
                  </span>
                </span>
              </span>
              <SegmentedButton label={t("challenges.privacy.who")} value={prefs.challenges ?? "everyone"} onChange={(v) => v !== prefs.challenges && save({ challenges: v })} options={CHALLENGE_MODES.map((v) => ({ value: v, label: t(`challenges.privacy.${v}`) }))} />
            </div>
            <div className={styles.row}>
              <Icon name="leaderboard" className={styles.rowIcon} />
              <span className={styles.rowText}>
                <span className="title-medium">{t("challenges.privacy.board")}</span>
                <span className="body-medium muted">{t("challenges.privacy.boardSub")}</span>
              </span>
              <span className={styles.rowAction}>
                <Switch checked={prefs.leaderboard !== false} onChange={(v) => save({ leaderboard: v })} label={t("challenges.privacy.board")} />
              </span>
            </div>
          </>
        )}
        <div className={styles.stackRow}>
          <span className={styles.rowHead}>
            <Icon name="block" className={styles.rowIcon} />
            <span className="title-medium">{t("messages.privacy.blocked")}</span>
          </span>
          {blocked === null ? (
            <span className={styles.skeleton} />
          ) : blocked.length === 0 ? (
            <span className="body-medium muted">{t("messages.privacy.blockedNone")}</span>
          ) : (
            <ul className={styles.blockedList}>
              <AnimatePresence initial={false}>
                {blocked.map((u) => (
                  <motion.li key={u.username} className={styles.blockedItem} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={spring.ios}>
                    <Link href={`/u/${u.username}`} className={styles.blockedWho}>
                      <Avatar avatar={u.avatar} name={u.displayName} size={36} />
                      <span className={styles.rowText}>
                        <span className="title-small" dir="auto">
                          {u.displayName}
                        </span>
                        <span className="body-small muted" dir="ltr" style={{ textAlign: "start" }}>
                          @{u.username}
                        </span>
                      </span>
                    </Link>
                    <Button variant="text" size="small" onClick={() => unblock(u)}>
                      {t("messages.privacy.unblock")}
                    </Button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </div>
        <Link href={`/u/${username}`} className={styles.rowLink}>
          <div className={`${styles.row} ${styles.clickable}`}>
            <Icon name="person" className={styles.rowIcon} />
            <span className={styles.rowText}>
              <span className="title-medium">{t("messages.privacy.profileLink")}</span>
              <span className="body-medium muted">{t("messages.privacy.profileLinkSub")}</span>
            </span>
            <Icon name="chevronRight" flipRtl className={styles.chevron} />
          </div>
        </Link>
      </div>
    </motion.section>
  );
}
