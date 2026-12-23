import { getAuth } from "@/backend/auth/currentUser.js";
import { findLesson } from "@/backend/courses/catalog.js";
import { getTrackChoice } from "@/backend/courses/progress.js";
import { PRINT_CORRECTIONS, PRINT_LANGS, PRINT_MODES, printHtml } from "@/backend/courses/print/document.js";
import { htmlToPdf, publicBase } from "@/backend/courses/print/pdf.js";
import fr from "@/frontend/i18n/dictionaries/fr";
import ar from "@/frontend/i18n/dictionaries/ar";
import { siteOrigin } from "@/backend/config.js";

const DICTS = { fr, ar };
const page = (status, text) => new Response(`<!doctype html><meta charset="utf-8"><title>Soki</title><p style="font:16px sans-serif;padding:24px">${text}</p>`, { status, headers: { "content-type": "text/html; charset=utf-8" } });

export async function GET(request) {
  const auth = await getAuth();
  if (!auth) return page(401, "Sign in to Soki to download a lesson.");
  const q = new URL(request.url).searchParams;
  const found = findLesson(q.get("course") ?? "", q.get("lesson") ?? "");
  if (!found) return page(404, "Lesson not found.");
  const { course, lesson, chapter } = found;

  const mode = PRINT_MODES.includes(q.get("mode")) ? q.get("mode") : "all";
  const corrections = PRINT_CORRECTIONS.includes(q.get("corrections")) ? q.get("corrections") : "end";
  const available = [course.lang, ...Object.keys(lesson.translations)].filter((c) => PRINT_LANGS.includes(c));
  const wanted = q.get("lang");
  const lang = available.includes(wanted) ? wanted : available[0] ?? "fr";
  const space = Math.min(80, Math.max(0, Number(q.get("space")) || 28));

  const variant = lang === course.lang ? lesson : lesson.translations[lang];
  const data = { title: variant.title || lesson.title, body: variant.body, exercises: variant.exercises ?? [], quiz: variant.quiz ?? [] };

  const { trackId } = await getTrackChoice(auth.user);
  const d = DICTS[lang].courses;
  const meta = {
    subject: d.subjects?.[course.subject] ?? course.subject,
    level: d.tracks?.[trackId]?.name ?? "",
    chapter: chapter ? course.chapters.findIndex((c) => c.id === chapter.id) + 1 : 0,
  };

  if (q.get("format") === "pdf") {
    const file = printHtml(data, meta, { lang, mode, corrections, space }, { base: publicBase(), autoPrint: false });
    try {
      const pdf = await htmlToPdf(file);
      const name = `Soki-${lesson.id}-${mode}-${lang}.pdf`;
      return new Response(pdf, { headers: { "content-type": "application/pdf", "content-disposition": `attachment; filename="${name}"`, "cache-control": "private, no-store" } });
    } catch (e) {
      return Response.json({ error: e?.message === "chrome_missing" ? "chrome_missing" : "pdf_failed" }, { status: 503 });
    }
  }

  const html = printHtml(data, meta, { lang, mode, corrections, space }, { base: siteOrigin(request), autoPrint: q.get("print") !== "0" });
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "private, no-store" } });
}
