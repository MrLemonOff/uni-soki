"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Avatar from "../../components/Avatar";
import Icon from "../../components/Icon";
import { useI18n } from "../../i18n/I18nProvider";
import { getJSON } from "../../lib/api";
import { useVisit } from "../../live/LiveProvider";
import Status from "../../live/Status";
import { useLiveEvent } from "../../live/useLive";
import styles from "./Home.module.css";

const EVERY = 20_000;

export default function FriendsNow({ initial, nearby }) {
  const { t } = useI18n();
  const { visit } = useVisit();
  const [friends, setFriends] = useState(initial);
  const load = useCallback(async () => {
    if (document.visibilityState !== "visible") return;
    const res = await getJSON("/api/friends");
    if (res.ok) setFriends(res.friends.slice(0, 24).map((r) => ({ ...r.user, online: r.online, place: r.place, joinable: r.joinable })));
  }, []);
  useEffect(() => {
    const timer = setInterval(load, EVERY);
    return () => clearInterval(timer);
  }, [load]);
  useLiveEvent("friends", load);
  if (!friends.length)
    return (
      <p className={`body-medium muted ${styles.empty}`}>
        {t("home.friends.empty")} <Link href="/messages">{t("nav.messages")}</Link>
      </p>
    );
  return (
    <div className={styles.friends}>
      {friends.map((f) => (
        <div key={f.username} className={styles.friend}>
          <Link href={`/u/${f.username}`} className={styles.friendLink}>
            <span className={styles.face} data-online={f.online || undefined} data-near={nearby.has(f.username) || undefined}>
              <Avatar avatar={f.avatar} name={f.displayName} size={44} alt="" />
            </span>
            <span className={styles.rowText}>
              <span className="title-small" dir="auto">
                {f.displayName}
              </span>
              <Status online={f.online} place={f.place} />
            </span>
          </Link>
          {f.joinable && (
            <button type="button" className={styles.joinBtn} onClick={() => visit(f.username)} aria-label={t("live.joinTitle", { name: f.displayName })} title={t("live.joinTitle", { name: f.displayName })}>
              <Icon name="visibility" size={20} />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
