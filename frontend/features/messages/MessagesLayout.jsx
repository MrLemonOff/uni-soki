"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useI18n } from "../../i18n/I18nProvider";
import AdminBadge from "../../components/AdminBadge";
import { getJSON } from "../../lib/api";
import Icon from "../../components/Icon";
import { ConvAvatar } from "./parts";
import NewMessageDialog from "./NewMessageDialog";
import * as local from "./local";
import { useLiveEvent } from "../../live/useLive";
import { UNREAD_EVENT, lastPreview, useClientReady } from "./msgUtils";
import styles from "./Messages.module.css";

const InboxContext = createContext(null);
export const useInbox = () => useContext(InboxContext);

const fold = (s) =>
  String(s ?? "")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

export default function MessagesLayout({ initial, active = null, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const activeId = active ?? pathname.match(/^\/messages\/([a-f0-9-]{36})/)?.[1] ?? null;
  const [convs, setConvs] = useState(initial);
  const [newOpen, setNewOpen] = useState(false);
  const [friends, setFriends] = useState({ friends: [], incoming: [], outgoing: [] });
  const [friendsOpen, setFriendsOpen] = useState(false);
  const busy = useRef(false);

  const refreshFriends = useCallback(async () => {
    const res = await getJSON("/api/friends");
    if (res.ok) setFriends({ friends: res.friends, incoming: res.incoming, outgoing: res.outgoing });
  }, []);

  useEffect(() => {
    refreshFriends();
    const timer = setInterval(() => document.visibilityState === "visible" && refreshFriends(), 15_000);
    return () => clearInterval(timer);
  }, [refreshFriends]);

  const again = useRef(false);
  const refresh = useCallback(async () => {
    if (busy.current) {
      again.current = true;
      return;
    }
    busy.current = true;
    do {
      again.current = false;
      const res = await getJSON("/api/messages");
      if (res.ok) setConvs(await local.fillPreviews(res.conversations));
    } while (again.current);
    busy.current = false;
  }, []);

  useLiveEvent("msg", (m) => !m.d.room && ["message", "change"].includes(m.d.why) && refresh());
  useLiveEvent("resync", refresh);
  useLiveEvent("friends", () => {
    refreshFriends();
    refresh();
  });

  useEffect(() => {
    local.fillPreviews(initial).then(setConvs);
  }, [initial]);

  const patch = useCallback((id, p) => setConvs((list) => list.map((c) => (c.id === id ? { ...c, ...(typeof p === "function" ? p(c) : p) } : c))), []);
  const remove = useCallback((id) => setConvs((list) => list.filter((c) => c.id !== id)), []);

  useEffect(() => {
    let timer;
    const loop = () => {
      timer = setTimeout(async () => {
        if (document.visibilityState === "visible") await refresh();
        loop();
      }, document.visibilityState === "visible" ? 10_000 : 30_000);
    };
    loop();
    const onVis = () => document.visibilityState === "visible" && refresh();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [refresh]);

  useEffect(() => {
    window.dispatchEvent(new Event(UNREAD_EVENT));
  }, [convs]);

  useEffect(() => {
    if (activeId) setFriendsOpen(false);
  }, [activeId]);

  const showFriends = useCallback(() => {
    setFriendsOpen(true);
    if (activeId) router.push("/messages");
  }, [activeId, router]);
  const hideFriends = useCallback(() => setFriendsOpen(false), []);

  const value = useMemo(() => ({ convs, refresh, patch, remove, activeId, friends, refreshFriends, hideFriends, openNew: () => setNewOpen(true) }), [convs, refresh, patch, remove, activeId, friends, refreshFriends, hideFriends]);

  return (
    <InboxContext.Provider value={value}>
      <div className={styles.app} data-thread={activeId ? "" : undefined} data-friends={friendsOpen && !activeId ? "" : undefined}>
        <ConversationList convs={convs} activeId={activeId} friends={friends} onFriends={showFriends} onNew={() => setNewOpen(true)} />
        <section className={styles.pane}>{children}</section>
      </div>
      <NewMessageDialog open={newOpen} onClose={() => setNewOpen(false)} friends={friends.friends.map((f) => f.user)} />
    </InboxContext.Provider>
  );
}

function ConversationList({ convs, activeId, friends, onFriends, onNew }) {
  const { t, locale } = useI18n();
  const [query, setQuery] = useState("");
  const [archived, setArchived] = useState(false);
  const q = fold(query.trim());
  const archivedCount = convs.filter((c) => c.archived).length;
  const archivedUnread = convs.some((c) => c.archived && c.unread > 0 && !c.muted);
  const shown = convs.filter((c) => (q ? fold(c.title ?? t("messages.deletedAccount")).includes(q) || fold(c.other?.username).includes(q) : c.archived === archived));
  const online = new Set(friends.friends.filter((f) => f.online).map((f) => f.user.username));

  useEffect(() => {
    if (archived && archivedCount === 0) setArchived(false);
  }, [archived, archivedCount]);

  return (
    <aside className={styles.list} aria-label={t("messages.title")}>
      <h1 className={styles.listTitle}>{t("messages.title")}</h1>
      <label className={styles.search}>
        <Icon name="search" size={18} />
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("messages.search")} aria-label={t("messages.search")} />
      </label>
      <div className={styles.rows}>
        <button type="button" className={styles.navItem} data-on={!activeId || undefined} onClick={onFriends}>
          <Icon name="groups" size={22} />
          <span className={styles.navLabel}>{t("chat.friends.title")}</span>
          {friends.incoming.length > 0 && <span className={styles.count}>{friends.incoming.length}</span>}
        </button>
        <div className={styles.sideHead}>
          {archived && !q ? (
            <button type="button" className={styles.sideBack} onClick={() => setArchived(false)}>
              <Icon name="arrowBack" size={16} flipRtl />
              {t("messages.archived")}
            </button>
          ) : (
            <span>{t("chat.directMessages")}</span>
          )}
          <button type="button" className={styles.sideAdd} onClick={onNew} aria-label={t("messages.newMessage")} title={t("messages.newMessage")}>
            <Icon name="add" size={18} />
          </button>
        </div>
        {shown.map((c) => (
          <Row key={c.id} conv={c} active={c.id === activeId} online={online.has(c.other?.username)} t={t} locale={locale} />
        ))}
        {shown.length === 0 && <p className={styles.listEmpty}>{q ? t("messages.noResults", { q: query.trim() }) : archived ? t("messages.noArchived") : t("messages.emptyListTitle")}</p>}
        {!archived && !q && archivedCount > 0 && (
          <button type="button" className={styles.navItem} onClick={() => setArchived(true)}>
            <Icon name="archive" size={20} />
            <span className={styles.navLabel}>{t("messages.archivedCount", { n: archivedCount })}</span>
            {archivedUnread && <span className={styles.dot} />}
          </button>
        )}
      </div>
    </aside>
  );
}

function Row({ conv, active, online, t, locale }) {
  const ready = useClientReady();
  const unread = conv.unread > 0;
  const title = conv.title ?? t("messages.deletedAccount");
  return (
    <Link href={`/messages/${conv.id}`} className={styles.row} aria-current={active ? "page" : undefined} data-unread={unread || undefined}>
      <span className={styles.avatarDot}>
        <ConvAvatar conv={conv} size={36} />
        {online && <span className={styles.presence} />}
      </span>
      <span className={styles.rowMain}>
        <span className={styles.rowTitle}>
          <bdi>{title}</bdi>
          {conv.other?.admin && <AdminBadge size={13} />}
        </span>
        <span className={styles.rowPreview}>
          <bdi>{ready ? lastPreview(conv, t, locale) : ""}</bdi>
        </span>
      </span>
      {conv.muted && <Icon name="notificationsOff" size={16} className={styles.rowMuted} aria-label={t("messages.muted")} />}
      {unread && (
        <span className={styles.count} data-muted={conv.muted || undefined} aria-label={t("messages.unreadCount", { n: conv.unread })}>
          {conv.unread > 99 ? "99+" : conv.unread}
        </span>
      )}
    </Link>
  );
}
