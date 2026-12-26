"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useDragControls } from "motion/react";
import { useI18n } from "../../i18n/I18nProvider";
import { getJSON, postJSON } from "../../lib/api";
import useScreenTime from "../../lib/useScreenTime";
import useUnreadMessages from "../../features/messages/useUnreadMessages";
import { spring } from "../../motion/springs";
import Avatar from "../Avatar";
import Icon from "../Icon";
import Logo from "../Logo";
import { ACCOUNT_NAV, ADMIN_NAV, FULL_PAGE, LEGAL_LINKS, ME_EXTRA, ME_GROUP, ROOM_PAGE } from "../../site/routes";
import { SiteProvider, useNavGroups, useSite } from "../../site/SiteContext";
import SiteNotices from "../../features/status/SiteNotices";
import useInApp from "../../features/offline/native";
import { confirmLeave } from "../Unsaved";
import useOnline from "../../features/offline/useOnline";
import { useNearStart } from "../../features/nearby/useNear";
import { setNearby } from "../../features/nearby/session";
import useMessageSync from "../../features/messages/useMessageSync";
import { worksOffline } from "../../features/offline/paths";
import { ensureShell, forgetAccount, framed, purgeWeb, register, supported } from "../../features/offline/store";
import { flush, forgetQueue } from "../../features/offline/sync";
import styles from "./AppShell.module.css";
import { showNotification, startNotify } from "../../lib/notify";
import LiveProvider from "../../live/LiveProvider";
import { getLive } from "../../live/live";
import AiWindow from "../../features/soki-ai/AiWindow";

const isActive = (pathname, href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

function usePopover() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (e.type === "keydown" ? e.key === "Escape" : !ref.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);
  return { open, setOpen, ref };
}

const popIn = {
  initial: { opacity: 0, scale: 0.85, y: -8 },
  animate: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.9, y: -6, transition: { duration: 0.14 } },
  transition: spring.ios,
};

const badgeText = (n) => (n > 9 ? "9+" : String(n));

function Sidebar({ pathname, account, unread = 0, collapsed, onToggle, online }) {
  const { t } = useI18n();
  const app = useInApp();
  const navGroups = useNavGroups(app);
  const { siteName } = useSite();
  const item = ({ href, key, icon }) => {
    const active = isActive(pathname, href);
    const label = t(`nav.${key}`);
    if (!online && !worksOffline(href))
      return (
        <span key={href} className={styles.navItem} aria-disabled="true" title={t("offline.needsInternet")}>
          <Icon name={icon} size={22} />
          <span className={styles.navLabel}>{label}</span>
        </span>
      );
    return (
      <Link key={href} href={href} className={styles.navItem} aria-current={active ? "page" : undefined} title={collapsed ? label : undefined} aria-label={collapsed ? label : undefined}>
        {active && <motion.span layoutId="side-pill" className={styles.navPill} transition={spring.ios} />}
        <Icon name={icon} size={22} />
        <span className={styles.navLabel}>{label}</span>
        {key === "messages" && unread > 0 && (
          <span className={styles.navBadge} aria-label={`(${unread})`}>
            {badgeText(unread)}
          </span>
        )}
      </Link>
    );
  };
  return (
    <aside className={styles.sidebar} data-collapsed={collapsed || undefined}>
      <div className={styles.brandRow}>
        <div className={styles.brandOpen} inert={collapsed || undefined}>
          <Link href="/" className={styles.brand} aria-label="Soki">
            <Logo size={40} />
            <span className="title-large wordmark">Soki</span>
          </Link>
          <button type="button" className={styles.collapseBtn} onClick={onToggle} aria-label={t("nav.collapse")} title={t("nav.collapse")} aria-expanded={!collapsed}>
            <Icon name="sidebar" size={22} flipRtl />
          </button>
        </div>
        <button type="button" className={styles.brandToggle} onClick={onToggle} aria-label={t("nav.expand")} title={t("nav.expand")} aria-expanded={!collapsed} inert={!collapsed || undefined}>
          <span className={styles.brandLogo}>
            <Logo size={30} />
          </span>
          <span className={styles.brandPanel}>
            <Icon name="sidebar" size={24} flipRtl />
          </span>
        </button>
      </div>
      <nav className={styles.nav} aria-label={t("nav.main")}>
        {navGroups.map((g) => (
          <div key={g.key} className={styles.navGroup}>
            <span className={`label-medium ${styles.navHeading}`}>{t(`nav.group_${g.key}`)}</span>
            {g.items.map(item)}
          </div>
        ))}
        <div className={styles.navDivider} />
        <div className={styles.navGroup}>
          <span className={`label-medium ${styles.navHeading}`}>{t("nav.group_me")}</span>
          {account.map(item)}
        </div>
      </nav>
      <footer className={styles.legal}>
        {LEGAL_LINKS.map(({ href, key }) => (
          <Link key={href} href={href} tabIndex={collapsed ? -1 : undefined}>
            {t(`legal.short.${key}`)}
          </Link>
        ))}
        <span>© {new Date().getFullYear()} {siteName}</span>
      </footer>
    </aside>
  );
}

function useLogout() {
  const router = useRouter();
  return async () => {
    forgetQueue();
    setNearby(false);
    await forgetAccount().catch(() => {});
    await postJSON("/api/auth/logout");
    router.replace("/login");
    router.refresh();
  };
}

function SectionSheet({ section, items, current, user, unread, online, onClose }) {
  const { t } = useI18n();
  const drag = useDragControls();
  const logout = useLogout();
  const me = section === ME_GROUP.key;
  return (
    <motion.div
      className={styles.sheet}
      role="dialog"
      aria-label={t(`nav.group_${section}`)}
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%", transition: { duration: 0.2 } }}
      transition={spring.ios}
      drag="y"
      dragListener={false}
      dragControls={drag}
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={{ top: 0, bottom: 0.6 }}
      onDragEnd={(_, info) => (info.offset.y > 80 || info.velocity.y > 400) && onClose()}
    >
      <div className={styles.sheetHead} onPointerDown={(e) => drag.start(e)}>
        <span className={styles.sheetHandle} aria-hidden="true" />
        {me ? (
          <div className={styles.sheetUser}>
            <Avatar avatar={user.avatar} name={user.displayName} size={44} />
            <span className={styles.sheetText}>
              <span className={styles.sheetName}>
                <bdi>{user.displayName}</bdi>
              </span>
              <span className={styles.sheetHint} dir="ltr">
                @{user.username}
              </span>
            </span>
          </div>
        ) : (
          <h2 className={styles.sheetTitle}>{t(`nav.group_${section}`)}</h2>
        )}
      </div>
      <ul className={styles.sheetList}>
        {items.map(({ href, key, icon }) => (
          <li key={href} inert={(!online && !worksOffline(href)) || undefined}>
            <Link href={href} className={styles.sheetItem} aria-current={current === href ? "page" : undefined} onClick={onClose}>
              <span className={styles.sheetIcon}>
                <Icon name={icon} size={22} />
              </span>
              <span className={styles.sheetText}>
                <span className={styles.sheetName}>{t(`nav.${key}`)}</span>
                <span className={styles.sheetHint}>{t(`nav.hint_${key}`)}</span>
              </span>
              {key === "messages" && unread > 0 && (
                <span className={styles.sheetBadge} aria-label={`(${unread})`}>
                  {badgeText(unread)}
                </span>
              )}
            </Link>
          </li>
        ))}
        {me && (
          <li data-needs-net="">
            <button type="button" className={`${styles.sheetItem} ${styles.sheetDanger}`} onClick={logout}>
              <span className={styles.sheetIcon}>
                <Icon name="logout" size={22} flipRtl />
              </span>
              <span className={styles.sheetText}>
                <span className={styles.sheetName}>{t("common.logout")}</span>
              </span>
            </button>
          </li>
        )}
      </ul>
      {me && (
        <div className={styles.sheetLegal}>
          {LEGAL_LINKS.map(({ href, key }) => (
            <Link key={href} href={href}>
              {t(`legal.short.${key}`)}
            </Link>
          ))}
        </div>
      )}
    </motion.div>
  );
}

function BottomNav({ pathname, account, user, unread = 0, online }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(null);
  const app = useInApp();
  const navGroups = useNavGroups(app);
  const groups = [...navGroups, { ...ME_GROUP, items: [account[0], ...ME_EXTRA, ...account.slice(1)] }];
  const current = groups
    .flatMap((g) => g.items)
    .filter((n) => isActive(pathname, n.href))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;
  const here = groups.find((g) => g.items.some((n) => n.href === current))?.key;
  const shown = groups.find((g) => g.key === open);

  useEffect(() => setOpen(null), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(null);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <AnimatePresence>
        {shown && (
          <motion.div key="scrim" className={styles.scrim} onClick={() => setOpen(null)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
        )}
        {shown && <SectionSheet key="sheet" section={shown.key} items={shown.items} current={current} user={user} unread={unread} online={online} onClose={() => setOpen(null)} />}
      </AnimatePresence>
      <nav className={styles.bottomNav} aria-label={t("nav.main")}>
        <div className={styles.bottomStrip}>
          {groups.map(({ key, icon }) => {
            const on = open ? open === key : here === key;
            return (
              <button
                key={key}
                type="button"
                className={styles.bottomItem}
                data-on={on || undefined}
                aria-current={here === key ? "true" : undefined}
                aria-haspopup="dialog"
                aria-expanded={open === key}
                onClick={() => setOpen((o) => (o === key ? null : key))}
              >
                <span className={styles.bottomIcon}>
                  {on && <motion.span layoutId="bottom-pill" className={styles.bottomPill} transition={spring.ios} />}
                  <span className={styles.bottomGlyph}>
                    <Icon name={icon} size={22} />
                  </span>
                  <AnimatePresence>
                    {key === "social" && unread > 0 && (
                      <motion.span className={styles.bottomBadge} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={spring.pop}>
                        {badgeText(unread)}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
                <span className={styles.bottomLabel}>{t(`nav.group_${key}`)}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}

const NAV_KEY = "soki_nav";
const NOTIF_ICON = { countdown: "hourglass", duel_invite: "swords", board_invite: "whiteboard", duel_finished: "swords", duel_result: "trophy", duel_declined: "swords", duel_expired: "swords" };

function timeAgo(iso, locale) {
  const diff = (Date.parse(iso) - Date.now()) / 1000;
  const steps = [
    [60, "second"],
    [3600, "minute"],
    [86400, "hour"],
    [604800, "day"],
    [Infinity, "week"],
  ];
  const div = { second: 1, minute: 60, hour: 3600, day: 86400, week: 604800 };
  for (const [limit, unit] of steps)
    if (Math.abs(diff) < limit) {
      try {
        return new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(Math.round(diff / div[unit]), unit);
      } catch {
        return "";
      }
    }
  return "";
}

function Notifications() {
  const { t, locale } = useI18n();
  const router = useRouter();
  const { open, setOpen, ref } = usePopover();
  const [items, setItems] = useState([]);
  const shown = useRef(null);

  useEffect(() => {
    let live = true;
    const load = async () => {
      const res = await getJSON("/api/notifications");
      if (!live || !res.ok) return;
      setItems(res.notifications);
      const unread = res.notifications.filter((n) => !n.read);
      if (shown.current === null) {
        shown.current = new Set(res.notifications.map((n) => n.id));
        return;
      }
      for (const n of unread) {
        if (shown.current.has(n.id)) continue;
        shown.current.add(n.id);
        showNotification({ id: n.id, title: n.title, body: t(`notif.${n.body}`, n.vars ?? {}), href: n.href }, (href) => router.push(href));
      }
    };
    load();
    const id = setInterval(load, 60_000);
    const offNote = getLive().on("note", load);
    const onVis = () => document.visibilityState === "visible" && load();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      live = false;
      clearInterval(id);
      offNote();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [router, t]);

  const unread = items.filter((n) => !n.read).length;

  const openItem = (n) => {
    setOpen(false);
    if (!n.read) {
      setItems((list) => list.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
      postJSON("/api/notifications", { ids: [n.id] });
    }
    confirmLeave(() => router.push(n.href));
  };

  return (
    <div className={styles.anchor} ref={ref} data-needs-net="">
      <motion.button
        type="button"
        className={styles.roundBtn}
        onClick={() => setOpen((o) => !o)}
        whileTap={{ scale: 0.88 }}
        transition={spring.bouncy}
        aria-label={unread ? `${t("nav.notifications")} (${unread})` : t("nav.notifications")}
        title={t("nav.notifications")}
        aria-expanded={open}
      >
        <motion.span
          style={{ display: "grid", originY: 0.1 }}
          animate={open ? { rotate: [0, 16, -12, 8, -4, 0] } : { rotate: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Icon name="notifications" />
        </motion.span>
        <AnimatePresence>
          {unread > 0 && (
            <motion.span className={styles.badge} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={spring.pop}>
              {unread > 9 ? "9+" : unread}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
      <AnimatePresence>
        {open && (
          <motion.div className={`${styles.menu} ${styles.notifMenu}`} {...popIn}>
            <div className={styles.notifHead}>
              <p className="title-medium" style={{ margin: 0 }}>
                {t("nav.notifications")}
              </p>
              {unread > 0 && (
                <button
                  type="button"
                  className={styles.notifAction}
                  onClick={() => {
                    setItems((list) => list.map((x) => ({ ...x, read: true })));
                    postJSON("/api/notifications", { all: true });
                  }}
                >
                  {t("notif.markAll")}
                </button>
              )}
            </div>
            {items.length === 0 ? (
              <div className={styles.notifEmpty}>
                <Icon name="notifications" size={32} />
                <span className="body-medium muted">{t("nav.noNotifications")}</span>
              </div>
            ) : (
              <ul className={styles.notifList}>
                {items.slice(0, 30).map((n) => (
                  <li key={n.id}>
                    <button type="button" className={styles.notifItem} data-unread={!n.read || undefined} onClick={() => openItem(n)}>
                      <span className={styles.notifIcon} data-kind={n.kind}>
                        <Icon name={NOTIF_ICON[n.kind] ?? "notifications"} size={20} />
                      </span>
                      <span className={styles.notifText}>
                        <span className={styles.notifBody}>{t(`notif.${n.body}`, n.vars ?? {})}</span>
                        <span className={styles.notifTitle} dir="auto">
                          {n.title}
                        </span>
                        <span className={styles.notifTime}>{timeAgo(n.createdAt, locale)}</span>
                      </span>
                      {!n.read && <span className={styles.notifDot} />}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function AccountMenu({ user, account }) {
  const { t } = useI18n();
  const { open, setOpen, ref } = usePopover();
  const signOut = useLogout();

  const logout = () => {
    setOpen(false);
    signOut();
  };

  return (
    <div className={`${styles.anchor} ${styles.accountAnchor}`} ref={ref}>
      <motion.button
        type="button"
        className={styles.avatarBtn}
        onClick={() => setOpen((o) => !o)}
        whileTap={{ scale: 0.9 }}
        transition={spring.bouncy}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t("common.account")}
      >
        <Avatar avatar={user.avatar} name={user.displayName} size={40} />
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div role="menu" className={styles.menu} {...popIn}>
            <Link href="/profile" className={styles.menuHeader} onClick={() => setOpen(false)}>
              <Avatar avatar={user.avatar} name={user.displayName} size={48} />
              <span className={styles.who}>
                <span className="title-medium">{user.displayName}</span>
                <span className="body-medium muted" dir="ltr">
                  @{user.username}
                </span>
              </span>
            </Link>
            {account.map(({ href, key, icon }) => (
              <Link key={href} role="menuitem" href={href} className={styles.item} data-needs-net="" onClick={() => setOpen(false)}>
                <Icon name={icon} size={20} />
                {t(`nav.${key}`)}
              </Link>
            ))}
            <div className={styles.divider} />
            <button type="button" role="menuitem" className={`${styles.item} ${styles.itemDanger}`} data-needs-net="" onClick={logout}>
              <Icon name="logout" size={20} flipRtl />
              {t("common.logout")}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Announcement({ note }) {
  const { t, lang } = useI18n();
  const [closed, setClosed] = useState(false);
  const text = note?.on ? note[lang] || note.ar || note.fr || note.en : "";
  if (!text || closed) return null;
  return (
    <div className={styles.announce} role="status">
      <Icon name="notifications" size={20} />
      <p dir="auto">{text}</p>
      <button type="button" aria-label={t("common.close")} onClick={() => setClosed(true)}>
        <Icon name="close" size={18} />
      </button>
    </div>
  );
}

function useOfflineSetup(online) {
  useEffect(() => {
    purgeWeb().then(startNotify);
  }, []);
  useEffect(() => {
    if (!online || framed() || !supported()) return;
    register();
    flush();
    const id = setTimeout(() => ensureShell().catch(() => {}), 4000);
    return () => clearTimeout(id);
  }, [online]);
}

export default function AppShell({ user, announcement, site, notices, embedded = false, children }) {
  const pathname = usePathname();
  const { t } = useI18n();
  const app = useInApp();
  const reach = useOnline();
  const online = reach || !app;
  useOfflineSetup(online);
  useMessageSync(user.id, online);
  useNearStart(user.id);
  const blocked = !online && !worksOffline(pathname);
  const account = user.isAdmin ? [...ACCOUNT_NAV, ADMIN_NAV] : ACCOUNT_NAV;
  useScreenTime();
  const unread = useUnreadMessages();
  const inRoom = ROOM_PAGE.test(pathname);
  const full = inRoom || FULL_PAGE.some((p) => pathname.startsWith(p));
  const [collapsed, setCollapsed] = useState(false);
  useLayoutEffect(() => {
    try {
      setCollapsed(localStorage.getItem(NAV_KEY) === "1");
    } catch {}
  }, []);
  const toggle = () =>
    setCollapsed((c) => {
      try {
        localStorage.setItem(NAV_KEY, c ? "0" : "1");
      } catch {}
      return !c;
    });
  if (embedded)
    return (
      <SiteProvider value={site}>
        <LiveProvider user={user}>
          <div className={styles.embed} data-off={site?.off?.join(" ") || undefined}>
            <main data-ai-room={full ? "full" : ""} className={`${styles.main} ${styles.mainEmbed} ${full ? styles.mainFull : ""}`}>
              <div className={styles.content}>{children}</div>
            </main>
            <div data-ai-embed="">
              <AiWindow />
            </div>
          </div>
        </LiveProvider>
      </SiteProvider>
    );
  return (
    <SiteProvider value={site}>
      <LiveProvider user={user}>
      <div className={styles.shell} data-collapsed={collapsed || inRoom || undefined} data-full={full || undefined} data-room={inRoom || undefined} data-off={site?.off?.join(" ") || undefined} data-offline={online ? undefined : ""}>
        <Sidebar pathname={pathname} account={account} unread={unread} collapsed={collapsed || inRoom} onToggle={inRoom ? undefined : toggle} online={online} />
        <div className={styles.column}>
          {!full && (
            <header className={styles.topBar}>
              <Link href="/" className={styles.mobileBrand} aria-label="Soki">
                <Logo size={34} />
              </Link>
              <div className={styles.actions}>
                <Notifications />
                <AccountMenu user={user} account={account} />
              </div>
            </header>
          )}
          <main data-ai-room={full ? "full" : ""} className={`${styles.main} ${full ? styles.mainFull : ""}`}>
            {!full && <Announcement note={announcement} />}
            {!full && <SiteNotices {...notices} />}
            {!online && (
              <div className={styles.offlineBar} role="status">
                <Icon name="cloudOff" size={20} />
                <p>{blocked ? t("offline.needsInternet") : t("offline.banner")}</p>
                <a href="/offline">{t("offline.open")}</a>
              </div>
            )}
            <div className={styles.content} inert={blocked || undefined} data-blocked={blocked || undefined}>
              {children}
            </div>
          </main>
        </div>
        <BottomNav pathname={pathname} account={account} user={user} unread={unread} online={online} />
        {!inRoom && !blocked && <AiWindow />}
      </div>
      </LiveProvider>
    </SiteProvider>
  );
}
