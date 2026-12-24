const R = String.raw;

export default {
  animation: "auto",
  body: R`
## Définition d'une application
:def Application | $f : E \to F$ associe à tout élément $x$ de $E$ un unique élément $f(x)$ de $F$. $E$ est l'ensemble de départ, $F$ l'ensemble d'arrivée.
:def Graphe et égalité | Le graphe est $\{(x, f(x)) : x \in E\}$. Deux applications sont égales si elles ont même départ, même arrivée et $f(x) = g(x)$ pour tout $x$.
- l'identité $\mathrm{Id}_E : x \mapsto x$
- la restriction $f_{\vert A}$ à une partie $A$ de $E$
- la fonction caractéristique de $A$ : $\chi_A(x) = 1$ si $x \in A$, $0$ sinon
:ex Deux applications de $\{0, 1\}$ dans $\mathbb{R}$ : $f(x) = x$ et $g(x) = x^2$. Sont-elles égales ?
= $f(0) = g(0) = 0$ et $f(1) = g(1) = 1$.
= Même départ, même arrivée, mêmes valeurs : $f = g$.
:check Nier $f = g$ revient à dire $\forall x,\ f(x) \ne g(x)$. | false | Il suffit qu'il existe un $x$ avec $f(x) \ne g(x)$.

## Composition
:def Composée | Pour $f : E \to F$ et $g : F \to G$ : $g \circ f : E \to G$, $x \mapsto g(f(x))$.
La composition est associative mais pas commutative.
:ex $f(x) = x + 1$ et $g(x) = x^2$. Calculer $g \circ f$ et $f \circ g$.
= $(g \circ f)(x) = (x+1)^2$.
= $(f \circ g)(x) = x^2 + 1$.
= Les deux diffèrent.
:check $(h \circ g) \circ f = h \circ (g \circ f)$. | true | La composition est associative.

## Image directe et image réciproque
:def Image directe | $f(A) = \{f(x) : x \in A\}$ pour $A \subset E$.
:def Image réciproque | $f^{-1}(B) = \{x \in E : f(x) \in B\}$ pour $B \subset F$.
:warn $f^{-1}(B)$ existe toujours, même si $f$ n'est pas bijective. Ce peut être un singleton, une partie, tout $E$ ou l'ensemble vide.
- $f(A \cup B) = f(A) \cup f(B)$ et $f(A \cap B) \subset f(A) \cap f(B)$
- $f^{-1}(C \cup D) = f^{-1}(C) \cup f^{-1}(D)$ et $f^{-1}(C \cap D) = f^{-1}(C) \cap f^{-1}(D)$
:ex Pour $f(x) = x^2$ sur $\mathbb{R}$, trouver $f([-1, 2])$ et $f^{-1}([1, 4])$.
= $f([-1, 2]) = [0, 4]$.
= $1 \le x^2 \le 4$ donne $f^{-1}([1, 4]) = [-2, -1] \cup [1, 2]$.
:check $f(A \cap B) = f(A) \cap f(B)$ est toujours vrai. | false | $x^2$ avec $A = \{-1\}$, $B = \{1\}$ : $\emptyset$ contre $\{1\}$.

## Injection, surjection, bijection
:def Injective | $f(x) = f(x') \Rightarrow x = x'$ : deux éléments distincts ont des images distinctes.
:def Surjective | $\forall y \in F,\ \exists x \in E,\ f(x) = y$ : tout élément de l'arrivée est atteint.
:def Bijective | Injective et surjective : tout $y$ de $F$ a un unique antécédent.
:ex $f : \mathbb{R} \to \mathbb{R}$, $f(x) = x^2$ est-elle injective ? surjective ?
= $f(-1) = f(1)$ : pas injective.
= $-1$ n'a pas d'antécédent : pas surjective.
= De $\mathbb{R}^+$ dans $\mathbb{R}^+$, elle devient bijective.
:tip Le caractère injectif ou surjectif dépend des ensembles de départ et d'arrivée.
:check Une application injective entre deux ensembles finis de même cardinal est bijective. | true | Elle atteint autant d'éléments distincts que l'arrivée en contient.

## Application réciproque
:def Réciproque | Si $f$ est bijective, $f^{-1} : F \to E$ associe à $y$ son unique antécédent.
:thm Caractérisation | $f$ est bijective si et seulement s'il existe $g$ telle que $g \circ f = \mathrm{Id}_E$ et $f \circ g = \mathrm{Id}_F$. Alors $g = f^{-1}$.
:thm Composée de bijections | $(g \circ f)^{-1} = f^{-1} \circ g^{-1}$.
:thm Composition et propriétés | Si $g \circ f$ est injective, $f$ l'est. Si $g \circ f$ est surjective, $g$ l'est.
:ex Trouver la réciproque de $f(x) = 2x + 3$ sur $\mathbb{R}$.
= $y = 2x + 3$ équivaut à $x = \frac{y - 3}{2}$, unique pour tout $y$.
= $f$ est bijective et $f^{-1}(y) = \frac{y-3}{2}$.
:check Si $g \circ f$ est injective alors $g$ est injective. | false | C'est $f$ qui l'est forcément.
`,
  exercises: [
    { title: R`Homographie`, q: R`Soit $f : \mathbb{R} \setminus \{1\} \to \mathbb{R} \setminus \{2\}$, $f(x) = \frac{2x + 1}{x - 1}$. Montrer qu'elle est bijective et donner $f^{-1}$.`, solution: R`$y = \frac{2x+1}{x-1} \iff yx - y = 2x + 1 \iff x(y - 2) = y + 1 \iff x = \frac{y+1}{y-2}$.
Pour $y \ne 2$ la solution existe, est unique et différente de $1$. Donc $f^{-1}(y) = \frac{y+1}{y-2}$.` },
    { title: R`Injective, surjective`, q: R`Étudier $f : \mathbb{N} \to \mathbb{N}$, $n \mapsto n + 1$ et $g : \mathbb{N} \to \mathbb{N}$, $n \mapsto E(n/2)$.`, solution: R`$f$ est injective mais pas surjective ($0$ n'a pas d'antécédent). $g$ est surjective ($g(2m) = m$) mais pas injective ($g(0) = g(1)$).` },
    { title: R`Image réciproque`, q: R`Montrer que $f^{-1}(C \cap D) = f^{-1}(C) \cap f^{-1}(D)$.`, solution: R`$x \in f^{-1}(C \cap D) \iff f(x) \in C$ et $f(x) \in D \iff x \in f^{-1}(C)$ et $x \in f^{-1}(D)$.` },
    { title: R`Couples`, q: R`$f : \mathbb{R}^2 \to \mathbb{R}^2$, $(x, y) \mapsto (x + y, x - y)$. Est-elle bijective ?`, solution: R`$x + y = a$ et $x - y = b$ ont l'unique solution $x = \frac{a+b}{2}$, $y = \frac{a-b}{2}$. Oui, et $f^{-1}(a, b) = \left(\frac{a+b}{2}, \frac{a-b}{2}\right)$.` },
    { title: R`Composée`, q: R`Montrer que si $g \circ f$ est surjective alors $g$ est surjective.`, solution: R`Soit $z \in G$. Il existe $x$ avec $g(f(x)) = z$. Alors $y = f(x)$ est un antécédent de $z$ par $g$.` },
  ],
  quiz: [
    { q: R`$f$ est injective si :`, choices: [R`tout $y$ a un antécédent`, R`$f(x) = f(x') \Rightarrow x = x'$`, R`$f(x) = x$`, R`$E = F$`], answer: 1, why: R`Définition.` },
    { q: R`Pour $f(x) = x^2$, $f^{-1}(\{-4\})$ vaut :`, choices: [R`$\{-2, 2\}$`, R`$\{2\}$`, R`$\emptyset$`, R`$\{-2\}$`], answer: 2, why: R`Aucun réel n'a un carré négatif.` },
    { q: R`$(g \circ f)^{-1}$ égale :`, choices: [R`$g^{-1} \circ f^{-1}$`, R`$f \circ g$`, R`$f^{-1} \circ g$`, R`$f^{-1} \circ g^{-1}$`], answer: 3, why: R`L'ordre s'inverse.` },
    { q: R`Une surjection de $E$ fini sur $F$ impose :`, choices: [R`$\mathrm{card}\,E \ge \mathrm{card}\,F$`, R`$\mathrm{card}\,E \le \mathrm{card}\,F$`, R`$E = F$`, R`$\mathrm{card}\,F = 1$`], answer: 0, why: R`Chaque élément de $F$ a au moins un antécédent.` },
    { q: R`$\exp : \mathbb{R} \to \mathbb{R}$ est :`, choices: [R`bijective`, R`surjective non injective`, R`injective non surjective`, R`ni l'une ni l'autre`], answer: 2, why: R`Les négatifs ne sont pas atteints.` },
    { q: R`La fonction caractéristique prend les valeurs :`, choices: [R`$-1$ et $1$`, R`$0$ et $1$`, R`dans $\mathbb{N}$`, R`vrai seulement`], answer: 1, why: R`$1$ sur $A$, $0$ ailleurs.` },
    { q: R`$f(A \cup B)$ égale :`, choices: [R`$f(A) \cap f(B)$`, R`$f(A)$`, R`$f^{-1}(A \cup B)$`, R`$f(A) \cup f(B)$`], answer: 3, why: R`L'image directe respecte la réunion.` },
    { q: R`$g \circ f$ avec $f(x) = 2x$ et $g(x) = x + 1$ donne en $3$ :`, choices: [R`$7$`, R`$8$`, R`$6$`, R`$4$`], answer: 0, why: R`$g(6) = 7$.` },
  ],
};
