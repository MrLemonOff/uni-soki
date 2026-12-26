const R = String.raw;

export default {
  "logique-propositions": R`
# Proposition ou non
Parmi : « $5 > 7$ », « Viens ici », « $x^2 \ge 0$ pour tout réel $x$ », « $x > 2$ », lesquelles sont des propositions ? Donner leur valeur.
« $5 > 7$ » est une proposition fausse. « $x^2 \ge 0$ pour tout réel $x$ » est une proposition vraie. Un ordre n'en est pas une, et « $x > 2$ » dépend de $x$.
# Nier une phrase
Nier : « Tous les étudiants ont une carte ou un badge ».
Il existe un étudiant qui n'a ni carte ni badge.
# Table de vérité
Dresser la table de $(P \Rightarrow Q) \wedge (Q \Rightarrow P)$ et reconnaître la proposition.
Elle vaut V, F, F, V pour $(V,V), (V,F), (F,V), (F,F)$ : c'est $P \Leftrightarrow Q$.
# Négation avec quantificateurs
Nier : $\forall x \in \mathbb{R},\ \exists n \in \mathbb{N},\ n > x$. La phrase de départ est-elle vraie ?
$\exists x \in \mathbb{R},\ \forall n \in \mathbb{N},\ n \le x$. La phrase de départ est vraie : il existe toujours un entier plus grand qu'un réel donné.
# Condition nécessaire, suffisante
Pour un entier $n$, « être multiple de $10$ » est-il nécessaire ou suffisant pour « être pair » ?
Suffisant : tout multiple de $10$ est pair. Pas nécessaire : $4$ est pair et n'est pas multiple de $10$.
# Prouver une équivalence logique
Montrer sans table que $P \Rightarrow (Q \Rightarrow R)$ équivaut à $(P \wedge Q) \Rightarrow R$.
$P \Rightarrow (Q \Rightarrow R)$ s'écrit $\overline{P} \vee \overline{Q} \vee R$. Par De Morgan, $\overline{P} \vee \overline{Q} = \overline{P \wedge Q}$. On obtient $\overline{P \wedge Q} \vee R$, soit $(P \wedge Q) \Rightarrow R$.
# L'énigme des boîtes
Le trésor est dans une seule de deux boîtes. A : « Le trésor est ici ». B : « Exactement une de ces deux étiquettes est vraie ». Où est-il ?
Si B est vraie, alors A est fausse. Si B est fausse, les étiquettes ont la même valeur, donc A est fausse aussi. Dans les deux cas A est fausse : le trésor est dans B.
`,
  "types-raisonnement": R`
# Contre-exemple
« Pour tout réel $x$, $x^2 \ge x$. » Vrai ou faux ?
Faux : pour $x = \frac12$, $x^2 = \frac14 < \frac12$.
# Preuve directe
Montrer que la somme de deux entiers impairs est paire.
$a = 2k + 1$ et $b = 2l + 1$ donnent $a + b = 2(k + l + 1)$, qui est pair.
# Récurrence sur une somme
Montrer que $\sum_{k=1}^{n} k^2 = \frac{n(n+1)(2n+1)}{6}$.
Pour $n = 1$ : $1 = \frac{1 \cdot 2 \cdot 3}{6}$. Si c'est vrai au rang $n$, on ajoute $(n+1)^2$ : $\frac{(n+1)(2n^2 + 7n + 6)}{6} = \frac{(n+1)(n+2)(2n+3)}{6}$, la formule au rang $n + 1$.
# Contraposée
Montrer que si $x + y > 10$ alors $x > 5$ ou $y > 5$.
Contraposée : si $x \le 5$ et $y \le 5$, alors $x + y \le 10$. C'est vrai en additionnant.
# Par cas
Montrer que $n^2 + n + 1$ est impair pour tout entier $n$.
$n(n+1)$ est pair : si $n$ est pair c'est clair, sinon $n + 1$ est pair. Donc $n(n+1) + 1$ est impair.
# Absurde
Montrer que $\sqrt3$ est irrationnel.
Si $\sqrt3 = \frac{p}{q}$ irréductible, alors $p^2 = 3q^2$, donc $3 \mid p$. On écrit $p = 3k$ : $9k^2 = 3q^2$, donc $q^2 = 3k^2$ et $3 \mid q$. Contradiction avec la fraction irréductible.
# Récurrence et inégalité
Montrer que $2^n \ge n^2$ pour tout $n \ge 4$.
$n = 4$ : $16 \ge 16$. Si $2^n \ge n^2$, alors $2^{n+1} \ge 2n^2$. Or $2n^2 - (n+1)^2 = n(n - 2) - 1 \ge 7$ pour $n \ge 4$. Donc $2^{n+1} \ge (n+1)^2$.
`,
  "ensembles-relations": R`
# Opérations
$A = \{1, 2, 3, 4\}$ et $B = \{3, 4, 5\}$. Donner $A \cup B$, $A \cap B$, $A \setminus B$ et $A \,\Delta\, B$.
$\{1, 2, 3, 4, 5\}$, $\{3, 4\}$, $\{1, 2\}$ et $\{1, 2, 5\}$.
# Parties
Écrire $\mathcal{P}(\{a, b\})$.
$\{\emptyset, \{a\}, \{b\}, \{a, b\}\}$ : $2^2 = 4$ parties.
# Langues
Dans une classe de $30$ étudiants, $18$ parlent anglais, $12$ espagnol et $5$ les deux. Combien ne parlent aucune des deux langues ?
$|A \cup E| = 18 + 12 - 5 = 25$. Il reste $30 - 25 = 5$ étudiants.
# Double inclusion
Montrer que $A \cap (B \cup C) = (A \cap B) \cup (A \cap C)$.
$x$ est dans le premier ensemble ssi $x \in A$ et ($x \in B$ ou $x \in C$), ssi ($x \in A$ et $x \in B$) ou ($x \in A$ et $x \in C$). Chaque étape est une équivalence : on a les deux inclusions.
# Équivalence sur les entiers
Sur $\mathbb{Z}$, $x \mathcal{R} y$ si $x - y$ est pair. Montrer que c'est une relation d'équivalence et donner les classes.
$x - x = 0$ est pair. Si $x - y$ est pair, $y - x$ aussi. La somme de deux pairs est paire : transitive. Deux classes : les pairs et les impairs.
# Équivalence sur les réels
Sur $\mathbb{R}$, $x \mathcal{R} y$ si $x^2 - y^2 = x - y$. Montrer que c'est une équivalence et trouver la classe de $x$.
La relation s'écrit $f(x) = f(y)$ avec $f(t) = t^2 - t$, donc c'est une équivalence. $(x - y)(x + y - 1) = 0$ : la classe de $x$ est $\{x, 1 - x\}$ (un seul élément si $x = \frac12$).
# Ordre et maximum
Sur $\{2, 3, 4, 6, 12\}$ avec la divisibilité, y a-t-il un plus grand et un plus petit élément ?
$12$ est divisible par tous : c'est le plus grand. Il n'y a pas de plus petit : $2$ ne divise pas $3$ et $3$ ne divise pas $2$. Ce sont deux éléments minimaux.
`,
  applications: R`
# Composer
$f(x) = x + 2$ et $g(x) = x^2$. Donner $g \circ f$ et $f \circ g$. Sont-elles égales ?
$(g \circ f)(x) = (x + 2)^2$ et $(f \circ g)(x) = x^2 + 2$. Non : en $0$ on trouve $4$ et $2$.
# Images
$f(x) = 2x - 1$ sur $\mathbb{R}$. Donner $f([0, 3])$ et $f^{-1}([1, 5])$.
$f([0, 3]) = [-1, 5]$. $1 \le 2x - 1 \le 5$ donne $f^{-1}([1, 5]) = [1, 3]$.
# Injective ? surjective ?
$f : \mathbb{N} \to \mathbb{N}$, $f(n) = n + 1$. Étudier l'injectivité et la surjectivité.
$n + 1 = m + 1$ donne $n = m$ : injective. $0$ n'a pas d'antécédent : non surjective.
# Trouver la réciproque
Montrer que $f : \mathbb{R} \to \mathbb{R}$, $f(x) = x^3 + 1$ est bijective et donner $f^{-1}$.
Pour tout $y$, $x^3 = y - 1$ a une unique solution réelle $x = \sqrt[3]{y - 1}$. Donc $f^{-1}(y) = \sqrt[3]{y - 1}$.
# Deux variables
$f : \mathbb{R}^2 \to \mathbb{R}^2$, $f(x, y) = (x + y, x - y)$. Montrer que $f$ est bijective.
$x + y = a$ et $x - y = b$ donnent $x = \frac{a+b}{2}$ et $y = \frac{a-b}{2}$ : une unique solution pour chaque $(a, b)$.
# Image d'une intersection
Montrer que $f(A \cap B) \subset f(A) \cap f(B)$ et donner un cas où l'égalité est fausse.
Si $y = f(x)$ avec $x \in A \cap B$, alors $y \in f(A)$ et $y \in f(B)$. Avec $f(x) = x^2$, $A = \{-1\}$ et $B = \{1\}$ : $f(A \cap B) = \emptyset$ mais $f(A) \cap f(B) = \{1\}$.
# Composée injective
Montrer que si $g \circ f$ est injective, alors $f$ est injective. $g$ l'est-elle toujours ?
Si $f(x) = f(x')$, alors $g(f(x)) = g(f(x'))$, donc $x = x'$. Pour $g$, non : $f : \mathbb{R}^+ \to \mathbb{R}$, $f(x) = x$ et $g(x) = x^2$ donnent $g \circ f$ injective, mais $g$ ne l'est pas.
`,
  "divisibilite-pgcd": R`
# Division euclidienne
Donner quotient et reste de $100$ par $7$, puis de $-100$ par $7$.
$100 = 7 \times 14 + 2$. $-100 = 7 \times (-15) + 5$ : le reste doit être entre $0$ et $6$.
# Changer de base
Écrire $75$ en base $2$ et en base $5$.
$75 = 64 + 8 + 2 + 1 = (1001011)_2$. $75 = 3 \times 25 = (300)_5$.
# Algorithme d'Euclide
Calculer $252 \wedge 198$ puis leur PPCM.
$252 = 198 + 54$, $198 = 3 \times 54 + 36$, $54 = 36 + 18$, $36 = 2 \times 18$. Le PGCD est $18$ et le PPCM $\frac{252 \times 198}{18} = 2772$.
# Carrelage
On carrelle une pièce de $540$ cm sur $360$ cm avec des carreaux carrés identiques, les plus grands possibles, sans couper. Taille et nombre ?
$540 \wedge 360 = 180$ : des carreaux de $180$ cm. Il en faut $3 \times 2 = 6$.
# Un PGCD qui dépend de n
Montrer que $(2n + 1) \wedge (3n + 1) = 1$ pour tout $n \in \mathbb{N}$.
Un diviseur commun $d$ divise $3(2n+1) - 2(3n+1) = 1$. Donc $d = 1$.
# Trouver deux entiers
Trouver les couples $(a, b)$ de $\mathbb{N}^*$, $a \le b$, avec $a + b = 60$ et $a \wedge b = 12$.
$a = 12a'$, $b = 12b'$ avec $a' + b' = 5$ et $a' \wedge b' = 1$ : $(1, 4)$ et $(2, 3)$. Donc $(12, 48)$ et $(24, 36)$.
# Divisibilité par récurrence
Montrer que $7 \mid 3^{2n+1} + 2^{n+2}$ pour tout $n \in \mathbb{N}$.
$n = 0$ : $3 + 4 = 7$. Ensuite $3^{2n+3} + 2^{n+3} = 9 \cdot 3^{2n+1} + 2 \cdot 2^{n+2} = 7 \cdot 3^{2n+1} + 2(3^{2n+1} + 2^{n+2})$ : somme de deux multiples de $7$.
`,
  "bezout-gauss-diophantiennes": R`
# Coefficients de Bézout
Trouver $u, v$ tels que $17u + 5v = 1$.
$17 = 3 \times 5 + 2$ et $5 = 2 \times 2 + 1$. $1 = 5 - 2 \times 2 = 5 - 2(17 - 3 \times 5) = 7 \times 5 - 2 \times 17$. Donc $u = -2$ et $v = 7$.
# Y a-t-il des solutions ?
Dire si ces équations ont des solutions entières : $8x + 12y = 20$, $8x + 12y = 10$.
$8 \wedge 12 = 4$. $4 \mid 20$ : oui, par exemple $(1, 1)$. $4 \nmid 10$ : non.
# Résoudre complètement
Résoudre $5x + 3y = 1$ dans $\mathbb{Z}^2$.
Solution particulière $(-1, 2)$. On a $5(x + 1) = 3(2 - y)$. Par Gauss, $3 \mid x + 1$. Solutions : $x = -1 + 3k$, $y = 2 - 5k$.
# Utiliser Gauss
Résoudre dans $\mathbb{Z}^2$ : $7x = 4y$.
$7 \mid 4y$ et $7 \wedge 4 = 1$ donc $7 \mid y$ : $y = 7k$ et $x = 4k$.
# Billets
Un guichet donne $310$ DH avec des billets de $20$ et de $50$ DH. Trouver toutes les façons.
$2x + 5y = 31$ avec $x, y \ge 0$. $y$ est impair : $y = 1, 3, 5$ donnent $x = 13, 8, 3$. Trois façons.
# Produit de deux diviseurs
Montrer que $6 \mid n(n+1)(2n+1)$ pour tout entier $n$.
$n(n+1)$ est pair. Modulo $3$ : si $n \equiv 0$ ou $n \equiv 2$, $n(n+1)$ est multiple de $3$ ; si $n \equiv 1$, $2n + 1 \equiv 0$. Comme $2 \wedge 3 = 1$, le produit $6$ divise.
# Des restes
Trouver le plus petit entier naturel $n$ tel que $n$ ait pour reste $2$ par $7$ et $3$ par $11$.
$n = 7x + 2 = 11y + 3$ donne $7x - 11y = 1$. Une solution est $x = 8$, $y = 5$ : $n = 58$. Les solutions sont $58 + 77k$, donc le plus petit est $58$.
`,
  "premiers-congruences": R`
# Premier ou pas
Dire si $113$, $119$ et $221$ sont premiers.
$113$ : pas divisible par $2, 3, 5, 7$ et $\sqrt{113} < 11$, donc premier. $119 = 7 \times 17$ et $221 = 13 \times 17$ sont composés.
# Décomposer
Décomposer $360$ et $84$, puis en déduire leur PGCD et leur PPCM.
$360 = 2^3 \cdot 3^2 \cdot 5$ et $84 = 2^2 \cdot 3 \cdot 7$. PGCD : $2^2 \cdot 3 = 12$. PPCM : $2^3 \cdot 3^2 \cdot 5 \cdot 7 = 2520$.
# Dernier chiffre
Trouver le dernier chiffre de $3^{2026}$.
$3^4 = 81 \equiv 1 \pmod{10}$ et $2026 = 4 \times 506 + 2$. Donc $3^{2026} \equiv 9$ : le dernier chiffre est $9$.
# Équation simple
Résoudre $5x \equiv 3 \pmod{12}$.
L'inverse de $5$ modulo $12$ est $5$ car $25 \equiv 1$. Donc $x \equiv 15 \equiv 3 \pmod{12}$.
# Avec Fermat
Trouver le reste de $2^{100}$ dans la division par $13$.
$2^{12} \equiv 1 \pmod{13}$ et $100 = 12 \times 8 + 4$. Donc $2^{100} \equiv 2^4 = 16 \equiv 3$.
# Divisibilité par 11
Montrer qu'un entier est divisible par $11$ si et seulement si la somme alternée de ses chiffres l'est. Tester $918\,082$.
$10 \equiv -1 \pmod{11}$, donc $10^k \equiv (-1)^k$. Pour $918082$ : $2 - 8 + 0 - 8 + 1 - 9 = -22$, multiple de $11$ : oui, il est divisible.
# Carrés modulo 4
Montrer qu'une somme de deux carrés n'est jamais congrue à $3$ modulo $4$.
Un carré vaut $0$ ou $1$ modulo $4$. Une somme de deux carrés vaut donc $0$, $1$ ou $2$ modulo $4$, jamais $3$.
`,
};
