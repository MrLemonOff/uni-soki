"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useI18n, useErrorText } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import FilierePicker from "../../components/FilierePicker";
import TextField from "../../components/TextField";
import { useGuardedClose } from "../../components/Unsaved";
import { getJSON, patchJSON, postJSON } from "../../lib/api";
import { formatDate, parseDevice } from "../../lib/format";
import Avatar from "../../components/Avatar";
import Icon from "../../components/Icon";
import { useVisit } from "../../live/LiveProvider";
import Status from "../../live/Status";
import { SECTIONS } from "../profile/ScreenTime";
import styles from "./Admin.module.css";

const ACTIONS = ["resetPassword", "signout", "resetStreak", "resetProgress", "resetChallenges", "block", "delete"];

const TABS = [
  ["life", "chart"],
  ["work", "school"],
  ["account", "settings"],
];

const spent = (seconds, t) => {
  const m = Math.round(seconds / 60);
  return m < 60 ? t("admin.person.min", { m }) : t("admin.person.hours", { h: Math.floor(m / 60), m: m % 60 });
};

function Tile({ icon, value, label }) {
  return (
    <li className={styles.stat}>
      <Icon name={icon} size={20} />
      <strong>{value}</strong>
      <span>{label}</span>
    </li>
  );
}

function Life({ user, life, t, lang }) {
  const top = Math.max(1, ...life.screen.days.map((d) => d.seconds));
  const month = Math.max(1, ...life.screen.parts.map((p) => p.seconds));
  return (
    <>
      <ul className={styles.stats}>
        <Tile icon="flame" value={life.streak.current} label={t("admin.person.streak", { n: life.streak.best })} />
        <Tile icon="timer" value={spent(life.screen.total, t)} label={t("admin.person.time")} />
        <Tile icon="target" value={life.quizzes.count} label={life.quizzes.average === null ? t("admin.person.quizzes") : t("admin.person.quizAverage", { n: life.quizzes.average.toLocaleString(lang) })} />
        <Tile icon="sparkle" value={life.ai.total} label={t("admin.person.ai", { n: life.ai.month })} />
        <Tile icon="groups" value={life.friends} label={t("admin.person.friends")} />
        <Tile icon="trophy" value={life.duels} label={t("admin.person.duels")} />
        <Tile icon="whiteboard" value={life.boards} label={t("admin.counts.boards")} />
        <Tile icon="chat" value={life.rooms} label={t("admin.person.rooms")} />
      </ul>
      <section className={styles.card}>
        <h4 className="title-small">{t("admin.person.days")}</h4>
        <div className={styles.bars}>
          {life.screen.days.map((d) => (
            <div key={d.date} title={`${formatDate(d.date, lang, { day: "numeric", month: "long" })} · ${spent(d.seconds, t)}`}>
              <i style={{ height: `${Math.max(3, (d.seconds / top) * 100)}%` }} data-empty={d.seconds ? undefined : ""} />
              <small>{Number(d.date.slice(8))}</small>
            </div>
          ))}
        </div>
      </section>
      {life.screen.parts.length > 0 && (
        <section className={styles.card}>
          <h4 className="title-small">{t("admin.person.where")}</h4>
          <ul className={styles.meters}>
            {life.screen.parts.map((p) => (
              <li key={p.name} style={{ "--c": SECTIONS[p.name]?.[1] }}>
                <span>{SECTIONS[p.name]?.[0] ? t(`nav.${SECTIONS[p.name][0]}`) : t("admin.person.other")}</span>
                <i>
                  <b style={{ width: `${(p.seconds / month) * 100}%` }} />
                </i>
                <small>{spent(p.seconds, t)}</small>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="muted body-small">
        {t("admin.person.joined", { date: formatDate(user.createdAt, lang, { day: "numeric", month: "long", year: "numeric" }) })}
        {life.key && (
          <>
            {" · "}
            <bdi dir="ltr">{life.key}</bdi>
          </>
        )}
      </p>
    </>
  );
}

function Work({ life, t, lang }) {
  const day = (at) => formatDate(at, lang, { day: "numeric", month: "short" });
  return (
    <>
      <section className={styles.card}>
        <h4 className="title-small">{t("admin.person.lessons", { done: life.done, total: life.total })}</h4>
        <ul className={styles.meters}>
          {life.subjects.map((s) => (
            <li key={s.subject} style={{ "--c": s.color }}>
              <span>
                <img src={`/subjects/${s.subject}.png?v=1`} alt="" width="24" height="24" />
                {t(`courses.subjects.${s.subject}`)}
              </span>
              <i>
                <b style={{ width: `${(s.done / s.total) * 100}%` }} />
              </i>
              <small dir="ltr">
                {s.done}/{s.total}
              </small>
            </li>
          ))}
        </ul>
      </section>
      <section className={styles.card}>
        <h4 className="title-small">{t("admin.person.recent")}</h4>
        {!life.recent.length && <p className="muted body-small">{t("admin.empty")}</p>}
        <ul className={styles.mini}>
          {life.recent.map((r) => (
            <li key={r.href}>
              <Icon name={r.done ? "checkCircle" : "book"} size={20} />
              <Link href={r.href} dir="auto">
                {r.title}
              </Link>
              <small>{day(r.at)}</small>
            </li>
          ))}
        </ul>
      </section>
      <section className={styles.card}>
        <h4 className="title-small">{t("admin.person.quizzes")}</h4>
        {!life.quizzes.last.length && <p className="muted body-small">{t("admin.empty")}</p>}
        <ul className={styles.mini}>
          {life.quizzes.last.map((q, i) => (
            <li key={i}>
              <Icon name="target" size={20} />
              <span dir="auto">
                {q.title}
                {q.part ? ` (${q.part})` : ""}
              </span>
              <b dir="ltr">
                {q.best}/{q.total}
              </b>
              <small>{day(q.at)}</small>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

const formOf = (u) => ({
  displayName: u.displayName,
  username: u.username,
  bio: u.bio,
  filiere: u.filiere,
});

export default function UserPanel({ id, onClose, onChanged }) {
  const { t, lang } = useI18n();
  const { visit } = useVisit();
  const [tab, setTab] = useState("life");
  const errorText = useErrorText();
  const toast = useToast();
  const [user, setUser] = useState(null);
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(null);
  const [typed, setTyped] = useState("");
  const [temp, setTemp] = useState(null);

  const load = async (target) => {
    const res = await getJSON(`/api/admin/users/${target}`);
    if (!res.ok) return onClose();
    setUser(res.user);
    setForm(formOf(res.user));
    setErrors({});
  };

  useEffect(() => {
    setUser(null);
    setForm(null);
    setAsking(null);
    if (id) load(id);
  }, [id]);

  const life = user?.life;
  const dirty = Boolean(id && user && form && JSON.stringify(form) !== JSON.stringify(formOf(user)));
  const close = useGuardedClose(dirty, onClose);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const save = async (extra) => {
    const before = formOf(user);
    const body = { ...extra };
    for (const key of ["displayName", "username", "bio"]) if (form[key] !== before[key]) body[key] = form[key];
    if (form.filiere !== before.filiere) body.study = { filiere: form.filiere };
    setBusy(true);
    const res = await patchJSON(`/api/admin/users/${user.id}`, body);
    setBusy(false);
    if (!res.ok) {
      setErrors(res.errors ?? {});
      return toast(t("admin.failed"), { icon: "error" });
    }
    toast(t("admin.saved"));
    load(user.id);
    onChanged();
  };

  const run = async () => {
    const action = asking;
    setBusy(true);
    const res = await postJSON(`/api/admin/users/${user.id}`, { action });
    setBusy(false);
    setAsking(null);
    setTyped("");
    if (!res.ok) return toast(t("admin.failed"), { icon: "error" });
    if (res.password) setTemp({ name: user.username, password: res.password });
    else toast(t("admin.done"));
    if (action === "delete") onClose();
    else load(user.id);
    onChanged();
  };

  const actions = user ? ACTIONS.map((a) => (a === "block" && user.blocked ? "unblock" : a)).filter((a) => !(user.admin && (a === "block" || a === "delete" || a === "resetPassword"))) : [];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(temp.password);
      toast(t("admin.tempPassword.copied"), { icon: "check" });
    } catch {}
  };

  return (
    <>
      <div className={styles.person}>
        <button type="button" className={styles.textButton} onClick={close}>
          <Icon name="arrowBack" size={20} flipRtl />
          {t("admin.person.back")}
        </button>
        {!user && <p className="muted">{t("admin.loading")}</p>}
        {user && form && (
          <>
            <header className={styles.personHead}>
              <span className={styles.face} data-online={life.online || undefined}>
                <Avatar avatar={user.avatar} name={user.displayName} size={88} />
              </span>
              <div>
                <h3 className="headline-small" dir="auto">
                  {user.displayName}
                </h3>
                <p className="muted">
                  <bdi dir="ltr">@{user.username}</bdi>
                </p>
                <p className={styles.tags}>
                  {user.admin && <span className={styles.tag}>{t("admin.adminTag")}</span>}
                  {user.blocked && (
                    <span className={styles.tag} data-danger>
                      {t("admin.blockedTag")}
                    </span>
                  )}
                  {life.online ? <Status online place={life.place} /> : <span className="body-small muted">{life.seenAt ? t("admin.person.seen", { date: formatDate(life.seenAt, lang, { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) }) : t("admin.person.never")}</span>}
                </p>
              </div>
              <div className={styles.personActions}>
                {life.online && life.place?.path && (
                  <Button size="small" icon="visibility" onClick={() => visit(user.username)}>
                    {t("live.join")}
                  </Button>
                )}
                <Link className={styles.chip} href={`/u/${user.username}`}>
                  <Icon name="person" size={18} />
                  {t("admin.person.profile")}
                </Link>
              </div>
            </header>

            <div className={styles.chips} role="tablist">
              {TABS.map(([key, icon]) => (
                <button key={key} type="button" role="tab" aria-selected={tab === key} aria-checked={tab === key} className={styles.chip} onClick={() => setTab(key)}>
                  <Icon name={icon} size={18} />
                  {t(`admin.person.tabs.${key}`)}
                </button>
              ))}
            </div>

            {tab === "life" && <Life user={user} life={life} t={t} lang={lang} />}
            {tab === "work" && <Work life={life} t={t} lang={lang} />}
            {tab === "account" && (
              <section className={`${styles.card} ${styles.userForm}`}>
                <TextField label={t("signup.displayName")} value={form.displayName} onChange={set("displayName")} error={errorText(errors.displayName)} />
                <TextField label={t("admin.username")} value={form.username} dir="ltr" onChange={set("username")} error={errorText(errors.username)} />
                <TextField label={t("admin.bio")} value={form.bio} dir="auto" onChange={set("bio")} error={errorText(errors.bio)} />
                <FilierePicker value={form.filiere} onChange={(filiere) => setForm((f) => ({ ...f, filiere }))} label={t("admin.filiere")} />
                {errors.filiere && <p className={styles.error}>{errorText(errors.filiere)}</p>}
                <div className={styles.chips}>
                  <Button type="button" size="small" onClick={() => save()} disabled={!dirty} loading={busy && !asking}>
                    {t("common.save")}
                  </Button>
                  {user.avatar?.type === "upload" && (
                    <Button type="button" size="small" variant="text" onClick={() => save({ removeAvatar: true })}>
                      {t("admin.removeAvatar")}
                    </Button>
                  )}
                </div>
                <h4 className="title-small">{t("admin.person.devices")}</h4>
                {!life.devices.length && <p className="muted body-small">{t("admin.empty")}</p>}
                <ul className={styles.mini}>
                  {life.devices.map((d, i) => {
                    const dev = parseDevice(d.agent);
                    return (
                      <li key={i}>
                        <Icon name="devices" size={20} />
                        <span>{[dev.browser, dev.os].filter(Boolean).join(" · ") || "?"}</span>
                        <small>{formatDate(d.at, lang, { day: "numeric", month: "short" })}</small>
                      </li>
                    );
                  })}
                </ul>
                <h4 className="title-small">{t("admin.person.careful")}</h4>
                <div className={styles.chips}>
                  {actions.map((a) => (
                    <button key={a} type="button" className={styles.chip} data-danger={a === "delete" || a === "block" || undefined} onClick={() => (setAsking(a), setTyped(""))}>
                      {t(`admin.actions.${a}`)}
                    </button>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>

      <Dialog
        open={Boolean(asking)}
        onClose={() => setAsking(null)}
        icon="warning"
        title={asking ? t(`admin.actions.${asking}`) : ""}
        actions={
          <>
            <Button type="button" variant="text" onClick={() => setAsking(null)}>
              {t("common.cancel")}
            </Button>
            <Button type="button" size="small" onClick={run} loading={busy} disabled={asking === "delete" && typed !== user?.username}>
              {t("admin.confirm")}
            </Button>
          </>
        }
      >
        {asking && <p>{t(`admin.asks.${asking}`, { name: user?.username ?? "" })}</p>}
        {asking === "delete" && <TextField label={t("admin.typeName")} value={typed} dir="ltr" onChange={(e) => setTyped(e.target.value)} />}
      </Dialog>

      <Dialog
        open={Boolean(temp)}
        onClose={() => setTemp(null)}
        icon="lock"
        title={t("admin.tempPassword.title")}
        actions={
          <>
            <Button type="button" variant="text" onClick={copy}>
              {t("admin.tempPassword.copy")}
            </Button>
            <Button type="button" size="small" onClick={() => setTemp(null)}>
              {t("admin.tempPassword.close")}
            </Button>
          </>
        }
      >
        {temp && (
          <>
            <p>{t("admin.tempPassword.body", { name: temp.name })}</p>
            <p className="title-large" dir="ltr" style={{ margin: 0, textAlign: "center", userSelect: "all" }}>
              <code>{temp.password}</code>
            </p>
          </>
        )}
      </Dialog>
    </>
  );
}
