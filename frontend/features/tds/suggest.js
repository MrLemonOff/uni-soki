import { k } from "./mathKeys";

const flat = (list) =>
  (Array.isArray(list) ? list : list ? [list] : [])
    .map((b) => {
      if (typeof b === "string") return b;
      if (b && typeof b === "object") return Object.values(b).map((v) => (typeof v === "string" ? v : Array.isArray(v) ? flat(v) : "")).join(" ");
      return "";
    })
    .join(" ");

export function contextOf(ex, it, items) {
  const before = [];
  for (const x of items) {
    if (x === it) break;
    if (!x.n) before.push(x.part ?? "", flat(x.intro));
  }
  return { q: flat(it?.q), ctx: [ex?.title ?? "", flat(ex?.intro), before.slice(-3).join(" ")].join(" ") };
}

const RULES = [
  { re: /\bsuites?\b|u_\{?n|u_n|récurrence|arithm[ée]tique|g[ée]om[ée]trique/i, keys: () => [k("u_n", "u_{n}"), k("u_{n+1}", "u_{n+1}"), k("v_n", "v_{n}"), k("q^n", "q^{n}"), k("\\sum", "\\sum_{k=#?}^{#?}"), k("\\lim\\limits_{n\\to+\\infty}", "\\lim_{n\\to+\\infty}"), k("n+1"), k("\\forall"), k("\\Rightarrow"), k("S_n", "S_{n}")] },
  { re: /limite|\\lim|asymptote|branche infinie|tend vers/i, keys: () => [k("\\lim\\limits_{x\\to a}", "\\lim_{x\\to #?}"), k("\\lim\\limits_{+\\infty}", "\\lim_{x\\to+\\infty}"), k("\\lim\\limits_{-\\infty}", "\\lim_{x\\to-\\infty}"), k("\\lim\\limits_{0^+}", "\\lim_{x\\to0^{+}}"), k("+\\infty"), k("-\\infty"), k("\\frac{a}{b}", "\\frac{#0}{#?}"), k("\\to")] },
  { re: /\bln\b|\\ln|logarithme|exponentielle|\\exp|e\^/i, keys: () => [k("\\ln", "\\ln(#0)"), k("e^{x}", "e^{#0}"), k("\\exp", "\\exp(#0)"), k("\\ln x", "\\ln x"), k("e^{-x}", "e^{-x}"), k("f'(x)", "f'(x)"), k("\\lim\\limits_{+\\infty}", "\\lim_{x\\to+\\infty}"), k("\\frac{a}{b}", "\\frac{#0}{#?}")] },
  { re: /d[ée]riv|variations|tangente|convex|inflexion|f'\(|f\(x\)|fonction/i, keys: () => [k("f(x)", "f(x)"), k("f'(x)", "f'(x)"), k("f''(x)", "f''(x)"), k("D_f", "D_f"), k("\\nearrow"), k("\\searrow"), k("\\Delta"), k("\\Rightarrow"), k("\\Leftrightarrow"), k("\\frac{a}{b}", "\\frac{#0}{#?}")] },
  { re: /int[ée]gral|primitive|\\int|aire du domaine|volume/i, keys: () => [k("\\int_a^b", "\\int_{#?}^{#?}#0\\,dx"), k("dx", "\\,dx"), k("[F]_a^b", "\\left[#0\\right]_{#?}^{#?}"), k("F(x)", "F(x)"), k("\\ln|x|", "\\ln|x|"), k("e^{x}", "e^{#0}"), k("\\frac{a}{b}", "\\frac{#0}{#?}"), k("\\pi")] },
  { re: /complexe|affixe|\\mathbb\{?C|module|argument|\\bar z|\bi\b|z_\{?[abc]/i, keys: () => [k("i"), k("z"), k("\\bar z", "\\overline{#0}"), k("|z|", "\\left|#0\\right|"), k("\\arg", "\\arg(#0)"), k("e^{i\\theta}", "e^{i#0}"), k("[r,\\theta]", "\\left[#0,#?\\right]"), k("\\frac{\\pi}{3}", "\\frac{\\pi}{3}"), k("z_A", "z_{A}"), k("\\sqrt{\\Delta}", "\\sqrt{\\Delta}")] },
  { re: /probabilit|tirage|urne|boule|variable al[ée]atoire|loi binomiale|esp[ée]rance|d[ée]nombr/i, keys: () => [k("p(A)", "p(#0)"), k("p_B(A)", "p_{#?}(#?)"), k("\\overline{A}", "\\overline{#0}"), k("C_n^p", "C_{#?}^{#?}"), k("A_n^p", "A_{#?}^{#?}"), k("E(X)", "E(X)"), k("X=k", "X=k"), k("\\Omega"), k("\\times"), k("\\frac{a}{b}", "\\frac{#0}{#?}")] },
  { re: /sph[èe]re|plan \(|espace|produit vectoriel|\\vec|vecteur|rep[èe]re orthonorm/i, keys: () => [k("\\overrightarrow{AB}", "\\overrightarrow{#0}"), k("\\vec u", "\\vec{#0}"), k("\\cdot"), k("\\wedge"), k("\\|\\vec u\\|", "\\left\\|#0\\right\\|"), k("(P)", "(P)"), k("(S)", "(S)"), k("d(A,(P))", "d(#?,(P))"), k("\\perp"), k("\\sqrt{\\square}", "\\sqrt{#0}")] },
  { re: /[ée]quation diff[ée]rentielle|y'|y''/i, keys: () => [k("y'", "y'"), k("y''", "y''"), k("e^{ax}", "e^{#0x}"), k("ae^{ax}", "ae^{ax}"), k("\\cos", "\\cos(#0)"), k("\\sin", "\\sin(#0)"), k("\\omega"), k("C", "C"), k("\\frac{a}{b}", "\\frac{#0}{#?}")] },
  { re: /dip[ôo]le|condensateur|bobine|circuit|\\tau|constante de temps|u_c|charge/i, keys: () => [k("u_C(t)", "u_{C}(t)"), k("i(t)", "i(t)"), k("q(t)", "q(t)"), k("\\tau", "\\tau"), k("RC", "RC"), k("\\frac{L}{R}", "\\frac{L}{R}"), k("e^{-t/\\tau}", "e^{-\\frac{t}{\\tau}}"), k("\\frac{du_C}{dt}", "\\frac{du_{C}}{dt}"), k("E", "E"), k("\\frac{1}{2}Cu^2", "\\frac{1}{2}Cu_{C}^{2}"), k("\\omega_0", "\\omega_{0}"), k("T_0", "T_{0}")] },
  { re: /oscillat|ressort|pendule|p[ée]riode propre|\\omega_0|x\(t\)/i, keys: () => [k("x(t)", "x(t)"), k("\\omega_0", "\\omega_{0}"), k("T_0", "T_{0}"), k("X_m", "X_{m}"), k("\\varphi"), k("\\frac{d^2x}{dt^2}", "\\frac{d^{2}x}{dt^{2}}"), k("\\sqrt{\\frac{m}{k}}", "\\sqrt{\\frac{m}{k}}"), k("2\\pi"), k("\\cos", "\\cos(#0)"), k("E_m", "E_{m}")] },
  { re: /newton|chute|mouvement|vitesse|acc[ée]l[ée]ration|trajectoire|projectile|satellite|champ de pesanteur|rotation|moment/i, keys: () => [k("\\vec a", "\\vec{a}"), k("\\vec v", "\\vec{v}"), k("\\sum\\vec F", "\\sum\\vec{F}"), k("m\\vec a", "m\\vec{a}"), k("\\frac{dv}{dt}", "\\frac{dv}{dt}"), k("g"), k("\\vec P", "\\vec{P}"), k("\\frac{d^2x}{dt^2}", "\\frac{d^{2}x}{dt^{2}}"), k("\\omega"), k("J_\\Delta", "J_{\\Delta}"), k("\\theta"), k("\\text{m·s}^{-2}", "\\text{ m·s}^{-2}")] },
  { re: /acide|base|\bph\b|pk_?a|dosage|[ée]quivalence|constante d'[ée]quilibre|avancement|quotient de r[ée]action|titrage/i, keys: () => [k("\\mathrm{pH}", "\\mathrm{pH}"), k("pK_A", "\\mathrm{p}K_{A}"), k("[H_3O^+]", "[H_3O^{+}]"), k("K_A", "K_{A}"), k("Q_r", "Q_{r}"), k("x_{\\max}", "x_{\\max}"), k("x_{\\acute eq}", "x_{éq}"), k("\\rightleftharpoons"), k("C_aV_a=C_bV_b", "C_{a}V_{a}=C_{b}V_{b}"), k("\\text{mol·L}^{-1}", "\\text{ mol·L}^{-1}"), k("\\tau", "\\tau"), k("\\frac{a}{b}", "\\frac{#0}{#?}")] },
  { re: /radioactiv|d[ée]sint[ée]gration|noyau|demi-vie|nucl[ée]aire|\\lambda|fission|fusion/i, keys: () => [k("N(t)", "N(t)"), k("\\lambda"), k("t_{1/2}", "t_{1/2}"), k("e^{-\\lambda t}", "e^{-\\lambda t}"), k("{}^A_ZX", "{}^{#?}_{#?}\\mathrm{X}"), k("E_\\ell", "E_{\\ell}"), k("\\Delta m", "\\Delta m"), k("c^2", "c^{2}"), k("\\mathrm{MeV}", "\\text{ MeV}"), k("\\ln 2", "\\ln 2"), k("a(t)", "a(t)"), k("\\to")] },
  { re: /onde|diffraction|longueur d'onde|c[ée]l[ée]rit[ée]|ultrason|fr[ée]quence|interf[ée]rence|lumi[èe]re/i, keys: () => [k("\\lambda"), k("\\nu"), k("v=\\frac{d}{\\Delta t}", "v=\\frac{d}{\\Delta t}"), k("\\theta"), k("\\frac{\\lambda}{a}", "\\frac{\\lambda}{a}"), k("T"), k("\\Delta t", "\\Delta t"), k("\\text{m·s}^{-1}", "\\text{ m·s}^{-1}"), k("\\times10^{n}", "\\times10^{#?}"), k("\\frac{a}{b}", "\\frac{#0}{#?}")] },
  { re: /\bvitesse de r[ée]action|cin[ée]tique|temps de demi-r[ée]action|catalyseur/i, keys: () => [k("v(t)", "v(t)"), k("\\frac{dx}{dt}", "\\frac{dx}{dt}"), k("t_{1/2}", "t_{1/2}"), k("[A]", "[A]"), k("V", "V"), k("\\frac{1}{V}", "\\frac{1}{V}"), k("\\text{mol·L}^{-1}", "\\text{ mol·L}^{-1}"), k("x_{\\max}", "x_{\\max}")] },
];

const BASE = {
  maths: () => [k("\\frac{a}{b}", "\\frac{#0}{#?}"), k("\\sqrt{\\square}", "\\sqrt{#0}"), k("a^2", "#@^2"), k("a^b", "#@^{#?}"), k("\\le"), k("\\ge"), k("\\Rightarrow"), k("\\Leftrightarrow")],
  phys: () => [k("\\frac{a}{b}", "\\frac{#0}{#?}"), k("\\times10^{n}", "\\times10^{#?}"), k("\\Delta"), k("\\approx"), k("\\to"), k("\\text{s}", "\\text{ s}"), k("\\text{mol}", "\\text{ mol}"), k("\\sqrt{\\square}", "\\sqrt{#0}")],
};

const MATH_RULES = 9;

export function suggestKeys(context, subject) {
  const q = String(context?.q || "");
  const ctx = String(context?.ctx || "");
  const phys = subject === "electrostatique" || subject === "mecanique";
  const scored = [];
  RULES.forEach((rule, i) => {
    if ((i >= MATH_RULES) !== phys) return;
    const score = (rule.re.test(q) ? 3 : 0) + (rule.re.test(ctx) ? 1 : 0);
    if (score) scored.push({ rule, score, i });
  });
  scored.sort((a, b) => b.score - a.score || a.i - b.i);
  const seen = new Set();
  const out = [];
  for (const { rule } of scored.slice(0, 3)) {
    for (const key of rule.keys()) {
      if (seen.has(key.insert)) continue;
      seen.add(key.insert);
      out.push(key);
    }
  }
  const base = BASE[phys ? "phys" : "maths"]();
  for (const key of base) {
    if (out.length >= 8) break;
    if (!seen.has(key.insert)) {
      seen.add(key.insert);
      out.push(key);
    }
  }
  const trimmed = out.slice(0, 24);
  const rows = [];
  for (let i = 0; i < trimmed.length; i += 8) rows.push(trimmed.slice(i, i + 8));
  return rows;
}
