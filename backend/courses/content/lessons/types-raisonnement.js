const R = String.raw;

export default {
  animation: "auto",
  body: R`
## Contre-exemple
Pour montrer qu'une proposition « $\forall x \in E,\ P(x)$ » est fausse, il suffit de trouver **un seul** $x$ qui ne vérifie pas $P$ : c'est un contre-exemple.
:ex « Tout entier naturel est somme de trois carrés. » Vrai ou faux ?
= On teste : $0, 1, 2, 3, 4, 5, 6$ s'écrivent comme sommes de trois carrés.
= Pour $7$, les carrés disponibles sont $0, 1, 4$ et aucune somme de trois ne donne $7$.
= La proposition est fausse.
:check Des milliers d'exemples prouvent une proposition « pour tout ». | false | Seule une démonstration générale la prouve.

## Équivalences successives et déduction
Pour prouver $P \Leftrightarrow Q$, on peut enchaîner des équivalences $P \Leftrightarrow P_1 \Leftrightarrow P_2 \Leftrightarrow Q$.
Le raisonnement déductif part d'une propriété vraie $P$ et d'une implication vraie $P \Rightarrow Q$ pour conclure que $Q$ est vraie.
:ex Montrer que pour $a, b \ge 0$ : $\frac{a+b}{2} \ge \sqrt{ab}$.
= $\frac{a+b}{2} \ge \sqrt{ab} \Leftrightarrow a - 2\sqrt{ab} + b \ge 0$.
= $\Leftrightarrow (\sqrt{a} - \sqrt{b})^2 \ge 0$, ce qui est vrai.
:warn Élever au carré n'est une équivalence qu'entre quantités de même signe.
:check $x = y \Leftrightarrow x^2 = y^2$ pour tous réels. | false | Seul le sens direct est vrai.

## Raisonnement direct
Pour montrer $P \Rightarrow Q$, on suppose $P$ vraie et on en déduit $Q$.
:ex Montrer que si $n$ est impair, alors $n^2$ est impair.
= On suppose $n = 2k + 1$.
= $n^2 = 4k^2 + 4k + 1 = 2(2k^2 + 2k) + 1$.
= Donc $n^2$ est impair.
:check Dans un raisonnement direct, on commence par supposer la conclusion. | false | On suppose l'hypothèse.

## Disjonction de cas
On découpe l'ensemble en parties qui le recouvrent, puis on prouve la propriété sur chacune.
:ex Montrer que $n(n+1)$ est pair pour tout $n \in \mathbb{N}$.
= Si $n = 2k$ : $n(n+1) = 2k(2k+1)$, pair.
= Si $n = 2k+1$ : $n(n+1) = (2k+1)(2k+2) = 2(2k+1)(k+1)$, pair.
:ex Résoudre $|x - 1| + x = 3$.
= Si $x \ge 1$ : $2x - 1 = 3$, donc $x = 2$, qui convient.
= Si $x < 1$ : $1 = 3$, impossible.
= La seule solution est $2$.
:check Les cas doivent recouvrir tout l'ensemble étudié. | true | Sinon la preuve est incomplète.

## Contraposée
Comme $(P \Rightarrow Q) \Leftrightarrow (\overline{Q} \Rightarrow \overline{P})$, on peut supposer $Q$ fausse et montrer que $P$ est fausse.
:ex Montrer que si $n^2$ est pair, alors $n$ est pair.
= Contraposée : si $n$ est impair, alors $n^2$ est impair.
= C'est ce qu'on a prouvé par raisonnement direct.
:check La contraposée de $P \Rightarrow Q$ est $\overline{P} \Rightarrow \overline{Q}$. | false | C'est $\overline{Q} \Rightarrow \overline{P}$.

## Absurde
On suppose que la proposition à prouver est fausse et on aboutit à une contradiction.
:ex Montrer qu'il existe une infinité de nombres premiers.
= Supposons qu'il n'y en ait qu'un nombre fini $p_1, \dots, p_r$.
= $N = p_1 p_2 \cdots p_r + 1$ a un diviseur premier $p$.
= $p$ est l'un des $p_i$, donc divise $N - p_1 \cdots p_r = 1$. Contradiction.
:check Pour prouver $P \Rightarrow Q$ par l'absurde, on suppose $P$ vraie et $Q$ fausse. | true | On cherche alors une contradiction.

## Récurrence
:thm Principe de récurrence | Si $P(n_0)$ est vraie et si, pour tout $n \ge n_0$, $P(n) \Rightarrow P(n+1)$, alors $P(n)$ est vraie pour tout $n \ge n_0$.
1. initialisation : vérifier $P(n_0)$
2. hérédité : supposer $P(n)$ et prouver $P(n+1)$
3. conclure
Dans la **récurrence forte**, on suppose $P(n_0), \dots, P(n)$ toutes vraies.
:ex Montrer que $1 + 3 + \dots + (2n-1) = n^2$.
= Pour $n = 1$ : $1 = 1^2$.
= Si c'est vrai au rang $n$ : la somme au rang $n+1$ vaut $n^2 + 2n + 1 = (n+1)^2$.
:warn Oublier l'initialisation peut « prouver » des résultats faux.
:check L'hérédité seule suffit à prouver $P(n)$. | false | Il faut un point de départ.
`,
  exercises: [
    { title: R`Récurrence`, q: R`Montrer que $\sum_{k=1}^{n} k^2 = \frac{n(n+1)(2n+1)}{6}$.`, solution: R`Vrai pour $n = 1$. Si vrai au rang $n$, alors la somme au rang $n+1$ vaut $\frac{n(n+1)(2n+1)}{6} + (n+1)^2 = \frac{(n+1)(2n^2 + 7n + 6)}{6} = \frac{(n+1)(n+2)(2n+3)}{6}$.` },
    { title: R`Divisibilité`, q: R`Montrer que $7$ divise $3^{2n} - 2^n$ pour tout $n \in \mathbb{N}$.`, solution: R`$n = 0$ : $0$. $3^{2n+2} - 2^{n+1} = 9 \cdot 3^{2n} - 2 \cdot 2^n = 7 \cdot 3^{2n} + 2(3^{2n} - 2^n)$, somme de deux multiples de $7$.` },
    { title: R`Absurde`, q: R`Montrer que $\sqrt{3}$ est irrationnel.`, solution: R`Si $\sqrt{3} = \frac{p}{q}$ irréductible, $p^2 = 3q^2$ donc $3$ divise $p$. En posant $p = 3k$, $q^2 = 3k^2$ et $3$ divise $q$. Contradiction avec l'irréductibilité.` },
    { title: R`Contraposée`, q: R`Montrer que si $ab$ est impair, alors $a$ et $b$ sont impairs.`, solution: R`Contraposée : si $a$ ou $b$ est pair, par exemple $a = 2k$, alors $ab = 2kb$ est pair.` },
    { title: R`Disjonction de cas`, q: R`Montrer que $n^3 - n$ est divisible par $3$.`, solution: R`Selon le reste de $n$ modulo $3$ : $n = 3k$, $3k+1$ ou $3k+2$. Dans $n^3 - n = (n-1)n(n+1)$, l'un des trois facteurs consécutifs est toujours multiple de $3$.` },
  ],
  quiz: [
    { q: R`Pour réfuter « $\forall x,\ P(x)$ », il faut :`, choices: [R`une récurrence`, R`un contre-exemple`, R`la contraposée`, R`plusieurs exemples vrais`], answer: 1, why: R`Un seul suffit.` },
    { q: R`La récurrence s'applique aux propriétés indexées par :`, choices: [R`les réels`, R`les fonctions`, R`les rationnels`, R`les entiers naturels`], answer: 3, why: R`Elle avance d'un entier au suivant.` },
    { q: R`Dans un raisonnement par l'absurde, on suppose :`, choices: [R`la négation du résultat`, R`le résultat`, R`un exemple`, R`la réciproque`], answer: 0, why: R`Puis on cherche une contradiction.` },
    { q: R`Prouver $P \Rightarrow Q$ par contraposée, c'est prouver :`, choices: [R`$Q \Rightarrow P$`, R`$\overline{P} \Rightarrow \overline{Q}$`, R`$\overline{Q} \Rightarrow \overline{P}$`, R`$P \wedge Q$`], answer: 2, why: R`Même valeur de vérité.` },
    { q: R`Pour $|x - 2|$, les cas naturels sont :`, choices: [R`$x > 0$ et $x < 0$`, R`$x \ge 2$ et $x < 2$`, R`$x$ pair et impair`, R`$x = 2$ seulement`], answer: 1, why: R`Le signe de $x - 2$.` },
    { q: R`La première étape d'une récurrence est :`, choices: [R`l'hérédité`, R`la conclusion`, R`l'initialisation`, R`la contraposée`], answer: 2, why: R`Vérifier le premier rang.` },
    { q: R`Dans la récurrence forte, on suppose :`, choices: [R`$P(n+1)$`, R`$P(n)$ seule`, R`rien`, R`tous les rangs jusqu'à $n$`], answer: 3, why: R`$P(n_0)$ à $P(n)$.` },
    { q: R`Le produit de deux entiers consécutifs est :`, choices: [R`pair`, R`impair`, R`premier`, R`un carré`], answer: 0, why: R`L'un des deux est pair.` },
  ],
};
