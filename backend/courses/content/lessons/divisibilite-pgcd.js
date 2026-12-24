const R = String.raw;

export default {
  animation: "auto",
  body: R`
## Divisibilité dans $\mathbb{Z}$
:def Diviseur | $a$ divise $b$, noté $a \mid b$, s'il existe $k \in \mathbb{Z}$ tel que $b = ka$.
- $a \mid b$ et $b \mid c$ donnent $a \mid c$
- $a \mid b$ et $a \mid c$ donnent $a \mid (bu + cv)$ pour tous entiers $u, v$
- $a \mid b$ et $b \mid a$ donnent $a = \pm b$
:ex Trouver les $n \in \mathbb{Z}$ tels que $n - 2$ divise $n + 3$.
= $n - 2$ divise $n - 2$, donc il divise la différence $5$.
= $n - 2 \in \{-5, -1, 1, 5\}$.
= $n \in \{-3, 1, 3, 7\}$.
:check Si $a \mid bc$ alors $a \mid b$ ou $a \mid c$. | false | $4 \mid 2 \times 2$ mais $4$ ne divise pas $2$.

## Division euclidienne
:thm Division euclidienne | Pour $a \in \mathbb{Z}$ et $b \in \mathbb{N}^*$, il existe un unique couple $(q, r)$ tel que $a = bq + r$ avec $0 \le r < b$.
:ex Diviser $-47$ par $6$.
= $-47 = 6 \times (-8) + 1$.
= Le quotient est $-8$, le reste $1$.
:warn Le reste est toujours positif ou nul, même quand $a$ est négatif.
:check $b$ divise $a$ si et seulement si le reste est nul. | true | $a = bq$ exactement.

## Numération en base $b$
:thm Écriture en base b | Pour $b \ge 2$, tout entier $n \ge 0$ s'écrit de façon unique $n = a_k b^k + \dots + a_1 b + a_0$ avec $0 \le a_i < b$.
On obtient les chiffres par divisions euclidiennes successives par $b$, en lisant les restes du dernier au premier.
:ex Écrire $45$ en base $2$.
= $45 = 2 \times 22 + 1$, $22 = 2 \times 11 + 0$, $11 = 2 \times 5 + 1$.
= $5 = 2 \times 2 + 1$, $2 = 2 \times 1 + 0$, $1 = 2 \times 0 + 1$.
= $45 = (101101)_2$.
:check En base $16$, le chiffre $F$ vaut $15$. | true | Les chiffres vont de $0$ à $9$ puis de $A$ à $F$.

## PGCD et PPCM
:def PGCD | Le plus grand diviseur commun à $a$ et $b$ (non tous deux nuls), noté $a \wedge b$.
:def PPCM | Le plus petit multiple commun strictement positif, noté $a \vee b$.
:def Premiers entre eux | $a \wedge b = 1$.
:thm Relation | $(a \wedge b)(a \vee b) = |ab|$.
:thm Homogénéité | Pour $k > 0$ : $ka \wedge kb = k(a \wedge b)$. Si $d = a \wedge b$, alors $a = da'$ et $b = db'$ avec $a' \wedge b' = 1$.
:ex Trouver $a \le b$ naturels avec $a \wedge b = 6$ et $a \vee b = 72$.
= $a = 6a'$, $b = 6b'$ avec $a' \wedge b' = 1$.
= $6a'b' = 72$, donc $a'b' = 12$.
= $(a', b') = (1, 12)$ ou $(3, 4)$, soit $(a, b) = (6, 72)$ ou $(18, 24)$.
:check Deux entiers consécutifs sont premiers entre eux. | true | Leur différence $1$ est divisible par tout diviseur commun.

## Algorithme d'Euclide
:thm Lemme d'Euclide | Si $a = bq + r$, alors $a \wedge b = b \wedge r$.
On divise, puis on remplace $(a, b)$ par $(b, r)$. Le dernier reste non nul est le PGCD.
:ex Calculer $1071 \wedge 462$.
= $1071 = 462 \times 2 + 147$.
= $462 = 147 \times 3 + 21$.
= $147 = 21 \times 7 + 0$.
= $1071 \wedge 462 = 21$.
:code python
def pgcd(a, b):
    while b != 0:
        a, b = b, a % b
    return a
:end
:check L'algorithme d'Euclide se termine toujours. | true | Les restes forment une suite strictement décroissante d'entiers naturels.
`,
  exercises: [
    { title: R`Diviseurs`, q: R`Déterminer les $n \in \mathbb{Z}$ tels que $2n + 1$ divise $n + 8$.`, solution: R`$2n+1$ divise $2(n + 8) - (2n + 1) = 15$. Donc $2n + 1 \in \{\pm1, \pm3, \pm5, \pm15\}$, soit $n \in \{-8, -3, -2, -1, 0, 1, 2, 7\}$.
Réciproquement, $2n+1$ étant impair, il divise bien $n + 8$.` },
    { title: R`Base 7`, q: R`Convertir $(352)_7$ en base $10$ puis $200$ en base $7$.`, solution: R`$(352)_7 = 3 \times 49 + 5 \times 7 + 2 = 184$.
$200 = 7 \times 28 + 4$, $28 = 7 \times 4 + 0$, $4 = 7 \times 0 + 4$ : $200 = (404)_7$.` },
    { title: R`Euclide`, q: R`Calculer $2024 \wedge 748$ et $2024 \vee 748$.`, solution: R`$2024 = 2 \times 748 + 528$, $748 = 528 + 220$, $528 = 2 \times 220 + 88$, $220 = 2 \times 88 + 44$, $88 = 2 \times 44$. Le PGCD est $44$.
Le PPCM vaut $\frac{2024 \times 748}{44} = 34408$.` },
    { title: R`Premiers entre eux`, q: R`Montrer que pour tout $n$, $2n + 3$ et $n + 1$ sont premiers entre eux.`, solution: R`Un diviseur commun divise $(2n+3) - 2(n+1) = 1$. Le PGCD est $1$.` },
    { title: R`Factorisation`, q: R`Montrer que $a - b$ divise $a^n - b^n$ et en déduire que $7$ divise $9^n - 2^n$.`, solution: R`$a^n - b^n = (a - b)(a^{n-1} + a^{n-2}b + \dots + b^{n-1})$. Avec $a = 9$ et $b = 2$, $a - b = 7$.` },
  ],
  quiz: [
    { q: R`Le reste de $-7$ divisé par $3$ est :`, choices: [R`$-1$`, R`$1$`, R`$2$`, R`$-2$`], answer: 2, why: R`$-7 = 3 \times (-3) + 2$.` },
    { q: R`$48 \wedge 18$ vaut :`, choices: [R`$6$`, R`$3$`, R`$9$`, R`$12$`], answer: 0, why: R`Euclide : $48, 18, 12, 6, 0$.` },
    { q: R`$(1101)_2$ vaut :`, choices: [R`$11$`, R`$13$`, R`$14$`, R`$9$`], answer: 1, why: R`$8 + 4 + 1$.` },
    { q: R`$(a \wedge b)(a \vee b)$ égale :`, choices: [R`$a + b$`, R`$a^2$`, R`$1$`, R`$\vert ab \vert$`], answer: 3, why: R`Relation PGCD-PPCM.` },
    { q: R`Si $d \mid a$ et $d \mid b$, alors $d$ divise :`, choices: [R`$a + b + 1$`, R`$au + bv$ pour tous $u, v$`, R`$\frac{a}{b}$`, R`$a^b + 1$`], answer: 1, why: R`Toute combinaison linéaire.` },
    { q: R`Le PPCM de $12$ et $15$ est :`, choices: [R`$180$`, R`$30$`, R`$60$`, R`$3$`], answer: 2, why: R`$\frac{180}{3}$.` },
    { q: R`Dans $a = bq + r$, on a :`, choices: [R`$0 \le r < b$`, R`$r < 0$`, R`$r \le b$`, R`$r > q$`], answer: 0, why: R`Condition de la division euclidienne.` },
    { q: R`$n$ et $n+2$ avec $n$ impair ont pour PGCD :`, choices: [R`$2$`, R`$n$`, R`$4$`, R`$1$`], answer: 3, why: R`Il divise $2$ et ne peut pas être pair.` },
  ],
};
