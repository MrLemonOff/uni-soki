const R = String.raw;

export default {
  "suites-numeriques": R`
# Quotients de polynômes
Calculer les limites de $a_n = \frac{3n + 1}{n + 4}$, $b_n = \frac{n^2 + 1}{n^3 - 2}$ et $c_n = \frac{n^2 - 5}{2n + 1}$.
On divise par la plus grande puissance de $n$. $a_n \to 3$, $b_n \to 0$ et $c_n \to +\infty$.
# Croissante ou décroissante
Étudier le sens de variation de $u_n = \frac{n}{n+1}$, puis sa limite.
$u_{n+1} - u_n = \frac{n+1}{n+2} - \frac{n}{n+1} = \frac{1}{(n+1)(n+2)} > 0$ : la suite est croissante. Et $u_n = 1 - \frac{1}{n+1} \to 1$.
# Avec la définition
Montrer avec la définition que $\frac{1}{n^2 + 1} \to 0$.
Soit $\varepsilon > 0$. On a $0 < \frac{1}{n^2+1} \le \frac1n$. Dès que $n \ge \frac{1}{\varepsilon}$, on a $\frac1n \le \varepsilon$. On prend donc un entier $n_0 \ge \frac{1}{\varepsilon}$ avec $n_0 \ge 1$.
# Une somme encadrée
Soit $S_n = \sum_{k=1}^{n} \frac{1}{\sqrt{n^2 + k}}$. Montrer que $S_n \to 1$.
Chaque terme est entre $\frac{1}{\sqrt{n^2+n}}$ et $\frac{1}{\sqrt{n^2+1}}$. Il y a $n$ termes : $\frac{n}{\sqrt{n^2+n}} \le S_n \le \frac{n}{\sqrt{n^2+1}}$. Les deux bornes tendent vers $1$, donc $S_n \to 1$ (gendarmes).
# Quantité conjuguée
Calculer $\lim \left(\sqrt{n^2 + 3n} - n\right)$.
On multiplie par le conjugué : $\frac{3n}{\sqrt{n^2+3n} + n} = \frac{3}{\sqrt{1 + \frac3n} + 1} \to \frac32$.
# Vrai ou faux, avec preuve
« Si $(u_n^2)$ converge, alors $(u_n)$ converge. » Vrai ou faux ? Et si les $u_n$ sont tous positifs ?
Faux : $u_n = (-1)^n$ donne $u_n^2 = 1$. Si $u_n \ge 0$, alors $u_n = \sqrt{u_n^2}$, et la racine carrée est continue : la suite converge.
# Série de l'inverse des carrés
Soit $u_n = \sum_{k=1}^{n} \frac{1}{k^2}$. Montrer que $(u_n)$ converge en utilisant $\frac{1}{k^2} \le \frac{1}{k-1} - \frac1k$ pour $k \ge 2$.
$u_{n+1} - u_n = \frac{1}{(n+1)^2} > 0$ : croissante. De plus $u_n \le 1 + \sum_{k=2}^{n}\left(\frac{1}{k-1} - \frac1k\right) = 2 - \frac1n \le 2$. Croissante et majorée, donc convergente.
`,
  "suites-recurrentes-cauchy": R`
# Suite géométrique
$(u_n)$ est géométrique avec $u_0 = 5$ et $q = \frac12$. Donner $u_n$, sa limite et $\sum_{k=0}^{n} u_k$.
$u_n = \frac{5}{2^n} \to 0$. La somme vaut $5 \cdot \frac{1 - \left(\frac12\right)^{n+1}}{1 - \frac12} = 10\left(1 - \frac{1}{2^{n+1}}\right)$.
# Montrer qu'une suite diverge
Montrer que $u_n = \cos\left(\frac{n\pi}{2}\right)$ diverge.
$u_{4n} = 1$ et $u_{4n+2} = -1$. Deux suites extraites ont des limites différentes, donc $(u_n)$ diverge.
# Point fixe et formule
$u_0 = 0$ et $u_{n+1} = 3u_n + 4$. Trouver $u_n$ en fonction de $n$.
Le point fixe est $\ell = -2$. On pose $v_n = u_n + 2$ : $v_{n+1} = 3v_n$ et $v_0 = 2$. Donc $u_n = 2 \cdot 3^n - 2$, qui tend vers $+\infty$.
# Racines emboîtées
$u_0 = 1$ et $u_{n+1} = \sqrt{u_n + 6}$. Montrer que $1 \le u_n \le 3$, que $(u_n)$ est croissante, et trouver sa limite.
Récurrence : si $1 \le u_n \le 3$, alors $\sqrt7 \le u_{n+1} \le 3$. $u_1 = \sqrt7 > u_0$ et $x \mapsto \sqrt{x+6}$ est croissante, donc $(u_n)$ est croissante. Majorée, elle converge vers $\ell$ avec $\ell^2 = \ell + 6$ et $\ell \ge 1$ : $\ell = 3$.
# Comparer des vitesses
Avec d'Alembert, trouver les limites de $\frac{5^n}{n!}$ et de $\frac{3^n}{n^2}$.
Pour la première, le rapport est $\frac{5}{n+1} \to 0 < 1$ : la limite est $0$. Pour la seconde, le rapport est $3\left(\frac{n}{n+1}\right)^2 \to 3 > 1$ : la limite est $+\infty$.
# Suite contractante
Soit $(u_n)$ telle que $|u_{n+1} - u_n| \le \frac{1}{2^n}$. Montrer que $(u_n)$ est de Cauchy.
Pour $m > n$ : $|u_m - u_n| \le \sum_{k=n}^{m-1} \frac{1}{2^k} \le \frac{2}{2^n}$. Ce majorant tend vers $0$ quand $n \to +\infty$, sans dépendre de $m$ : la suite est de Cauchy, donc convergente.
# Méthode de Héron
$u_0 = 2$ et $u_{n+1} = \frac12\left(u_n + \frac{2}{u_n}\right)$. Montrer que $u_n \ge \sqrt2$, que $(u_n)$ décroît, et trouver la limite.
$u_{n+1} - \sqrt2 = \frac{(u_n - \sqrt2)^2}{2u_n} \ge 0$. Puis $u_{n+1} - u_n = \frac{2 - u_n^2}{2u_n} \le 0$. Décroissante et minorée, elle converge vers $\ell \ge \sqrt2$ avec $\ell = \frac12(\ell + \frac{2}{\ell})$, soit $\ell^2 = 2$ : $\ell = \sqrt2$.
`,
  "limites-continuite": R`
# Limites directes
Calculer $\lim_{x \to 3} \frac{x^2 - 9}{x - 3}$ et $\lim_{x \to 0} \frac{\sin 5x}{\sin 2x}$.
La première vaut $\lim (x + 3) = 6$. La seconde vaut $\frac{5}{2}$, car $\sin 5x \sim 5x$ et $\sin 2x \sim 2x$.
# Ensemble de définition
Donner l'ensemble de définition de $f(x) = \frac{\sqrt{x - 1}}{x - 4}$ et ses limites en $4$.
Il faut $x \ge 1$ et $x \ne 4$ : $D = [1, 4[ \,\cup\, ]4, +\infty[$. Le numérateur tend vers $\sqrt3 > 0$, donc $f \to -\infty$ à gauche et $+\infty$ à droite.
# Trouver le paramètre
$f(x) = x^2 + a$ si $x \le 2$ et $f(x) = 3x - 1$ si $x > 2$. Trouver $a$ pour que $f$ soit continue.
À droite de $2$, la limite vaut $5$. À gauche, $f(2) = 4 + a$. Donc $a = 1$.
# Prolonger
Peut-on prolonger par continuité en $0$ les fonctions $\frac{1 - \cos x}{x}$ et $\sin\frac1x$ ?
La première tend vers $0$ : on pose $f(0) = 0$. La seconde n'a pas de limite : elle vaut $0$ en $\frac{1}{n\pi}$ et $1$ en $\frac{1}{\pi/2 + 2n\pi}$. Pas de prolongement.
# Une solution, et une seule
Montrer que $e^x = 2 - x$ a une unique solution, située dans $]0, 1[$.
$f(x) = e^x + x - 2$ est continue et strictement croissante sur $\mathbb{R}$, avec $f(0) = -1 < 0$ et $f(1) = e - 1 > 0$. Le théorème de la bijection donne une unique solution, dans $]0, 1[$.
# Deux fonctions qui se croisent
$f, g : [0, 1] \to \mathbb{R}$ sont continues, $f(0) < g(0)$ et $f(1) > g(1)$. Montrer qu'il existe $c$ avec $f(c) = g(c)$.
On pose $h = f - g$, continue. $h(0) < 0$ et $h(1) > 0$ : le théorème des valeurs intermédiaires donne $c$ avec $h(c) = 0$.
# Non uniformément continue
Montrer que $f(x) = \frac1x$ n'est pas uniformément continue sur $]0, 1]$.
On prend $x_n = \frac1n$ et $y_n = \frac{1}{n+1}$. Alors $|x_n - y_n| \to 0$, mais $|f(x_n) - f(y_n)| = 1$ pour tout $n$. La définition échoue avec $\varepsilon = \frac12$.
`,
  derivabilite: R`
# Calculs de dérivées
Dériver $f(x) = x^2\ln x$, $g(x) = \frac{x}{x^2+1}$ et $h(x) = e^{\sin x}$.
$f' = 2x\ln x + x$. $g' = \frac{1 - x^2}{(x^2+1)^2}$. $h' = \cos x\, e^{\sin x}$.
# Tangente
Donner l'équation de la tangente à $y = \ln x$ au point d'abscisse $e$.
$f(e) = 1$ et $f'(e) = \frac1e$. Donc $y = 1 + \frac1e(x - e) = \frac{x}{e}$.
# Extremums
Étudier les extremums de $f(x) = x^3 - 6x^2 + 9x$ sur $\mathbb{R}$.
$f' = 3(x-1)(x-3)$. $f$ croît jusqu'à $1$, décroît sur $[1, 3]$, puis croît. Maximum local $f(1) = 4$, minimum local $f(3) = 0$.
# Appliquer Rolle
$f(x) = x(x-1)(x-2)$. Combien de solutions a $f'(x) = 0$ ? Les situer sans calculer $f'$.
$f$ s'annule en $0, 1, 2$. Rolle donne une solution dans $]0, 1[$ et une dans $]1, 2[$. $f'$ est de degré $2$ : il n'y en a pas d'autre.
# Inégalité classique
Montrer que $\ln(1 + x) \le x$ pour tout $x > -1$.
$f(x) = x - \ln(1+x)$ a pour dérivée $\frac{x}{1+x}$, négative avant $0$ et positive après. Le minimum est $f(0) = 0$, donc $f \ge 0$.
# Accroissements finis
Montrer que, pour $0 < a < b$, $\frac{b-a}{b} \le \ln\frac{b}{a} \le \frac{b-a}{a}$.
Le TAF appliqué à $\ln$ donne $\ln b - \ln a = \frac{b - a}{c}$ avec $a < c < b$. Donc $\frac1b < \frac1c < \frac1a$, d'où l'encadrement.
# Raccord dérivable
Trouver $a$ et $b$ pour que $f(x) = x^2$ si $x \le 1$ et $f(x) = ax + b$ si $x > 1$ soit dérivable en $1$.
Continuité : $a + b = 1$. Dérivées latérales égales : $a = 2$. Donc $b = -1$.
`,
  "developpements-limites": R`
# DL directs
Donner le DL à l'ordre $3$ en $0$ de $e^{2x}$ et de $\ln(1 - x)$.
$e^{2x} = 1 + 2x + 2x^2 + \frac43 x^3 + o(x^3)$. $\ln(1-x) = -x - \frac{x^2}{2} - \frac{x^3}{3} + o(x^3)$.
# Équivalents
Donner un équivalent simple en $0$ de $\sqrt{1+x} - 1$, de $\tan x$ et de $e^{x^2} - 1$.
$\sqrt{1+x} - 1 \sim \frac{x}{2}$, $\tan x \sim x$ et $e^{x^2} - 1 \sim x^2$.
# Limite avec DL
Calculer $\lim_{x \to 0} \frac{e^x - 1 - x}{x^2}$.
$e^x = 1 + x + \frac{x^2}{2} + o(x^2)$, donc le quotient tend vers $\frac12$.
# Produit
Donner le DL à l'ordre $3$ en $0$ de $\sin x\, e^{x}$.
$\left(x - \frac{x^3}{6}\right)\left(1 + x + \frac{x^2}{2}\right)$ tronqué donne $x + x^2 + \left(\frac12 - \frac16\right)x^3 = x + x^2 + \frac{x^3}{3} + o(x^3)$.
# Composition
Donner le DL à l'ordre $4$ en $0$ de $\ln(\cos x)$.
$\cos x = 1 + u$ avec $u = -\frac{x^2}{2} + \frac{x^4}{24} + o(x^4)$. $\ln(1+u) = u - \frac{u^2}{2} + o(u^2)$, donc $-\frac{x^2}{2} + \frac{x^4}{24} - \frac{x^4}{8} = -\frac{x^2}{2} - \frac{x^4}{12} + o(x^4)$.
# Position de la tangente
$f(x) = \sqrt{1 + x + x^2}$. Donner le DL à l'ordre $2$ en $0$, la tangente et la position de la courbe.
Avec $u = x + x^2$ : $1 + \frac{u}{2} - \frac{u^2}{8} = 1 + \frac{x}{2} + \frac{3}{8}x^2 + o(x^2)$. Tangente $y = 1 + \frac{x}{2}$, et la courbe est au-dessus près de $0$.
# Limite exponentielle
Calculer $\lim_{n \to +\infty} \left(1 + \frac{3}{n}\right)^n$.
On écrit $e^{n\ln(1 + 3/n)}$. $\ln\left(1 + \frac3n\right) = \frac3n + o\left(\frac1n\right)$, donc l'exposant tend vers $3$ et la limite est $e^3$.
`,
};
