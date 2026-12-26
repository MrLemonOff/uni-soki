import { Q, R } from "./question.js";

const S = "suites-numeriques";
const L = "limites-continuite";
const D = "derivabilite";
const T = "developpements-limites";

export default [
  {
    id: "analyse-cf-2025",
    session: "final",
    year: "2024-2025",
    track: "TC-PC S1",
    minutes: 90,
    wrong: 0.25,
    files: { correction: "analyse-cf-2025-corrige" },
    parts: [
      {
        items: [
          Q(R`La limite $\displaystyle\lim_{n\to+\infty} \frac{\cos(n)+1}{\sin(n)+\ln(n)}$ :`, ["*vaut 0", "vaut 1", R`vaut $+\infty$`, "n'existe pas"], R`Le numérateur reste entre 0 et 2, le dénominateur tend vers $+\infty$ car $\ln(n) - 1 \to +\infty$. Borné divisé par infini : 0.`, { lesson: S }),
          Q(R`Soit $(u_n)_{n\ge0}$ une suite arithmétique de raison $r$ telle que $u_4 = 2$ et $u_6 = 3$. La raison et le terme général sont :`, [R`*$r = \frac12$ et $u_n = \frac n2$`, R`$r = \frac12$ et $u_n = \frac n4$`, R`$r = \frac13$ et $u_n = \frac n2$`, R`$r = \frac12$ et $u_n = \frac{n-12}{n-8}$`], R`$u_6 - u_4 = 2r = 1$ donc $r = \frac12$, puis $u_n = u_4 + (n-4)r = 2 + \frac{n-4}{2} = \frac n2$.`, { lesson: "suites-recurrentes-cauchy" }),
          Q(R`Soit $u_n = q^n$, $n \ge 0$, avec $q \le -1$. Alors :`, [R`$(u_n)$ est décroissante`, R`$\displaystyle\lim_{n\to+\infty} u_n = +\infty$`, R`$(u_n)$ est croissante`, R`*$(u_n)$ est non monotone`], R`$u_0 = 1 > 0$, $u_1 = q < 0$, $u_2 = q^2 > 0$ : le signe change à chaque rang.`, { lesson: "suites-recurrentes-cauchy" }),
          Q(R`Le domaine de définition de $f(x) = \arctan\left(\sqrt{\dfrac{x-1}{x-3}}\right)$ est :`, [R`$[1,3[$`, R`$]-\infty,1] \cup [3,+\infty[$`, R`$]-\infty,1[ \cup ]3,+\infty[$`, R`*$]-\infty,1] \cup ]3,+\infty[$`], R`Il faut $\frac{x-1}{x-3} \ge 0$ et $x \ne 3$. En $x = 1$ le quotient vaut 0, c'est permis. $\arctan$ est définie partout.`, { lesson: L }),
          Q(R`Soit $f : [0,1] \to \mathbb R$ continue sur $[0,1]$, dérivable sur $]0,1[$ et telle que $f(0) = f(1)$. Alors :`, [R`la courbe de $f$ coupe l'axe des $x$`, R`la fonction $f$ est constante`, R`*la courbe de $f$ admet une tangente horizontale`, R`la courbe de $f$ admet une tangente verticale`], R`C'est le théorème de Rolle : il existe $c \in ]0,1[$ avec $f'(c) = 0$.`, { lesson: D }),
          Q(R`La limite $\displaystyle\lim_{x\to0^+} (\arctan x)^x$ est égale à :`, [R`$-1$`, R`$0$`, R`$\frac{\pi}{4}$`, R`*$1$`], R`$(\arctan x)^x = e^{x\ln(\arctan x)}$ et $\arctan x \sim x$, donc $x\ln(\arctan x) \sim x\ln x \to 0$.`, { lesson: T }),
          Q(R`Soit $a > 0$ et $b \in \mathbb R$. La fonction $f(x) = \begin{cases} \frac{\ln(1+ax)}{x} & x > 0 \\ be^x - 1 & x \le 0 \end{cases}$ est continue en 0 si :`, [R`*$a - b = -1$`, R`$a + b = -1$`, R`$a - b = 1$`, R`$a + b = 1$`], R`À droite la limite est $a$ (car $\ln(1+ax) \sim ax$), à gauche $f(0) = b - 1$. Donc $a = b - 1$.`, { lesson: L }),
          Q(R`Soit $a \in \mathbb R$. La fonction $f(x) = \begin{cases} (1-4x)e^x - 1 & x \ge 0 \\ \frac{\cos(ax) - e^{x^2}}{x} & x < 0 \end{cases}$ est dérivable sur $\mathbb R$ si :`, [R`$|a| = 1$`, R`$|a| < 2$`, R`*$|a| = 2$`, R`$|a| < 1$`], R`À droite $f'(0) = -4 + 1 = -3$. À gauche $\cos(ax) - e^{x^2} \sim -(\frac{a^2}{2} + 1)x^2$, donc la dérivée est $-\frac{a^2}{2} - 1$. L'égalité donne $a^2 = 4$.`, { lesson: D }),
          Q(R`La dérivée de $f(x) = \arccos\left(\dfrac{1}{\sqrt{x^2+1}}\right)$ sur $]0,+\infty[$ est :`, [R`$\frac{1}{\cos^2(x)+1}$`, R`$\frac{1}{\sqrt{x^2+1}}$`, R`*$\frac{1}{x^2+1}$`, R`$\frac{-1}{x^2+1}$`], R`Pour $x > 0$, si $\theta = \arctan x$ alors $\cos\theta = \frac{1}{\sqrt{1+x^2}}$. Donc $f(x) = \arctan x$.`, { lesson: D }),
          Q(R`Le développement limité d'ordre 2 en 0 de $f(x) = \sqrt{1 + 2\sin(x)}$ est :`, [R`*$1 + x - \frac{x^2}{2} + o(x^2)$`, R`$x + \frac{x^2}{2} + o(x^2)$`, R`$1 - x + \frac{x^2}{2} + o(x^2)$`, R`$x - \frac{x^2}{2} + o(x^2)$`], R`$\sin x = x + o(x^2)$ et $\sqrt{1+u} = 1 + \frac u2 - \frac{u^2}{8} + o(u^2)$ avec $u = 2x$.`, { lesson: T }),
          Q(R`Le développement généralisé d'ordre 2 en $+\infty$ de $f(x) = \ln\left(\dfrac{x+1}{x-1}\right)$ est :`, [R`$\frac2x - \frac{2}{x^2} + o(\frac{1}{x^2})$`, R`*$\frac2x + o(\frac{1}{x^2})$`, R`$\frac1x + o(\frac1x)$`, R`$\frac2x - \frac{2}{x^3} + o(\frac{1}{x^3})$`], R`Avec $t = \frac1x$ : $\ln(1+t) - \ln(1-t) = 2t + o(t^2)$. Les termes en $t^2$ se simplifient.`, { lesson: T }),
          Q(R`Une fonction équivalente en 0 à $f(x) = \dfrac{\tan(x\cos x - x)}{\sin^2(x)\arctan(x)}$ est :`, [R`$\frac x2$`, R`$-\frac x2$`, R`*$-\frac12$`, R`$\frac12$`], R`$x\cos x - x = x(\cos x - 1) \sim -\frac{x^3}{2}$ et le dénominateur est équivalent à $x^3$.`, { lesson: T }),
        ],
      },
    ],
  },
  {
    id: "analyse-cf-2024",
    session: "final",
    year: "2023-2024",
    track: "TC-PC S1",
    minutes: 90,
    wrong: 0.25,
    solved: "soki",
    files: { subject: "analyse-cf-2024" },
    parts: [
      {
        items: [
          Q(R`Soit $(u_n)_{n\ge0}$ une suite géométrique de premier terme $u_0 > 0$ et de raison $0 < q < 1$. Alors :`, [R`*$(u_n)$ est décroissante`, R`$(u_n)$ est non monotone`, R`$(u_n)$ est constante`, R`$(u_n)$ est croissante`], R`$u_{n+1} - u_n = u_n(q-1) < 0$ car $u_n > 0$ et $q < 1$.`, { lesson: "suites-recurrentes-cauchy" }),
          Q(R`La limite $\displaystyle\lim_{n\to+\infty} \frac{2n + e^n}{n + 3e^n}$ est égale à :`, [R`$0$`, R`$+\infty$`, R`$2$`, R`*$\frac13$`], R`On divise par $e^n$ : $\frac{2ne^{-n} + 1}{ne^{-n} + 3}$ et $ne^{-n} \to 0$.`, { lesson: S }),
          Q(R`On considère une suite arithmétique avec $u_1 = 5$ et $u_3 = 11$. La raison $r$ et le premier terme $u_0$ sont :`, [R`*$(r,u_0) = (3,2)$`, R`$(r,u_0) = (1,\frac12)$`, R`$(r,u_0) = (\frac12,1)$`, R`$(r,u_0) = (2,3)$`], R`$u_3 - u_1 = 2r = 6$ donc $r = 3$, puis $u_0 = u_1 - r = 2$.`, { lesson: "suites-recurrentes-cauchy" }),
        ],
      },
      {
        intro: R`Soit $f$ la fonction définie sur $\mathbb R$ par $f(x) = \begin{cases} \frac{\ln(1+x^3) - x^2}{x} & x > 0 \\ ae^x + b & x \le 0 \end{cases}$ avec $a, b \in \mathbb R$.`,
        items: [
          Q(R`La fonction $f$ est continue sur $\mathbb R$ si :`, [R`$a - b = 1$`, R`$a - b = 0$`, R`$a + b = 1$`, R`*$a + b = 0$`], R`À droite $f(x) \sim -x \to 0$, et $f(0) = a + b$.`, { lesson: L }),
          Q(R`La fonction $f$ est dérivable sur $\mathbb R$ si :`, [R`$a = 2$ et $b = 1$`, R`$a = 2$ et $b = -2$`, R`*$a = -1$ et $b = 1$`, R`$a = b = -1$`], R`À droite $f(x) = -x + x^2 + o(x^2)$ donc la dérivée est $-1$ ; à gauche elle vaut $a$. Donc $a = -1$ et, par continuité, $b = 1$.`, { lesson: D }),
        ],
      },
      {
        items: [
          Q(R`L'équation $\cos(x) = x$ :`, [R`admet une solution dans $[\frac{\pi}{2}, \pi]$`, R`n'admet pas de solution dans $\mathbb R$`, R`*admet une solution dans $[0, \frac{\pi}{2}]$`, R`admet une solution dans $[-\frac{\pi}{2}, 0]$`], R`$g(x) = \cos x - x$ est continue, $g(0) = 1 > 0$ et $g(\frac{\pi}{2}) = -\frac{\pi}{2} < 0$ : théorème des valeurs intermédiaires.`, { lesson: L }),
          Q(R`Le domaine de définition de $f(x) = \dfrac{\sin(x)}{\sqrt{2 - E(x+1)}}$ est ($E$ désigne la partie entière) :`, [R`$]1,+\infty[$`, R`*$]-\infty,1[$`, R`$]-\infty,2[$`, R`$]2,+\infty[$`], R`Il faut $E(x+1) < 2$, c'est-à-dire $x + 1 < 2$.`, { lesson: L }),
          Q(R`La limite $\displaystyle\lim_{x\to0} (\cos x)^{\frac1x}$ est égale à :`, [R`$+\infty$`, R`*$1$`, R`$\frac12$`, R`$0$`], R`$\frac1x \ln(\cos x) \sim \frac1x \times (-\frac{x^2}{2}) = -\frac x2 \to 0$, donc la limite est $e^0$.`, { lesson: T }),
          Q(R`Soit $f(x) = \dfrac{\sin(\pi x)}{2x-1}$. Le théorème de Rolle est applicable sur l'intervalle :`, [R`$[0,1]$`, R`*$[-1,0]$`, R`$[0,\frac14]$`, R`$[-1,1]$`], R`$f$ n'est pas définie en $\frac12$, ce qui élimine $[0,1]$ et $[-1,1]$. Sur $[-1,0]$ : $f(-1) = f(0) = 0$.`, { lesson: D }),
          Q(R`Le développement limité en 0, à l'ordre 2, de $f(x) = \dfrac{\ln(1+x)}{(1+x)^3}$ est :`, [R`$1 + \frac52 x^2 + o(x^2)$`, R`*$x - \frac72 x^2 + o(x^2)$`, R`$x + \frac52 x^2 + o(x^2)$`, R`$1 - \frac72 x^2 + o(x^2)$`], R`$(x - \frac{x^2}{2})(1 - 3x) = x - \frac{x^2}{2} - 3x^2 + o(x^2)$.`, { lesson: T }),
          Q(R`La formule de Taylor-Mac Laurin à l'ordre 2 appliquée à $f(x) = \dfrac{1}{1-x}$ s'écrit : pour tout $x \in ]-1,1[$, il existe $\theta \in ]0,1[$ tel que`, [R`$f(x) = 1 - x + x^2 - \frac{x^3}{(1-\theta x)^4}$`, R`$f(x) = 1 - x + \frac{x^2}{(1-\theta x)^3}$`, R`$f(x) = 1 + x + \frac{x^2}{(1-\theta x)^3}$`, R`*$f(x) = 1 + x + x^2 + \frac{x^3}{(1-\theta x)^4}$`], R`$f^{(k)}(x) = \frac{k!}{(1-x)^{k+1}}$. Le reste à l'ordre 2 est $\frac{x^3}{3!} f^{(3)}(\theta x) = \frac{x^3}{(1-\theta x)^4}$.`, { lesson: T }),
          Q(R`Une fonction équivalente en $+\infty$ à $f(x) = x^2 \ln\left(\dfrac{x-1}{x+1}\right)$ est :`, [R`$-\frac{1}{2x}$`, R`$2x$`, R`*$-2x$`, R`$\frac{1}{2x}$`], R`$\ln\frac{x-1}{x+1} \sim \frac{x-1}{x+1} - 1 = \frac{-2}{x+1} \sim -\frac2x$, puis on multiplie par $x^2$.`, { lesson: T }),
        ],
      },
    ],
  },
];
