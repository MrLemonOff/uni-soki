const R = String.raw;

export default [
  {
    id: "programmation-td1",
    title: "TD 1 : Introduction à l'algorithmique",
    exercises: [
      {
        title: R`Échange de deux variables`,
        q: R`Lire deux valeurs A et B, les échanger et les afficher avant et après.`,
        solution: R`:code text
ALGORITHME echange
VAR a, b, tmp : REEL
DEBUT
    ECRIRE("A et B ?")
    LIRE(a, b)
    ECRIRE("Avant : ", a, " ", b)
    tmp <- a
    a <- b
    b <- tmp
    ECRIRE("Après : ", a, " ", b)
FIN
:end`,
      },
      {
        title: R`Cercle`,
        q: R`Calculer l'aire et le périmètre d'un cercle à partir de son rayon.`,
        solution: R`:code text
ALGORITHME cercle
CONST PI = 3.14159 : REEL
VAR r, aire, perimetre : REEL
DEBUT
    LIRE(r)
    aire <- PI * PUISSANCE(r, 2)
    perimetre <- 2 * PI * r
    ECRIRE(aire, perimetre)
FIN
:end`,
      },
      {
        title: R`Hypoténuse`,
        q: R`Calculer l'hypoténuse d'un triangle rectangle à partir des deux autres côtés.`,
        solution: R`:code text
ALGORITHME hypotenuse
VAR a, b, c : REEL
DEBUT
    LIRE(a, b)
    c <- RACINE(PUISSANCE(a, 2) + PUISSANCE(b, 2))
    ECRIRE(c)
FIN
:end`,
      },
      {
        title: R`Moyenne pondérée`,
        q: R`Contrôle (coefficient 1), TP (coefficient 1) et examen (coefficient 2) : calculer la moyenne.`,
        solution: R`:code text
ALGORITHME moyenne
CONST C1 = 1, C2 = 1, C3 = 2 : ENTIER
VAR cc, tp, ex, m : REEL
DEBUT
    LIRE(cc, tp, ex)
    m <- (cc * C1 + tp * C2 + ex * C3) / (C1 + C2 + C3)
    ECRIRE("Moyenne : ", m)
FIN
:end`,
      },
      {
        title: R`Parité`,
        q: R`Ranger dans un booléen le fait qu'un entier saisi est pair, puis l'afficher.`,
        solution: R`:code text
ALGORITHME parite
VAR n : ENTIER
VAR pair : BOOLEEN
DEBUT
    LIRE(n)
    pair <- (n MOD 2 = 0)
    ECRIRE(pair)
FIN
:end`,
      },
    ],
  },
  {
    id: "programmation-td2",
    title: "TD 2 : Premiers programmes en C",
    exercises: [
      {
        title: R`Le premier programme`,
        q: R`Exécuter un programme qui affiche un message, puis observer l'effet de : retirer le retour à la ligne, retirer les points-virgules, retirer la directive d'inclusion, écrire Main au lieu de main.`,
        solution: R`:code c
#include <stdio.h>
int main(void) {
    printf("Bonjour, C est facile !\n");
    return 0;
}
:end
- sans le retour à la ligne, l'affichage suivant se colle au message
- sans point-virgule, erreur de compilation
- sans la directive d'inclusion, printf n'est pas déclarée
- avec Main, le point d'entrée est introuvable à l'édition des liens`,
      },
      {
        title: R`Variables avant et après initialisation`,
        q: R`Déclarer 5 variables de chaque type char, int, float, double, les afficher avant puis après initialisation.`,
        solution: R`Avant initialisation les valeurs sont indéterminées : elles dépendent de ce que contient la mémoire et peuvent changer d'une exécution à l'autre. Après initialisation, on retrouve les valeurs choisies.
:code c
int a = 1, b = 2;
float f = 2.5f;
double d = 3.14;
char c = 'A';
printf("%d %d %.2f %.2f %c\n", a, b, f, d, c);
:end
À retenir : toujours initialiser une variable avant de la lire.`,
      },
      {
        title: R`Afficher plusieurs valeurs`,
        q: R`Afficher avec un seul printf un entier, un réel et un caractère.`,
        solution: R`:code c
#include <stdio.h>
int main(void) {
    int x = 10;
    float y = 2.5f;
    char z = 'k';
    printf("x = %d, y = %.2f, z = %c\n", x, y, z);
    return 0;
}
:end`,
      },
      {
        title: R`Somme de deux réels`,
        q: R`Afficher sous la forme « a + b = somme », puis essayer les formats %.2f, %.3f et %2.2f.`,
        solution: R`:code c
double nombre1 = 2.5, nombre2 = 4.25, somme;
somme = nombre1 + nombre2;
printf("%.2f + %.2f = %.2f\n", nombre1, nombre2, somme);
:end
Le chiffre après le point fixe le nombre de décimales. Le chiffre avant fixe une largeur minimale, sans effet si le nombre est déjà plus large.`,
      },
      {
        title: R`Saisie au clavier`,
        q: R`Lire un nombre avec scanf, pour int, char, float, double et long. Que se passe-t-il sans le symbole esperluette ?`,
        solution: R`:code c
int x; char c; float f; double d; long l;
scanf("%d", &x);
scanf(" %c", &c);
scanf("%f", &f);
scanf("%lf", &d);
scanf("%ld", &l);
:end
Sans l'adresse, scanf écrit à un emplacement quelconque : comportement indéfini, souvent un arrêt du programme.`,
      },
      {
        title: R`Somme saisie`,
        q: R`Reprendre la somme de deux réels en laissant l'utilisateur saisir les valeurs.`,
        solution: R`:code c
#include <stdio.h>
int main(void) {
    double a, b;
    printf("Deux nombres : ");
    scanf("%lf %lf", &a, &b);
    printf("%.2f + %.2f = %.2f\n", a, b, a + b);
    return 0;
}
:end`,
      },
      {
        title: R`Moyenne et mention`,
        q: R`Calculer la moyenne de 4 notes, dire si le semestre est validé et donner la mention.`,
        solution: R`:code c
#include <stdio.h>
int main(void) {
    float n1, n2, n3, n4, somme, moy;
    scanf("%f %f %f %f", &n1, &n2, &n3, &n4);
    somme = n1 + n2 + n3 + n4;
    moy = somme / 4;
    printf("Moyenne : %.2f\n", moy);
    if (moy < 10) printf("Non validé\n");
    else if (moy < 12) printf("Validé, passable\n");
    else if (moy < 14) printf("Validé, assez bien\n");
    else if (moy < 16) printf("Validé, bien\n");
    else printf("Validé, très bien\n");
    return 0;
}
:end`,
      },
      {
        title: R`Distance entre deux points`,
        q: R`Lire deux points et calculer leur distance avec sqrt et pow.`,
        solution: R`:code c
#include <stdio.h>
#include <math.h>
int main(void) {
    double x1, y1, x2, y2;
    scanf("%lf %lf %lf %lf", &x1, &y1, &x2, &y2);
    double d = sqrt(pow(x2 - x1, 2) + pow(y2 - y1, 2));
    printf("Distance : %.3f\n", d);
    return 0;
}
:end
Avec gcc, ajouter l'option -lm.`,
      },
    ],
  },
  {
    id: "programmation-td2-suite",
    title: "TD 2 (suite) : Traduire en C",
    exercises: [
      {
        title: R`Échange`,
        q: R`Échanger deux variables A et B saisies et les afficher avant et après.`,
        solution: R`:code c
#include <stdio.h>
int main(void) {
    int a, b, tmp;
    scanf("%d %d", &a, &b);
    printf("Avant : %d %d\n", a, b);
    tmp = a;
    a = b;
    b = tmp;
    printf("Après : %d %d\n", a, b);
    return 0;
}
:end`,
      },
      {
        title: R`Cercle et hypoténuse`,
        q: R`Programmer l'aire et le périmètre d'un cercle, puis la longueur de l'hypoténuse.`,
        solution: R`:code c
#include <stdio.h>
#include <math.h>
#define PI 3.14159
int main(void) {
    double r, a, b;
    scanf("%lf", &r);
    printf("Aire %.2f, périmètre %.2f\n", PI * pow(r, 2), 2 * PI * r);
    scanf("%lf %lf", &a, &b);
    printf("Hypoténuse %.2f\n", sqrt(a * a + b * b));
    return 0;
}
:end`,
      },
      {
        title: R`Moyenne pondérée et parité`,
        q: R`Programmer la moyenne pondérée de trois notes, puis le test de parité avec un booléen.`,
        solution: R`:code c
#include <stdio.h>
#include <stdbool.h>
int main(void) {
    double cc, tp, ex;
    int n;
    scanf("%lf %lf %lf", &cc, &tp, &ex);
    printf("Moyenne %.2f\n", (cc + tp + 2 * ex) / 4);
    scanf("%d", &n);
    bool pair = n % 2 == 0;
    printf("%s\n", pair ? "true" : "false");
    return 0;
}
:end`,
      },
      {
        title: R`Calculatrice`,
        q: R`Lire une opération comme 4*3 et afficher le résultat, avec les opérateurs + - * /.`,
        solution: R`:code c
#include <stdio.h>
int main(void) {
    double a, b;
    char op;
    scanf("%lf %c %lf", &a, &op, &b);
    switch (op) {
    case '+': printf("%g\n", a + b); break;
    case '-': printf("%g\n", a - b); break;
    case '*': printf("%g\n", a * b); break;
    case '/':
        if (b == 0) printf("Division par zéro\n");
        else printf("%g\n", a / b);
        break;
    default: printf("Opérateur inconnu\n");
    }
    return 0;
}
:end`,
      },
    ],
  },
  {
    id: "programmation-td3",
    title: "TD 3 : Conditions et boucles",
    exercises: [
      {
        title: R`Signe d'un réel`,
        q: R`Dire si un nombre saisi est positif, négatif ou nul. Tester avec 5, -3 et 0.`,
        solution: R`:code c
double x;
scanf("%lf", &x);
if (x > 0) printf("positif\n");
else if (x < 0) printf("négatif\n");
else printf("nul\n");
:end`,
      },
      {
        title: R`Table de multiplication`,
        q: R`Afficher la table d'un entier n, puis toutes les tables de 1 à 10.`,
        solution: R`:code c
int n;
scanf("%d", &n);
for (int i = 1; i <= 10; i++)
    printf("%d x %d = %d\n", n, i, n * i);

for (int a = 1; a <= 10; a++)
    for (int i = 1; i <= 10; i++)
        printf("%d x %d = %d\n", a, i, a * i);
:end`,
      },
      {
        title: R`Factorielle`,
        q: R`Calculer la factorielle d'un entier positif ou nul. Tester avec 5 puis 20.`,
        solution: R`:code c
int n;
long long f = 1;
scanf("%d", &n);
for (int i = 2; i <= n; i++) f *= i;
printf("%d! = %lld\n", n, f);
:end
Avec int, 20! déborde. long long le contient, mais 21! déborde à son tour.`,
      },
      {
        title: R`Équation du second degré`,
        q: R`Résoudre une équation du second degré avec a non nul. Tester (1, -3, 2), (1, 2, 1) et (1, 0, 1).`,
        solution: R`:code c
#include <stdio.h>
#include <math.h>
int main(void) {
    double a, b, c;
    scanf("%lf %lf %lf", &a, &b, &c);
    double d = b * b - 4 * a * c;
    if (d > 0)
        printf("%g et %g\n", (-b - sqrt(d)) / (2 * a), (-b + sqrt(d)) / (2 * a));
    else if (d == 0)
        printf("Racine double %g\n", -b / (2 * a));
    else
        printf("Pas de solution réelle\n");
    return 0;
}
:end
Résultats : 1 et 2, puis -1 double, puis aucune solution.`,
      },
      {
        title: R`Calculatrice avec switch`,
        q: R`Lire deux nombres et un opérateur, gérer l'opérateur inconnu et la division par zéro.`,
        solution: R`:code c
double a, b;
char op;
scanf("%lf %lf %c", &a, &b, &op);
switch (op) {
case '+': printf("%g\n", a + b); break;
case '-': printf("%g\n", a - b); break;
case '*': printf("%g\n", a * b); break;
case '/':
    if (b != 0) printf("%g\n", a / b);
    else printf("Erreur : division par zéro\n");
    break;
default: printf("Opérateur inconnu\n");
}
:end`,
      },
      {
        title: R`PGCD`,
        q: R`Calculer le PGCD de deux entiers strictement positifs par l'algorithme d'Euclide.`,
        solution: R`:code c
int a, b;
scanf("%d %d", &a, &b);
while (b != 0) {
    int r = a % b;
    a = b;
    b = r;
}
printf("PGCD = %d\n", a);
:end`,
      },
      {
        title: R`Nombres premiers`,
        q: R`Tester si un entier supérieur ou égal à 2 est premier, puis afficher les premiers inférieurs à 100.`,
        solution: R`:code c
for (int n = 2; n < 100; n++) {
    int premier = 1;
    for (int d = 2; d * d <= n && premier; d++)
        if (n % d == 0) premier = 0;
    if (premier) printf("%d ", n);
}
:end`,
      },
      {
        title: R`Nombre mystère`,
        q: R`Faire deviner un nombre entre 1 et 100 en 7 essais au plus, avec des indications.`,
        solution: R`:code c
#include <stdio.h>
#include <stdlib.h>
#include <time.h>
int main(void) {
    srand(time(NULL));
    int secret = rand() % 100 + 1, essai = 0, x = 0;
    while (x != secret && essai < 7) {
        scanf("%d", &x);
        essai++;
        if (x < secret) printf("Plus grand\n");
        else if (x > secret) printf("Plus petit\n");
    }
    if (x == secret) printf("Trouvé en %d essais\n", essai);
    else printf("Perdu, c'était %d\n", secret);
    return 0;
}
:end
En coupant l'intervalle en deux, 7 essais suffisent toujours.`,
      },
    ],
  },
];
