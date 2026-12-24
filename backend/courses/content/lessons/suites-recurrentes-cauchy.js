const R = String.raw;

export default {
  animation: "auto",
  body: R`
## Suites extraites
:def Suite extraite | $v_n = u_{\varphi(n)}$ où $\varphi : \mathbb{N} \to \mathbb{N}$ est strictement croissante. On a toujours $\varphi(n) \ge n$.
:thm Limite d'une suite extraite | Si $u_n \to \ell$, toute suite extraite tend aussi vers $\ell$.
:tip Pour prouver qu'une suite diverge, il suffit d'extraire deux suites de limites différentes.
:thm Termes pairs et impairs | $u_n \to \ell$ si et seulement si $u_{2n} \to \ell$ et $u_{2n+1} \to \ell$.
:ex La suite $u_n = \cos(n\pi) + \frac{1}{n+1}$ converge-t-elle ?
= $u_{2n} = 1 + \frac{1}{2n+1} \to 1$.
= $u_{2n+1} = -1 + \frac{1}{2n+2} \to -1$.
= Les limites diffèrent : la suite diverge.
:check Si une suite extraite converge, alors la suite converge. | false | $(-1)^{2n} = 1$ converge, pas $(-1)^n$.

## Bolzano-Weierstrass et suites de Cauchy
:thm Bolzano-Weierstrass | De toute suite réelle bornée, on peut extraire une suite convergente.
:def Suite de Cauchy | $\forall \varepsilon > 0,\ \exists n_0,\ \forall n \ge n_0,\ \forall m \ge n_0,\ \lvert u_n - u_m \rvert < \varepsilon$.
:thm Critère de Cauchy | Dans $\mathbb{R}$, une suite converge si et seulement si elle est de Cauchy.
L'intérêt : on prouve la convergence sans connaître la limite.
:ex Montrer que $H_n = \sum_{k=1}^{n} \frac{1}{k}$ diverge.
= $H_{2n} - H_n = \sum_{k=n+1}^{2n} \frac{1}{k} \ge n \times \frac{1}{2n} = \frac{1}{2}$.
= La suite n'est donc pas de Cauchy : elle diverge.
= Comme elle est croissante, $H_n \to +\infty$.
:warn $u_{n+1} - u_n \to 0$ ne suffit pas pour être de Cauchy : $\ln n$ en est un contre-exemple.
:check Une suite de Cauchy de réels est toujours bornée. | true | Elle converge, donc elle est bornée.

## Suites arithmétiques et géométriques
:def Suite arithmétique | $u_{n+1} = u_n + r$. Alors $u_n = u_0 + nr$.
:def Suite géométrique | $u_{n+1} = q\,u_n$. Alors $u_n = u_0\,q^n$.
> $\sum_{k=0}^{n} u_k = \frac{(n+1)(u_0 + u_n)}{2} \ \text{(arithmétique)} \qquad \sum_{k=0}^{n} u_k = u_0\,\frac{1 - q^{n+1}}{1 - q} \ \text{(géométrique, } q \ne 1)$
:thm Limite de q puissance n | Si $q > 1$, $q^n \to +\infty$. Si $-1 < q < 1$, $q^n \to 0$. Si $q = 1$ la suite est constante. Si $q \le -1$ elle diverge.
:ex Calculer $S = 1 + \frac{1}{3} + \frac{1}{9} + \dots + \frac{1}{3^n}$ et sa limite.
= Somme géométrique de raison $\frac{1}{3}$ : $S_n = \frac{1 - 3^{-(n+1)}}{1 - 1/3}$.
= $S_n \to \frac{3}{2}$.
:check La somme $1 + 2 + 4 + \dots + 2^n$ vaut $2^{n+1} - 1$. | true | Formule géométrique avec $q = 2$.

## Suites arithmético-géométriques
:def Suite arithmético-géométrique | $u_{n+1} = a\,u_n + b$ avec $a \ne 1$.
La méthode tient en trois temps :
1. chercher le point fixe $\alpha = a\alpha + b$
2. poser $v_n = u_n - \alpha$, qui est géométrique de raison $a$
3. revenir à $u_n = \alpha + a^n (u_0 - \alpha)$
:ex $u_0 = 1$ et $u_{n+1} = \frac{1}{3}u_n + 4$.
= Point fixe : $\alpha = \frac{\alpha}{3} + 4$, soit $\alpha = 6$.
= $v_n = u_n - 6$ vérifie $v_{n+1} = \frac{1}{3}v_n$ et $v_0 = -5$.
= $u_n = 6 - 5\left(\frac{1}{3}\right)^n \to 6$.
:check Pour $u_{n+1} = 2u_n - 3$ avec $u_0 = 3$, la suite est constante. | true | $3$ est le point fixe.

## Critère de d'Alembert
:thm d'Alembert | Soit $u_n > 0$ tel que $\frac{u_{n+1}}{u_n} \to \ell$. Si $\ell < 1$ alors $u_n \to 0$. Si $\ell > 1$ alors $u_n \to +\infty$. Si $\ell = 1$ on ne peut pas conclure.
:ex Trouver la limite de $u_n = \frac{5^n}{n!}$.
= $\frac{u_{n+1}}{u_n} = \frac{5}{n+1} \to 0 < 1$.
= Donc $u_n \to 0$.
:tip Ce critère est idéal quand le terme contient des factorielles ou des puissances.
:check Si $\frac{u_{n+1}}{u_n} \to 1$, alors $(u_n)$ converge. | false | $u_n = n$ a ce rapport limite et tend vers $+\infty$.

## Suites définies par $u_{n+1} = f(u_n)$
:thm Point fixe | Si $u_n \to \ell$ et si $f$ est continue en $\ell$, alors $f(\ell) = \ell$.
Plan d'étude :
1. trouver un intervalle $I$ stable : $f(I) \subset I$
2. si $f$ est croissante, $(u_n)$ est monotone, son sens est donné par le signe de $u_1 - u_0$
3. conclure avec la convergence monotone puis résoudre $f(x) = x$
:ex $u_0 = 1$, $u_{n+1} = \sqrt{u_n + 1}$.
= Par récurrence $1 \le u_n \le 2$ et la suite est croissante.
= Elle converge vers $\ell \ge 1$ avec $\ell^2 = \ell + 1$.
= $\ell = \frac{1 + \sqrt{5}}{2}$, le nombre d'or.
:warn Si $f$ est décroissante, $(u_n)$ n'est en général pas monotone : on étudie $(u_{2n})$ et $(u_{2n+1})$.
:check Résoudre $f(x) = x$ suffit à prouver que la suite converge. | false | Cela donne seulement les limites possibles.
`,
  exercises: [
    { title: R`Suites extraites`, q: R`Montrer que $u_n = \sin\left(\frac{n\pi}{2}\right)$ diverge.`, solution: R`$u_{4n+1} = 1$ et $u_{4n+3} = -1$. Deux suites extraites ont des limites différentes, donc $(u_n)$ diverge.` },
    { title: R`Arithmético-géométrique`, q: R`$u_0 = 5$ et $u_{n+1} = \frac{1}{2}u_n + 1$. Exprimer $u_n$ et calculer $S_n = \sum_{k=0}^{n} u_k$.`, solution: R`Le point fixe est $2$. $v_n = u_n - 2$ est géométrique de raison $\frac{1}{2}$ avec $v_0 = 3$, donc $u_n = 2 + \frac{3}{2^n}$.
$S_n = 2(n+1) + 3 \cdot \frac{1 - 2^{-(n+1)}}{1/2} = 2n + 8 - \frac{3}{2^n}$.` },
    { title: R`d'Alembert`, q: R`Étudier la limite de $\frac{n!}{n^n}$.`, solution: R`$\frac{u_{n+1}}{u_n} = \frac{(n+1)\,n^n}{(n+1)^{n+1}} = \left(\frac{n}{n+1}\right)^n \to \frac{1}{e} < 1$. Donc $u_n \to 0$.` },
    { title: R`Moyenne arithmético-géométrique`, q: R`Soient $a, b \ge 0$, $u_0 = a$, $v_0 = b$, $u_{n+1} = \frac{u_n + v_n}{2}$ et $v_{n+1} = \sqrt{u_n v_n}$. Montrer que les deux suites convergent vers la même limite.`, solution: R`$(\sqrt{x} - \sqrt{y})^2 \ge 0$ donne $\sqrt{xy} \le \frac{x+y}{2}$, donc $v_n \le u_n$ pour $n \ge 1$.
Alors $u_{n+1} \le u_n$ et $v_{n+1} \ge v_n$ : $(u_n)$ décroît, $(v_n)$ croît, et elles sont bornées par $v_1$ et $u_1$. Elles convergent vers $\ell_1$ et $\ell_2$.
En passant à la limite dans $u_{n+1} = \frac{u_n+v_n}{2}$ : $\ell_1 = \frac{\ell_1 + \ell_2}{2}$, donc $\ell_1 = \ell_2$.` },
    { title: R`Récurrence décroissante`, q: R`$u_0 = 2$ et $u_{n+1} = \frac{u_n}{2} + \frac{1}{u_n}$. Montrer que $(u_n)$ converge vers $\sqrt{2}$.`, solution: R`$u_{n+1} - \sqrt{2} = \frac{(u_n - \sqrt{2})^2}{2u_n} \ge 0$, donc $u_n \ge \sqrt{2}$.
$u_{n+1} - u_n = \frac{2 - u_n^2}{2u_n} \le 0$ : la suite décroît et est minorée.
Sa limite vérifie $\ell = \frac{\ell}{2} + \frac{1}{\ell}$, soit $\ell^2 = 2$ et $\ell = \sqrt{2}$.` },
  ],
  quiz: [
    { q: R`Bolzano-Weierstrass s'applique aux suites :`, choices: [R`croissantes`, R`bornées`, R`positives`, R`de limite infinie`], answer: 1, why: R`Toute suite bornée admet une suite extraite convergente.` },
    { q: R`Dans $\mathbb{R}$, une suite de Cauchy est :`, choices: [R`monotone`, R`divergente`, R`convergente`, R`constante`], answer: 2, why: R`C'est le critère de Cauchy.` },
    { q: R`Pour $u_{n+1} = 3u_n - 4$, le point fixe est :`, choices: [R`$2$`, R`$-4$`, R`$\frac{4}{3}$`, R`$-2$`], answer: 0, why: R`$\alpha = 3\alpha - 4$ donne $\alpha = 2$.` },
    { q: R`$\lim \left(-\frac{2}{3}\right)^n$ vaut :`, choices: [R`$1$`, R`n'existe pas`, R`$+\infty$`, R`$0$`], answer: 3, why: R`La raison est entre $-1$ et $1$.` },
    { q: R`La suite $H_n = 1 + \frac{1}{2} + \dots + \frac{1}{n}$ :`, choices: [R`converge vers $2$`, R`converge vers $e$`, R`tend vers $+\infty$`, R`est bornée`], answer: 2, why: R`Elle n'est pas de Cauchy et elle croît.` },
    { q: R`Si $\frac{u_{n+1}}{u_n} \to \frac{1}{2}$ avec $u_n > 0$, alors $u_n \to$ :`, choices: [R`$\frac{1}{2}$`, R`$0$`, R`$+\infty$`, R`$1$`], answer: 1, why: R`Critère de d'Alembert avec $\ell < 1$.` },
    { q: R`Pour $u_{n+1} = f(u_n)$ avec $f$ croissante, la suite est :`, choices: [R`monotone`, R`toujours croissante`, R`périodique`, R`bornée`], answer: 0, why: R`Le sens dépend du signe de $u_1 - u_0$.` },
    { q: R`Une limite possible de $u_{n+1} = u_n^2$ est :`, choices: [R`$2$`, R`$-1$`, R`$4$`, R`$1$`], answer: 3, why: R`Les points fixes sont $0$ et $1$.` },
  ],
};
