"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import Avatar from "../components/Avatar";
import Button from "../components/Button";
import Icon from "../components/Icon";
import { useToast } from "../components/Providers";
import { useI18n } from "../i18n/I18nProvider";
import { postJSON } from "../lib/api";
import { spring } from "../motion/springs";
import { getLive, inFrame } from "./live";
import LiveCursors from "./LiveCursors";
import RoomLayer from "./RoomLayer";
import { useChannel, useLiveEvent } from "./useLive";
import styles from "./Live.module.css";

const LiveContext = createContext({ visit: () => {}, visiting: null });

export const useVisit = () => useContext(LiveContext);

const pathOf = (path) => String(path ?? "").split("?")[0];

function Company({ ch, me, visit, onLeave }) {
  const { t } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();
  const [follow, setFollow] = useState(true);
  const [away, setAway] = useState(null);
  const host = visit?.id ?? me.id;
  const mine = host === me.id;
  const peers = useChannel(ch, { host: mine });
  const others = useMemo(() => {
    const seen = new Map();
    for (const p of peers) if (p.user.username !== me.username && !seen.has(p.user.username)) seen.set(p.user.username, p);
    return [...seen.values()];
  }, [peers, me.username]);
  const hostPeer = mine ? null : others.find((p) => p.user.id === host);
  const place = hostPeer?.place;
  const alone = useRef(null);
  useEffect(() => {
    clearTimeout(alone.current);
    if (mine ? !others.length : !hostPeer) alone.current = setTimeout(onLeave, mine ? 2500 : 15_000);
    return () => clearTimeout(alone.current);
  }, [mine, others.length, hostPeer, onLeave]);
  useEffect(() => {
    if (mine || !place) return;
    setAway(place.private ? place.kind : null);
    if (follow && place.path && place.path !== `${window.location.pathname}${window.location.search}` && pathOf(place.path) !== window.location.pathname) router.push(place.path);
  }, [mine, place, follow, router]);
  useLiveEvent("ended", (m) => {
    if (m.ch !== ch) return;
    if (!mine) toast(t("live.ended"));
    onLeave();
  });
  useLiveEvent("re:join", (m) => m.ch === ch && m.error && onLeave());
  const leave = () => {
    if (mine) getLive().send("end", ch);
    onLeave();
  };
  const names = others.map((p) => p.user.displayName);
  return (
    <>
      <LiveCursors ch={ch} view={pathname} />
      <motion.div className={styles.bar} initial={{ y: 70, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 70, opacity: 0 }} transition={spring.ios} role="status">
        <span className={styles.faces}>
          {(mine ? others : hostPeer ? [hostPeer] : []).slice(0, 3).map((p) => (
            <Avatar key={p.tab} avatar={p.user.avatar} name={p.user.displayName} size={30} />
          ))}
        </span>
        <p>
          {mine ? t("live.withYou", { name: names[0] ?? "…", n: names.length - 1 }) : t("live.youWith", { name: visit.name })}
          <small>{away ? t("live.away") : mine ? t("live.sees") : t("live.tip")}</small>
        </p>
        {!mine && (
          <button type="button" className={styles.barBtn} data-on={follow || undefined} aria-pressed={follow} aria-label={t("live.follow")} title={t("live.follow")} onClick={() => setFollow((f) => !f)}>
            <Icon name="visibility" size={20} />
          </button>
        )}
        <button type="button" className={styles.barBtn} aria-label={t("live.say")} title={t("live.say")} onClick={() => window.dispatchEvent(new Event("soki-say"))}>
          <Icon name="chat" size={20} />
        </button>
        <button type="button" className={styles.barBtn} data-stop="" aria-label={mine ? t("live.stop") : t("live.leave")} title={mine ? t("live.stop") : t("live.leave")} onClick={leave}>
          <Icon name="close" size={20} />
        </button>
      </motion.div>
    </>
  );
}

function Ring({ ring, onClose }) {
  const { t } = useI18n();
  const router = useRouter();
  useEffect(() => {
    const id = setTimeout(onClose, 30_000);
    return () => clearTimeout(id);
  }, [onClose]);
  return (
    <motion.div className={styles.ring} initial={{ y: -80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -80, opacity: 0 }} transition={spring.ios} role="alert">
      <Avatar avatar={ring.by.avatar} name={ring.by.displayName} size={44} />
      <div>
        <b>{ring.by.displayName}</b>
        <span>{t("live.ring", { name: ring.room.name })}</span>
      </div>
      <Button
        size="small"
        onClick={() => {
          router.push(`/together/join/${ring.room.code}`);
          onClose();
        }}
      >
        {t("live.join")}
      </Button>
      <button type="button" className={styles.barBtn} aria-label={t("common.close")} onClick={onClose}>
        <Icon name="close" size={20} />
      </button>
    </motion.div>
  );
}

export default function LiveProvider({ user, children }) {
  const { t } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const pathname = usePathname();
  const [visiting, setVisiting] = useState(null);
  const [hosting, setHosting] = useState(false);
  const [ring, setRing] = useState(null);
  const [frame, setFrame] = useState(true);
  const [inside, setInside] = useState(false);
  useEffect(() => {
    if (inFrame()) {
      setInside(true);
      return;
    }
    setFrame(false);
    getLive().start();
  }, []);
  useEffect(() => {
    if (!inFrame()) getLive().go(`${window.location.pathname}${window.location.search}`);
  }, [pathname]);
  useLiveEvent("visit", () => !inFrame() && setHosting(true));
  useLiveEvent("ring", (m) => !inFrame() && setRing(m.d));
  const visit = useCallback(
    async (username) => {
      const res = await postJSON("/api/live/join", { username });
      if (!res.ok) {
        toast(t(`live.errors.${res.errors?.join ?? "offline"}`), { icon: "error" });
        return false;
      }
      setVisiting({ id: res.id, name: res.name });
      router.push(res.path);
      return true;
    },
    [router, t, toast],
  );
  const value = useMemo(() => ({ visit, visiting, me: user }), [visit, visiting, user]);
  const stopVisit = useCallback(() => setVisiting(null), []);
  const stopHost = useCallback(() => setHosting(false), []);
  const stopRing = useCallback(() => setRing(null), []);
  return (
    <LiveContext.Provider value={value}>
      {children}
      {inside && <RoomLayer />}
      {!frame && (
        <AnimatePresence>
          {visiting && <Company key={visiting.id} ch={`with:${visiting.id}`} me={user} visit={visiting} onLeave={stopVisit} />}
          {hosting && !visiting && <Company key="host" ch={`with:${user.id}`} me={user} onLeave={stopHost} />}
          {ring && <Ring key="ring" ring={ring} onClose={stopRing} />}
        </AnimatePresence>
      )}
    </LiveContext.Provider>
  );
}
