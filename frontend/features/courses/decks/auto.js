import { H2 } from "../deck/engine";
import { parseBody } from "../parts";

const HUES = ["#0b5d4d", "#1d62b8", "#8e3fb5", "#e0680f", "#c2185b", "#2e7d32", "#00838f", "#c62828", "#3949ab", "#9a7b00", "#6d4c41", "#5e35b1"];

const mix = (hex, to, p) => {
  const a = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const b = [1, 3, 5].map((i) => parseInt(to.slice(i, i + 2), 16));
  return `#${a.map((v, i) => Math.round(v + (b[i] - v) * p).toString(16).padStart(2, "0")).join("")}`;
};

const palette = (hex) => ({ ink: hex, deep: mix(hex, "#000000", 0.45), s1: mix(hex, "#ffffff", 0.9), s2: mix(hex, "#ffffff", 0.82), s3: mix(hex, "#ffffff", 0.6), line: `${hex}33` });

const T = {
  fr: { intro: "Début", end: "Fin", region: "Animation du cours", start: "Lancer l'animation", prev: "Précédent", next: "Suivant", play: "Lecture", restart: "Recommencer", fullscreen: "Plein écran", sub: "La leçon en animation. Une couleur pour chaque partie.", ex: "Exemple", check: "Vrai ou faux ?", yes: "Vrai", no: "Faux", tip: "Astuce", warn: "Attention", end1: "Bravo !", end2: "Tu as vu toute la leçon", end3: "Passe maintenant aux exercices et au QCM." },
  ar: { intro: "البداية", end: "النهاية", region: "الدرس المتحرك", start: "ابدأ الرسوم المتحركة", prev: "السابق", next: "التالي", play: "تشغيل", restart: "إعادة", fullscreen: "ملء الشاشة", sub: "الدرس بالرسوم المتحركة. لكل جزء لونه.", ex: "مثال", check: "صحيح أم خطأ ؟", yes: "صحيح", no: "خطأ", tip: "نصيحة", warn: "انتبه", end1: "أحسنت !", end2: "أنهيت الدرس كاملا", end3: "انتقل الآن إلى التمارين والاختبار." },
  en: { intro: "Start", end: "End", region: "Lesson animation", start: "Start the animation", prev: "Previous", next: "Next", play: "Play", restart: "Restart", fullscreen: "Full screen", sub: "The lesson as an animation. One colour per part.", ex: "Example", check: "True or false?", yes: "True", no: "False", tip: "Tip", warn: "Careful", end1: "Well done!", end2: "You went through the whole lesson", end3: "Now try the exercises and the quiz." },
};

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function html(text) {
  return String(text)
    .split(/(\$\$[^$]*\$\$|\$[^$]*\$)/)
    .map((part, i) => (i % 2 ? part.replace(/</g, "\\lt ").replace(/>/g, "\\gt ") : esc(part).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")))
    .join("");
}

function short(text, max = 230) {
  const s = String(text);
  if (s.length <= max) return s;
  let cut = -1;
  let dollars = 0;
  for (let i = 0; i < s.length && i < max; i += 1) {
    if (s[i] === "$") dollars += 1;
    if (dollars % 2 === 0 && (s[i] === "." || s[i] === "!" || s[i] === "?" || s[i] === "؟") && s[i + 1] === " ") cut = i + 1;
  }
  return cut > 60 ? s.slice(0, cut) : s;
}

const hold = (text) => Math.min(9, 3 + Math.round(String(text).length / 45));

function heading(title) {
  const words = title.split(" ");
  const n = words.length > 3 ? 2 : 1;
  return [html(words.slice(0, words.length - n).join(" ")), html(words.slice(words.length - n).join(" "))];
}

function card(b, k, t) {
  if (b.type === "def") return { cls: "card ink", body: `${b.title ? `<b>${html(b.title)}</b><br>` : ""}${html(short(b.text, 300))}`, len: b.text };
  if (b.type === "thm") return { cls: "card ok", body: `${b.title ? `<b>${html(b.title)}</b><br>` : ""}${html(short(b.text, 300))}`, len: b.text };
  if (b.type === "formula") return { cls: "card blue", body: b.items.slice(0, 3).map((x) => `<div style="font-size:30px;text-align:center">${html(x)}</div>`).join(""), len: b.items.join(" ") };
  if (b.type === "tip") return { cls: "card amber", body: `<b>${t.tip}</b> · ${html(short(b.text))}`, len: b.text };
  if (b.type === "warn") return { cls: "card bad", body: `<b>${t.warn}</b> · ${html(short(b.items[0]))}`, len: b.items[0] };
  if (b.type === "list" || b.type === "steps") return { cls: "list", items: b.items.slice(0, 4).map((x) => html(short(x, 150))), len: b.items.slice(0, 4).join(" ") };
  if (b.type === "p") return { cls: "card", body: html(short(b.text)), len: b.text };
  if (b.type === "table") return { cls: "table", head: b.head, rows: b.rows.slice(0, 5), len: b.rows.flat().join(" ") };
  return null;
}

function cardHtml(c, k) {
  if (c.cls === "list") return `<div style="display:flex;flex-direction:column;gap:12px;width:100%">${c.items.map((x, i) => `<div class="step" data-b="${k}" data-k="${i}" data-fx="left" style="font-size:24px"><span class="n">${i + 1}</span><span>${x}</span></div>`).join("")}</div>`;
  if (c.cls === "table") {
    const cell = (x, th) => `<${th ? "th" : "td"} style="padding:8px 14px;border-bottom:2px solid var(--line);text-align:start;${th ? "color:var(--ink)" : ""}">${html(x)}</${th ? "th" : "td"}>`;
    return `<div class="card" data-b="${k}" data-fx="pop" style="width:100%;padding:12px 18px;font-size:22px"><table style="border-collapse:collapse;width:100%"><tr>${c.head.map((x) => cell(x, true)).join("")}</tr>${c.rows.map((r) => `<tr>${r.map((x) => cell(x, false)).join("")}</tr>`).join("")}</table></div>`;
  }
  return `<div class="${c.cls}" data-b="${k}" data-fx="${k % 2 ? "right" : "left"}" style="width:100%;font-size:25px">${c.body}</div>`;
}

export function buildDeck(lang, lesson = {}) {
  const t = T[lang] || T.fr;
  const blocks = parseBody(lesson.body || "");
  const parts = [];
  for (const b of blocks) {
    if (b.type === "h") parts.push({ title: b.text, blocks: [] });
    else if (parts.length) parts[parts.length - 1].blocks.push(b);
  }
  const names = parts.map((p) => p.title);
  const sec = (i) => ({ color: palette(HUES[i % HUES.length]), dot: HUES[i % HUES.length], tag: { n: i, name: names[i - 1] } });
  const slides = [];
  const title = heading(lesson.title || "");

  slides.push({
    color: palette(HUES[0]),
    dot: HUES[0],
    beats: 1,
    hold: [5],
    decor: 0,
    html: `<div class="title-slide"><div class="brand" data-b="0"><i class="logo-mask"></i><b>Soki</b></div><div class="kick" data-b="0">${html(lesson.kick || "")}</div><h1 data-b="0" data-k="1">${title[0]} <b>${title[1]}</b></h1><div class="rule left" data-b="0" data-k="2" data-fx="rule"><i></i></div><p data-b="0" data-k="3">${t.sub}</p></div>`,
  });

  parts.forEach((p, idx) => {
    const i = idx + 1;
    const h = heading(p.title);
    const cards = p.blocks.map((b) => card(b, 0, t)).filter(Boolean);
    const pages = [];
    let page = [];
    let size = 0;
    for (const c of cards) {
      const w = c.cls === "list" ? 2 : c.cls === "table" ? 3 : String(c.len).length > 200 ? 2 : 1;
      if (page.length && size + w > 3) {
        pages.push(page);
        page = [];
        size = 0;
      }
      page.push(c);
      size += w;
      if (pages.length >= 2) break;
    }
    if (page.length && pages.length < 2) pages.push(page);
    pages.forEach((pg) => {
      slides.push({
        ...sec(i),
        decor: i % 3,
        beats: pg.length + 1,
        hold: [3, ...pg.map((c) => hold(c.len))],
        html: H2(h[0], h[1]) + `<div class="fill center"><div style="display:flex;flex-direction:column;gap:18px;width:960px">${pg.map((c, k) => cardHtml(c, k + 1)).join("")}</div></div>`,
      });
    });
    const ex = p.blocks.find((b) => b.type === "ex");
    if (ex) {
      const steps = ex.steps.slice(0, 4).map((s) => s.replace(/^> /, ""));
      slides.push({
        ...sec(i),
        decor: (i + 1) % 3,
        beats: steps.length + 1,
        hold: [hold(ex.q), ...steps.map(hold)],
        html: H2(t.ex, "", "") + `<div class="fill center"><div style="display:flex;flex-direction:column;gap:14px;width:960px"><div class="card ink" data-b="0" data-k="2" data-fx="pop" style="font-size:25px">${html(short(ex.q, 260))}</div>${steps.map((s, k) => `<div class="step" data-b="${k + 1}" data-fx="left" style="font-size:24px"><span class="n">${k + 1}</span><span>${html(short(s, 200))}</span></div>`).join("")}</div></div>`,
      });
    }
    const chk = p.blocks.find((b) => b.type === "check");
    if (chk) {
      slides.push({
        ...sec(i),
        decor: (i + 2) % 3,
        beats: 2,
        hold: [hold(chk.q) + 2, hold(chk.why)],
        html: H2(t.check, "", "") + `<div class="fill center"><div style="display:flex;flex-direction:column;gap:22px;width:900px"><div class="card" data-b="0" data-k="2" data-fx="pop" style="font-size:28px;text-align:center">${html(short(chk.q, 220))}</div><div class="card ${chk.answer ? "ok" : "bad"}" data-b="1" data-fx="pop" style="font-size:25px"><b>${chk.answer ? t.yes : t.no}</b>${chk.why ? ` · ${html(short(chk.why, 220))}` : ""}</div></div></div>`,
      });
    }
  });

  slides.push({
    color: palette(HUES[0]),
    dot: HUES[0],
    beats: 2,
    hold: [5, 6],
    decor: 1,
    html: `<div class="fill center" style="text-align:center"><div data-b="0" style="color:var(--ink);margin-bottom:8px"><i class="logo-mask" style="width:84px;height:84px"></i></div><div class="hd" data-b="0" style="margin-bottom:10px"><h2><b>${t.end1}</b></h2><div class="rule" data-b="0" data-fx="rule"><i></i></div></div><div class="big" data-b="0" data-k="2" style="font-size:44px;font-weight:700;color:var(--ink)">${t.end2}</div><div class="row" style="gap:14px;margin-top:34px;flex-wrap:wrap;max-width:900px;justify-content:center">${names
      .map((_, k) => `<span data-b="0" data-k="${k + 3}" data-fx="pop" style="display:grid;place-items:center;width:62px;height:62px;border-radius:50%;background:${HUES[(k + 1) % HUES.length]};color:#fff;font-weight:800;font-size:26px">${k + 1}</span>`)
      .join("")}</div><p data-b="1" style="margin-top:30px;color:var(--mute);font-size:26px">${t.end3}</p></div>`,
  });

  return { slides, labels: { intro: t.intro, end: t.end, region: t.region, start: t.start, prev: t.prev, next: t.next, play: t.play, restart: t.restart, fullscreen: t.fullscreen } };
}
