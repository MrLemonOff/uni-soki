const R = String.raw;

export default {
  animation: "auto",
  body: R`
## L'instruction conditionnelle
:code text
SI condition ALORS
    instructions
SINON
    autres instructions
FIN SI
:end
La partie SINON est facultative. La condition est une expression booléenne.
:ex Afficher la valeur absolue de $x$.
:code text
LIRE(x)
SI x < 0 ALORS
    x <- -x
FIN SI
ECRIRE(x)
:end
:check La partie SINON est obligatoire. | false | On peut écrire un SI seul.

## Conditions imbriquées et choix multiple
:code text
SI note >= 16 ALORS
    ECRIRE("Très bien")
SINON SI note >= 12 ALORS
    ECRIRE("Bien")
SINON SI note >= 10 ALORS
    ECRIRE("Passable")
SINON
    ECRIRE("Rattrapage")
FIN SI
:end
Pour comparer une variable à plusieurs valeurs précises, on utilise SELON :
:code text
SELON jour
    CAS 6 : ECRIRE("samedi")
    CAS 7 : ECRIRE("dimanche")
    AUTRE : ECRIRE("semaine")
FIN SELON
:end
:check Dans une cascade de conditions, seule la première branche vraie s'exécute. | true | Les suivantes sont ignorées.

## La boucle POUR
On l'utilise quand le nombre de répétitions est connu.
:code text
s <- 0
POUR i DE 1 A n FAIRE
    s <- s + i
FIN POUR
:end
:ex Que vaut $s$ pour $n = 5$ ?
= $s$ prend les valeurs $1, 3, 6, 10, 15$.
= $s = 15 = \frac{n(n+1)}{2}$.
:check POUR i DE 1 A 0 ne s'exécute pas. | true | L'intervalle est vide avec un pas de $1$.

## La boucle TANT QUE
:code text
TANT QUE condition FAIRE
    instructions
FIN TANT QUE
:end
La condition est testée **avant** chaque tour : le corps peut ne jamais s'exécuter.
:ex Compter les chiffres d'un entier $n > 0$.
:code text
c <- 0
TANT QUE n > 0 FAIRE
    n <- n DIV 10
    c <- c + 1
FIN TANT QUE
:end
:warn Si rien dans le corps ne rapproche la condition de FAUX, la boucle est infinie.
:check Une boucle TANT QUE s'exécute toujours au moins une fois. | false | La condition peut être fausse dès le départ.

## La boucle REPETER
:code text
REPETER
    ECRIRE("Donnez une note entre 0 et 20")
    LIRE(note)
JUSQU'A note >= 0 ET note <= 20
:end
La condition est testée **après** le corps : il s'exécute au moins une fois. C'est la boucle idéale pour contrôler une saisie.
:tip POUR si on sait combien de tours, TANT QUE si on teste avant, REPETER si on agit avant de tester.
:check REPETER s'arrête quand la condition devient vraie. | true | On répète jusqu'à ce qu'elle soit vraie.

## Boucles imbriquées
:code text
POUR i DE 1 A n FAIRE
    POUR j DE 1 A i FAIRE
        ECRIRE("*")
    FIN POUR
    RETOUR_LIGNE
FIN POUR
:end
:ex Combien d'étoiles sont affichées pour $n = 4$ ?
= La ligne $i$ en affiche $i$.
= Total : $1 + 2 + 3 + 4 = 10$.
:check La boucle intérieure recommence à chaque tour de la boucle extérieure. | true | Elle est entièrement rejouée.
`,
  exercises: [
    { title: R`Parité et signe`, q: R`Lire un entier et dire s'il est positif, négatif ou nul, et pair ou impair.`, solution: R`:code text
LIRE(n)
SI n > 0 ALORS ECRIRE("positif")
SINON SI n < 0 ALORS ECRIRE("négatif")
SINON ECRIRE("nul")
FIN SI
SI n MOD 2 = 0 ALORS ECRIRE("pair")
SINON ECRIRE("impair")
FIN SI
:end` },
    { title: R`Factorielle`, q: R`Calculer $n!$ avec une boucle.`, solution: R`:code text
f <- 1
POUR i DE 2 A n FAIRE
    f <- f * i
FIN POUR
ECRIRE(f)
:end` },
    { title: R`Maximum d'une série`, q: R`Lire des entiers positifs jusqu'à la saisie de $0$ et afficher le plus grand.`, solution: R`:code text
max <- 0
REPETER
    LIRE(x)
    SI x > max ALORS max <- x
JUSQU'A x = 0
ECRIRE(max)
:end` },
    { title: R`Nombre premier`, q: R`Tester si un entier $n \ge 2$ est premier.`, solution: R`:code text
premier <- VRAI
d <- 2
TANT QUE d * d <= n ET premier FAIRE
    SI n MOD d = 0 ALORS premier <- FAUX
    d <- d + 1
FIN TANT QUE
:end` },
    { title: R`Table de multiplication`, q: R`Afficher les tables de $1$ à $9$.`, solution: R`:code text
POUR i DE 1 A 9 FAIRE
    POUR j DE 1 A 9 FAIRE
        ECRIRE(i, " x ", j, " = ", i * j)
    FIN POUR
FIN POUR
:end` },
  ],
  quiz: [
    { q: R`Quand le nombre de tours est connu, on choisit :`, choices: [R`POUR`, R`REPETER`, R`SELON`, R`SI`], answer: 0, why: R`La boucle à compteur.` },
    { q: R`REPETER exécute son corps au moins :`, choices: [R`zéro fois`, R`deux fois`, R`une fois`, R`dix fois`], answer: 2, why: R`Le test est à la fin.` },
    { q: R`POUR i DE 3 A 7 fait combien de tours ?`, choices: [R`$4$`, R`$5$`, R`$7$`, R`$3$`], answer: 1, why: R`$7 - 3 + 1$.` },
    { q: R`SELON sert à :`, choices: [R`répéter`, R`déclarer`, R`lire`, R`choisir selon une valeur`], answer: 3, why: R`Choix multiple.` },
    { q: R`Une boucle infinie apparaît quand :`, choices: [R`on lit une variable`, R`la condition ne devient jamais fausse`, R`on utilise SI`, R`$n = 0$`], answer: 1, why: R`Cas du TANT QUE.` },
    { q: R`Deux boucles imbriquées de $n$ tours font environ :`, choices: [R`$n$ tours`, R`$2n$ tours`, R`$n^2$ tours`, R`$\log n$ tours`], answer: 2, why: R`$n \times n$.` },
    { q: R`Après s <- 0 ; POUR i DE 1 A 4 : s <- s + 2, s vaut :`, choices: [R`$8$`, R`$10$`, R`$4$`, R`$2$`], answer: 0, why: R`Quatre fois $2$.` },
    { q: R`TANT QUE teste sa condition :`, choices: [R`après le corps`, R`une seule fois`, R`jamais`, R`avant chaque tour`], answer: 3, why: R`Définition.` },
  ],
};
