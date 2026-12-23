"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useI18n, useErrorText } from "../../i18n/I18nProvider";
import { postJSON } from "../../lib/api";
import { shake, spring } from "../../motion/springs";
import Button from "../../components/Button";
import TextField from "../../components/TextField";
import IconButton from "../../components/IconButton";
import Icon from "../../components/Icon";
import { mascotEvent } from "../../mascot/bus";
import styles from "./Auth.module.css";

export default function LoginForm({ onSignup }) {
  const { t } = useI18n();
  const errorText = useErrorText();
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (loading || success) return;

    const local = {};
    if (!identifier.trim()) local.identifier = "identifier_required";
    if (!password) local.password = "password_required";
    setMessage("");
    setAttempt((a) => a + 1);
    if (Object.keys(local).length) {
      mascotEvent("error");
      return setErrors(local);
    }

    setErrors({});
    setLoading(true);
    const res = await postJSON("/api/auth/login", { identifier, password });

    if (res.ok) {
      setLoading(false);
      setSuccess(true);
      mascotEvent("happy");
      setTimeout(() => {
        router.replace("/");
        router.refresh();
      }, 700);
      return;
    }
    setLoading(false);
    mascotEvent("error");
    setErrors(res.errors ?? {});
    setMessage(res.message ?? (res.errors ? "" : "unknown"));
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <div className={styles.heading}>
        <h2 className="headline-small" style={{ margin: 0 }}>
          {t("login.title")}
        </h2>
        <p className="body-medium muted" style={{ margin: 0 }}>
          {t("login.subtitle")}
        </p>
      </div>

      <AnimatePresence initial={false}>
        {message && (
          <motion.div
            key={`${message}-${attempt}`}
            className={styles.banner}
            role="alert"
            initial={{ opacity: 0, height: 0, scale: 0.95 }}
            animate={{ opacity: 1, height: "auto", scale: 1, x: shake.x }}
            exit={{ opacity: 0, height: 0, scale: 0.95 }}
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
        label={t("login.identifier")}
        value={identifier}
        onChange={(e) => setIdentifier(e.target.value)}
        error={errorText(errors.identifier)}
        shakeKey={attempt}
        dir="ltr"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        autoFocus
      />

      <TextField
        label={t("login.password")}
        type={showPassword ? "text" : "password"}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={errorText(errors.password)}
        shakeKey={attempt}
        dir="ltr"
        autoComplete="current-password"
        trailing={
          <IconButton
            icon={showPassword ? "visibilityOff" : "visibility"}
            label={showPassword ? t("common.hidePassword") : t("common.showPassword")}
            onClick={() => setShowPassword((s) => !s)}
          />
        }
      />

      <Button type="submit" fullWidth loading={loading} success={success} className={styles.submit}>
        {t("login.submit")}
      </Button>

      <Button type="button" variant="text" fullWidth onClick={onSignup}>
        {t("login.createAccount")}
      </Button>

      <p className={styles.legalLine}>
        {t("legal.loginFooter")}{" "}
        <Link href="/legal/terms">{t("legal.terms")}</Link>
        {" · "}
        <Link href="/legal/privacy">{t("legal.privacy")}</Link>
        {" · "}
        <Link href="/legal/cookies">{t("legal.short.cookies")}</Link>
      </p>
    </form>
  );
}
