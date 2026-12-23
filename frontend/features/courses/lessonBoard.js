import { parseBody } from "./parts";

const SUP = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻", "−": "⁻", n: "ⁿ", x: "ˣ", "(": "⁽", ")": "⁾" };
const SUB = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋", n: "ₙ", x: "ₓ", a: "ₐ", e: "ₑ", i: "ᵢ", k: "ₖ" };

const SYMBOLS = [
  ["\\iff", "⇔"],
  ["\\mapsto", "↦"],
  ["\\setminus", "∖"],
  ["\\Longleftrightarrow", "⇔"],
  ["\\Leftrightarrow", "⇔"],
  ["\\Rightarrow", "⇒"],
  ["\\Longrightarrow", "⇒"],
  ["\\rightarrow", "→"],
  ["\\longrightarrow", "→"],
  ["\\to", "→"],
  ["\\infty", "∞"],
  ["\\neq", "≠"],
  ["\\leqslant", "≤"],
  ["\\geqslant", "≥"],
  ["\\leq", "≤"],
  ["\\geq", "≥"],
  ["\\le", "≤"],
  ["\\ge", "≥"],
  ["\\in", "∈"],
  ["\\notin", "∉"],
  ["\\subset", "⊂"],
  ["\\cap", "∩"],
  ["\\cup", "∪"],
  ["\\times", "×"],
  ["\\cdot", "·"],
  ["\\circ", "∘"],
  ["\\pm", "±"],
  ["\\forall", "∀"],
  ["\\exists", "∃"],
  ["\\emptyset", "∅"],
  ["\\varepsilon", "ε"],
  ["\\epsilon", "ε"],
  ["\\alpha", "α"],
  ["\\beta", "β"],
  ["\\gamma", "γ"],
  ["\\delta", "δ"],
  ["\\lambda", "λ"],
  ["\\theta", "θ"],
  ["\\pi", "π"],
  ["\\Delta", "Δ"],
  ["\\ldots", "…"],
  ["\\dots", "…"],
  ["\\cdots", "…"],
  ["\\{", "{"],
  ["\\}", "}"],
  ["\\mid", "|"],
  ["\\quad", " "],
  ["\\qquad", " "],
  ["\\displaystyle", ""],
  ["\\left", ""],
  ["\\right", ""],
  ["\\,", " "],
  ["\\;", " "],
  ["\\!", ""],
  ["\\ ", " "],
];

const simple = (s) => /^[\w.,−-]+$/.test(s.trim());

function texToText(src) {
  let s = src.replace(/\\begin\{[a-z]*\}|\\end\{[a-z]*\}/g, "").replace(/\\\\/g, "\n").replace(/&/g, " ");
  for (const [k, v] of SYMBOLS) s = s.split(k).join(v);
  s = s.replace(/\\mathbb\{?([RNZQC])\}?/g, (_, c) => ({ R: "ℝ", N: "ℕ", Z: "ℤ", Q: "ℚ", C: "ℂ" })[c]);
  s = s.replace(/\\(?:text|mathrm|operatorname)\{([^{}]*)\}/g, "$1");
  for (let i = 0; i < 4; i += 1) {
    s = s.replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, a, b) => `${simple(a) ? a : `(${a})`}/${simple(b) ? b : `(${b})`}`);
    s = s.replace(/\\sqrt\[([^\]]*)\]\{([^{}]*)\}/g, (_, n, a) => `${[...n].map((c) => SUP[c] ?? c).join("")}√${simple(a) ? a : `(${a})`}`);
    s = s.replace(/\\sqrt\{([^{}]*)\}/g, (_, a) => `√${simple(a) ? a : `(${a})`}`);
  }
  s = s.replace(/\\lim_\{([^{}]*)\}/g, "lim($1)");
  s = s.replace(/\\lim\b/g, "lim");
  s = s.replace(/\^\{([^{}]*)\}|\^(\w|[+-])/g, (_, a, b) => {
    const v = a ?? b;
    return [...v].every((c) => SUP[c]) ? [...v].map((c) => SUP[c]).join("") : `^(${v})`;
  });
  s = s.replace(/_\{([^{}]*)\}|_(\w)/g, (_, a, b) => {
    const v = a ?? b;
    return [...v].every((c) => SUB[c]) ? [...v].map((c) => SUB[c]).join("") : `_${v}`;
  });
  s = s.replace(/\\([a-zA-Z]+)/g, "$1");
  s = s.replace(/[{}]/g, "");
  return s.replace(/\s+/g, " ").trim();
}

export function plain(text) {
  return String(text ?? "")
    .replace(/\$\$([^$]+)\$\$|\$([^$]+)\$/g, (_, a, b) => texToText(a ?? b))
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\^\{([^}]*)\}/g, (_, v) => ([...v].every((c) => SUP[c]) ? [...v].map((c) => SUP[c]).join("") : `^(${v})`))
    .replace(/_\{([^}]*)\}/g, (_, v) => ([...v].every((c) => SUB[c]) ? [...v].map((c) => SUB[c]).join("") : `_${v}`));
}

function wrap(text, limit) {
  const out = [];
  for (const para of String(text).split("\n")) {
    let line = "";
    for (const w of para.split(" ")) {
      if (line && (line + " " + w).length > limit) {
        out.push(line);
        line = w;
      } else line = line ? `${line} ${w}` : w;
    }
    out.push(line);
  }
  return out;
}

const PALETTE = [
  { head: "#c4b24a", body: "#fffdf0" },
  { head: "#3a9fb0", body: "#e9f7f9" },
  { head: "#c25b82", body: "#fdeef3" },
  { head: "#6f9b55", body: "#eff6ea" },
  { head: "#c98f3c", body: "#fff4e2" },
  { head: "#4b86b8", body: "#eaf3fb" },
];

const TONES = {
  def: "#4b86b8",
  thm: "#6f9b55",
  tip: "#c98f3c",
  warn: "#d9534f",
  ex: "#7e6bc4",
  check: "#8a8f98",
  code: "#6b7280",
};

const COLW = 600;
const GAP = 44;
const PAD = 18;
const INK = "#1e1e1e";
const FS = 18;

export async function lessonElements({ title, body, lang, labels }) {
  const rtl = lang === "ar";
  const family = 2;
  const align = rtl ? "right" : "left";
  const blocks = parseBody(body);
  const lh = (fs) => Math.round(fs * 1.3);
  const cap = (fs, w) => Math.max(10, Math.floor(w / (fs * 0.53)));
  const colX = (c) => (rtl ? 2 - c : c) * (COLW + GAP);
  const total = COLW * 3 + GAP * 2;

  const sections = [];
  for (const b of blocks) {
    if (b.type === "h") sections.push({ title: b.text, blocks: [] });
    else if (sections.length) sections[sections.length - 1].blocks.push(b);
    else sections.push({ title: null, blocks: [b] });
  }

  const text = (els, x, y, w, str, fs, color, al = align) => {
    const lines = wrap(str, cap(fs, w - 10));
    const h = lines.length * lh(fs) + 12;
    els.push({ type: "rectangle", x, y, width: w, height: h, backgroundColor: "transparent", strokeColor: "transparent", roughness: 0, label: { text: lines.join("\n"), fontSize: fs, fontFamily: family, strokeColor: color, textAlign: al, verticalAlign: "middle" } });
    return h;
  };

  const panel = (els, x, y, w, color, head, bodyStr, bodyAlign = align, bodyFs = 17) => {
    const hl = wrap(head, cap(16, w - 24));
    const hh = hl.length * lh(16) + 14;
    const bl = wrap(bodyStr, cap(bodyFs, w - 32));
    const bh = bl.length * lh(bodyFs) + 22;
    els.push({ type: "rectangle", x, y: y + hh - 6, width: w, height: bh + 6, backgroundColor: "#ffffff", strokeColor: color, strokeWidth: 1, roughness: 0, roundness: { type: 3 }, label: { text: bl.join("\n"), fontSize: bodyFs, fontFamily: family, strokeColor: INK, textAlign: bodyAlign, verticalAlign: "middle" } });
    els.push({ type: "rectangle", x, y, width: w, height: hh, backgroundColor: color, strokeColor: color, strokeWidth: 1, roughness: 0, roundness: { type: 3 }, label: { text: hl.join("\n"), fontSize: 16, fontFamily: family, strokeColor: "#ffffff", textAlign: align, verticalAlign: "middle" } });
    return hh + bh - 6;
  };

  const card = (sec, n) => {
    const pal = PALETTE[(n - 1) % PALETTE.length];
    const els = [];
    const inner = COLW - PAD * 2;
    const headStr = sec.title ? `${n}. ${plain(sec.title)}` : plain(title);
    const hl = wrap(headStr, cap(22, COLW - 40));
    const hh = hl.length * lh(22) + 24;
    const bg = { type: "rectangle", x: 0, y: 0, width: COLW, height: 0, backgroundColor: pal.body, strokeColor: pal.head, strokeWidth: 2, roughness: 0, roundness: { type: 3 } };
    els.push(bg);
    els.push({ type: "rectangle", x: 0, y: 0, width: COLW, height: hh, backgroundColor: pal.head, strokeColor: pal.head, strokeWidth: 2, roughness: 0, roundness: { type: 3 }, label: { text: hl.join("\n"), fontSize: 22, fontFamily: family, strokeColor: "#ffffff", textAlign: align, verticalAlign: "middle" } });
    let y = hh + 12;
    const x = PAD;
    for (const b of sec.blocks) {
      if (b.type === "p") y += text(els, x, y, inner, plain(b.text), FS, INK) + 6;
      else if (b.type === "list") y += text(els, x, y, inner, b.items.map((i) => `- ${plain(i)}`).join("\n"), FS, INK) + 6;
      else if (b.type === "steps") y += text(els, x, y, inner, b.items.map((i, k) => `${k + 1}. ${plain(i)}`).join("\n"), FS, INK) + 6;
      else if (b.type === "formula") y += text(els, x, y, inner, b.items.map((i) => plain(i)).join("\n"), 20, "#1f2937", "center") + 6;
      else if (b.type === "def" || b.type === "thm") y += panel(els, x, y, inner, TONES[b.type], `${labels[b.type]}${b.title ? ` : ${plain(b.title)}` : ""}`, plain(b.text)) + 12;
      else if (b.type === "tip") y += panel(els, x, y, inner, TONES.tip, labels.tip, plain(b.text)) + 12;
      else if (b.type === "warn") y += panel(els, x, y, inner, TONES.warn, labels.warn, b.items.map((i) => `- ${plain(i)}`).join("\n")) + 12;
      else if (b.type === "ex") {
        const steps = b.steps.map((s, k) => (s.startsWith("> ") ? `    ${plain(s.slice(2))}` : `${k + 1}. ${plain(s)}`)).join("\n");
        y += panel(els, x, y, inner, TONES.ex, labels.example, `${plain(b.q)}${steps ? `\n${steps}` : ""}`) + 12;
      } else if (b.type === "check") y += panel(els, x, y, inner, TONES.check, labels.checkTitle, `${plain(b.q)}\n=> ${b.answer ? labels.checkTrue : labels.checkFalse}${b.why ? ` : ${plain(b.why)}` : ""}`) + 12;
      else if (b.type === "code") y += panel(els, x, y, inner, TONES.code, "Code", b.code, "left", 16) + 12;
      else if (b.type === "table") y += panel(els, x, y, inner, TONES.code, plain(b.caption || ""), [b.head, ...b.rows].map((r) => r.map((c) => plain(c)).join("  |  ")).join("\n"), "left", 16) + 12;
    }
    bg.height = y + 8;
    return { els, h: bg.height };
  };

  const bannerLines = wrap(plain(title), cap(56, total - 120));
  const bannerH = bannerLines.length * lh(56) + 60;
  const sk = [{ type: "rectangle", x: 0, y: 0, width: total, height: bannerH, backgroundColor: "#eef6fb", strokeColor: "#a5c8e1", strokeWidth: 3, roughness: 0, roundness: { type: 3 }, label: { text: bannerLines.join("\n"), fontSize: 56, fontFamily: family, strokeColor: "#5b9bd0", textAlign: "center", verticalAlign: "middle" } }];

  const heights = [bannerH + 40, bannerH + 40, bannerH + 40];
  let n = 0;
  for (const sec of sections) {
    if (sec.title) n += 1;
    const { els, h } = card(sec, Math.max(n, 1));
    let col = 0;
    for (let c = 1; c < 3; c += 1) if (heights[c] < heights[col]) col = c;
    const dx = colX(col);
    const dy = heights[col];
    for (const e of els) sk.push({ ...e, x: e.x + dx, y: e.y + dy });
    heights[col] += h + 34;
  }

  const { convertToExcalidrawElements } = await import("@excalidraw/excalidraw");
  return convertToExcalidrawElements(sk);
}
