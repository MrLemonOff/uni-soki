const R = String.raw;

export default {
  animation: "auto",
  body: R`
## Les ensembles de nombres
L'analyse se construit sur l'ensemble des réels. Avant d'y arriver, rappelons les ensembles qu'il contient.
- $\mathbb{N} = \{0, 1, 2, \dots\}$ : les entiers naturels
- $\mathbb{Z}$ : les entiers relatifs
- $\mathbb{D} = \left\{\frac{p}{10^k} : p \in \mathbb{Z},\ k \in \mathbb{N}\right\}$ : les décimaux
- $\mathbb{Q} = \left\{\frac{p}{q} : p \in \mathbb{Z},\ q \in \mathbb{N}^*\right\}$ : les rationnels
> $\mathbb{N} \subset \mathbb{Z} \subset \mathbb{D} \subset \mathbb{Q} \subset \mathbb{R}$
:thm Écriture décimale | Un réel est rationnel si et seulement si son écriture décimale est finie ou périodique à partir d'un certain rang.
:ex Écrire $x = 2{,}4545\dots$ (la période est $45$) sous forme de fraction.
= On multiplie par $100$ pour décaler d'une période : $100x = 245{,}4545\dots$
= On soustrait : $100x - x = 243$, donc $99x = 243$.
= $x = \frac{243}{99} = \frac{27}{11}$, c'est bien un rationnel.
:thm Irrationalité | Il n'existe aucun rationnel $x$ tel que $x^2 = 2$.
La preuve se fait par l'absurde : si $\sqrt{2} = \frac{p}{q}$ avec $p$ et $q$ premiers entre eux, alors $p^2 = 2q^2$, donc $p$ est pair, puis $q$ est pair. Contradiction.
:check Le réel $0{,}101001000100001\dots$ (un zéro de plus à chaque fois) est rationnel. | false | Son écriture décimale est infinie et jamais périodique.

## Ordre, majorants et minorants
:def Relation d'ordre | Une relation $\preceq$ sur $E$ qui est réflexive, antisymétrique et transitive. L'ordre est total si deux éléments quelconques sont toujours comparables.
La relation $\le$ est un ordre total sur $\mathbb{R}$. La divisibilité sur $\mathbb{N}^*$ est un ordre qui n'est pas total : ni $2$ ne divise $3$, ni $3$ ne divise $2$.
:def Majorant, minorant | $M$ majore $A$ si $\forall x \in A,\ x \le M$. $m$ minore $A$ si $\forall x \in A,\ m \le x$. Une partie majorée et minorée est bornée.
:def Plus grand élément | $a = \max A$ si $a \in A$ et $a$ majore $A$. S'il existe, il est unique. De même pour $\min A$.
:ex La partie $A = [0, 1[$ a-t-elle un maximum ?
= Les majorants de $A$ sont les réels de $[1, +\infty[$.
= Aucun d'eux n'appartient à $A$ : $A$ est majorée mais n'a pas de maximum.
= Par contre $\min A = 0$.
:check Toute partie majorée de $\mathbb{R}$ admet un maximum. | false | $]0, 1[$ est majorée mais n'a pas de plus grand élément.

## Borne supérieure et borne inférieure
:def Borne supérieure | $\sup A$ est le plus petit des majorants de $A$. $\inf A$ est le plus grand des minorants.
:thm Axiome de la borne supérieure | Toute partie non vide et majorée de $\mathbb{R}$ admet une borne supérieure dans $\mathbb{R}$. Toute partie non vide et minorée admet une borne inférieure.
C'est la propriété qui distingue $\mathbb{R}$ de $\mathbb{Q}$ : l'ensemble $\{x \in \mathbb{Q} : x^2 < 2\}$ est majoré mais n'a pas de borne supérieure dans $\mathbb{Q}$.
:thm Caractérisation par epsilon | $M = \sup A$ si et seulement si $M$ majore $A$ et, pour tout $\varepsilon > 0$, il existe $x \in A$ tel que $M - \varepsilon < x \le M$. De même $m = \inf A$ si et seulement si $m$ minore $A$ et, pour tout $\varepsilon > 0$, il existe $x \in A$ tel que $m \le x < m + \varepsilon$.
:ex Déterminer $\sup$ et $\inf$ de $A = \left\{1 - \frac{1}{n} : n \in \mathbb{N}^*\right\}$.
= Pour tout $n \ge 1$, $0 \le 1 - \frac{1}{n} < 1$.
= $0$ est atteint pour $n = 1$, donc $\inf A = \min A = 0$.
= $1$ majore $A$. Soit $\varepsilon > 0$ : pour $n > \frac{1}{\varepsilon}$ on a $1 - \frac{1}{n} > 1 - \varepsilon$.
= Donc $\sup A = 1$, et ce n'est pas un maximum.
:tip Pour montrer que $M = \sup A$ : d'abord $M$ majore, ensuite on ne peut pas descendre en dessous de $M$.
:check Si $\sup A$ appartient à $A$, alors $\sup A = \max A$. | true | C'est alors un majorant qui appartient à $A$.

## La propriété d'Archimède et la partie entière
:thm Archimède | Pour tout réel $x$, il existe un entier naturel $n$ tel que $x < n$.
Si ce n'était pas le cas, $\mathbb{N}$ serait majoré et aurait une borne supérieure $M$. Il existerait alors $n \in \mathbb{N}$ avec $n > M - 1$, donc $n + 1 > M$ : contradiction.
:def Partie entière | Pour tout réel $x$, il existe un unique $n \in \mathbb{Z}$ tel que $n \le x < n + 1$. On note $n = E(x)$.
:ex Calculer $E(3{,}7)$, $E(-3{,}7)$ et résoudre $E(2x) = 5$.
= $E(3{,}7) = 3$ car $3 \le 3{,}7 < 4$.
= $E(-3{,}7) = -4$ car $-4 \le -3{,}7 < -3$.
= $E(2x) = 5$ équivaut à $5 \le 2x < 6$, soit $x \in \left[\frac{5}{2}, 3\right[$.
:warn Pour un nombre négatif, la partie entière n'est pas la partie avant la virgule.
:check Pour tout réel $x$, $E(x + 1) = E(x) + 1$. | true | Ajouter $1$ à l'encadrement $n \le x < n + 1$ donne $n + 1 \le x + 1 < n + 2$.

## Valeur absolue et intervalles
:def Valeur absolue | $\lvert x \rvert = x$ si $x \ge 0$ et $-x$ si $x < 0$.
- $\sqrt{x^2} = |x|$ et $|xy| = |x|\,|y|$
- $|x| < r \iff -r < x < r$
- $|x + y| \le |x| + |y|$ (inégalité triangulaire)
- $\big||x| - |y|\big| \le |x - y|$
:def Intervalle | Une partie $I$ de $\mathbb{R}$ telle que tout réel compris entre deux éléments de $I$ appartient à $I$.
:ex Résoudre $|x - 3| \le 2$.
= $|x - 3| \le 2$ signifie que la distance de $x$ à $3$ est au plus $2$.
= $-2 \le x - 3 \le 2$, donc $x \in [1, 5]$.
:check Pour tous réels $x$ et $y$, $\lvert x - y \rvert \le \lvert x \rvert - \lvert y \rvert$. | false | Prends $x = 0$ et $y = 1$ : on aurait $1 \le -1$.

## Densité et approximations décimales
:thm Densité | Entre deux réels distincts, il existe une infinité de rationnels et une infinité d'irrationnels. On dit que $\mathbb{Q}$ et $\mathbb{R} \setminus \mathbb{Q}$ sont denses dans $\mathbb{R}$.
:def Approximations décimales | À la précision $10^{-n}$, l'approximation par défaut de $x$ est $\frac{E(10^n x)}{10^n}$ et l'approximation par excès est $\frac{E(10^n x) + 1}{10^n}$.
:ex Donner les approximations de $\sqrt{2}$ à $10^{-3}$ près.
= $\sqrt{2} = 1{,}41421\dots$ donc $E(1000\sqrt{2}) = 1414$.
= Par défaut : $1{,}414$. Par excès : $1{,}415$.
:check L'ensemble $\mathbb{Z}$ est dense dans $\mathbb{R}$. | false | Il n'y a aucun entier entre $0{,}2$ et $0{,}8$.
`,
  exercises: [
    { title: R`Fraction périodique`, q: R`Écrire $y = 0{,}272727\dots$ puis $z = 3{,}1666\dots$ sous forme de fractions irréductibles.`, solution: R`$100y - y = 27$ donc $y = \frac{27}{99} = \frac{3}{11}$.
$10z = 31{,}666\dots$ et $100z = 316{,}666\dots$, donc $90z = 285$ et $z = \frac{285}{90} = \frac{19}{6}$.` },
    { title: R`Bornes d'un ensemble`, q: R`Soit $B = \left\{(-1)^n + \frac{1}{n} : n \in \mathbb{N}^*\right\}$. Déterminer $\sup B$ et $\inf B$. Sont-ils atteints ?`, solution: R`Les termes pairs valent $1 + \frac{1}{2k}$, le plus grand est obtenu pour $k = 1$ : $\frac{3}{2}$.
Les termes impairs valent $-1 + \frac{1}{2k+1}$, ils sont strictement supérieurs à $-1$ et s'en approchent autant qu'on veut.
Donc $\sup B = \max B = \frac{3}{2}$ et $\inf B = -1$, non atteint.` },
    { title: R`Équation avec racine`, q: R`Résoudre dans $\mathbb{R}$ : $\sqrt{x + 3} = x - 3$.`, solution: R`Il faut $x - 3 \ge 0$, donc $x \ge 3$. En élevant au carré : $x + 3 = x^2 - 6x + 9$, soit $x^2 - 7x + 6 = 0$, de racines $1$ et $6$.
Seule $x = 6$ vérifie $x \ge 3$.` },
    { title: R`Inéquation avec valeur absolue`, q: R`Résoudre $|2x + 1| \ge 5$.`, solution: R`$|2x + 1| \ge 5$ équivaut à $2x + 1 \ge 5$ ou $2x + 1 \le -5$, soit $x \ge 2$ ou $x \le -3$.
L'ensemble des solutions est $]-\infty, -3] \cup [2, +\infty[$.` },
    { title: R`Sup d'une somme`, q: R`Soient $A$ et $B$ deux parties non vides majorées de $\mathbb{R}$ et $A + B = \{a + b : a \in A,\ b \in B\}$. Montrer que $\sup(A + B) = \sup A + \sup B$.`, solution: R`Pour tout $a \in A$ et $b \in B$, $a + b \le \sup A + \sup B$ : c'est un majorant.
Soit $\varepsilon > 0$. Il existe $a \in A$ avec $a > \sup A - \frac{\varepsilon}{2}$ et $b \in B$ avec $b > \sup B - \frac{\varepsilon}{2}$.
Alors $a + b > \sup A + \sup B - \varepsilon$. La caractérisation par epsilon conclut.` },
  ],
  quiz: [
    { q: R`Lequel de ces nombres est irrationnel ?`, choices: [R`$\frac{22}{7}$`, R`$0{,}333\dots$`, R`$\sqrt{9}$`, R`$\sqrt{3}$`], answer: 3, why: R`$\sqrt{3}$ n'est pas un quotient d'entiers.` },
    { q: R`La borne supérieure de $]0, 5[$ est :`, choices: [R`$4$`, R`$5$`, R`elle n'existe pas`, R`$+\infty$`], answer: 1, why: R`C'est le plus petit majorant.` },
    { q: R`$E(-0{,}5)$ vaut :`, choices: [R`$-1$`, R`$0$`, R`$-0{,}5$`, R`$1$`], answer: 0, why: R`$-1 \le -0{,}5 < 0$.` },
    { q: R`Dans $\mathbb{Q}$, l'ensemble $\{x : x^2 < 2\}$ :`, choices: [R`a un maximum`, R`n'est pas majoré`, R`est majoré sans borne supérieure`, R`est vide`], answer: 2, why: R`La borne serait $\sqrt{2}$, qui n'est pas rationnel.` },
    { q: R`$|x| < 3$ équivaut à :`, choices: [R`$x < 3$`, R`$-3 < x < 3$`, R`$x < -3$ ou $x > 3$`, R`$0 < x < 3$`], answer: 1, why: R`La distance de $x$ à $0$ est inférieure à $3$.` },
    { q: R`La borne inférieure de $\left\{\frac{1}{n} : n \in \mathbb{N}^*\right\}$ est :`, choices: [R`$1$`, R`$\frac{1}{2}$`, R`elle n'existe pas`, R`$0$`], answer: 3, why: R`Les termes s'approchent de $0$ sans l'atteindre.` },
    { q: R`La propriété d'Archimède affirme que :`, choices: [R`$\mathbb{N}$ n'est pas majoré dans $\mathbb{R}$`, R`$\mathbb{Q}$ est dense`, R`$\mathbb{R}$ est borné`, R`tout réel est rationnel`], answer: 0, why: R`Pour tout réel il existe un entier plus grand.` },
    { q: R`La divisibilité sur $\mathbb{N}^*$ est :`, choices: [R`un ordre total`, R`ni réflexive ni transitive`, R`un ordre non total`, R`une relation d'équivalence`], answer: 2, why: R`$2$ et $3$ ne sont pas comparables.` },
  ],
};
