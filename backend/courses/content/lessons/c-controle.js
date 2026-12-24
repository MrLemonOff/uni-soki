const R = String.raw;

export default {
  animation: "auto",
  body: R`
## if et else
:code c
if (note >= 10) {
    printf("Validé\n");
} else if (note >= 7) {
    printf("Rattrapage\n");
} else {
    printf("Non validé\n");
}
:end
En C, $0$ signifie faux et toute valeur non nulle signifie vrai.
:warn if (x = 5) affecte 5 à x puis teste 5 : la condition est toujours vraie. Il faut if (x == 5).
:check En C, la valeur -1 est considérée comme vraie. | true | Toute valeur non nulle est vraie.

## switch
:code c
switch (op) {
case '+':
    r = a + b;
    break;
case '-':
    r = a - b;
    break;
default:
    printf("Opérateur inconnu\n");
}
:end
:warn Sans break, l'exécution continue dans le cas suivant.
:ex Qu'affiche ce code pour n = 1 : switch (n) { case 1: printf("a"); case 2: printf("b"); break; default: printf("c"); } ?
= Le cas 1 affiche a.
= Sans break on tombe dans le cas 2, qui affiche b.
= Résultat : ab.
:check switch peut tester une variable de type double. | false | Seulement des valeurs entières (et caractères).

## La boucle for
:code c
int s = 0;
for (int i = 1; i <= 100; i++) {
    s += i;
}
printf("%d\n", s);
:end
Les trois parties sont : initialisation, condition testée avant chaque tour, mise à jour faite après chaque tour.
:ex Combien de tours fait for (int i = 0; i < 10; i += 3) ?
= i prend les valeurs 0, 3, 6, 9.
= Il y a 4 tours.
:check for (;;) est une boucle infinie. | true | Sans condition, elle est toujours vraie.

## while et do while
:code c
while (n > 0) {
    n /= 10;
    c++;
}

do {
    printf("Note entre 0 et 20 : ");
    scanf("%d", &note);
} while (note < 0 || note > 20);
:end
:warn En C, do while répète **tant que** la condition est vraie, à l'inverse du REPETER JUSQU'A de l'algorithmique.
:check Le corps d'un do while s'exécute au moins une fois. | true | Le test est à la fin.

## break et continue
break sort de la boucle. continue passe directement au tour suivant.
:code c
for (int i = 1; i <= 10; i++) {
    if (i % 2 == 0) continue;
    if (i > 7) break;
    printf("%d ", i);
}
:end
:ex Qu'affiche ce code ?
= Les pairs sont sautés.
= La boucle s'arrête à 9, premier impair supérieur à 7.
= Affichage : 1 3 5 7.
:check break arrête tout le programme. | false | Il sort seulement de la boucle ou du switch courant.

## Boucles imbriquées et tableaux
:def Tableau | Une suite de cases de même type, indicées à partir de $0$.
:code c
int t[5] = {4, 9, 1, 7, 3};
int max = t[0];
for (int i = 1; i < 5; i++) {
    if (t[i] > max) max = t[i];
}
:end
:warn Un tableau de taille $n$ va de t[0] à t[n-1]. C ne vérifie pas les dépassements.
:check Dans int t[5], la dernière case est t[5]. | false | C'est t[4].
`,
  exercises: [
    { title: R`Table`, q: R`Afficher la table de multiplication d'un entier n lu au clavier.`, solution: R`:code c
int n;
scanf("%d", &n);
for (int i = 1; i <= 10; i++) {
    printf("%d x %d = %d\n", n, i, n * i);
}
:end` },
    { title: R`Nombre premier`, q: R`Tester si n est premier.`, solution: R`:code c
int premier = n >= 2;
for (int d = 2; d * d <= n && premier; d++) {
    if (n % d == 0) premier = 0;
}
printf(premier ? "premier\n" : "non premier\n");
:end` },
    { title: R`Inverser`, q: R`Afficher les chiffres d'un entier positif dans l'ordre inverse.`, solution: R`:code c
do {
    printf("%d", n % 10);
    n /= 10;
} while (n > 0);
:end` },
    { title: R`Somme d'un tableau`, q: R`Calculer la somme et la moyenne d'un tableau de 8 entiers.`, solution: R`:code c
int t[8], s = 0;
for (int i = 0; i < 8; i++) {
    scanf("%d", &t[i]);
    s += t[i];
}
printf("Somme %d, moyenne %.2f\n", s, s / 8.0);
:end` },
    { title: R`Pyramide`, q: R`Afficher une pyramide d'étoiles de n lignes.`, solution: R`:code c
for (int i = 1; i <= n; i++) {
    for (int j = 0; j < n - i; j++) printf(" ");
    for (int j = 0; j < 2 * i - 1; j++) printf("*");
    printf("\n");
}
:end` },
  ],
  quiz: [
    { q: R`Dans un switch, break sert à :`, choices: [R`recommencer`, R`sortir du switch`, R`sauter un cas`, R`tester`], answer: 1, why: R`Sinon on tombe dans le cas suivant.` },
    { q: R`for (int i = 0; i < 5; i++) fait :`, choices: [R`4 tours`, R`6 tours`, R`5 tours`, R`une infinité`], answer: 2, why: R`i de 0 à 4.` },
    { q: R`En C, faux vaut :`, choices: [R`0`, R`1`, R`-1`, R`NULL seulement`], answer: 0, why: R`Zéro est faux.` },
    { q: R`continue provoque :`, choices: [R`la fin du programme`, R`la sortie de la boucle`, R`une erreur`, R`le passage au tour suivant`], answer: 3, why: R`Le reste du corps est sauté.` },
    { q: R`Le premier indice d'un tableau est :`, choices: [R`1`, R`0`, R`-1`, R`la taille`], answer: 1, why: R`Indices à partir de 0.` },
    { q: R`do { } while (c); répète tant que c est :`, choices: [R`faux`, R`nul`, R`vraie`, R`négative`], answer: 2, why: R`Inverse de REPETER.` },
    { q: R`Après int x = 3; while (x > 0) x--; x vaut :`, choices: [R`0`, R`-1`, R`1`, R`3`], answer: 0, why: R`La boucle s'arrête à 0.` },
    { q: R`if (a = 0) exécute le bloc :`, choices: [R`toujours`, R`si a valait 0`, R`si a est positif`, R`jamais`], answer: 3, why: R`L'affectation vaut 0, donc faux.` },
  ],
};
