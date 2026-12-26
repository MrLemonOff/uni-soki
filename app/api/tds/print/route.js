import { getAuth } from "@/backend/auth/currentUser.js";
import { findSheet, rawSheet } from "@/backend/courses/tds.js";
import { printHtml } from "@/backend/courses/print/document.js";
import { htmlToPdf, publicBase } from "@/backend/courses/print/pdf.js";
import fr from "@/frontend/i18n/dictionaries/fr";

export async function GET(request) {
  const auth = await getAuth();
  if (!auth) return Response.json({ error: "unauthorized" }, { status: 401 });
  const q = new URL(request.url).searchParams;
  const id = q.get("id") ?? "";
  const raw = rawSheet(id);
  if (!raw) return Response.json({ error: "not_found" }, { status: 404 });
  const full = q.get("with") !== "subject";
  const base = publicBase();
  const exercises = raw.exercises.map((e) => (e.img ? { ...e, img: `${base}${e.img}` } : e));
  const meta = { subject: fr.courses.subjects[findSheet(id).subject], level: fr.semesters.s1, chapter: 0 };
  try {
    const pdf = await htmlToPdf(printHtml({ title: raw.title, body: "", exercises, quiz: [] }, meta, { lang: "fr", mode: "exercises", corrections: full ? "end" : "none", space: 24 }, { base }));
    return new Response(pdf, { headers: { "content-type": "application/pdf", "content-disposition": `attachment; filename="Soki-${id}${full ? "-correction" : ""}.pdf"`, "cache-control": "private, no-store" } });
  } catch (e) {
    return Response.json({ error: e?.message === "chrome_missing" ? "chrome_missing" : "pdf_failed" }, { status: 503 });
  }
}
