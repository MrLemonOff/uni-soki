"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useI18n, useErrorText } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import { patchJSON, putJSON } from "../../lib/api";
import { formatDate } from "../../lib/format";
import { filiereLabel, levelLabel } from "../../lib/study";
import { riseItem, spring, stagger } from "../../motion/springs";
import Avatar from "../../components/Avatar";
import AdminBadge from "../../components/AdminBadge";
import AvatarPicker from "../../components/AvatarPicker";
import Button from "../../components/Button";
import ShareSheet from "../../components/ShareSheet";
import Dialog from "../../components/Dialog";
import Icon from "../../components/Icon";
import StreakRestore from "../../components/StreakRestore";
import TextField from "../../components/TextField";
import { localDay } from "../../lib/useScreenTime";
import { useGuardedClose } from "../../components/Unsaved";
import styles from "./Profile.module.css";

const BIO_MAX = 160;

export default function ProfileScreen({ user: initialUser, screenTime = {}, streak = null, lessonsDone = 0 }) {
  const { t, locale } = useI18n();
  const toast = useToast();
  const router = useRouter();

  const [user, setUser] = useState(initialUser);
  const [editOpen, setEditOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  const [picOpen, setPicOpen] = useState(false);
  const [picValue, setPicValue] = useState(user.avatar);
  const [picSaving, setPicSaving] = useState(false);
  const [picError, setPicError] = useState(null);
  const errorText = useErrorText();

  function openPicture() {
    setPicValue(user.avatar);
    setPicError(null);
    setPicOpen(true);
  }

  async function savePicture() {
    setPicSaving(true);
    const res = await putJSON("/api/user/avatar", picValue);
    setPicSaving(false);
    if (!res.ok) return setPicError(res.errors?.avatar ?? res.message ?? "unknown");
    setUser(res.user);
    setPicOpen(false);
    toast(t("profile.pictureUpdated"));
    router.refresh();
  }

  const picChanged = JSON.stringify(picValue) !== JSON.stringify(user.avatar);
  const closePicture = useGuardedClose(picOpen && picChanged, () => setPicOpen(false));
  const joined = formatDate(user.createdAt, locale, { month: "long", year: "numeric" });

  return (
    <div className={styles.page}>
      <motion.div className={styles.content} initial="initial" animate="animate" variants={stagger(0.07, 0.05)}>
        <motion.h1 className="headline-medium" style={{ margin: 0 }} variants={riseItem}>
          {t("profile.title")}
        </motion.h1>

        <motion.section className={styles.hero} variants={riseItem}>
          <motion.button
            type="button"
            className={styles.avatarBtn}
            onClick={openPicture}
            whileTap={{ scale: 0.94 }}
            whileHover={{ scale: 1.03 }}
            transition={spring.bouncy}
            aria-label={t("avatar.change")}
          >
            <Avatar avatar={user.avatar} name={user.displayName} size={120} alt={t("avatar.alt", { name: user.displayName })} />
            <span className={styles.cameraBadge}>
              <Icon name="camera" size={18} />
            </span>
          </motion.button>

          <div className={styles.identity}>
            <h2 className={`headline-small ${styles.name}`}>
              {user.displayName}
              {user.isAdmin && <AdminBadge size={22} />}
            </h2>
            <p className={`body-large muted ${styles.handle}`} dir="ltr">
              @{user.username}
            </p>
            {user.bio ? (
              <p className={`body-large ${styles.bio}`}>{user.bio}</p>
            ) : (
              <button type="button" className={styles.addBio} onClick={() => setEditOpen(true)}>
                <Icon name="edit" size={16} />
                {t("profile.addBio")}
              </button>
            )}
            <div className={styles.meta}>
              <span className={styles.chip}>
                <Icon name="school" size={16} />
                {levelLabel(t, user)}
              </span>
              <span className={styles.chip}>
                <Icon name="book" size={16} />
                {filiereLabel(t, user)}
              </span>
              <span className={`${styles.metaText} body-medium muted`}>
                <Icon name="calendar" size={16} />
                {t("profile.memberSince", { date: joined })}
              </span>
            </div>
          </div>

          <div className={styles.editBtn}>
            <Button variant="tonal" size="small" icon="edit" onClick={() => setEditOpen(true)}>
              {t("profile.edit")}
            </Button>
            <Button variant="tonal" size="small" icon="qrCode" onClick={() => setShareOpen(true)}>
              {t("share.profile")}
            </Button>
          </div>
          <ShareSheet open={shareOpen} onClose={() => setShareOpen(false)} url={`/u/${user.username}`} title={user.displayName} subtitle={`@${user.username}`} />
        </motion.section>

        <motion.section className={styles.stats} variants={riseItem}>
          <StreakCard streak={streak} t={t} locale={locale} />
          <div className={`${styles.stat} ${styles.lessons}`}>
            <span className={styles.statIcon}>
              <Icon name="book" size={26} />
            </span>
            <span className={styles.statValue}>{lessonsDone}</span>
            <span className="title-small">{t("profile.stats.lessons")}</span>
            <span className="body-small muted">{t("profile.stats.lessonsHint")}</span>
          </div>
          <ScreenTimeCard days={screenTime} t={t} locale={locale} />
        </motion.section>
      </motion.div>

      <EditDialog
        open={editOpen}
        user={user}
        onClose={() => setEditOpen(false)}
        onSaved={(u) => {
          setUser(u);
          setEditOpen(false);
          toast(t("profile.updated"));
          router.refresh();
        }}
      />

      <Dialog
        open={picOpen}
        onClose={closePicture}
        title={t("avatar.title")}
        wide
        actions={
          <>
            <Button type="button" variant="text" onClick={closePicture}>
              {t("common.cancel")}
            </Button>
            <Button type="button" size="small" onClick={savePicture} disabled={!picChanged} loading={picSaving}>
              {t("common.save")}
            </Button>
          </>
        }
      >
        <AvatarPicker value={picValue} onChange={setPicValue} name={user.displayName} />
        {picError && <p className={styles.formError}>{errorText(picError)}</p>}
      </Dialog>
    </div>
  );
}


function StreakCard({ streak, t, locale }) {
  const days = streak?.current ?? 0;
  const todayIndex = streak?.todayIndex ?? -1;
  const done = streak?.week ?? [];
  const restored = streak?.restored ?? [];
  const week = useMemo(() => {
    const fmt = new Intl.DateTimeFormat(locale, { weekday: "narrow", timeZone: "UTC" });
    return Array.from({ length: 7 }, (_, i) => ({
      key: i,
      label: fmt.format(new Date(Date.UTC(2024, 0, 1 + i))),
      today: i === todayIndex,
      done: Boolean(done[i]),
      restored: Boolean(restored[i]),
    }));
  }, [locale, todayIndex, done, restored]);

  return (
    <div className={`${styles.stat} ${styles.streak}`}>
      <span className={styles.statIcon}>
        <Icon name="flame" size={26} />
      </span>
      <span className={styles.statValue}>{days}</span>
      <span className="title-small">{t("profile.stats.streak")}</span>
      <div className={styles.week} aria-label={t("profile.thisWeek")}>
        {week.map((d) => (
          <span key={d.key} className={styles.day} data-today={d.today || undefined} data-done={d.done || undefined} data-restored={d.restored || undefined}>
            <span className={styles.dayDot}>{(d.done || d.restored) && <Icon name="check" size={14} />}</span>
            <span className={styles.dayLabel}>{d.label}</span>
          </span>
        ))}
      </div>
      <StreakRestore restore={streak?.restore} lost={streak?.lost} />
    </div>
  );
}


function formatTime(seconds, t) {
  const minutes = Math.floor(seconds / 60);
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? t("profile.screen.hm", { h, m }) : t("profile.screen.m", { m });
}

function ScreenTimeCard({ days, t, locale }) {
  const [today, setToday] = useState(null);
  useEffect(() => setToday(new Date()), []);

  const week = useMemo(() => {
    const fmt = new Intl.DateTimeFormat(locale, { weekday: "narrow", timeZone: "UTC" });
    const monday = today ? new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7)) : null;
    return Array.from({ length: 7 }, (_, i) => {
      const day = monday ? new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i) : null;
      return {
        key: i,
        label: fmt.format(new Date(Date.UTC(2024, 0, 1 + i))),
        seconds: day ? days[localDay(day)] ?? 0 : 0,
        today: Boolean(day && today && day.toDateString() === today.toDateString()),
      };
    });
  }, [days, locale, today]);

  const todaySeconds = today ? days[localDay(today)] ?? 0 : 0;
  const total = week.reduce((sum, d) => sum + d.seconds, 0);
  const max = Math.max(3600, ...week.map((d) => d.seconds));

  return (
    <div className={`${styles.stat} ${styles.screen}`}>
      <div className={styles.screenHead}>
        <div className={styles.screenMain}>
          <span className={styles.statIcon}>
            <Icon name="timer" size={26} />
          </span>
          <span className={styles.statValue}>{formatTime(todaySeconds, t)}</span>
          <span className="title-small">{t("profile.stats.screen")}</span>
          <span className="body-small muted">{t("profile.screen.week", { time: formatTime(total, t) })}</span>
          <Link href="/profile/screen-time" className={styles.more}>
            {t("screen.details")}
            <Icon name="arrowForward" size={16} flipRtl />
          </Link>
        </div>
        <div className={styles.bars} aria-label={t("profile.thisWeek")}>
          {week.map((d) => (
            <span key={d.key} className={styles.barCol} data-today={d.today || undefined} title={formatTime(d.seconds, t)}>
              <span className={styles.barTrack}>
                <span className={styles.bar} style={{ height: `${Math.max(d.seconds ? 6 : 0, (d.seconds / max) * 100)}%` }} />
              </span>
              <span className={styles.dayLabel}>{d.label}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function pick(u) {
  return { displayName: u.displayName, username: u.username, bio: u.bio ?? "" };
}

function EditDialog({ open, user, onClose, onSaved }) {
  const { t } = useI18n();
  const errorText = useErrorText();
  const [form, setForm] = useState(() => pick(user));
  const [errors, setErrors] = useState({});
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  const [lastOpen, setLastOpen] = useState(false);

  if (open !== lastOpen) {
    setLastOpen(open);
    if (open) {
      setForm(pick(user));
      setErrors({});
    }
  }

  const dirty = JSON.stringify(form) !== JSON.stringify(pick(user));

  const guardedClose = useGuardedClose(open && dirty, onClose);

  const set = (key) => (value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined, form: undefined }));
  };

  function submit(e) {
    e.preventDefault();
    if (!dirty || saving) return;
    save();
  }

  async function save() {
    setAttempt((a) => a + 1);
    setSaving(true);
    const res = await patchJSON("/api/user/profile", form);
    setSaving(false);
    if (!res.ok) return setErrors(res.errors ?? { form: res.message ?? "unknown" });
    onSaved(res.user);
  }

  return (
    <>
      <Dialog
        open={open}
        onClose={guardedClose}
        icon="edit"
        title={t("profile.edit")}
        wide
        actions={
          <>
            <Button type="button" variant="text" onClick={guardedClose}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" form="profile-form" size="small" disabled={!dirty} loading={saving}>
              {t("common.saveChanges")}
            </Button>
          </>
        }
      >
        <form id="profile-form" className={styles.form} onSubmit={submit} noValidate>
          <p className={`label-large muted ${styles.groupLabel}`}>{t("profile.publicInfo")}</p>
          <TextField
            label={t("signup.displayName")}
            value={form.displayName}
            onChange={(e) => set("displayName")(e.target.value)}
            error={errorText(errors.displayName)}
            shakeKey={attempt}
            maxLength={30}
          />
          <TextField
            label={t("signup.username")}
            value={form.username}
            onChange={(e) => set("username")(e.target.value.toLowerCase().replace(/\s/g, ""))}
            error={errorText(errors.username)}
            hint={t("signup.usernameHint")}
            shakeKey={attempt}
            dir="ltr"
            maxLength={20}
            autoCapitalize="none"
            spellCheck={false}
          />
          <TextField
            label={t("profile.bio")}
            multiline
            rows={3}
            value={form.bio}
            onChange={(e) => set("bio")(e.target.value.slice(0, BIO_MAX))}
            error={errorText(errors.bio)}
            hint={t("profile.bioHint", { count: form.bio.length })}
            shakeKey={attempt}
          />

          <p className="body-medium muted" style={{ margin: 0 }}>
            {t("profile.studyMoved")}{" "}
            <Link href="/settings" className={styles.inlineLink}>
              {t("settings.title")}
            </Link>
          </p>

          <AnimatePresence>
            {errors.form && (
              <motion.p className={styles.formError} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                {errorText(errors.form)}
              </motion.p>
            )}
          </AnimatePresence>
        </form>
      </Dialog>
    </>
  );
}
