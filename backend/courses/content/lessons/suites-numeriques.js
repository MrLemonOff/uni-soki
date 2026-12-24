const R = String.raw;

export default {
  animation: "auto",
  body: R`
## Définir une suite
:def Suite réelle | Une application $u : \mathbb{N} \to \mathbb{R}$. On note $u_n$ au lieu de $u(n)$ et $(u_n)$ la suite.
Une suite peut être donnée de trois façons :
- par une formule explicite, comme $u_n = \frac{1}{n^2 + 1}$
- par récurrence, comme $u_0 = 1$ et $u_{n+1} = \sqrt{u_n + 4}$, ou $F_{n+2} = F_{n+1} + F_n$ (Fibonacci)
- de façon implicite : $x_n$ est la solution positive de $x^3 + x = n$
On additionne et on multiplie les suites terme à terme.
:ex Calculer $F_5$ pour $F_0 = 1$, $F_1 = 1$.
= $F_2 = 2$, $F_3 = 3$, $F_4 = 5$.
= $F_5 = F_4 + F_3 = 8$.
:check La suite définie par $u_{n+1} = 2u_n$ est entièrement connue sans donner $u_0$. | false | Il faut le premier terme.

## Bornes et sens de variation
:def Suite bornée | $(u_n)$ est majorée s'il existe $M$ tel que $u_n \le M$ pour tout $n$, minorée s'il existe $m$ tel que $u_n \ge m$. Bornée : $\exists M,\ \forall n,\ \lvert u_n \rvert \le M$.
:def Monotonie | Croissante : $u_{n+1} \ge u_n$ pour tout $n$. Décroissante : $u_{n+1} \le u_n$. Monotone : l'une des deux.
:tip On étudie le signe de $u_{n+1} - u_n$. Si tous les termes sont strictement positifs, on peut comparer $\frac{u_{n+1}}{u_n}$ à $1$.
:ex Étudier la monotonie de $u_n = \sum_{k=1}^{n} \frac{1}{n+k}$ pour $n \ge 1$.
= $u_{n+1} - u_n = \frac{1}{2n+1} + \frac{1}{2n+2} - \frac{1}{n+1}$.
= $u_{n+1} - u_n = \frac{1}{(2n+1)(2n+2)} > 0$.
= La suite est strictement croissante.
:warn Il existe des suites ni croissantes ni décroissantes, comme $(-1)^n$.
:check Toute suite bornée est monotone. | false | $(-1)^n$ est bornée et n'est pas monotone.

## Convergence et divergence
:def Limite finie | $u_n \to \ell$ si $\forall \varepsilon > 0,\ \exists n_0,\ \forall n \ge n_0,\ \lvert u_n - \ell \rvert \le \varepsilon$.
:def Limite infinie | $u_n \to +\infty$ si $\forall A \in \mathbb{R},\ \exists n_0,\ \forall n \ge n_0,\ u_n > A$.
Une suite est divergente lorsqu'elle n'a pas de limite, ou que sa limite est infinie.
:thm Unicité | La limite d'une suite convergente est unique.
:thm Convergente donc bornée | Toute suite convergente est bornée.
La réciproque est fausse : $(-1)^n$ est bornée mais diverge.
:ex Montrer avec la définition que $\frac{1}{n} \to 0$.
= Soit $\varepsilon > 0$. Par Archimède, il existe $n_0 > \frac{1}{\varepsilon}$.
= Pour $n \ge n_0$, $\left|\frac{1}{n} - 0\right| = \frac{1}{n} \le \frac{1}{n_0} < \varepsilon$.
:check Une suite non bornée ne peut pas converger. | true | C'est la contraposée de « convergente donc bornée ».

## Opérations et comparaison
Si $u_n \to \ell$ et $v_n \to \ell'$ alors :
> $\alpha u_n + v_n \to \alpha\ell + \ell' \qquad u_n v_n \to \ell\ell' \qquad |u_n| \to |\ell|$
et si $\ell' \ne 0$, $\frac{u_n}{v_n} \to \frac{\ell}{\ell'}$.
:thm Ordre et limites | Si $u_n \le v_n$ à partir d'un certain rang et si les deux convergent, alors $\lim u_n \le \lim v_n$.
:thm Théorème des gendarmes | Si $u_n \le v_n \le w_n$ à partir d'un certain rang et $\lim u_n = \lim w_n = \ell$, alors $v_n \to \ell$.
:ex Trouver la limite de $u_n = \frac{3n + 5(-1)^n}{2n}$.
= $u_n = \frac{3}{2} + \frac{5(-1)^n}{2n}$.
= $\frac{3}{2} - \frac{5}{2n} \le u_n \le \frac{3}{2} + \frac{5}{2n}$.
= Les deux bornes tendent vers $\frac{3}{2}$, donc $u_n \to \frac{3}{2}$.
:warn Une inégalité stricte $u_n < v_n$ ne donne à la limite qu'une inégalité large.
:check Si $u_n > 0$ pour tout $n$ et $(u_n)$ converge, sa limite est strictement positive. | false | $\frac{1}{n} > 0$ tend vers $0$.

## Suites monotones
:thm Convergence monotone | Une suite croissante et majorée converge vers $\sup\{u_n\}$. Une suite croissante non majorée tend vers $+\infty$. Énoncé analogue pour les suites décroissantes et minorées.
:ex Montrer que $u_n = \sum_{k=1}^{n} \frac{1}{k^2}$ converge.
= $u_{n+1} - u_n = \frac{1}{(n+1)^2} > 0$ : la suite est croissante.
= Pour $k \ge 2$, $\frac{1}{k^2} \le \frac{1}{k-1} - \frac{1}{k}$, donc $u_n \le 1 + 1 - \frac{1}{n} < 2$.
= Croissante et majorée, la suite converge.
:check Une suite décroissante à termes positifs converge. | true | Elle est minorée par $0$.

## Suites adjacentes
:def Suites adjacentes | $(u_n)$ croissante, $(v_n)$ décroissante et $v_n - u_n \to 0$.
:thm Théorème | Deux suites adjacentes convergent vers la même limite $\ell$, et $u_n \le \ell \le v_n$ pour tout $n$.
:ex Montrer que $u_n = \sum_{k=1}^{n} \frac{1}{k^2}$ et $v_n = u_n + \frac{2}{n+1}$ sont adjacentes.
= $(u_n)$ est croissante.
= $v_{n+1} - v_n = \frac{1}{(n+1)^2} + \frac{2}{n+2} - \frac{2}{n+1} = \frac{-n}{(n+1)^2(n+2)} < 0$.
= $v_n - u_n = \frac{2}{n+1} \to 0$. Les deux suites sont adjacentes.
:tip Les suites adjacentes donnent un encadrement de la limite, donc une valeur approchée avec une erreur connue.
:check Si $v_n - u_n \to 0$, alors $(u_n)$ et $(v_n)$ convergent. | false | Sans monotonie, $u_n = v_n = (-1)^n$ est un contre-exemple.
`,
  exercises: [
    { title: R`Définition de la limite`, q: R`Montrer avec la définition que $u_n = \frac{2n + 1}{n + 3}$ tend vers $2$.`, solution: R`$|u_n - 2| = \frac{5}{n+3}$. Soit $\varepsilon > 0$ : il suffit de prendre $n_0 > \frac{5}{\varepsilon}$, alors pour $n \ge n_0$, $\frac{5}{n+3} < \frac{5}{n_0} < \varepsilon$.` },
    { title: R`Racines`, q: R`Calculer $\lim (\sqrt{n^2 + 3n} - n)$.`, solution: R`On multiplie par la quantité conjuguée :
> $\sqrt{n^2+3n} - n = \frac{3n}{\sqrt{n^2+3n} + n} = \frac{3}{\sqrt{1 + 3/n} + 1}$
La limite est $\frac{3}{2}$.` },
    { title: R`Gendarmes`, q: R`Étudier $v_n = \sum_{k=1}^{n} \frac{n}{n^2 + k}$.`, solution: R`Chaque terme vérifie $\frac{n}{n^2+n} \le \frac{n}{n^2+k} \le \frac{n}{n^2+1}$.
En sommant $n$ termes : $\frac{n^2}{n^2+n} \le v_n \le \frac{n^2}{n^2+1}$.
Les deux bornes tendent vers $1$, donc $v_n \to 1$.` },
    { title: R`Monotone bornée`, q: R`Soit $u_0 = 0$ et $u_{n+1} = \sqrt{u_n + 6}$. Montrer que $(u_n)$ converge et trouver sa limite.`, solution: R`Par récurrence $0 \le u_n < 3$ : si $u_n < 3$ alors $u_{n+1} < \sqrt{9} = 3$.
$u_{n+1}^2 - u_n^2 = -(u_n - 3)(u_n + 2) > 0$, donc la suite est croissante.
Elle converge vers $\ell \ge 0$ avec $\ell = \sqrt{\ell + 6}$, soit $\ell^2 - \ell - 6 = 0$. Donc $\ell = 3$.` },
    { title: R`Suites adjacentes et e`, q: R`Soit $u_n = \sum_{k=0}^{n} \frac{1}{k!}$ et $v_n = u_n + \frac{1}{n \cdot n!}$ pour $n \ge 1$. Montrer qu'elles sont adjacentes.`, solution: R`$u_{n+1} - u_n = \frac{1}{(n+1)!} > 0$.
$v_{n+1} - v_n = \frac{1}{(n+1)!} + \frac{1}{(n+1)(n+1)!} - \frac{1}{n \cdot n!} = \frac{-1}{n(n+1)(n+1)!} < 0$.
Enfin $v_n - u_n = \frac{1}{n \cdot n!} \to 0$. La limite commune est le nombre $e$.` },
  ],
  quiz: [
    { q: R`$\lim \frac{4n^2 - 1}{2n^2 + 5}$ vaut :`, choices: [R`$4$`, R`$0$`, R`$2$`, R`$+\infty$`], answer: 2, why: R`Le quotient des termes dominants est $2$.` },
    { q: R`Une suite croissante et majorée :`, choices: [R`converge`, R`diverge`, R`est constante`, R`tend vers $+\infty$`], answer: 0, why: R`Théorème de la convergence monotone.` },
    { q: R`Laquelle est bornée et divergente ?`, choices: [R`$\frac{1}{n}$`, R`$n$`, R`$\frac{n}{n+1}$`, R`$(-1)^n$`], answer: 3, why: R`Elle oscille entre $-1$ et $1$.` },
    { q: R`Pour appliquer le théorème des gendarmes, il faut :`, choices: [R`des suites monotones`, R`deux bornes de même limite`, R`des termes positifs`, R`une suite géométrique`], answer: 1, why: R`Les deux suites encadrantes doivent avoir la même limite.` },
    { q: R`Deux suites adjacentes :`, choices: [R`ont des limites différentes`, R`sont constantes`, R`divergent`, R`ont la même limite`], answer: 3, why: R`C'est le théorème des suites adjacentes.` },
    { q: R`$\lim \frac{(-1)^n}{n}$ vaut :`, choices: [R`$0$`, R`$1$`, R`$-1$`, R`n'existe pas`], answer: 0, why: R`$\left|\frac{(-1)^n}{n}\right| = \frac{1}{n} \to 0$.` },
    { q: R`Si $u_n \ge n$ pour tout $n$, alors :`, choices: [R`$(u_n)$ est bornée`, R`$(u_n)$ converge vers $0$`, R`$u_n \to +\infty$`, R`on ne peut rien dire`], answer: 2, why: R`Comparaison avec une suite qui tend vers $+\infty$.` },
    { q: R`Pour $u_n > 0$ et $\frac{u_{n+1}}{u_n} < 1$ pour tout $n$, la suite est :`, choices: [R`croissante`, R`décroissante`, R`non monotone`, R`constante`], answer: 1, why: R`$u_{n+1} < u_n$.` },
  ],
};
