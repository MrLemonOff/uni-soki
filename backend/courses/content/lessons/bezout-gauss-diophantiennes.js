const R = String.raw;

export default {
  animation: "auto",
  body: R`
## Relation de Bézout
:thm Bézout | Il existe des entiers $u$ et $v$ tels que $au + bv = a \wedge b$.
:thm Théorème de Bézout | $a$ et $b$ sont premiers entre eux si et seulement s'il existe $u, v$ avec $au + bv = 1$.
:warn S'il existe $u, v$ avec $au + bv = c$ et $c \ne 1$, on sait seulement que $a \wedge b$ divise $c$.
:thm Corollaire | Les diviseurs communs à $a$ et $b$ sont les diviseurs de $a \wedge b$.
:check Si $au + bv = 2$ alors $a \wedge b = 2$. | false | $3 \times 1 + 1 \times (-1) = 2$ et $3 \wedge 1 = 1$.

## Trouver les coefficients
On remonte l'algorithme d'Euclide en exprimant chaque reste.
:ex Trouver $u, v$ tels que $59u + 17v = 1$.
= $59 = 3 \times 17 + 8$ et $17 = 2 \times 8 + 1$.
= $1 = 17 - 2 \times 8$.
= $1 = 17 - 2(59 - 3 \times 17) = 7 \times 17 - 2 \times 59$.
= $u = -2$ et $v = 7$.
:code python
def bezout(a, b):
    if b == 0:
        return a, 1, 0
    d, u, v = bezout(b, a % b)
    return d, v, u - (a // b) * v
:end
:check Les coefficients de Bézout sont uniques. | false | On peut ajouter $kb$ à $u$ et retrancher $ka$ à $v$.

## Théorème de Gauss
:thm Gauss | Si $a \mid bc$ et $a \wedge b = 1$, alors $a \mid c$.
La preuve : $au + bv = 1$ donne $acu + bcv = c$, et $a$ divise les deux termes.
:thm Corollaire | Si $a \mid n$, $b \mid n$ et $a \wedge b = 1$, alors $ab \mid n$.
:ex Résoudre $7x = 12y$ dans $\mathbb{Z}^2$.
= $7$ divise $12y$ et $7 \wedge 12 = 1$, donc $7 \mid y$ : $y = 7k$.
= Alors $7x = 84k$, $x = 12k$.
= Solutions : $(12k, 7k)$, $k \in \mathbb{Z}$.
:check Si $4 \mid n$ et $6 \mid n$ alors $24 \mid n$. | false | $12$ est un contre-exemple : $4$ et $6$ ne sont pas premiers entre eux.

## Équation diophantienne $ax + by = c$
:thm Existence | L'équation $ax + by = c$ a des solutions entières si et seulement si $a \wedge b$ divise $c$.
Méthode :
1. calculer $d = a \wedge b$ et vérifier que $d \mid c$
2. diviser par $d$ pour obtenir $a'x + b'y = c'$ avec $a' \wedge b' = 1$
3. trouver une solution particulière $(x_0, y_0)$ avec Bézout
4. soustraire et appliquer Gauss
:thm Solution générale | $x = x_0 + b'k$ et $y = y_0 - a'k$, avec $k \in \mathbb{Z}$.
:ex Résoudre $59x + 17y = 5$.
= $59 \wedge 17 = 1$ et $59 \times (-2) + 17 \times 7 = 1$.
= En multipliant par $5$ : $x_0 = -10$, $y_0 = 35$.
= $59(x + 10) = -17(y - 35)$. Par Gauss, $17 \mid x + 10$.
= $x = -10 + 17k$ et $y = 35 - 59k$.
:check $6x + 9y = 5$ a des solutions entières. | false | $3$ divise le membre de gauche mais pas $5$.

## Problèmes concrets
Une équation diophantienne apparaît dès qu'on cherche des quantités entières : pièces, billets, lots.
:ex Payer exactement $50$ DH avec des pièces de $2$ DH et de $5$ DH. Combien de façons ?
= $2x + 5y = 50$ avec $x, y \ge 0$.
= $2x = 5(10 - y)$, donc $5 \mid x$ : $x = 5k$ et $y = 10 - 2k$.
= $k$ va de $0$ à $5$ : il y a $6$ façons.
:tip Après la solution générale, n'oublie pas les contraintes du problème (positivité).
:check Une équation $ax + by = c$ qui a une solution en a une infinité (avec $a, b$ non nuls). | true | La solution générale dépend d'un entier $k$.
`,
  exercises: [
    { title: R`Bézout`, q: R`Trouver $u, v$ tels que $240u + 46v = 240 \wedge 46$.`, solution: R`$240 = 5 \times 46 + 10$, $46 = 4 \times 10 + 6$, $10 = 6 + 4$, $6 = 4 + 2$. Le PGCD est $2$.
En remontant : $2 = 6 - 4 = 2 \times 6 - 10 = 2 \times 46 - 9 \times 10 = 47 \times 46 - 9 \times 240$. Donc $u = -9$, $v = 47$.` },
    { title: R`Diophantienne`, q: R`Résoudre $12x + 15y = 21$.`, solution: R`On divise par $3$ : $4x + 5y = 7$. Solution particulière $(-2, 3)$.
$4(x+2) = -5(y - 3)$, donc $x = -2 + 5k$ et $y = 3 - 4k$.` },
    { title: R`Gauss`, q: R`Montrer que $n(n+1)(n+2)$ est divisible par $6$.`, solution: R`Parmi trois entiers consécutifs, l'un est pair et l'un est multiple de $3$. Comme $2 \wedge 3 = 1$, $6$ divise le produit.` },
    { title: R`Inverse`, q: R`Montrer que si $a \wedge n = 1$, il existe $b$ tel que $n$ divise $ab - 1$. Le trouver pour $a = 5$, $n = 13$.`, solution: R`Bézout : $au + nv = 1$, donc $b = u$ convient. $5 \times 8 = 40 = 3 \times 13 + 1$ : $b = 8$.` },
    { title: R`Problème`, q: R`Un nombre $n < 200$ laisse le reste $2$ dans la division par $7$ et $3$ dans la division par $11$. Le trouver.`, solution: R`$n = 7x + 2 = 11y + 3$, donc $7x - 11y = 1$. Solution particulière $(8, 5)$, puis $x = 8 + 11k$.
$n = 58 + 77k$, soit $n \in \{58, 135\}$.` },
  ],
  quiz: [
    { q: R`$ax + by = c$ admet des solutions entières si :`, choices: [R`$a \wedge b$ divise $c$`, R`$c$ divise $a$`, R`$a > b$`, R`$c$ est premier`], answer: 0, why: R`Théorème d'existence.` },
    { q: R`Gauss : $a \mid bc$ et $a \wedge b = 1$ donnent :`, choices: [R`$a \mid b$`, R`$b \mid a$`, R`$a \mid c$`, R`$c \mid a$`], answer: 2, why: R`Énoncé du théorème.` },
    { q: R`Une solution de $3x + 5y = 1$ est :`, choices: [R`$(1, 1)$`, R`$(2, -1)$`, R`$(-1, 2)$`, R`$(5, -3)$`], answer: 1, why: R`$6 - 5 = 1$.` },
    { q: R`Les coefficients de Bézout se trouvent par :`, choices: [R`le crible d'Ératosthène`, R`la récurrence`, R`la contraposée`, R`Euclide en remontant`], answer: 3, why: R`On exprime les restes.` },
    { q: R`Les solutions de $2x = 3y$ sont :`, choices: [R`$(2k, 3k)$`, R`$(3k, 2k)$`, R`$(k, k)$`, R`$(3, 2)$ seulement`], answer: 1, why: R`Par Gauss.` },
    { q: R`$14x + 21y = 10$ :`, choices: [R`a une solution unique`, R`a une infinité de solutions`, R`n'a pas de solution entière`, R`a deux solutions`], answer: 2, why: R`$7$ ne divise pas $10$.` },
    { q: R`$a$ et $b$ sont premiers entre eux si et seulement si :`, choices: [R`$au + bv = 1$ pour certains $u, v$`, R`ils sont premiers`, R`ils sont consécutifs`, R`$ab$ est impair`], answer: 0, why: R`Théorème de Bézout.` },
    { q: R`Si $5 \mid n$ et $8 \mid n$, alors sûrement :`, choices: [R`$13 \mid n$`, R`$80 \mid n$`, R`$16 \mid n$`, R`$40 \mid n$`], answer: 3, why: R`$5 \wedge 8 = 1$.` },
  ],
};
