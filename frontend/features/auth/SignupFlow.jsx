"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useI18n, useErrorText } from "../../i18n/I18nProvider";
import { postJSON } from "../../lib/api";
import { mascotEvent } from "../../mascot/bus";
import { shake, spring } from "../../motion/springs";
import Button from "../../components/Button";
import TextField from "../../components/TextField";
import IconButton from "../../components/IconButton";
import Icon from "../../components/Icon";
import Celebration from "../../components/Celebration";
import FilierePicker from "../../components/FilierePicker";
import styles from "./Auth.module.css";

const USERNAME_RE = /^[a-z0-9_.]{3,20}$/;
const KEY_RE = /^SOKI(-[A-HJ-NP-Z2-9]{5}){3}$/;

export default function SignupFlow({ onLogin }) {
  const { t, lang } = useI18n();
  const errorText = useErrorText();
  const router = useRouter();
  const [form, setForm] = useState({ key: "", username: "", password: "", filiere: "s1", acceptTerms: false });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [done, setDone] = useState(false);

  const set = (name) => (value) => {
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
  };

  async function submit(e) {
    e.preventDefault();
    if (loading || done) return;
    setAttempt((a) => a + 1);
    setMessage("");

    const local = {};
    if (!KEY_RE.test(form.key.trim())) local.key = "key_format";
    if (!USERNAME_RE.test(form.username)) local.username = "username_format";
    if (form.password.length < 8) local.password = "password_short";
    if (!form.acceptTerms) local.acceptTerms = "terms_required";
    if (Object.keys(local).length) {
      mascotEvent("error");
      return setErrors(local);
    }

    setLoading(true);
    const res = await postJSON("/api/auth/signup", { ...form, language: lang });
    if (res.ok) {
      setDone(true);
      mascotEvent("happy");
      setTimeout(() => {
        router.replace("/");
        router.refresh();
      }, 2100);
      return;
    }
    setLoading(false);
    mascotEvent("error");
    setErrors(res.errors ?? {});
    setMessage(res.message ?? (res.errors ? "" : "unknown"));
  }

  if (done) {
    return <Celebration title={t("signup.welcome", { name: form.username })} subtitle={t("signup.ready")} />;
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <div className={styles.heading}>
        <h2 className="headline-small" style={{ margin: 0 }}>
          {t("signup.accountTitle")}
        </h2>
        <p className="body-medium muted" style={{ margin: 0 }}>
          {t("signup.keySubtitle")}
        </p>
      </div>

      <AnimatePresence initial={false}>
        {message && (
          <motion.div
            key={`${message}-${attempt}`}
            className={styles.banner}
            role="alert"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto", x: shake.x }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ ...spring.ios, x: shake.transition }}
          >
            <div className={styles.bannerInner}>
              <Icon name="error" size={20} />
              <span>{errorText(message)}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <TextField
        label={t("signup.key")}
        value={form.key}
        onChange={(e) => set("key")(e.target.value.toUpperCase().replace(/\s/g, ""))}
        error={errorText(errors.key)}
        hint={t("signup.keyHint")}
        shakeKey={attempt}
        dir="ltr"
        maxLength={22}
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        autoFocus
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
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
      />
      <TextField
        label={t("signup.password")}
        type={showPassword ? "text" : "password"}
        value={form.password}
        onChange={(e) => set("password")(e.target.value)}
        error={errorText(errors.password)}
        hint={!form.password ? t("signup.passwordHint") : undefined}
        shakeKey={attempt}
        dir="ltr"
        autoComplete="new-password"
        trailing={
          <IconButton
            icon={showPassword ? "visibilityOff" : "visibility"}
            label={showPassword ? t("common.hidePassword") : t("common.showPassword")}
            onClick={() => setShowPassword((s) => !s)}
          />
        }
      />
      <FilierePicker value={form.filiere} onChange={set("filiere")} label={t("filiere.title")} openOnly />
      <Consent checked={form.acceptTerms} onChange={set("acceptTerms")} error={errorText(errors.acceptTerms)} shakeKey={attempt} t={t} />

      <Button type="submit" fullWidth loading={loading} className={styles.submit}>
        {t("signup.create")}
      </Button>

      <p className={`body-medium ${styles.switchLine}`}>
        {t("signup.haveAccount")}{" "}
        <button type="button" className={styles.link} onClick={onLogin}>
          {t("signup.signIn")}
        </button>
      </p>
    </form>
  );
}

function Consent({ checked, onChange, error, shakeKey, t }) {
  const doc = (key) => (
    <Link href={`/legal/${key}`} target="_blank" rel="noopener" className={styles.inlineLink}>
      {t(`legal.${key}`)}
    </Link>
  );
  return (
    <motion.div
      key={error ? shakeKey : "ok"}
      className={`${styles.consent} ${error ? styles.consentError : ""}`}
      animate={error ? { x: shake.x } : { x: 0 }}
      transition={error ? shake.transition : undefined}
    >
      <label className={styles.consentRow}>
        <input
          type="checkbox"
          className={styles.checkInput}
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-invalid={Boolean(error)}
        />
        <span className={styles.checkBox} aria-hidden="true">
          <motion.svg viewBox="0 0 24 24" width="18" height="18" initial={false}>
            <motion.path
              d="M5 12.5 10 17 19 7.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
              transition={spring.bouncy}
            />
          </motion.svg>
        </span>
        <span className="body-medium">
          {t("legal.agreeBefore")}
          {doc("terms")}
          {t("legal.agreeAnd")}
          {doc("privacy")}
          {t("legal.agreeAfter")}
          <span className={`body-small muted ${styles.consentNote}`}>{t("legal.minorNote")}</span>
        </span>
      </label>
      {error && (
        <span className={`body-small ${styles.consentMsg}`} role="alert">
          {error}
        </span>
      )}
    </motion.div>
  );
}

