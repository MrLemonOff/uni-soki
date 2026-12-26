"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import Avatar from "../../components/Avatar";
import Button from "../../components/Button";
import Icon from "../../components/Icon";
import Switch from "../../components/Switch";
import { useToast } from "../../components/Providers";
import { useI18n } from "../../i18n/I18nProvider";
import { getJSON, postJSON } from "../../lib/api";
import { placeText } from "../../live/where";
import { riseItem, stagger } from "../../motion/springs";
import { roomError } from "./Dialogs";
import styles from "./Together.module.css";

function RoomCard({ room, onJoin, busy }) {
  const { t } = useI18n();
  const live = room.here.length > 0;
  const inside = (
    <>
      <span className={styles.cardTop}>
        <b dir="auto">{room.name}</b>
        {live && <i>{t("together.live")}</i>}
      </span>
      <small dir="auto">{room.activity ? placeText(t, room.activity) : t("together.noActivity")}</small>
      <span className={styles.cardFaces}>
        {room.here.slice(0, 6).map((p) => (
          <span key={p.username} className={styles.face} style={{ "--c": p.color }} title={p.displayName}>
            <Avatar avatar={p.avatar} name={p.displayName} size={30} />
          </span>
        ))}
        <em>{live ? t("together.inside", { n: room.here.length }) : t("together.members", { n: room.count })}</em>
        <Icon name="arrowForward" size={20} flipRtl />
      </span>
    </>
  );
  return (
    <motion.li variants={riseItem}>
      {room.member ? (
        <Link href={`/together/${room.id}`} className={styles.card} data-live={live || undefined}>
          {inside}
        </Link>
      ) : (
        <button type="button" className={styles.card} data-live={live || undefined} disabled={busy} onClick={() => onJoin({ id: room.id })}>
          {inside}
        </button>
      )}
    </motion.li>
  );
}

export default function Lobby({ initial, start = null }) {
  const { t } = useI18n();
  const router = useRouter();
  const toast = useToast();
  const [data, setData] = useState(initial);
  const [name, setName] = useState("");
  const [open, setOpen] = useState(true);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(null);

  const load = useCallback(async () => {
    const res = await getJSON("/api/together");
    if (res.ok) setData(res);
  }, []);
  useEffect(() => {
    const id = setInterval(() => document.visibilityState === "visible" && load(), 12_000);
    return () => clearInterval(id);
  }, [load]);

  const create = async (e) => {
    e.preventDefault();
    setBusy("create");
    const res = await postJSON("/api/together", { name, open, path: start });
    if (res.ok) router.push(`/together/${res.id}`);
    else {
      setBusy(null);
      toast(roomError(t, res), { icon: "error" });
    }
  };
  const join = async (body) => {
    setBusy("join");
    const res = await postJSON("/api/together/join", body);
    if (res.ok) router.push(`/together/${res.id}`);
    else {
      setBusy(null);
      toast(roomError(t, res), { icon: "error" });
    }
  };

  return (
    <motion.div className={styles.lobby} initial="initial" animate="animate" variants={stagger(0.05, 0.02)}>
      <motion.header className={styles.hero} variants={riseItem}>
        <div>
          <h1 className="headline-large">{t("together.title")}</h1>
          <p>{t("together.lead")}</p>
          <ul>
            {[["mic", "voice"], ["exam", "work"], ["smartDisplay", "watch"], ["whiteboard", "draw"]].map(([icon, key]) => (
              <li key={key}>
                <Icon name={icon} size={18} />
                {t(`together.can.${key}`)}
              </li>
            ))}
          </ul>
        </div>
        <img src="/brand/soki-mascot.png" alt="" width="170" height="170" />
      </motion.header>

      <motion.div className={styles.starts} variants={riseItem}>
        <form className={styles.start} onSubmit={create}>
          <h2>{t("together.create.title")}</h2>
          <input dir="auto" value={name} maxLength={40} placeholder={t("together.create.name")} aria-label={t("together.create.name")} onChange={(e) => setName(e.target.value)} />
          <label className={styles.openRow}>
            <span>
              <b>{t("together.settings.open")}</b>
              <small>{t("together.settings.openSub")}</small>
            </span>
            <Switch checked={open} onChange={setOpen} label={t("together.settings.open")} />
          </label>
          <Button type="submit" icon="add" loading={busy === "create"}>
            {t("together.create.go")}
          </Button>
        </form>
        <form
          className={styles.start}
          onSubmit={(e) => {
            e.preventDefault();
            join({ code });
          }}
        >
          <h2>{t("together.join.title")}</h2>
          <input className={styles.code} dir="ltr" value={code} maxLength={8} autoCapitalize="characters" autoComplete="off" spellCheck={false} placeholder="ABC234" aria-label={t("together.join.code")} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6))} />
          <p>{t("together.join.hint")}</p>
          <Button type="submit" variant="tonal" icon="login" disabled={code.length !== 6} loading={busy === "join"}>
            {t("live.join")}
          </Button>
        </form>
      </motion.div>

      {data.friends.length > 0 && (
        <section>
          <h2>{t("together.friendsRooms")}</h2>
          <motion.ul className={styles.cards} variants={stagger(0.04)}>
            {data.friends.map((r) => (
              <RoomCard key={r.id} room={r} onJoin={join} busy={busy === "join"} />
            ))}
          </motion.ul>
        </section>
      )}
      <section>
        <h2>{t("together.myRooms")}</h2>
        {data.mine.length ? (
          <motion.ul className={styles.cards} variants={stagger(0.04)}>
            {data.mine.map((r) => (
              <RoomCard key={r.id} room={r} />
            ))}
          </motion.ul>
        ) : (
          <p className={styles.hint}>{t("together.noRooms")}</p>
        )}
      </section>
    </motion.div>
  );
}

export function JoinRoom({ card, code }) {
  const { t } = useI18n();
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const join = async () => {
    setBusy(true);
    const res = await postJSON("/api/together/join", { code });
    if (res.ok) router.replace(`/together/${res.id}`);
    else {
      setBusy(false);
      toast(roomError(t, res), { icon: "error" });
    }
  };
  if (!card)
    return (
      <div className={styles.joinBox}>
        <img src="/brand/soki-mascot.png" alt="" width="110" height="110" />
        <h1 className="headline-small">{t("together.join.goneTitle")}</h1>
        <p>{t("together.join.goneBody")}</p>
        <Button onClick={() => router.push("/together")}>{t("together.back")}</Button>
      </div>
    );
  return (
    <div className={styles.joinBox}>
      <span className={styles.cardFaces}>
        {card.here.map((p) => (
          <span key={p.username} className={styles.face} style={{ "--c": p.color }}>
            <Avatar avatar={p.avatar} name={p.displayName} size={48} />
          </span>
        ))}
      </span>
      <h1 className="headline-small" dir="auto">
        {card.name}
      </h1>
      <p>{card.here.length ? t("together.inside", { n: card.here.length }) : t("together.join.empty")}</p>
      <Button icon="login" loading={busy} onClick={join}>
        {t("live.join")}
      </Button>
    </div>
  );
}
