const R = String.raw;

export default {
  animation: "auto",
  body: R`
## Qu'est-ce qu'un algorithme
:def Algorithme | Une suite finie et ordonnée d'instructions non ambiguës qui résout un problème à partir de données.
Résoudre un problème informatique suit toujours les mêmes étapes : comprendre l'énoncé, identifier les **entrées** et les **sorties**, écrire l'algorithme, puis le traduire dans un langage (un programme) et le tester.
:check Un algorithme dépend du langage de programmation utilisé. | false | Il décrit la méthode, indépendamment du langage.

## La structure d'un algorithme
:code text
ALGORITHME nomAlgorithme
CONST PI = 3.14 : REEL
VAR rayon, surface : REEL
DEBUT
    ECRIRE("Donnez le rayon")
    LIRE(rayon)
    surface <- PI * rayon * rayon
    ECRIRE("La surface vaut ", surface)
FIN
:end
- l'en-tête donne le nom
- la partie déclarative liste les constantes et les variables avec leur type
- le corps, entre DEBUT et FIN, contient les instructions
:def Variable | Un emplacement mémoire nommé et typé dont la valeur peut changer. Une constante garde la même valeur.
:check Une constante peut recevoir une nouvelle valeur pendant l'exécution. | false | Sa valeur est fixée à la déclaration.

## Les types élémentaires
:table Types de base
| Type | Valeurs | Opérations |
| ENTIER | $-3, 0, 42$ | + - * DIV MOD |
| REEL | $3.14$ | + - * / |
| CARACTERE | 'a', '7' | comparaison |
| CHAINE | "bonjour" | concaténation |
| BOOLEEN | VRAI, FAUX | ET, OU, NON |
:end
:ex Que valent $17$ DIV $5$, $17$ MOD $5$ et $17 / 5$ ?
= $17$ DIV $5 = 3$ (quotient entier).
= $17$ MOD $5 = 2$ (reste).
= $17 / 5 = 3{,}4$.
:check $10$ MOD $2 = 0$ indique que $10$ est pair. | true | Le reste de la division par $2$ est nul.

## Les instructions de base
:def Affectation | $x \leftarrow e$ calcule l'expression $e$ puis range le résultat dans $x$.
:def Entrées et sorties | LIRE reçoit une valeur au clavier, ECRIRE affiche à l'écran.
:ex Échanger les valeurs de deux variables $a$ et $b$.
:code text
tmp <- a
a <- b
b <- tmp
:end
:warn Écrire a <- b puis b <- a perd la première valeur de $a$.
:check Après x <- 5 puis x <- x + 1, la variable x vaut 6. | true | Le membre droit est évalué avec l'ancienne valeur.

## Dérouler un algorithme
Pour vérifier un algorithme, on note la valeur de chaque variable après chaque instruction : c'est la **trace**.
:code text
a <- 7
b <- 3
a <- a + b
b <- a - b
a <- a - b
:end
:ex Donner les valeurs finales de $a$ et $b$.
= Après la 3e ligne : $a = 10$, $b = 3$.
= Après la 4e : $b = 7$.
= Après la 5e : $a = 3$. Les valeurs ont été échangées.
:tip La trace est le moyen le plus sûr de trouver une erreur de logique.
:check La trace remplace le test d'un programme sur plusieurs entrées. | false | Elle vérifie un cas à la fois.
`,
  exercises: [
    { title: R`Moyenne`, q: R`Écrire un algorithme qui lit trois notes et affiche leur moyenne.`, solution: R`:code text
VAR n1, n2, n3, moy : REEL
DEBUT
    LIRE(n1, n2, n3)
    moy <- (n1 + n2 + n3) / 3
    ECRIRE("Moyenne : ", moy)
FIN
:end` },
    { title: R`Conversion`, q: R`Lire une durée en secondes et l'afficher en heures, minutes, secondes.`, solution: R`:code text
LIRE(t)
h <- t DIV 3600
m <- (t MOD 3600) DIV 60
s <- t MOD 60
ECRIRE(h, "h ", m, "min ", s, "s")
:end` },
    { title: R`Chiffres`, q: R`Lire un entier à deux chiffres et afficher la somme de ses chiffres.`, solution: R`:code text
LIRE(n)
ECRIRE(n DIV 10 + n MOD 10)
:end` },
    { title: R`Permutation circulaire`, q: R`Permuter trois variables : $a$ reçoit $b$, $b$ reçoit $c$ et $c$ reçoit $a$.`, solution: R`:code text
tmp <- a
a <- b
b <- c
c <- tmp
:end` },
    { title: R`Trace`, q: R`Que contiennent $x$ et $y$ après : x <- 4 ; y <- x * x ; x <- y - x ; y <- y DIV x ?`, solution: R`$x = 4$, puis $y = 16$, puis $x = 12$, puis $y = 16$ DIV $12 = 1$. Résultat : $x = 12$, $y = 1$.` },
  ],
  quiz: [
    { q: R`$23$ MOD $4$ vaut :`, choices: [R`$5$`, R`$3$`, R`$4$`, R`$1$`], answer: 1, why: R`$23 = 4 \times 5 + 3$.` },
    { q: R`Quelle instruction lit une valeur au clavier ?`, choices: [R`ECRIRE`, R`AFFECTER`, R`LIRE`, R`DEBUT`], answer: 2, why: R`LIRE reçoit l'entrée.` },
    { q: R`Le type d'une condition est :`, choices: [R`BOOLEEN`, R`ENTIER`, R`CHAINE`, R`REEL`], answer: 0, why: R`Elle vaut VRAI ou FAUX.` },
    { q: R`Pour échanger deux variables il faut en général :`, choices: [R`une constante`, R`deux boucles`, R`un tableau`, R`une variable temporaire`], answer: 3, why: R`Pour ne pas perdre une valeur.` },
    { q: R`VRAI ET FAUX donne :`, choices: [R`VRAI`, R`FAUX`, R`une erreur`, R`indéterminé`], answer: 1, why: R`ET exige les deux.` },
    { q: R`La partie déclarative contient :`, choices: [R`les affichages`, R`le résultat`, R`les variables et constantes`, R`les tests`], answer: 2, why: R`Avec leurs types.` },
    { q: R`Après a <- 2 ; b <- a ; a <- 9, b vaut :`, choices: [R`$2$`, R`$9$`, R`$11$`, R`$0$`], answer: 0, why: R`b a reçu l'ancienne valeur.` },
    { q: R`Un algorithme doit être :`, choices: [R`infini`, R`ambigu`, R`écrit en C`, R`fini et précis`], answer: 3, why: R`Définition.` },
  ],
};
