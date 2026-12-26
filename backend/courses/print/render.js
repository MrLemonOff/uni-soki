import { esc, inline, parseBody, groupSections, splitQuestion } from "./markup.js";
import { LABELS, LETTERS } from "./labels.js";

const ASSET = "/brand";

const SPARK = `<svg class="spark" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3 L23 15" /><path d="M33 8 L26 18" /><path d="M37 22 L26 23" /></svg>`;
const WAVE = `<svg class="wave" viewBox="0 0 210 14" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H210 V6 C190 14 170 14 150 8 C125 1 105 1 80 8 C55 15 30 14 0 6 Z" /></svg>`;
const TICK = `<svg class="tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 L10 17.5 L19 7" /></svg>`;

const box = (cls = "") => `<i class="box ${cls}"></i>`;
const mascot = (cls = "", bold = false) => `<img class="mascot ${cls}" src="${ASSET}/soki-mascot${bold ? "-bold" : ""}.png" alt="" />`;

function tagged(cls, label, body, icon = "") {
  return `<aside class="card ${cls}"><span class="tag">${icon}${esc(label)}</span><div class="card-body">${body}</div></aside>`;
}

function renderBlock(b, L, ctx) {
  switch (b.type) {
    case "p":
      return `<p>${inline(b.text)}</p>`;
    case "list":
      return `<ul class="bul">${b.items.map((i) => `<li>${inline(i)}</li>`).join("")}</ul>`;
    case "steps":
      return `<ol class="num-list">${b.items.map((i, n) => `<li><span class="dot">${n + 1}</span><div>${inline(i)}</div></li>`).join("")}</ol>`;
    case "formula":
      return `<div class="formula">${b.items.map((i) => `<div>${inline(i, true)}</div>`).join("")}</div>`;
    case "def":
      return tagged("def", L.definition, `${b.title ? `<h4>${inline(b.title)}</h4>` : ""}<p>${inline(b.text)}</p>`);
    case "thm":
      return tagged("thm", L.theorem, `${b.title ? `<h4>${inline(b.title)}</h4>` : ""}<p>${inline(b.text)}</p>`);
    case "tip":
      return `<aside class="card tip"><span class="tag">${L.tip}</span><div class="card-body">${mascot("tip-cat", true)}<p>${inline(b.text)}</p></div></aside>`;
    case "warn":
      return tagged("warn", L.warn, b.items.map((i) => `<p>${inline(i)}</p>`).join(""));
    case "ex": {
      ctx.ex += 1;
      const steps = b.steps
        .map((s) => (s.startsWith("> ") ? `<li class="fx"><div>${inline(s.slice(2), true)}</div></li>` : `<li><span class="dot">${(ctx.stepN = (ctx.stepN || 0) + 1)}</span><div>${inline(s)}</div></li>`))
        .join("");
      ctx.stepN = 0;
      return `<aside class="card ex"><span class="tag">${L.example} ${ctx.ex}</span><div class="card-body"><p class="ex-q">${inline(b.q)}</p><ol class="ex-steps">${steps}</ol></div></aside>`;
    }
    case "check": {
      ctx.checks.push(b);
      const n = ctx.checks.length;
      return `<aside class="card tf"><span class="tag">${L.trueFalse}</span><div class="card-body"><p><span class="tf-n">${n}</span>${inline(b.q)}</p><div class="tf-opts"><span>${box()}${L.yes}</span><span>${box()}${L.no}</span></div></div></aside>`;
    }
    case "code":
      return `<pre class="code" dir="ltr">${esc(b.code)}</pre>`;
    case "table":
      return tableHtml(b);
    default:
      return "";
  }
}

function renderSection(sec, index, L, ctx) {
  const inner = sec.blocks.map((b) => renderBlock(b, L, ctx)).join("");
  return `<section class="sec"><header class="sec-h"><span class="num">${index + 1}</span><h2>${inline(sec.title)}</h2><span class="done">${box()}${L.done}</span></header>${inner}</section>`;
}

function partBanner(n, title, sub, L) {
  return `<header class="part-banner"><span class="part-num">${n}</span><div class="part-txt"><small>${esc(sub)}</small><h1>${esc(title)}</h1></div>${mascot("banner-cat")}</header>`;
}

function sheetHead(meta, title, kind, fields, L) {
  return `<header class="sheet-head"><div class="sh-top"><div class="sh-txt"><span class="chip">${esc(meta.subject)}</span><span class="chip alt">${esc(meta.level)}</span><h1>${esc(title)}</h1><p>${esc(kind)}</p></div>${mascot("sh-cat")}</div><div class="fields">${fields.map((f) => `<span><b>${esc(f)}</b><i></i></span>`).join("")}</div></header>`;
}

export function lessonPart(lesson, meta, L, ctx, opts) {
  const sections = groupSections(parseBody(lesson.body));
  const html = sections.map((s, i) => renderSection(s, i, L, ctx)).join("");
  return { sections, html };
}

function checkAnswers(ctx, L) {
  if (!ctx.checks.length) return "";
  const rows = ctx.checks
    .map(
      (c, i) =>
        `<li><span class="tf-n">${i + 1}</span><div><p>${inline(c.q)}</p><p class="verdict ${c.answer ? "ok" : "ko"}"><b>${c.answer ? L.yes : L.no}</b>${c.why ? ` - ${inline(c.why)}` : ""}</p></div></li>`,
    )
    .join("");
  return `<section class="key"><h3>${L.answers}</h3><ol class="key-list">${rows}</ol></section>`;
}

function exercisesPart(items, L, opts, withSolutions) {
  const cards = items
    .map((e, i) => {
      const { lead, items: subs } = splitQuestion(e.q);
      const rich = /(^|\n)(:code|[a-z]\)\s|A\.\s)/.test(e.q);
      const figure = e.img ? `<figure class="exo-fig"><img src="${esc(e.img)}" alt="" style="max-width:100%;max-height:70mm" /></figure>` : "";
      const body = rich ? solutionHtml(e.q) : `${lead ? `<p>${inline(lead)}</p>` : ""}${subs.length ? `<ol class="subs">${subs.map((s) => `<li>${inline(s)}</li>`).join("")}</ol>` : ""}`;
      const space = withSolutions ? "" : `<div class="work" style="height:${opts.space}mm"><span>${L.yourAnswer}</span></div>`;
      const sol = withSolutions ? `<div class="sol"><span class="tag">${L.solution}</span><div class="sol-body">${solutionHtml(e.solution)}</div></div>` : "";
      const evalRow = `<div class="eval">${L.selfEval.map((s) => `<span>${box("round")}${esc(s)}</span>`).join("")}</div>`;
      return `<article class="exo"><header><span class="exo-n">${i + 1}</span><h3>${inline(e.title || `${L.exercise} ${i + 1}`)}</h3></header><div class="exo-q">${body}${figure}</div>${space}${sol}${evalRow}</article>`;
    })
    .join("");
  return cards;
}

function tableHtml(b) {
  return `<figure class="ltable">${b.caption ? `<figcaption>${inline(b.caption)}</figcaption>` : ""}<table><thead><tr>${b.head.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${b.rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></figure>`;
}

const lineHtml = (l) => (l.startsWith("> ") ? `<div class="formula">${inline(l.slice(2), true)}</div>` : `<p>${inline(l)}</p>`);

function solutionHtml(text) {
  const out = [];
  const lines = String(text).split("\n");
  for (let n = 0; n < lines.length; n += 1) {
    const l = lines[n].trim();
    if (!l) continue;
    if (l === ":table" || l.startsWith(":table ")) {
      const chunk = [l];
      n += 1;
      while (n < lines.length && lines[n].trim() !== ":end") {
        chunk.push(lines[n]);
        n += 1;
      }
      chunk.push(":end");
      out.push(parseBody(chunk.join("\n")).map((b) => (b.type === "table" ? tableHtml(b) : "")).join(""));
    } else if (l === ":code" || l.startsWith(":code ")) {
      const chunk = [];
      n += 1;
      while (n < lines.length && lines[n].trim() !== ":end") {
        chunk.push(lines[n]);
        n += 1;
      }
      out.push(`<pre class="code" dir="ltr">${esc(chunk.join("\n"))}</pre>`);
    } else out.push(lineHtml(l));
  }
  return out.join("");
}

function solutionsPart(items, L) {
  return items
    .map(
      (e, i) =>
        `<article class="exo solo"><header><span class="exo-n">${i + 1}</span><h3>${inline(e.title || `${L.exercise} ${i + 1}`)}</h3></header><div class="sol"><span class="tag">${L.solution}</span><div class="sol-body">${solutionHtml(e.solution)}</div></div></article>`,
    )
    .join("");
}

function quizPart(items, L, lang) {
  const letters = LETTERS[lang];
  return items
    .map((q, i) => {
      const ch = q.choices.map((c, k) => `<li><span class="bub">${letters[k]}</span><div>${inline(c)}</div></li>`).join("");
      return `<article class="qcm"><header><span class="qn">${i + 1}</span><div class="q-t">${inline(q.q)}</div></header><ul class="choices">${ch}</ul></article>`;
    })
    .join("");
}

function answerSheet(items, L, lang) {
  const letters = LETTERS[lang];
  const rows = items
    .map((q, i) => `<div class="omr-row"><span class="qn sm">${i + 1}</span>${q.choices.map((_, k) => `<span class="bub">${letters[k]}</span>`).join("")}</div>`)
    .join("");
  return `<section class="sheet"><h3>${L.answerSheet}</h3><p class="hint">${L.answerSheetHint}</p><div class="omr">${rows}</div><div class="scorebox"><span>${L.score}</span><b>&nbsp;/ ${items.length}</b></div></section>`;
}

function quizKey(items, L, lang) {
  const letters = LETTERS[lang];
  const rows = items
    .map(
      (q, i) =>
        `<li><span class="qn sm">${i + 1}</span><div><p><span class="bub on">${letters[q.answer]}</span><span class="ans">${inline(q.choices[q.answer])}</span></p>${q.why ? `<p class="why"><b>${L.why}.</b> ${inline(q.why)}</p>` : ""}</div></li>`,
    )
    .join("");
  return `<section class="key"><h3>${L.key}</h3><ol class="key-list">${rows}</ol></section>`;
}

function cover(meta, title, sections, partsInfo, L) {
  const parts = partsInfo.length
    ? `<h3>${L.partsTitle}</h3><ul class="parts">${partsInfo.map((p, i) => `<li><span class="pn">${i + 1}</span><div><b>${esc(p.name)}</b><small>${esc(p.count)}</small></div>${box("big")}</li>`).join("")}</ul>`
    : "";
  const toc = sections.length
    ? `<h3>${L.program}</h3><p class="hint">${L.programHint}</p><ol class="toc">${sections.map((s, i) => `<li>${box()}<span class="num sm">${i + 1}</span><span>${inline(s.title)}</span></li>`).join("")}</ol>`
    : "";
  return `<section class="cover"><div class="cover-top"><div class="brand"><b>Soki</b><span>${esc(meta.subject)}</span></div><div class="cover-main"><div class="cover-txt"><span class="chip">${esc(meta.level)}</span>${meta.chapter ? `<small>${L.chapter} ${meta.chapter}</small>` : ""}<h1>${esc(title)}</h1></div><div class="cover-art">${mascot("cover-cat")}${SPARK}</div></div>${WAVE}</div><div class="cover-body">${parts}${toc}</div><footer class="cover-foot"><span>${L.poweredBy}</span></footer></section>`;
}

export function buildDocument(data, meta, opts) {
  const lang = opts.lang;
  const L = LABELS[lang];
  const title = data.title;
  const m = { subject: meta.subject, level: meta.level, chapter: meta.chapter };
  const ctx = { ex: 0, checks: [], stepN: 0 };
  const wantsKey = opts.corrections !== "none";
  const inlineSolutions = opts.corrections === "inline";
  const exercises = data.exercises || [];
  const quiz = data.quiz || [];
  const out = [];
  const mode = opts.mode;
  const parts = [];
  let lessonHtml = "";
  let sections = [];

  if (mode === "lesson" || mode === "all") {
    const les = lessonPart(data, m, L, ctx, opts);
    sections = les.sections;
    lessonHtml = les.html;
  }
  if (mode === "all") {
    parts.push({ name: L.parts.lesson, count: `${sections.length} ${L.sectionsCount}` });
    parts.push({ name: L.parts.exercises, count: `${exercises.length} ${L.exercisesCount}` });
    parts.push({ name: L.parts.quiz, count: `${quiz.length} ${L.questionsCount}` });
  }

  if (mode === "lesson" || mode === "all") out.push(cover(m, title, sections, parts, L));

  let n = 0;
  if (mode === "lesson" || mode === "all") {
    n += 1;
    out.push(`<main class="body part">${mode === "all" ? partBanner(n, L.parts.lesson, title, L) : ""}${lessonHtml}</main>`);
  }
  if (mode === "exercises" || mode === "all") {
    n += 1;
    const head = mode === "all" ? partBanner(n, L.parts.exercises, `${exercises.length} ${L.exercisesCount}`, L) : sheetHead(m, title, `${L.exercises} - ${exercises.length} ${L.exercisesCount}`, [L.name, L.date], L);
    out.push(`<main class="body part break">${head}${exercisesPart(exercises, L, opts, inlineSolutions)}</main>`);
  }
  if (mode === "quiz" || mode === "all") {
    n += 1;
    const head = mode === "all" ? partBanner(n, L.parts.quiz, `${quiz.length} ${L.questionsCount}`, L) : sheetHead(m, title, `${L.quiz} - ${quiz.length} ${L.questionsCount}`, [L.name, L.date, `${L.duration} (${L.minutes})`, L.score], L);
    out.push(`<main class="body part break">${head}<div class="qcm-list">${quizPart(quiz, L, lang)}</div>${answerSheet(quiz, L, lang)}</main>`);
  }

  if (wantsKey) {
    const keyBits = [];
    if ((mode === "exercises" || mode === "all") && !inlineSolutions && exercises.length) keyBits.push(`<section class="key"><h3>${L.solutions}</h3><div class="sol-list">${solutionsPart(exercises, L)}</div></section>`);
    if (mode === "quiz" || mode === "all") keyBits.push(quizKey(quiz, L, lang));
    if (mode === "lesson" || mode === "all") keyBits.push(checkAnswers(ctx, L));
    const joined = keyBits.filter(Boolean).join("");
    if (joined) out.push(`<main class="body part break corr"><header class="part-banner flat"><span class="part-num">${TICK}</span><div class="part-txt"><small>${esc(title)}</small><h1>${L.corrections}</h1></div>${mascot("banner-cat")}</header>${joined}</main>`);
  }

  return { html: out.join("\n"), title, L, lang };
}

export { TICK };
