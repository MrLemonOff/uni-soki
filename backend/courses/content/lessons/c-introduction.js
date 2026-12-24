const R = String.raw;

export default {
  animation: "auto",
  body: R`
## Langages et compilation
Le processeur n'exécute que le langage machine. Un langage de haut niveau comme C doit être traduit.
:def Compilateur | Un programme qui traduit tout le code source en un exécutable avant l'exécution.
:def Interpréteur | Un programme qui lit et exécute le code instruction par instruction.
Un fichier source C porte l'extension .c :
:code bash
gcc programme.c -o programme
./programme
:end
:check Le langage C est généralement compilé. | true | gcc produit un exécutable.

## La structure d'un programme C
:code c
#include <stdio.h>
#define PI 3.14159

int main(void) {
    double r;
    printf("Rayon : ");
    scanf("%lf", &r);
    printf("Surface : %.2f\n", PI * r * r);
    return 0;
}
:end
- les directives commencent par # : inclusion de bibliothèques, constantes
- puis les déclarations globales et les prototypes
- la fonction main est le point d'entrée
- chaque instruction se termine par un point-virgule
:warn C distingue les majuscules des minuscules : Main n'est pas main.
:check return 0 dans main signale une fin normale. | true | C'est la convention.

## Variables, identificateurs et types
Un identificateur est formé de lettres, chiffres et \_, ne commence pas par un chiffre et n'est pas un mot réservé.
:table Types primitifs
| Type | Contenu | Format |
| char | un caractère | %c |
| int | un entier | %d |
| long | un grand entier | %ld |
| float | réel simple précision | %f |
| double | réel double précision | %lf en lecture |
:end
On modifie un type avec short, long, unsigned, et on protège une valeur avec const.
:ex Pourquoi int n = 2147483647; n = n + 1; pose problème ?
= C'est la plus grande valeur d'un int sur 32 bits.
= L'addition déborde : le résultat n'est plus valide.
:check 2var est un identificateur valide. | false | Un identificateur ne commence pas par un chiffre.

## Affichage et saisie
printf affiche selon un format, scanf lit au clavier.
:code c
int age;
float note;
scanf("%d %f", &age, &note);
printf("Age %d, note %.1f\n", age, note);
:end
:warn scanf a besoin de l'**adresse** de la variable : le symbole & est obligatoire pour les types de base.
:check printf("%d", x) convient pour un double x. | false | Il faut %f.

## Opérateurs et conversions
- arithmétiques : + - * / %
- comparaison : == != < <= > >=
- logiques : && || !
- raccourcis : += -= *= /= ++ --
:ex Que valent 7 / 2, 7.0 / 2 et 7 % 2 ?
= 7 / 2 vaut 3 : division entière entre deux int.
= 7.0 / 2 vaut 3.5.
= 7 % 2 vaut 1.
:code c
int a = 7, b = 2;
double q = (double)a / b;
:end
:warn = affecte, == compare. Les confondre dans un if est l'erreur la plus fréquente.
:check i++ augmente i de 1. | true | C'est l'incrémentation.
`,
  exercises: [
    { title: R`Périmètre et surface`, q: R`Lire la longueur et la largeur d'un rectangle, afficher périmètre et surface.`, solution: R`:code c
#include <stdio.h>
int main(void) {
    double L, l;
    scanf("%lf %lf", &L, &l);
    printf("P = %.2f\nS = %.2f\n", 2 * (L + l), L * l);
    return 0;
}
:end` },
    { title: R`Secondes`, q: R`Convertir un nombre de secondes en heures, minutes et secondes.`, solution: R`:code c
int t;
scanf("%d", &t);
printf("%dh %dmin %ds\n", t / 3600, (t % 3600) / 60, t % 60);
:end` },
    { title: R`Moyenne entière`, q: R`Que vaut double m = (3 + 4) / 2; ? Corriger.`, solution: R`Les deux opérandes sont entiers, le quotient vaut 3, converti en 3.0. On écrit (3 + 4) / 2.0 pour obtenir 3.5.` },
    { title: R`Code ASCII`, q: R`Lire une lettre minuscule et afficher la majuscule correspondante.`, solution: R`:code c
char c;
scanf(" %c", &c);
printf("%c\n", c - 'a' + 'A');
:end` },
    { title: R`Erreurs`, q: R`Trouver les erreurs : int x scanf("%d", x); printf("%f", x)`, solution: R`Il manque des points-virgules, le & devant x dans scanf, et le format doit être %d.` },
  ],
  quiz: [
    { q: R`Le point d'entrée d'un programme C est :`, choices: [R`start`, R`main`, R`begin`, R`include`], answer: 1, why: R`La fonction main.` },
    { q: R`Le format d'un int est :`, choices: [R`%f`, R`%c`, R`%d`, R`%s`], answer: 2, why: R`Décimal entier.` },
    { q: R`9 / 4 en C vaut :`, choices: [R`2`, R`2.25`, R`3`, R`1`], answer: 0, why: R`Division entière.` },
    { q: R`Pour lire un int n :`, choices: [R`scanf("%d", n);`, R`read(n);`, R`scanf(n);`, R`scanf("%d", &n);`], answer: 3, why: R`Il faut l'adresse.` },
    { q: R`Quelle directive inclut printf ?`, choices: [R`#include <math.h>`, R`#include <stdio.h>`, R`#define stdio`, R`import stdio`], answer: 1, why: R`Entrées et sorties standard.` },
    { q: R`L'opérateur « différent » est :`, choices: [R`<>`, R`=/=`, R`!=`, R`~=`], answer: 2, why: R`Syntaxe C.` },
    { q: R`17 % 5 vaut :`, choices: [R`2`, R`3`, R`5`, R`0`], answer: 0, why: R`Reste.` },
    { q: R`Une constante symbolique se définit avec :`, choices: [R`#include`, R`var`, R`let`, R`#define`], answer: 3, why: R`Directive du préprocesseur.` },
  ],
};
