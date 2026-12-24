const R = String.raw;

export default {
  animation: "auto",
  body: R`
## Pourquoi découper
Une fonction ou une procédure isole une tâche. On l'écrit une fois, on l'appelle autant qu'on veut : le code est plus court, plus lisible et plus facile à corriger.
:def Fonction | Un sous-programme qui reçoit des paramètres et **retourne** une valeur.
:def Procédure | Un sous-programme qui réalise une action sans retourner de valeur.
:check Une procédure retourne toujours une valeur. | false | C'est la fonction qui en retourne une.

## Écrire et appeler
:code text
Fonction maximum(n1 : ENTIER, n2 : ENTIER) : ENTIER
DEBUT
    SI n1 > n2 ALORS
        RETOURNER n1
    SINON
        RETOURNER n2
    FIN SI
Fin Fonction

m <- maximum(maximum(a, b), c)
:end
Les noms dans la définition sont les **paramètres formels** ; les valeurs données à l'appel sont les **paramètres effectifs**. Le nombre, l'ordre et les types doivent correspondre.
:ex Écrire une fonction estPair.
:code text
Fonction estPair(n : ENTIER) : BOOLEEN
DEBUT
    RETOURNER n MOD 2 = 0
Fin Fonction
:end
:check RETOURNER termine l'exécution de la fonction. | true | Les instructions suivantes ne s'exécutent pas.

## Variables locales et globales
:def Portée | Une variable locale n'existe que dans son sous-programme. Une variable globale est visible partout.
:warn Une variable locale qui porte le nom d'une globale la masque à l'intérieur du sous-programme.
:tip Préfère les paramètres aux variables globales : chaque sous-programme reste indépendant.
:check Une variable locale est accessible depuis le programme principal. | false | Elle disparaît à la fin du sous-programme.

## Passage des paramètres
:def Par valeur | Le sous-programme reçoit une copie : modifier le paramètre ne change pas la variable d'origine.
:def Par référence | Le sous-programme travaille sur la variable elle-même.
:code text
Procedure echanger(VAR a : ENTIER, VAR b : ENTIER)
VAR tmp : ENTIER
DEBUT
    tmp <- a
    a <- b
    b <- tmp
Fin Procedure
:end
:ex Que se passe-t-il si echanger reçoit ses paramètres par valeur ?
= Seules les copies sont échangées.
= Les variables du programme principal restent inchangées.
:check Le passage par référence permet de modifier la variable de l'appelant. | true | C'est son intérêt.

## La récursivité
:def Fonction récursive | Une fonction qui s'appelle elle-même.
Elle doit avoir un **cas de base** qui s'arrête, et chaque appel doit s'en rapprocher.
:code text
Fonction factorielle(n : ENTIER) : ENTIER
DEBUT
    SI n <= 1 ALORS
        RETOURNER 1
    FIN SI
    RETOURNER n * factorielle(n - 1)
Fin Fonction
:end
:ex Dérouler factorielle(4).
= $4 \times f(3)$, puis $4 \times 3 \times f(2)$, puis $4 \times 3 \times 2 \times f(1)$.
= $f(1) = 1$, on remonte : $2, 6, 24$.
:warn Sans cas de base, les appels s'empilent jusqu'au débordement de la pile.
:check Toute fonction récursive a besoin d'un cas de base. | true | Sinon elle ne s'arrête pas.
`,
  exercises: [
    { title: R`Puissance`, q: R`Écrire une fonction puissance(x, n) itérative puis récursive, pour $n \ge 0$.`, solution: R`:code text
Fonction puissance(x : REEL, n : ENTIER) : REEL
VAR p : REEL
DEBUT
    p <- 1
    POUR i DE 1 A n FAIRE p <- p * x
    RETOURNER p
Fin Fonction

Fonction puissanceRec(x : REEL, n : ENTIER) : REEL
DEBUT
    SI n = 0 ALORS RETOURNER 1
    RETOURNER x * puissanceRec(x, n - 1)
Fin Fonction
:end` },
    { title: R`Triangle d'étoiles`, q: R`Écrire une procédure ligne(nb) qui affiche nb étoiles, puis l'utiliser pour un triangle de $n$ lignes.`, solution: R`:code text
Procedure ligne(nb : ENTIER)
DEBUT
    POUR i DE 1 A nb FAIRE ECRIRE("*")
    RETOUR_LIGNE
Fin Procedure

POUR i DE 1 A n FAIRE ligne(i)
:end` },
    { title: R`PGCD récursif`, q: R`Écrire la fonction PGCD par l'algorithme d'Euclide, de façon récursive.`, solution: R`:code text
Fonction pgcd(a : ENTIER, b : ENTIER) : ENTIER
DEBUT
    SI b = 0 ALORS RETOURNER a
    RETOURNER pgcd(b, a MOD b)
Fin Fonction
:end` },
    { title: R`Fibonacci`, q: R`Écrire fibonacci(n) récursivement. Pourquoi est-ce lent ?`, solution: R`:code text
Fonction fib(n : ENTIER) : ENTIER
DEBUT
    SI n <= 1 ALORS RETOURNER n
    RETOURNER fib(n - 1) + fib(n - 2)
Fin Fonction
:end
Les mêmes valeurs sont recalculées de nombreuses fois : le nombre d'appels croît exponentiellement.` },
    { title: R`Somme des chiffres`, q: R`Écrire une fonction récursive qui additionne les chiffres d'un entier positif.`, solution: R`:code text
Fonction somme(n : ENTIER) : ENTIER
DEBUT
    SI n < 10 ALORS RETOURNER n
    RETOURNER n MOD 10 + somme(n DIV 10)
Fin Fonction
:end` },
  ],
  quiz: [
    { q: R`Une fonction se distingue d'une procédure parce qu'elle :`, choices: [R`n'a pas de paramètres`, R`retourne une valeur`, R`est globale`, R`ne s'appelle qu'une fois`], answer: 1, why: R`Définition.` },
    { q: R`Les paramètres donnés à l'appel sont dits :`, choices: [R`formels`, R`locaux`, R`effectifs`, R`globaux`], answer: 2, why: R`Ce sont les valeurs réelles.` },
    { q: R`Par valeur, la variable d'origine est :`, choices: [R`inchangée`, R`supprimée`, R`doublée`, R`remise à zéro`], answer: 0, why: R`On travaille sur une copie.` },
    { q: R`Une fonction récursive sans cas de base :`, choices: [R`retourne $0$`, R`s'exécute une fois`, R`est une procédure`, R`déborde la pile`], answer: 3, why: R`Les appels ne s'arrêtent pas.` },
    { q: R`factorielle(5) vaut :`, choices: [R`$25$`, R`$120$`, R`$60$`, R`$15$`], answer: 1, why: R`$5 \times 4 \times 3 \times 2$.` },
    { q: R`Une variable locale est visible :`, choices: [R`partout`, R`dans le programme principal`, R`dans son sous-programme`, R`dans tous les sous-programmes`], answer: 2, why: R`C'est sa portée.` },
    { q: R`Pour échanger deux variables par une procédure, il faut :`, choices: [R`un passage par référence`, R`un passage par valeur`, R`une fonction sans paramètre`, R`une constante`], answer: 0, why: R`Il faut modifier les originales.` },
    { q: R`Si f(n) = n + f(n-1) et f(0) = 0, f(3) vaut :`, choices: [R`$3$`, R`$9$`, R`$0$`, R`$6$`], answer: 3, why: R`$3 + 2 + 1$.` },
  ],
};
