"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useI18n, useErrorText } from "../../i18n/I18nProvider";
import { usePrefs, useToast } from "../../components/Providers";
import { deleteJSON, getJSON, postJSON } from "../../lib/api";
import { formatDate, parseDevice } from "../../lib/format";
import { riseItem, spring, stagger } from "../../motion/springs";
import Avatar from "../../components/Avatar";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import Icon from "../../components/Icon";
import Flag from "../../components/Flag";
import IconButton from "../../components/IconButton";
import SegmentedButton from "../../components/SegmentedButton";
import { LANGUAGES } from "../../i18n/languages";
import { PALETTES } from "../../theme/palettes";
import { CustomEditor, CustomSwatch } from "./CustomTheme";
import MessagesPrivacy from "./MessagesPrivacy";
import ProfileVisibility from "./ProfileVisibility";
import SokiAiSettings from "./SokiAiSettings";
import AiModelsSettings from "./AiModelsSettings";
import FiliereSettings from "./FiliereSettings";
import Switch from "../../components/Switch";
import TextField from "../../components/TextField";
import { useGuardedClose } from "../../components/Unsaved";
import { VISION_MODES } from "../../../backend/config.js";
import { wipe as wipeMessages } from "../messages/local";
import { forgetAccount } from "../offline/store";
import styles from "./Settings.module.css";
import { disableNotify, enableNotify, notifyEnabled } from "../../lib/notify";

export default function SettingsScreen({ user: initialUser }) {
  const { t, locale, lang, setLang } = useI18n();
  const errorText = useErrorText();
  const toast = useToast();
  const router = useRouter();
  const { theme, setTheme, palette, setPalette, reduceMotion, setReduceMotion, vision, setVision } = usePrefs();

  const [user, setUser] = useState(initialUser);
  const [dialog, setDialog] = useState(null);
  const [sessions, setSessions] = useState(null);

  useEffect(() => {
    getJSON("/api/user/sessions").then((res) => res.ok && setSessions(res.sessions));
  }, []);

  async function logoutDevice(id) {
    const res = await deleteJSON(`/api/user/sessions?id=${encodeURIComponent(id)}`);
    if (res.ok) setSessions(res.sessions);
  }

  async function logoutOthers() {
    const res = await deleteJSON("/api/user/sessions");
    if (res.ok) {
      setSessions(res.sessions);
      toast(t("settings.othersLoggedOut"));
    }
  }

  async function logout() {
    await postJSON("/api/auth/logout");
    router.replace("/login");
    router.refresh();
  }

  return (
    <div className={styles.page}>

      <motion.div className={styles.content} initial="initial" animate="animate" variants={stagger(0.06, 0.04)}>
        <motion.h1 className="headline-medium" style={{ margin: 0 }} variants={riseItem}>
          {t("settings.title")}
        </motion.h1>
        <motion.div variants={riseItem}>
          <Link href="/profile" className={styles.profileCard}>
            <Avatar avatar={user.avatar} name={user.displayName} size={56} />
            <span className={styles.rowText}>
              <span className="title-medium">{user.displayName}</span>
              <span className="body-medium muted" dir="ltr" style={{ textAlign: "start" }}>
                @{user.username}
              </span>
            </span>
            <Icon name="chevronRight" flipRtl className={styles.chevron} />
          </Link>
        </motion.div>

        <Section title={t("settings.account")}>
          <Row
            icon="lock"
            title={t("settings.password")}
            subtitle={user.hasPassword ? "••••••••" : t("settings.noPassword")}
            action={
              <Button variant="text" size="small" onClick={() => setDialog("password")}>
                {user.hasPassword ? t("common.change") : t("settings.setPassword")}
              </Button>
            }
          />
        </Section>

        <FiliereSettings user={user} onUser={setUser} />

        <Section title={t("settings.notifications")}>
          <NotificationRow t={t} toast={toast} />
        </Section>

        <Section title={t("settings.appearance")}>
          <div className={styles.stackRow}>
            <span className={styles.rowHead}>
              <Icon name="palette" className={styles.rowIcon} />
              <span className="title-medium">{t("settings.mode")}</span>
            </span>
            <SegmentedButton
              label={t("settings.mode")}
              value={theme}
              onChange={setTheme}
              options={["system", "light", "dark"].map((v) => ({ value: v, label: t(`settings.themes.${v}`) }))}
            />
          </div>
          <div className={styles.stackRow}>
            <span className={styles.rowHead}>
              <Icon name="brush" className={styles.rowIcon} />
              <span className={styles.rowText}>
                <span className="title-medium">{t("settings.palette")}</span>
                <span className="body-medium muted">{t("settings.paletteSub")}</span>
              </span>
            </span>
            <div className={styles.swatches} role="radiogroup" aria-label={t("settings.palette")}>
              {PALETTES.map((p) => {
                const selected = p.key === palette;
                return (
                  <button
                    key={p.key}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={styles.swatchItem}
                    onClick={() => !selected && setPalette(p.key)}
                  >
                    <motion.span
                      className={styles.swatch}
                      data-selected={selected || undefined}
                      style={{
                        "--pl": p.light.primary,
                        "--tl": p.light.tertiary,
                        "--sl": p.light.surface,
                        "--pd": p.dark.primary,
                        "--td": p.dark.tertiary,
                        "--sd": p.dark.surface,
                      }}
                      whileTap={{ scale: 0.9 }}
                      transition={spring.bouncy}
                    >
                      <AnimatePresence>
                        {selected && (
                          <motion.span
                            className={styles.swatchCheck}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0 }}
                            transition={spring.pop}
                          >
                            <Icon name="check" size={18} />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </motion.span>
                    <span className={styles.swatchName}>{t(`settings.palettes.${p.key}`)}</span>
                  </button>
                );
              })}
              <CustomSwatch selected={palette === "custom"} onSelect={() => palette !== "custom" && setPalette("custom")} />
            </div>
            <CustomEditor open={palette === "custom"} />
          </div>
          <div className={styles.stackRow}>
            <span className={styles.rowHead}>
              <Icon name="translate" className={styles.rowIcon} />
              <span className="title-medium">{t("settings.language")}</span>
            </span>
            <SegmentedButton
              label={t("settings.language")}
              value={lang}
              check={false}
              onChange={(code) => code !== lang && setLang(code)}
              options={LANGUAGES.map((l) => ({
                value: l.code,
                label: (
                  <span lang={l.code} dir={l.dir} className={styles.langOption}>
                    <Flag code={l.flag} width={20} />
                    {l.name}
                  </span>
                ),
              }))}
            />
          </div>
        </Section>

        <Section title={t("settings.accessibility")}>
          <Row
            icon="motion"
            title={t("settings.reduceMotion")}
            subtitle={t("settings.reduceMotionSub")}
            action={<Switch checked={reduceMotion} onChange={setReduceMotion} label={t("settings.reduceMotion")} />}
          />
          <div className={styles.stackRow}>
            <span className={styles.rowHead}>
              <Icon name="visibility" className={styles.rowIcon} />
              <span className={styles.rowText}>
                <span className="title-medium">{t("settings.vision")}</span>
                <span className="body-medium muted">{t("settings.visionSub")}</span>
              </span>
            </span>
            <div className={`${styles.swatches} ${styles.visions}`} role="radiogroup" aria-label={t("settings.vision")}>
              {VISION_MODES.map((mode) => {
                const selected = mode === vision;
                return (
                  <button key={mode} type="button" role="radio" aria-checked={selected} className={styles.swatchItem} onClick={() => !selected && setVision(mode)}>
                    <motion.span className={styles.swatch} data-selected={selected || undefined} data-vision-swatch={mode} whileTap={{ scale: 0.9 }} transition={spring.bouncy}>
                      <span className={styles.visionFill} aria-hidden="true" />
                      <AnimatePresence>
                        {selected && (
                          <motion.span className={`${styles.swatchCheck} ${styles.visionCheck}`} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={spring.pop}>
                            <Icon name="check" size={18} />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </motion.span>
                    <span className={styles.swatchName}>{t(`settings.visions.${mode}`)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </Section>

        <Section title={t("settings.sessions")}>
          {sessions === null ? (
            <div className={styles.loadingRow}>
              <span className={styles.skeleton} />
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {sessions.map((s) => {
                const dev = parseDevice(s.userAgent);
                const name =
                  dev.browser && dev.os
                    ? t("settings.on", { browser: dev.browser, os: dev.os })
                    : dev.browser || dev.os || t("settings.unknownDevice");
                return (
                  <motion.div
                    key={s.id}
                    layout
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0, x: 40 }}
                    transition={spring.ios}
                    style={{ overflow: "hidden" }}
                  >
                    <Row
                      icon="devices"
                      title={name}
                      subtitle={t("settings.signedIn", { date: formatDate(s.createdAt, locale) })}
                      action={
                        s.current ? (
                          <span className={styles.badge}>{t("settings.thisDevice")}</span>
                        ) : (
                          <IconButton icon="logout" flipRtl label={t("settings.logoutDevice")} onClick={() => logoutDevice(s.id)} />
                        )
                      }
                    />
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
          {sessions?.length > 1 && (
            <div className={styles.sectionAction}>
              <Button variant="text" size="small" onClick={logoutOthers}>
                {t("settings.logoutOthers")}
              </Button>
            </div>
          )}
        </Section>

        <ProfileVisibility username={user.username} />

        <MessagesPrivacy username={user.username} />

        <AiModelsSettings />

        <SokiAiSettings />

        <Section title={t("settings.privacy")}>
          <a href="/api/user/export" download className={styles.rowLink}>
            <Row icon="download" title={t("settings.download")} subtitle={t("settings.downloadSub")} chevron />
          </a>
        </Section>

        <Section title={t("settings.legal")}>
          {LEGAL_ROWS.map(({ key, icon }) => (
            <Link key={key} href={`/legal/${key}`} className={styles.rowLink}>
              <Row icon={icon} title={t(`legal.${key}`)} subtitle={t(`settings.legalSub.${key}`)} chevron />
            </Link>
          ))}
        </Section>

        <Section title={t("settings.danger")} danger>
          <Row
            icon="delete"
            danger
            title={t("settings.deleteAccount")}
            subtitle={t("settings.deleteSub")}
            onClick={() => setDialog("delete")}
            chevron
          />
        </Section>

        <motion.div variants={riseItem} className={styles.logout}>
          <Button variant="outlined" fullWidth icon="logout" onClick={logout}>
            {t("common.logout")}
          </Button>
        </motion.div>
      </motion.div>

      <PasswordDialog
        open={dialog === "password"}
        onClose={() => setDialog(null)}
        hasPassword={user.hasPassword}
        onDone={() => {
          setDialog(null);
          toast(t(user.hasPassword ? "settings.passwordChanged" : "settings.passwordSet"));
          setUser((u) => ({ ...u, hasPassword: true }));
          getJSON("/api/user/sessions").then((res) => res.ok && setSessions(res.sessions));
        }}
        t={t}
        errorText={errorText}
      />
      <DeleteDialog
        open={dialog === "delete"}
        onClose={() => setDialog(null)}
        onDone={() => {
          router.replace("/login");
          router.refresh();
        }}
        t={t}
        errorText={errorText}
        hasPassword={user.hasPassword}
      />
    </div>
  );
}


const LEGAL_ROWS = [
  { key: "terms", icon: "gavel" },
  { key: "privacy", icon: "shield" },
  { key: "cookies", icon: "cookie" },
  { key: "guidelines", icon: "handshake" },
  { key: "notice", icon: "info" },
];

function NotificationRow({ t, toast }) {
  const [on, setOn] = useState(false);

  useEffect(() => setOn(notifyEnabled()), []);

  const change = async (next) => {
    if (!next) {
      setOn(false);
      return disableNotify();
    }
    const result = await enableNotify();
    if (result !== "ok") return toast(t(result === "denied" ? "settings.notifyDenied" : "settings.notifyUnsupported"), { icon: "error" });
    setOn(true);
  };

  return <Row icon="notifications" title={t("settings.notifyTitle")} subtitle={t("settings.notifyBody")} action={<Switch checked={on} onChange={change} label={t("settings.notifyTitle")} />} />;
}

function Section({ title, danger, children }) {
  return (
    <motion.section className={styles.section} variants={riseItem}>
      <h2 className={`label-large ${styles.sectionTitle} ${danger ? styles.dangerText : ""}`}>{title}</h2>
      <div className={`${styles.card} ${danger ? styles.dangerCard : ""}`}>{children}</div>
    </motion.section>
  );
}

function Row({ icon, title, subtitle, action, onClick, chevron, danger }) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      className={`${styles.row} ${onClick || chevron ? styles.clickable : ""}`}
      onClick={onClick}
    >
      <Icon name={icon} className={`${styles.rowIcon} ${danger ? styles.dangerText : ""}`} />
      <span className={styles.rowText}>
        <span className={`title-medium ${danger ? styles.dangerText : ""}`}>{title}</span>
        {subtitle && <span className="body-medium muted">{subtitle}</span>}
      </span>
      {action && <span className={styles.rowAction}>{action}</span>}
      {chevron && <Icon name="chevronRight" flipRtl className={styles.chevron} />}
    </Tag>
  );
}


function useDialogForm(open, initial) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (open) {
      setValues(initial);
      setErrors({});
      setBusy(false);
    }
  }, [open]);
  const set = (k) => (e) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: undefined }));
  };
  return { values, set, errors, setErrors, attempt, setAttempt, busy, setBusy };
}

function PasswordDialog({ open, onClose, onDone, t, errorText, hasPassword }) {
  const f = useDialogForm(open, { currentPassword: "", newPassword: "", confirm: "" });
  const close = useGuardedClose(open && Object.values(f.values).some(Boolean), onClose);
  const [mismatch, setMismatch] = useState(false);
  async function submit(e) {
    e.preventDefault();
    f.setAttempt((a) => a + 1);
    if (f.values.newPassword !== f.values.confirm) return setMismatch(true);
    setMismatch(false);
    f.setBusy(true);
    const res = await postJSON("/api/user/password", {
      currentPassword: f.values.currentPassword,
      newPassword: f.values.newPassword,
    });
    f.setBusy(false);
    if (!res.ok) return f.setErrors(res.errors ?? { currentPassword: res.message ?? "unknown" });
    onDone();
  }
  return (
    <Dialog
      open={open}
      onClose={close}
      icon="lock"
      title={t(hasPassword ? "settings.changePassword" : "settings.setPassword")}
      actions={
        <>
          <Button type="button" variant="text" onClick={close}>
            {t("common.cancel")}
          </Button>
          <Button
            type="submit"
            form="password-form"
            size="small"
            loading={f.busy}
            disabled={(hasPassword && !f.values.currentPassword) || !f.values.newPassword || !f.values.confirm}
          >
            {t("common.save")}
          </Button>
        </>
      }
    >
      <form id="password-form" onSubmit={submit} className={styles.dialogForm} noValidate>
        {hasPassword && <TextField label={t("settings.currentPassword")} type="password" dir="ltr" value={f.values.currentPassword} onChange={f.set("currentPassword")} error={errorText(f.errors.currentPassword)} shakeKey={f.attempt} autoFocus autoComplete="current-password" />}
        <TextField label={t("settings.newPassword")} type="password" dir="ltr" value={f.values.newPassword} onChange={f.set("newPassword")} error={errorText(f.errors.newPassword)} hint={t("signup.passwordHint")} shakeKey={f.attempt} autoComplete="new-password" />
        <TextField label={t("settings.confirmPassword")} type="password" dir="ltr" value={f.values.confirm} onChange={(e) => { setMismatch(false); f.set("confirm")(e); }} error={mismatch ? t("settings.passwordsDontMatch") : undefined} shakeKey={f.attempt} autoComplete="new-password" />
      </form>
    </Dialog>
  );
}

function DeleteDialog({ open, onClose, onDone, t, errorText, hasPassword }) {
  const f = useDialogForm(open, { password: "" });
  async function submit(e) {
    e.preventDefault();
    f.setAttempt((a) => a + 1);
    f.setBusy(true);
    const res = await deleteJSON("/api/user", { password: f.values.password });
    if (!res.ok) {
      f.setBusy(false);
      return f.setErrors(res.errors ?? { password: res.message ?? "unknown" });
    }
    await wipeMessages().catch(() => {});
    await forgetAccount().catch(() => {});
    onDone();
  }
  return (
    <Dialog
      open={open}
      onClose={onClose}
      icon="delete"
      title={t("settings.deleteTitle")}
      actions={
        <>
          <Button type="button" variant="text" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" form="delete-form" variant="danger" size="small" loading={f.busy} disabled={hasPassword && !f.values.password}>
            {t("settings.deleteConfirm")}
          </Button>
        </>
      }
    >
      <p className="body-medium muted" style={{ margin: 0, textAlign: "center" }}>
        {t("settings.deleteWarning")}
      </p>
      <form id="delete-form" onSubmit={submit} className={styles.dialogForm} noValidate>
        {hasPassword && <TextField label={t("settings.enterPassword")} type="password" dir="ltr" value={f.values.password} onChange={f.set("password")} error={errorText(f.errors.password)} shakeKey={f.attempt} autoFocus autoComplete="current-password" />}
      </form>
    </Dialog>
  );
}
