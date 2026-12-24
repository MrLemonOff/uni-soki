const R = String.raw;

export default {
  animation: "auto",
  body: R`
## Définir une fonction
Une fonction rend le programme modulaire, lisible et réutilisable.
:code c
int maximum(int a, int b) {
    if (a > b) return a;
    return b;
}
:end
Elle est identifiée par son **type de retour**, son **nom** et ses **paramètres**. void signifie qu'elle ne retourne rien.
:check Une fonction void doit contenir return suivi d'une valeur. | false | Elle ne retourne aucune valeur.

## Prototype et appel
Le compilateur doit connaître la fonction avant son appel. Si on la définit après main, on déclare d'abord son **prototype**.
:code c
#include <stdio.h>

int maximum(int, int);

int main(void) {
    printf("%d\n", maximum(4, 11));
    return 0;
}

int maximum(int a, int b) {
    return a > b ? a : b;
}
:end
:check Le prototype se termine par un point-virgule et n'a pas de corps. | true | Il ne donne que la signature.

## Variables locales et globales
:code c
int compteur = 0;

void incrementer(void) {
    int local = 1;
    compteur += local;
}
:end
Une variable locale vit le temps de l'appel. Une variable globale est partagée et modifiable par toutes les fonctions, ce qui réduit l'indépendance des fonctions.
:def static | Une variable locale static garde sa valeur d'un appel à l'autre.
:ex Qu'affiche trois appels de void f(void) { static int n = 0; n++; printf("%d ", n); } ?
= n n'est initialisée qu'une fois.
= Affichage : 1 2 3.
:check Une variable locale garde toujours sa valeur entre deux appels. | false | Sauf si elle est static.

## Passage par valeur et par adresse
C passe les paramètres **par valeur** : la fonction reçoit des copies. Pour modifier une variable de l'appelant, on passe son adresse.
:def Pointeur | Une variable qui contient une adresse. & donne l'adresse, * accède à la valeur pointée.
:code c
void echanger(int *a, int *b) {
    int tmp = *a;
    *a = *b;
    *b = tmp;
}

echanger(&x, &y);
:end
:warn echanger(int a, int b) n'échange que les copies.
:check Pour modifier x dans une fonction, on lui passe &x. | true | La fonction écrit alors à cette adresse.

## Tableaux en paramètres
Un tableau passé à une fonction est reçu comme une adresse : la fonction modifie le tableau d'origine. La taille doit être transmise à part.
:code c
int somme(const int t[], int n) {
    int s = 0;
    for (int i = 0; i < n; i++) s += t[i];
    return s;
}
:end
:check sizeof(t) dans la fonction donne la taille du tableau d'origine. | false | t y est un pointeur.

## La récursivité en C
:code c
long factorielle(int n) {
    if (n <= 1) return 1;
    return n * factorielle(n - 1);
}
:end
:ex Écrire une fonction récursive qui affiche n en binaire.
:code c
void binaire(int n) {
    if (n > 1) binaire(n / 2);
    printf("%d", n % 2);
}
:end
:tip Le cas de base s'écrit en premier : c'est lui qui arrête les appels.
:check Chaque appel récursif a ses propres variables locales. | true | Elles sont sur la pile.
`,
  exercises: [
    { title: R`Est premier`, q: R`Écrire int estPremier(int n) et l'utiliser pour afficher les premiers jusqu'à 100.`, solution: R`:code c
int estPremier(int n) {
    if (n < 2) return 0;
    for (int d = 2; d * d <= n; d++)
        if (n % d == 0) return 0;
    return 1;
}

for (int i = 2; i <= 100; i++)
    if (estPremier(i)) printf("%d ", i);
:end` },
    { title: R`Min et max`, q: R`Écrire une fonction qui donne le minimum et le maximum d'un tableau.`, solution: R`:code c
void bornes(const int t[], int n, int *min, int *max) {
    *min = *max = t[0];
    for (int i = 1; i < n; i++) {
        if (t[i] < *min) *min = t[i];
        if (t[i] > *max) *max = t[i];
    }
}
:end` },
    { title: R`PGCD`, q: R`Écrire le PGCD en C, version récursive.`, solution: R`:code c
int pgcd(int a, int b) {
    return b == 0 ? a : pgcd(b, a % b);
}
:end` },
    { title: R`Trace`, q: R`Que vaut x après : void f(int a) { a = a * 2; } puis int x = 5; f(x); ?`, solution: R`x vaut toujours 5 : la fonction a modifié une copie.` },
    { title: R`Fibonacci`, q: R`Écrire une version itérative de Fibonacci et donner sa complexité.`, solution: R`:code c
long fib(int n) {
    long a = 0, b = 1;
    for (int i = 0; i < n; i++) {
        long t = a + b;
        a = b;
        b = t;
    }
    return a;
}
:end
Une seule boucle : $O(n)$, contre un coût exponentiel pour la version récursive naïve.` },
  ],
  quiz: [
    { q: R`Le prototype correct est :`, choices: [R`maximum(a, b)`, R`int maximum(int, int);`, R`def maximum(a, b):`, R`int maximum { }`], answer: 1, why: R`Type, nom, types des paramètres, point-virgule.` },
    { q: R`En C, les paramètres sont passés :`, choices: [R`par référence`, R`par nom`, R`par valeur`, R`par hasard`], answer: 2, why: R`La fonction reçoit des copies.` },
    { q: R`*p désigne :`, choices: [R`la valeur pointée`, R`l'adresse de p`, R`une multiplication`, R`la taille`], answer: 0, why: R`Déréférencement.` },
    { q: R`Une fonction sans valeur de retour est de type :`, choices: [R`int`, R`null`, R`empty`, R`void`], answer: 3, why: R`Mot réservé.` },
    { q: R`Un tableau passé en paramètre :`, choices: [R`est copié entièrement`, R`peut être modifié par la fonction`, R`est interdit`, R`devient global`], answer: 1, why: R`On transmet son adresse.` },
    { q: R`Une variable static locale :`, choices: [R`est constante`, R`est globale`, R`conserve sa valeur`, R`ne change pas de type`], answer: 2, why: R`Entre les appels.` },
    { q: R`L'adresse de x s'écrit :`, choices: [R`&x`, R`*x`, R`#x`, R`x&`], answer: 0, why: R`Opérateur d'adresse.` },
    { q: R`f(n) = n == 0 ? 0 : 1 + f(n / 10) compte :`, choices: [R`la somme des chiffres`, R`les zéros`, R`les diviseurs`, R`le nombre de chiffres`], answer: 3, why: R`Un appel par chiffre.` },
  ],
};
