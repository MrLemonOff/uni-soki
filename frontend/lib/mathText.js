const STRUCT = "frac|dfrac|tfrac|sqrt|text|textbf|mathrm|mathbf|mathbb|operatorname|vec|bar|hat|overline|underline|overrightarrow|binom";
const NAMES = "Omega|omega|Delta|delta|alpha|beta|gamma|theta|lambda|mu|nu|pi|rho|sigma|tau|varphi|phi|varepsilon|epsilon|infty|cdot|times|leq|geq|neq|approx|rightarrow|Rightarrow|partial|nabla|quad|lim|ln|log|sin|cos|tan|exp";
const CONTROL = { "\f": "\\f", "\t": "\\t", "\r": "\\r", "\b": "\\b", "\v": "\\v", "\x07": "\\a" };

const UNICODE = {
  Omega: "Ω", omega: "ω", Delta: "Δ", delta: "δ", alpha: "α", beta: "β", gamma: "γ", theta: "θ", lambda: "λ", mu: "μ", nu: "ν", pi: "π", rho: "ρ", sigma: "σ", tau: "τ", varphi: "φ", phi: "φ", varepsilon: "ε", epsilon: "ε",
  infty: "∞", cdot: "·", times: "×", div: "÷", pm: "±", leq: "≤", le: "≤", geq: "≥", ge: "≥", neq: "≠", approx: "≈", rightarrow: "→", to: "→", Rightarrow: "⇒", partial: "∂", nabla: "∇", circ: "°", degree: "°",
};

export function repairLatex(latex) {
  let s = String(latex ?? "")
    .replace(/[\f\t\r\b\v\x07](?=[A-Za-z])/g, (c) => CONTROL[c])
    .replace(/\$+/g, " ")
    .replace(/\\[\[\]()]/g, " ")
    .replace(/\\{2,}(?=[A-Za-z])/g, "\\")
    .replace(new RegExp(`\\\\ +(?=(?:${STRUCT}|${NAMES})\\b)`, "g"), "\\")
    .replace(new RegExp(`(?<![A-Za-z\\\\])(${STRUCT})(?=\\s*\\{)`, "g"), "\\$1")
    .replace(/(?<![\\])left(?=\s*[([|.]|\\\{)/g, "\\left")
    .replace(/(?<![\\])right(?=\s*[)\]|.}]|\\\})/g, "\\right")
    .replace(new RegExp(`(?<![A-Za-z\\\\])(${NAMES})(?![A-Za-z])`, "g"), "\\$1")
    .replace(/µ/g, "\\mu ")
    .replace(/\\\\/g, " \\quad ")
    .replace(/\\(?:left|right)\s*([.])/g, "")
    .replace(/\\(?:displaystyle|textstyle|limits|nolimits)\b/g, "")
    .replace(/[぀-ヿ㐀-鿿]+/g, "")
    .trim();
  let depth = 0;
  let out = "";
  for (const ch of s) {
    if (ch === "{") depth += 1;
    if (ch === "}") {
      if (!depth) continue;
      depth -= 1;
    }
    out += ch;
  }
  return out + "}".repeat(depth);
}

export function plainMath(text) {
  let s = String(text ?? "");
  if (!/[\\{}]|(?:frac|sqrt|left|right)\b/.test(s)) return s;
  s = repairLatex(s)
    .replace(/\\(?:left|right)\s*/g, "")
    .replace(/\\(?:d|t)?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, "($1)/($2)")
    .replace(/\\sqrt\s*\{([^{}]*)\}/g, "√($1)")
    .replace(/\\(?:text|textbf|mathrm|mathbf|operatorname)\s*\{([^{}]*)\}/g, "$1")
    .replace(/\\([A-Za-z]+)/g, (m, name) => UNICODE[name] ?? "")
    .replace(/[{}]/g, "")
    .replace(/\s+/g, " ");
  return s.trim();
}

const REL = /^(=|<|>|≤|≥|≈|≠|→|⇒)$/;
const ARITH = /^(\+|-|−|\*|\/|×|·)$/;
const SHORT = /^[([]?[-−]?(?:\p{L}\d*|\d+(?:[.,]\d+)?\p{L}?|\p{L}'?\([\p{L}\d,]*\))[)\]]?[.,;:]?$/u;
const STRONG = new RegExp(`\\\\[A-Za-z]|[A-Za-z0-9)\\]}][_^][A-Za-z0-9{(\\\\-]|(?:${STRUCT}|left|right)[{(\\[]|[{}]`);
const END_PUNCT = /[.,;:!?،؛]+$/;

function classify(token) {
  if (REL.test(token)) return "R";
  if (ARITH.test(token)) return "A";
  if (STRONG.test(token)) return "S";
  if (SHORT.test(token)) return "W";
  return "X";
}

function proseParts(chunk) {
  const prepared = chunk.replace(/\\ +(?=[µμ])/g, " ").replace(new RegExp(`\\\\ +(?=(?:${STRUCT}|${NAMES})\\b)`, "g"), "\\");
  const tokens = [...prepared.matchAll(/\S+/g)].map((m) => ({ text: m[0], start: m.index, end: m.index + m[0].length, kind: classify(m[0]) }));
  const parts = [];
  let cursor = 0;
  let i = 0;
  while (i < tokens.length) {
    if (tokens[i].kind === "X") {
      i += 1;
      continue;
    }
    let j = i;
    while (j < tokens.length && tokens[j].kind !== "X") j += 1;
    let a = i;
    let b = j - 1;
    while (a <= b && !["S", "R"].includes(tokens[a].kind) && !(tokens[a + 1] && ["S", "R"].includes(tokens[a + 1].kind)) && tokens[a].kind !== "W") a += 1;
    while (b >= a && tokens[b].kind === "A") b -= 1;
    const run = tokens.slice(a, b + 1);
    const hasStrong = run.some((t) => t.kind === "S");
    const hasRel = run.some((t) => t.kind === "R");
    if (run.length && (hasStrong || (hasRel && run.length >= 3))) {
      let end = tokens[b].end;
      let text = prepared.slice(tokens[a].start, end);
      const trail = END_PUNCT.exec(text)?.[0] ?? "";
      if (trail) {
        text = text.slice(0, -trail.length);
        end -= trail.length;
      }
      const real = /\\[A-Za-z]|[_^]|(?:frac|sqrt|left|right)\{?/.test(text);
      if (text.length >= 10 || (real && (hasRel || text.length >= 8))) {
        if (tokens[a].start > cursor) parts.push({ kind: "text", value: prepared.slice(cursor, tokens[a].start) });
        parts.push({ kind: "math", value: repairLatex(text) });
        cursor = end;
      }
    }
    i = j;
  }
  if (cursor < prepared.length) parts.push({ kind: "text", value: prepared.slice(cursor) });
  return parts;
}

const EXPLICIT = /\$\$([^$]+)\$\$|\$([^$\n]+)\$|\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]/g;

export function splitMath(text) {
  const raw = String(text ?? "").replace(/[\f\t\r\b\v\x07](?=[A-Za-z])/g, (c) => CONTROL[c]);
  const parts = [];
  let last = 0;
  for (const m of raw.matchAll(EXPLICIT)) {
    if (m.index > last) parts.push(...proseParts(raw.slice(last, m.index)));
    const inner = repairLatex(m[1] ?? m[2] ?? m[3] ?? m[4]);
    const small = inner.length < 8 && !/[=\\^]/.test(inner);
    parts.push(small ? { kind: "text", value: plainMath(inner) } : { kind: "math", value: inner });
    last = m.index + m[0].length;
  }
  if (last < raw.length) parts.push(...proseParts(raw.slice(last)));
  const out = [];
  for (const p of parts) {
    const value = p.kind === "text" ? plainMath(p.value).replace(/\s+/g, " ").trim() : p.value.trim();
    if (!value || (p.kind === "text" && !/[\p{L}\p{N}]/u.test(value))) continue;
    if (p.kind === "text" && out.at(-1)?.kind === "text") out.at(-1).value += ` ${value}`;
    else out.push({ kind: p.kind, value });
  }
  return out;
}
