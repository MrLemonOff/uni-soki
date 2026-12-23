export const k = (label, insert, extra) => ({ label, insert: insert ?? label, ...extra });
const op = (label, insert) => k(label, insert, { tone: "op" });
const txt = (label, insert) => k(label, insert, { text: true });

export const MATH_TABS = [
  {
    id: "main",
    label: "123",
    rows: [
      [k("x"), k("y"), k("a^2", "#@^2"), k("a^b", "#@^{#?}"), k("7"), k("8"), k("9"), op("\\div", "\\frac{#@}{#?}")],
      [k("("), k(")"), k("<"), k(">"), k("4"), k("5"), k("6"), op("\\times")],
      [k("|a|", "\\left|#0\\right|"), k(",", "{,}"), k("\\le"), k("\\ge"), k("1"), k("2"), k("3"), op("-")],
      [k("\\sqrt{\\square}", "\\sqrt{#0}"), k("\\sqrt[n]{\\square}", "\\sqrt[#?]{#0}"), k("\\pi"), k("e"), k("0"), k(".", "."), op("="), op("+")],
    ],
  },
  {
    id: "func",
    label: "f(x)",
    rows: [
      [k("f(x)", "f(x)"), k("f'(x)", "f'(x)"), k("f''(x)", "f''(x)"), k("g(x)", "g(x)"), k("F(x)", "F(x)"), k("C_f", "(C_f)"), k("D_f", "D_f"), k("f^{-1}", "f^{-1}")],
      [k("\\ln", "\\ln(#0)"), k("\\log", "\\log(#0)"), k("e^{x}", "e^{#0}"), k("\\exp", "\\exp(#0)"), k("\\sin", "\\sin(#0)"), k("\\cos", "\\cos(#0)"), k("\\tan", "\\tan(#0)"), k("g\\circ f", "\\circ")],
      [k("\\lim\\limits_{x\\to a}", "\\lim_{x\\to #?}"), k("\\lim\\limits_{+\\infty}", "\\lim_{x\\to+\\infty}"), k("\\lim\\limits_{-\\infty}", "\\lim_{x\\to-\\infty}"), k("\\lim\\limits_{0^+}", "\\lim_{x\\to0^{+}}"), k("+\\infty"), k("-\\infty"), k("\\infty"), k("\\to")],
      [k("\\int_a^b", "\\int_{#?}^{#?}#0\\,dx"), k("dx", "\\,dx"), k("[F]_a^b", "\\left[#0\\right]_{#?}^{#?}"), k("\\frac{d}{dx}", "\\frac{d}{dx}"), k("x\\mapsto", "x\\mapsto"), k("\\nearrow"), k("\\searrow"), k("\\Delta")],
    ],
  },
  {
    id: "seq",
    label: "u_n",
    rows: [
      [k("u_n", "u_{n}"), k("u_{n+1}", "u_{n+1}"), k("u_0", "u_{0}"), k("u_1", "u_{1}"), k("v_n", "v_{n}"), k("v_{n+1}", "v_{n+1}"), k("w_n", "w_{n}"), k("(u_n)", "(u_{n})")],
      [k("a_n", "#@_{#?}"), k("q^n", "q^{n}"), k("r"), k("n"), k("n+1"), k("S_n", "S_{n}"), k("\\sum", "\\sum_{k=#?}^{#?}"), k("k")],
      [k("\\lim\\limits_{n\\to+\\infty}", "\\lim_{n\\to+\\infty}"), k("\\forall"), k("\\exists"), k("\\Rightarrow"), k("\\Leftrightarrow"), k("\\in"), k("\\mathbb{N}"), k("n\\ge0", "n\\ge0")],
      [k("\\le"), k("\\ge"), k("<"), k(">"), k("\\ne"), k("\\approx"), k("\\nearrow"), k("\\searrow")],
    ],
  },
  {
    id: "sets",
    label: "\\mathbb{R}",
    rows: [
      [k("\\mathbb{N}"), k("\\mathbb{Z}"), k("\\mathbb{Q}"), k("\\mathbb{R}"), k("\\mathbb{C}"), k("\\mathbb{R}^*", "\\mathbb{R}^*"), k("\\mathbb{R}^+", "\\mathbb{R}^+"), k("\\mathbb{R}^-", "\\mathbb{R}^-")],
      [k("\\in"), k("\\notin"), k("\\subset"), k("\\cup"), k("\\cap"), k("\\varnothing"), k("\\setminus"), k("\\{\\,\\}", "\\lbrace #0\\rbrace")],
      [k("[a,b]", "\\left[#0\\right]"), k("]a,b[", "\\left]#0\\right["), k("[a,b[", "\\left[#0\\right["), k("]a,b]", "\\left]#0\\right]"), k(";"), k("+\\infty"), k("-\\infty"), k("\\pm")],
      [k("\\forall"), k("\\exists"), k("\\Rightarrow"), k("\\Leftrightarrow"), k("\\ne"), k("\\equiv"), k("\\overline{A}", "\\overline{#0}"), k("\\neg")],
    ],
  },
  {
    id: "cplx",
    label: "\\mathbb{C}",
    rows: [
      [k("i"), k("z"), k("\\bar z", "\\overline{#0}"), k("|z|", "\\left|#0\\right|"), k("\\arg", "\\arg(#0)"), k("\\mathrm{Re}", "\\mathrm{Re}(#0)"), k("\\mathrm{Im}", "\\mathrm{Im}(#0)"), k("\\theta")],
      [k("e^{i\\theta}", "e^{i#0}"), k("z_A", "z_{A}"), k("z_B", "z_{B}"), k("z_C", "z_{C}"), k("z'", "z'"), k("a_n", "#@_{#?}"), k("[2\\pi]", "\\left[2\\pi\\right]"), k("\\equiv")],
      [k("\\frac{\\pi}{2}", "\\frac{\\pi}{2}"), k("\\frac{\\pi}{3}", "\\frac{\\pi}{3}"), k("\\frac{\\pi}{4}", "\\frac{\\pi}{4}"), k("\\frac{\\pi}{6}", "\\frac{\\pi}{6}"), k("\\pi"), k("\\Delta"), k("\\sqrt{\\Delta}", "\\sqrt{\\Delta}"), k("\\delta")],
      [k("[r,\\theta]", "\\left[#0,#?\\right]"), k("\\cos", "\\cos(#0)"), k("\\sin", "\\sin(#0)"), k("\\frac{a}{b}", "\\frac{#0}{#?}"), k("\\overrightarrow{AB}", "\\overrightarrow{#0}"), k("(\\vec u,\\vec v)", "\\left(\\overrightarrow{#?},\\overrightarrow{#?}\\right)"), k("\\perp"), k("\\parallel")],
    ],
  },
  {
    id: "space",
    label: "\\vec{u}",
    rows: [
      [k("\\vec u", "\\vec{#0}"), k("\\overrightarrow{AB}", "\\overrightarrow{#0}"), k("\\|\\vec u\\|", "\\left\\|#0\\right\\|"), k("\\cdot"), k("\\wedge"), k("\\perp"), k("\\parallel"), k("\\vec 0", "\\vec{0}")],
      [k("\\vec i", "\\vec{i}"), k("\\vec j", "\\vec{j}"), k("\\vec k", "\\vec{k}"), k("(O,\\vec i,\\vec j,\\vec k)", "(O,\\vec{i},\\vec{j},\\vec{k})"), k("A(x;y;z)", "(#?;#?;#?)"), k("\\begin{pmatrix}a\\\\b\\\\c\\end{pmatrix}", "\\begin{pmatrix}#?\\\\#?\\\\#?\\end{pmatrix}"), k("\\begin{cases}\\cdot\\\\\\cdot\\end{cases}", "\\begin{cases}#?\\\\#?\\end{cases}"), k(";")],
      [k("(P)", "(P)"), k("(S)", "(S)"), k("(D)", "(D)"), k("\\Omega"), k("R"), k("d(A,(P))", "d(#?,(P))"), k("\\in"), k("\\cap")],
      [k("x^2", "#@^2"), k("\\sqrt{\\square}", "\\sqrt{#0}"), k("\\frac{a}{b}", "\\frac{#0}{#?}"), k("t\\in\\mathbb{R}", "t\\in\\mathbb{R}"), k("=", "="), k("\\ne"), k("\\Leftrightarrow"), k("\\Rightarrow")],
    ],
  },
  {
    id: "proba",
    label: "C_n^p",
    rows: [
      [k("C_n^p", "C_{#?}^{#?}"), k("A_n^p", "A_{#?}^{#?}"), k("n!", "#@!"), k("p(A)", "p(#0)"), k("p_B(A)", "p_{#?}(#?)"), k("\\overline{A}", "\\overline{#0}"), k("A\\cap B", "\\cap"), k("A\\cup B", "\\cup")],
      [k("\\Omega"), k("\\mathrm{card}", "\\mathrm{card}(#0)"), k("X"), k("X=k", "X=k"), k("E(X)", "E(X)"), k("V(X)", "V(X)"), k("\\sigma(X)", "\\sigma(X)"), k("\\sum", "\\sum_{k=#?}^{#?}")],
      [k("\\frac{a}{b}", "\\frac{#0}{#?}"), k("p^k", "p^{k}"), k("(1-p)", "(1-p)"), k("^{n-k}", "^{n-k}"), k("\\times"), k("\\%", "\\%"), k("\\approx"), k("\\le")],
    ],
  },
  {
    id: "phys",
    label: "\\alpha\\Omega",
    rows: [
      [k("\\alpha"), k("\\beta"), k("\\gamma"), k("\\delta"), k("\\Delta"), k("\\theta"), k("\\lambda"), k("\\mu")],
      [k("\\rho"), k("\\sigma"), k("\\tau"), k("\\varphi"), k("\\omega"), k("\\Omega"), k("\\varepsilon"), k("\\nu")],
      [k("\\times10^{n}", "\\times10^{#?}"), k("\\frac{d\\square}{dt}", "\\frac{d#0}{dt}"), k("\\frac{d^2\\square}{dt^2}", "\\frac{d^{2}#0}{dt^{2}}"), k("x_{\\max}", "x_{\\max}"), k("t_{1/2}", "t_{1/2}"), k("\\rightleftharpoons"), k("\\to"), k("^\\circ", "^{\\circ}")],
      [k("[\\,]", "\\left[#0\\right]"), k("\\mathrm{pH}", "\\mathrm{pH}"), k("pK_A", "\\mathrm{p}K_{A}"), k("Q_r", "Q_{r}"), k("\\text{mol}", "\\text{ mol}"), k("\\text{mol·L}^{-1}", "\\text{ mol·L}^{-1}"), k("\\text{m·s}^{-1}", "\\text{ m·s}^{-1}"), k("\\text{m·s}^{-2}", "\\text{ m·s}^{-2}")],
    ],
  },
];

const AZERTY = ["azertyuiop", "qsdfghjklm", "wxcvbn"];

export const ABC_ROWS = AZERTY.map((row) => row.split("").map((c) => txt(c)));
