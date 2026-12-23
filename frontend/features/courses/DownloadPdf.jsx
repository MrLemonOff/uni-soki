"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import Icon from "../../components/Icon";
import ShareSheet from "../../components/ShareSheet";
import { useI18n } from "../../i18n/I18nProvider";
import { useToast } from "../../components/Providers";
import styles from "./Courses.module.css";

function Chips({ options, value, onChange, label }) {
  return (
    <div className={styles.pdfChips} role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={o.value === value} data-on={o.value === value || undefined} onClick={() => onChange(o.value)}>
          {o.value === value && <Icon name="check" size={16} />}
          {o.label}
        </button>
      ))}
    </div>
  );
}

const LANG_NAMES = { fr: "Français", ar: "العربية" };

export function ShareLesson({ title }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={styles.askAi} onClick={() => setOpen(true)} title={t("courses.parts.pdf.shareTitle")}>
        <Icon name="share" size={18} />
        {t("courses.parts.pdf.share")}
      </button>
      <ShareSheet open={open} onClose={() => setOpen(false)} title={title} subtitle={t("share.kinds.lesson")} />
    </>
  );
}

export function ToBoard({ title, body, lang, labels }) {
  const { t } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const go = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const { lessonElements } = await import("./lessonBoard");
      const elements = await lessonElements({ title, body, lang, labels });
      const res = await fetch("/api/boards", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: title, theme: "light", elements }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.board) {
        toast(t(data.errors?.board === "limit" ? "courses.parts.pdf.boardLimit" : "courses.parts.pdf.boardFailed"), { icon: "error" });
        setBusy(false);
        return;
      }
      router.push(`/whiteboard/${data.board.id}`);
    } catch {
      toast(t("courses.parts.pdf.boardFailed"), { icon: "error" });
      setBusy(false);
    }
  };
  return (
    <button type="button" className={styles.askAi} onClick={go} disabled={busy} aria-busy={busy || undefined}>
      <Icon name="whiteboard" size={18} />
      {busy ? t("courses.parts.pdf.boardBusy") : t("courses.parts.pdf.board")}
    </button>
  );
}

export default function DownloadPdf({ course, lesson, langs, lang, tab, hasExercises, hasQuiz }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState("all");
  const [pdfLang, setPdfLang] = useState("fr");
  const [corrections, setCorrections] = useState("end");
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  const printable = langs.filter((c) => LANG_NAMES[c]);
  const show = () => {
    setMode(tab === "exercises" && hasExercises ? "exercises" : tab === "quiz" && hasQuiz ? "quiz" : tab === "lesson" || tab === "animation" ? "lesson" : "all");
    setPdfLang(printable.includes(lang) ? lang : printable[0]);
    setOpen(true);
  };

  const modes = [{ value: "lesson", label: t("courses.parts.pdf.lesson") }];
  if (hasExercises) modes.push({ value: "exercises", label: t("courses.parts.pdf.exercises") });
  if (hasQuiz) modes.push({ value: "quiz", label: t("courses.parts.pdf.quiz") });
  modes.push({ value: "all", label: t("courses.parts.pdf.all") });

  const choices = [
    { value: "none", label: t("courses.parts.pdf.none") },
    { value: "end", label: t("courses.parts.pdf.end") },
    ...(mode === "exercises" || mode === "all" ? [{ value: "inline", label: t("courses.parts.pdf.inline") }] : []),
  ];
  const corr = choices.some((c) => c.value === corrections) ? corrections : "end";

  const go = async () => {
    const q = new URLSearchParams({ course: course.slug, lesson: lesson.id, mode, lang: pdfLang, corrections: corr, format: "pdf" });
    setBusy(true);
    try {
      const res = await fetch(`/api/courses/print?${q}`, { credentials: "same-origin" });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        toast(t(body.error === "chrome_missing" ? "courses.parts.pdf.unavailable" : "courses.parts.pdf.failed"), { icon: "error" });
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Soki-${lesson.id}-${mode}-${pdfLang}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      setOpen(false);
    } catch {
      toast(t("courses.parts.pdf.failed"), { icon: "error" });
    } finally {
      setBusy(false);
    }
  };

  if (!printable.length) return null;

  return (
    <>
      <button type="button" className={styles.askAi} onClick={show}>
        <Icon name="download" size={18} />
        {t("courses.parts.pdf.button")}
      </button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        icon="download"
        title={t("courses.parts.pdf.title")}
        actions={
          <>
            <Button variant="text" onClick={() => setOpen(false)} disabled={busy}>
              {t("courses.parts.pdf.cancel")}
            </Button>
            <Button onClick={go} loading={busy}>
              {busy ? t("courses.parts.pdf.preparing") : t("courses.parts.pdf.download")}
            </Button>
          </>
        }
      >
        <div className={styles.pdfForm}>
          <span className="label-large">{t("courses.parts.pdf.what")}</span>
          <Chips options={modes} value={mode} onChange={setMode} label={t("courses.parts.pdf.what")} />
          {printable.length > 1 && (
            <>
              <span className="label-large">{t("courses.parts.pdf.lang")}</span>
              <Chips options={printable.map((c) => ({ value: c, label: LANG_NAMES[c] }))} value={pdfLang} onChange={setPdfLang} label={t("courses.parts.pdf.lang")} />
            </>
          )}
          <>
            <span className="label-large">{t("courses.parts.pdf.corrections")}</span>
              <Chips options={choices} value={corr} onChange={setCorrections} label={t("courses.parts.pdf.corrections")} />
          </>
          <p className="body-small muted">{t("courses.parts.pdf.hint")}</p>
        </div>
      </Dialog>
    </>
  );
}
