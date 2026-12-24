const R = String.raw;

export default {
  animation: "auto",
  body: R`
## Nombres premiers
:def Nombre premier | Un entier $p \ge 2$ dont les seuls diviseurs positifs sont $1$ et $p$. Un entier $\ge 2$ non premier est composé. $1$ n'est pas premier.
:thm Plus petit diviseur | Le plus petit diviseur $d > 1$ de $n \ge 2$ est premier. Si $n$ est composé, $d \le \sqrt{n}$.
:thm Infinité | Il existe une infinité de nombres premiers.
Le **crible d'Ératosthène** liste les premiers jusqu'à $N$ : on entoure le premier nombre libre et on barre ses multiples.
:ex $199$ est-il premier ?
= $\sqrt{199} < 15$ : il suffit de tester $2, 3, 5, 7, 11, 13$.
= Aucun ne divise $199$ : il est premier.
:check Pour tester $n$, il faut essayer tous les entiers jusqu'à $n - 1$. | false | Les premiers jusqu'à $\sqrt{n}$ suffisent.

## Décomposition en facteurs premiers
:thm Théorème fondamental | Tout entier $n \ge 2$ s'écrit de façon unique $n = p_1^{\alpha_1} p_2^{\alpha_2} \cdots p_r^{\alpha_r}$ avec $p_1 < \dots < p_r$ premiers.
- le PGCD prend les premiers communs avec le plus petit exposant
- le PPCM prend tous les premiers avec le plus grand exposant
- le nombre de diviseurs est $(\alpha_1 + 1) \cdots (\alpha_r + 1)$
:ex Décomposer $360$ et compter ses diviseurs.
= $360 = 2^3 \cdot 3^2 \cdot 5$.
= $(3+1)(2+1)(1+1) = 24$ diviseurs.
:check $2^2 \cdot 3$ et $2 \cdot 3^2$ ont pour PGCD $6$. | true | Plus petits exposants : $2 \cdot 3$.

## Congruences
:def Congruence | $a \equiv b \pmod{n}$ si $n \mid a - b$, c'est-à-dire si $a$ et $b$ ont le même reste dans la division par $n$.
C'est une relation d'équivalence sur $\mathbb{Z}$. Les classes forment $\mathbb{Z}/n\mathbb{Z} = \{\bar{0}, \bar{1}, \dots, \overline{n-1}\}$.
:thm Compatibilité | Si $a \equiv b$ et $c \equiv d \pmod n$ alors $a + c \equiv b + d$, $ac \equiv bd$ et $a^k \equiv b^k \pmod n$.
:ex Trouver le reste de $7^{100}$ dans la division par $5$.
= $7 \equiv 2$ et $2^4 = 16 \equiv 1 \pmod 5$.
= $2^{100} = (2^4)^{25} \equiv 1$.
= Le reste est $1$.
:warn On ne simplifie pas sans précaution : $2 \cdot 3 \equiv 2 \cdot 0 \pmod 6$ mais $3 \not\equiv 0$.
:check $ac \equiv bc \pmod n$ avec $c \wedge n = 1$ donne $a \equiv b \pmod n$. | true | Par le théorème de Gauss.

## Équations $ax \equiv b \pmod{n}$
:thm Résolution | L'équation a des solutions si et seulement si $d = a \wedge n$ divise $b$. Il y a alors $d$ classes de solutions modulo $n$.
:def Inversible | $\bar{a}$ est inversible dans $\mathbb{Z}/n\mathbb{Z}$ si et seulement si $a \wedge n = 1$. L'inverse se calcule avec Bézout.
:thm Corps | $\mathbb{Z}/p\mathbb{Z}$ est un corps si et seulement si $p$ est premier.
:ex Résoudre $6x \equiv 9 \pmod{15}$.
= $d = 6 \wedge 15 = 3$ divise $9$ : on divise tout par $3$, $2x \equiv 3 \pmod 5$.
= L'inverse de $2$ modulo $5$ est $3$, donc $x \equiv 9 \equiv 4 \pmod 5$.
= Modulo $15$ : $x \in \{4, 9, 14\}$.
:check $4$ est inversible modulo $10$. | false | $4 \wedge 10 = 2$.

## Théorèmes d'Euler et de Fermat
:def Indicatrice d'Euler | $\varphi(n)$ est le nombre d'entiers de $\{1, \dots, n\}$ premiers avec $n$.
- si $p$ est premier, $\varphi(p) = p - 1$ et $\varphi(p^k) = p^k - p^{k-1}$
- si $a \wedge b = 1$, $\varphi(ab) = \varphi(a)\varphi(b)$
:thm Euler | Si $a \wedge n = 1$, alors $a^{\varphi(n)} \equiv 1 \pmod n$.
:thm Petit théorème de Fermat | Si $p$ est premier et $p \nmid a$, alors $a^{p-1} \equiv 1 \pmod p$. Pour tout $a$, $a^p \equiv a \pmod p$.
:ex Quels sont les deux derniers chiffres de $3^{402}$ ?
= $\varphi(100) = \varphi(4)\varphi(25) = 2 \times 20 = 40$.
= $3^{40} \equiv 1 \pmod{100}$ et $402 = 400 + 2$.
= $3^{402} \equiv 9$ : les deux derniers chiffres sont $09$.
:check $\varphi(12) = 4$. | true | Les entiers $1, 5, 7, 11$.

## Théorème des restes chinois
:thm Restes chinois | Si $m \wedge n = 1$, le système $x \equiv a \pmod m$, $x \equiv b \pmod n$ a une solution unique modulo $mn$.
:ex Résoudre $x \equiv 2 \pmod 3$ et $x \equiv 3 \pmod 5$.
= $x = 3k + 2$ avec $3k + 2 \equiv 3 \pmod 5$, soit $3k \equiv 1$.
= L'inverse de $3$ modulo $5$ est $2$, donc $k \equiv 2$.
= $x \equiv 8 \pmod{15}$.
:tip Le chiffrement RSA repose sur Euler et sur la difficulté de factoriser un grand entier.
:check Le système $x \equiv 1 \pmod 4$, $x \equiv 2 \pmod 6$ a une solution. | false | Le premier impose $x$ impair, le second $x$ pair.
`,
  exercises: [
    { title: R`Reste d'une puissance`, q: R`Trouver le reste de $2^{2026}$ dans la division par $7$.`, solution: R`$2^3 = 8 \equiv 1$. $2026 = 3 \times 675 + 1$, donc $2^{2026} \equiv 2$.` },
    { title: R`Critère de divisibilité`, q: R`Montrer qu'un entier est divisible par $9$ si et seulement si la somme de ses chiffres l'est.`, solution: R`$10 \equiv 1 \pmod 9$, donc $10^k \equiv 1$ et $n = \sum a_k 10^k \equiv \sum a_k \pmod 9$.` },
    { title: R`Équation`, q: R`Résoudre $7x \equiv 4 \pmod{11}$.`, solution: R`$7 \times 8 = 56 \equiv 1$, donc l'inverse de $7$ est $8$. $x \equiv 32 \equiv 10 \pmod{11}$.` },
    { title: R`Système`, q: R`Résoudre $x \equiv 3 \pmod 7$ et $x \equiv 5 \pmod{9}$.`, solution: R`$x = 7k + 3 \equiv 5 \pmod 9$, soit $7k \equiv 2$. L'inverse de $7$ modulo $9$ est $4$, donc $k \equiv 8$. $x \equiv 59 \pmod{63}$.` },
    { title: R`Fermat`, q: R`Montrer que $13$ divise $a^{13} - a$ pour tout entier $a$, puis que $30$ divise $a^5 - a$.`, solution: R`La première affirmation est le petit théorème de Fermat.
$a^5 - a$ est divisible par $5$ (Fermat), et $a^5 - a = a(a-1)(a+1)(a^2+1)$ contient trois entiers consécutifs, donc divisible par $6$. Comme $5 \wedge 6 = 1$, $30$ le divise.` },
  ],
  quiz: [
    { q: R`Lequel est premier ?`, choices: [R`$91$`, R`$87$`, R`$51$`, R`$97$`], answer: 3, why: R`$91 = 7 \times 13$, $87 = 3 \times 29$, $51 = 3 \times 17$.` },
    { q: R`Le nombre de diviseurs de $2^3 \cdot 5^2$ est :`, choices: [R`$12$`, R`$6$`, R`$5$`, R`$10$`], answer: 0, why: R`$4 \times 3$.` },
    { q: R`$17 \equiv ? \pmod 5$`, choices: [R`$3$`, R`$2$`, R`$1$`, R`$4$`], answer: 1, why: R`$17 = 3 \times 5 + 2$.` },
    { q: R`L'inverse de $3$ modulo $7$ est :`, choices: [R`$2$`, R`$3$`, R`$5$`, R`$4$`], answer: 2, why: R`$3 \times 5 = 15 \equiv 1$.` },
    { q: R`$\varphi(7)$ vaut :`, choices: [R`$6$`, R`$7$`, R`$5$`, R`$3$`], answer: 0, why: R`$p - 1$ pour $p$ premier.` },
    { q: R`Le petit théorème de Fermat donne, si $p \nmid a$ :`, choices: [R`$a^p \equiv 1$`, R`$a^{p+1} \equiv 1$`, R`$a \equiv 1$`, R`$a^{p-1} \equiv 1 \pmod p$`], answer: 3, why: R`Énoncé du théorème.` },
    { q: R`$\mathbb{Z}/n\mathbb{Z}$ est un corps quand $n$ est :`, choices: [R`pair`, R`premier`, R`impair`, R`un carré`], answer: 1, why: R`Tous les éléments non nuls sont inversibles.` },
    { q: R`$3x \equiv 2 \pmod 6$ :`, choices: [R`a une solution`, R`a trois solutions`, R`n'a pas de solution`, R`a six solutions`], answer: 2, why: R`$3$ ne divise pas $2$.` },
  ],
};
