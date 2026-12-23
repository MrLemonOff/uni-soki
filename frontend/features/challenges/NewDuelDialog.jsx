"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "../../i18n/I18nProvider";
import { getJSON, postJSON } from "../../lib/api";
import Avatar from "../../components/Avatar";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import TextField from "../../components/TextField";
import { SubjectDot, subjectLabel } from "./parts";
import styles from "./Challenges.module.css";

export default function NewDuelDialog({ open, onClose, subjects, initialUsername = "" }) {
  const { t } = useI18n();
  const router = useRouter();
  const [username, setUsername] = useState(initialUsername);
  const [subject, setSubject] = useState("mixed");
  const [people, setPeople] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setUsername(initialUsername);
      setError("");
    }
  }, [open, initialUsername]);

  useEffect(() => {
    const q = username.trim().replace(/^@/, "");
    if (!open || q.length < 2) {
      setPeople([]);
      return;
    }
    const id = setTimeout(async () => {
      const res = await getJSON(`/api/people?q=${encodeURIComponent(q)}`);
      if (res.ok) setPeople(res.people.filter((p) => p.username !== q).slice(0, 5));
    }, 250);
    return () => clearTimeout(id);
  }, [username, open]);

  const send = async () => {
    const name = username.trim().replace(/^@/, "").toLowerCase();
    if (!name) return setError(t("challenges.duel.errors.notFound"));
    setBusy(true);
    setError("");
    const res = await postJSON("/api/challenges/duels", { username: name, subject });
    setBusy(false);
    if (res.ok) {
      onClose();
      return router.push(`/challenges/duels/${res.id}`);
    }
    const code = res.errors?.duel;
    if (code === "exists" && res.id) {
      onClose();
      return router.push(`/challenges/duels/${res.id}`);
    }
    setError(t(`challenges.duel.errors.${code}`) !== `challenges.duel.errors.${code}` ? t(`challenges.duel.errors.${code}`) : t("challenges.errors.generic"));
  };

  const options = [{ slug: "mixed" }, ...subjects];

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t("challenges.duel.newTitle")}
      icon="swords"
      actions={
        <>
          <Button variant="text" onClick={onClose}>
            {t("challenges.cancel")}
          </Button>
          <Button icon="send" onClick={send} loading={busy} className={styles.flipIcon}>
            {t("challenges.duel.send")}
          </Button>
        </>
      }
    >
      <div className={styles.duelForm}>
        <p className="body-medium muted" style={{ margin: 0 }}>
          {t("challenges.duel.newBody")}
        </p>
        <TextField
          label={t("challenges.duel.username")}
          value={username}
          onChange={(e) => setUsername(e.target.value.slice(0, 31))}
          dir="ltr"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          error={error}
          onKeyDown={(e) => e.key === "Enter" && send()}
        />
        {people.length > 0 && (
          <ul className={styles.suggest}>
            {people.map((p) => (
              <li key={p.username}>
                <button type="button" className={styles.suggestItem} onClick={() => setUsername(p.username)}>
                  <Avatar avatar={p.avatar} name={p.displayName} size={32} />
                  <span className={styles.personText}>
                    <span className={styles.personName} dir="auto">
                      {p.displayName}
                    </span>
                    <span className={styles.personSub} dir="ltr">
                      @{p.username}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <span className="label-large">{t("challenges.duel.subject")}</span>
        <ul className={styles.optionGrid} role="radiogroup" aria-label={t("challenges.duel.subject")}>
          {options.map((o) => (
            <li key={o.slug}>
              <button type="button" role="radio" aria-checked={subject === o.slug} className={styles.optionChip} data-on={subject === o.slug || undefined} onClick={() => setSubject(o.slug)} style={{ "--c": o.color ?? "var(--md-sys-color-primary)" }}>
                <SubjectDot s={o.slug === "mixed" ? { icon: "shuffle" } : o} size={26} />
                <span>{o.slug === "mixed" ? t("challenges.mixed") : subjectLabel(t, o)}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="body-small muted" style={{ margin: 0 }}>
          {t("challenges.duel.rules")}
        </p>
      </div>
    </Dialog>
  );
}
