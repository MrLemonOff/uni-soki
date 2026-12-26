export const DONE_KEY = "soki_tds_done";

export const sheetKey = (id) => `soki_td_${id}`;

export const OUT_OF = 20;

export function readJson(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || "null");
  } catch {
    return null;
  }
}

export function writeJson(key, value) {
  try {
    if (value == null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export function scoreOf(marks, total) {
  let points = 0;
  let graded = 0;
  for (const m of Object.values(marks || {})) {
    if (!m || typeof m.f !== "number") continue;
    points += m.f;
    graded += 1;
  }
  return { points, graded, note: total ? Math.round((points / total) * OUT_OF * 10) / 10 : 0 };
}

export const formatNumber = (n, locale) => new Intl.NumberFormat(locale || "fr", { maximumFractionDigits: 2 }).format(n);

export function formatDuration(minutes, t) {
  if (minutes % 60 === 0) return t("exams.hours", { n: minutes / 60 });
  if (minutes > 60) return `${t("exams.hours", { n: Math.floor(minutes / 60) })} ${t("exams.minutes", { n: minutes % 60 })}`;
  return t("exams.minutes", { n: minutes });
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const pad = (v) => String(v).padStart(2, "0");
  return `${Math.floor(s / 3600)}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
}
