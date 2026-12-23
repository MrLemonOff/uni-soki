import { MATH_TABS, k } from "./keyboard/mathKeys";

const letter = (c) => k(c, c, { text: true });

export const GRAPH_TABS = [
  MATH_TABS[0],
  {
    id: "func",
    label: "f(x)",
    rows: [
      [k("\\sin", "\\sin(#0)"), k("\\cos", "\\cos(#0)"), k("\\tan", "\\tan(#0)"), k("\\ln", "\\ln(#0)"), k("\\log", "\\log(#0)"), k("e^{x}", "e^{#0}"), k("10^{x}", "10^{#0}"), k("\\sqrt[n]{\\square}", "\\sqrt[#?]{#0}")],
      [k("\\sin^{-1}", "\\arcsin(#0)"), k("\\cos^{-1}", "\\arccos(#0)"), k("\\tan^{-1}", "\\arctan(#0)"), k("\\sinh", "\\sinh(#0)"), k("\\cosh", "\\cosh(#0)"), k("\\tanh", "\\tanh(#0)"), k("\\mathrm{sign}", "\\operatorname{sign}(#0)"), k("\\mathrm{round}", "\\operatorname{round}(#0)")],
      [k("f(x)", "f(x)"), k("g(x)", "g(x)"), k("h(x)", "h(x)"), k("\\frac{a}{b}", "\\frac{#0}{#?}"), k("x^2", "#@^{2}"), k("x^3", "#@^{3}"), k("\\frac{1}{x}", "\\frac{1}{#0}"), k("x^n", "#@^{#?}")],
      [letter("a"), letter("b"), letter("c"), letter("k"), letter("m"), letter("n"), letter("p"), letter("t")],
    ],
  },
];
