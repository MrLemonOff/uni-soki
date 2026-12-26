const WORDS = { times: "×", cdot: "·", le: "≤", leq: "≤", ge: "≥", geq: "≥", ne: "≠", to: "→", infty: "∞", pi: "π", mu: "μ", lambda: "λ", sigma: "σ", rho: "ρ", varepsilon: "ε", gamma: "γ", eta: "η", theta: "θ", varphi: "φ", alpha: "α", Delta: "Δ", delta: "δ", forall: "∀", exists: "∃", in: "∈", subset: "⊂", cup: "∪", cap: "∩", setminus: "\\", emptyset: "∅", wedge: "∧", vee: "∨", oplus: "⊕", Rightarrow: "⇒", Leftrightarrow: "⇔", equiv: "≡", mid: "|", pm: "±", sin: "sin", cos: "cos", tan: "tan", ln: "ln", log: "log", lim: "lim", dots: "...", mathbb: "", mathrm: "", text: "", quad: " ", approx: "≈", circ: "∘", mathcal: "", sim: "~", cdots: "..." };
const UP = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "-": "⁻", "+": "⁺", n: "ⁿ", x: "ˣ", k: "ᵏ" };
const LOW = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", n: "ₙ", "+": "₊", "-": "₋", k: "ₖ" };
const shift = (s, map) => ([...s].every((c) => map[c]) ? [...s].map((c) => map[c]).join("") : null);

function math(tex) {
  let s = tex.replace(/\{,\}/g, ",").replace(/\\[,;!: ]/g, " ").replace(/\\(?:left|right|big|Big)/g, "").replace(/\\pmod\{?([^{}\s]+)\}?/g, "(mod $1)").replace(/\\([%{}])/g, (_, c) => ({ "{": "⦃", "}": "⦄" })[c] ?? c);
  for (let i = 0; i < 6; i += 1)
    s = s
      .replace(/\\[td]?frac\s*(\d)(\d)/g, "$1/$2")
      .replace(/\\[td]?frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, a, b) => `${/^[\w,]+$/.test(a) ? a : `(${a})`}/${/^[\w,]+$/.test(b) ? b : `(${b})`}`)
      .replace(/\\sqrt\{([^{}]*)\}/g, (_, a) => (/^\w+$/.test(a) ? `√${a}` : `√(${a})`))
      .replace(/\\overline\{([^{}]*)\}/g, (_, a) => (/^\w$/.test(a) ? `non ${a}` : `non(${a})`))
      .replace(/\\(?:text|mathrm|mathbb|mathcal|vec)\{([^{}]*)\}/g, "$1");
  s = s.replace(/\\sqrt\s*(\w)/g, "√$1").replace(/\\([a-zA-Z]+)/g, (all, w) => (w in WORDS ? WORDS[w] : all));
  s = s.replace(/\^\{([^{}]*)\}|\^(\S)/g, (_, a, b) => shift(a ?? b, UP) ?? `^(${a ?? b})`).replace(/_\{([^{}]*)\}|_(\S)/g, (_, a, b) => shift(a ?? b, LOW) ?? ` ${a ?? b}`);
  return s.replace(/[{}]/g, "").replace(/⦃/g, "{").replace(/⦄/g, "}");
}

export function plain(text) {
  const out = String(text)
    .split("$")
    .map((part, i) => (i % 2 ? math(part) : part))
    .join("")
    .replace(/\s+/g, " ")
    .trim();
  return /\\[a-zA-Z]/.test(out) ? null : out;
}
