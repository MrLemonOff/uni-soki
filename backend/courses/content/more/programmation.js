const R = String.raw;

export default {
  "algo-fonctions": R`
# Maximum de deux nombres
Écrire une fonction Max2(a, b) qui retourne le plus grand des deux.
:code text
FONCTION Max2(a : ENTIER, b : ENTIER) : ENTIER
DEBUT
    SI a > b ALORS
        RETOURNER a
    SINON
        RETOURNER b
    FINSI
FIN
:end
# Pair ou impair
Écrire une fonction EstPair(n) qui retourne VRAI si n est pair.
:code text
FONCTION EstPair(n : ENTIER) : BOOLEEN
DEBUT
    RETOURNER n MOD 2 = 0
FIN
:end
# Maximum de trois
Écrire Max3(a, b, c) en utilisant seulement Max2.
:code text
FONCTION Max3(a : ENTIER, b : ENTIER, c : ENTIER) : ENTIER
DEBUT
    RETOURNER Max2(Max2(a, b), c)
FIN
:end
# Échanger
Écrire une procédure Echanger qui échange deux variables. Quel passage choisir ?
Il faut un passage par référence, sinon seules les copies changent.

:code text
PROCEDURE Echanger(VAR a : ENTIER, VAR b : ENTIER)
VAR t : ENTIER
DEBUT
    t <- a
    a <- b
    b <- t
FIN
:end
# Compter les chiffres
Écrire une fonction récursive NbChiffres(n) pour un entier $n \ge 0$.
:code text
FONCTION NbChiffres(n : ENTIER) : ENTIER
DEBUT
    SI n < 10 ALORS
        RETOURNER 1
    SINON
        RETOURNER 1 + NbChiffres(n DIV 10)
    FINSI
FIN
:end
# Trace d'appels
f(n) retourne $1$ si $n \le 1$, sinon f(n - 1) + f(n - 2). Combien d'appels fait f(4) en tout ?
f(4) appelle f(3) et f(2). f(3) appelle f(2) et f(1), et chaque f(2) appelle f(1) et f(0). Total : $1 + 1 + 2 + 2 + 3 = 9$ appels, avec f(4), f(3), deux f(2), trois f(1) et deux f(0).
# Tours de Hanoï
Écrire une procédure récursive qui affiche les déplacements pour $n$ disques. Combien de déplacements ?
Il en faut $2^n - 1$.

:code text
PROCEDURE Hanoi(n : ENTIER, a : CHAINE, b : CHAINE, c : CHAINE)
DEBUT
    SI n > 0 ALORS
        Hanoi(n - 1, a, c, b)
        ECRIRE(a, " vers ", b)
        Hanoi(n - 1, c, b, a)
    FINSI
FIN
:end
`,
  "algo-complexite": R`
# Lire une boucle
Une boucle POUR i DE 1 A n contient deux affectations et une addition. Donner la complexité.
Environ $3n$ opérations, donc $O(n)$.
# Classer
Ranger du plus rapide au plus lent : $n^2$, $\log n$, $2^n$, $n$, $1$, $n\log n$.
$1,\ \log n,\ n,\ n\log n,\ n^2,\ 2^n$.
# Trois boucles
Une boucle de $n$ tours, suivie de deux boucles imbriquées de $n$ tours. Complexité ?
$n + n^2$ : le terme dominant est $n^2$, donc $O(n^2)$.
# Compter exactement
POUR i DE 1 A n, POUR j DE i + 1 A n. Combien de fois le corps s'exécute-t-il ?
$(n-1) + (n-2) + \dots + 0 = \frac{n(n-1)}{2}$, donc $O(n^2)$.
# Dichotomie
Combien de comparaisons au plus pour trouver un mot dans un dictionnaire de $1\,000\,000$ de mots, par dichotomie ?
$2^{20} = 1\,048\,576$ : environ $20$ comparaisons, au lieu d'un million.
# Doublons
Écrire en Python une fonction qui dit si une liste contient un doublon, en $O(n)$ en moyenne.
On garde les éléments déjà vus dans un ensemble, où la recherche est immédiate en moyenne.

:code python
def a_doublon(liste):
    vus = set()
    for x in liste:
        if x in vus:
            return True
        vus.add(x)
    return False


print(a_doublon([3, 1, 4, 1]))
print(a_doublon([3, 1, 4]))
:end
# Récurrence de coût
Un algorithme coupe les données en deux, traite les deux moitiés, puis fait $n$ opérations. $T(n) = 2T\left(\frac n2\right) + n$. Complexité ?
Il y a $\log_2 n$ niveaux, et chaque niveau coûte $n$ en tout : $O(n\log n)$. C'est le tri fusion.
`,
  "c-introduction": R`
# Se présenter
Écrire un programme qui demande l'âge et affiche l'âge dans dix ans.
:code c
#include <stdio.h>

int main(void) {
    int age;
    printf("Ton age : ");
    scanf("%d", &age);
    printf("Dans 10 ans : %d\n", age + 10);
    return 0;
}
:end
# Moyenne de deux notes
Lire deux notes réelles et afficher leur moyenne avec deux décimales.
:code c
#include <stdio.h>

int main(void) {
    float a, b;
    printf("Deux notes : ");
    scanf("%f %f", &a, &b);
    printf("Moyenne : %.2f\n", (a + b) / 2);
    return 0;
}
:end
# Échanger deux variables
Lire deux entiers, les échanger, puis les afficher.
:code c
#include <stdio.h>

int main(void) {
    int a, b, t;
    printf("a et b : ");
    scanf("%d %d", &a, &b);
    t = a;
    a = b;
    b = t;
    printf("a = %d, b = %d\n", a, b);
    return 0;
}
:end
# Celsius et Fahrenheit
Convertir une température de Celsius en Fahrenheit : $F = \frac95 C + 32$. Pourquoi 9 / 5 est-il un piège ?
9 / 5 vaut $1$ en C (division entière). Il faut 9.0 / 5.

:code c
#include <stdio.h>

int main(void) {
    float c;
    printf("Celsius : ");
    scanf("%f", &c);
    printf("Fahrenheit : %.1f\n", 9.0 / 5 * c + 32);
    return 0;
}
:end
# Chiffres d'un nombre
Lire un entier de trois chiffres et afficher ses centaines, dizaines et unités.
:code c
#include <stdio.h>

int main(void) {
    int n;
    printf("Un nombre de 3 chiffres : ");
    scanf("%d", &n);
    printf("%d centaines, %d dizaines, %d unites\n", n / 100, n / 10 % 10, n % 10);
    return 0;
}
:end
# Trouver les erreurs
Quelles sont les trois erreurs : int main() { int n scanf("%d", n); print("%d", n) }
Il manque ; après int n. scanf a besoin de &n. La fonction s'appelle printf, et il manque ; à la fin.
# Rendre la monnaie
Lire un montant en dirhams et afficher le nombre de billets de $100$, de $20$, et le reste.
:code c
#include <stdio.h>

int main(void) {
    int m;
    printf("Montant : ");
    scanf("%d", &m);
    printf("100 DH : %d\n", m / 100);
    printf("20 DH : %d\n", m % 100 / 20);
    printf("Reste : %d\n", m % 100 % 20);
    return 0;
}
:end
`,
  "c-controle": R`
# Positif ou négatif
Lire un entier et afficher « positif », « negatif » ou « nul ».
:code c
#include <stdio.h>

int main(void) {
    int n;
    printf("n = ");
    scanf("%d", &n);
    if (n > 0) printf("positif\n");
    else if (n < 0) printf("negatif\n");
    else printf("nul\n");
    return 0;
}
:end
# Compte à rebours
Afficher les nombres de $10$ à $1$, puis « Partez ! ».
:code c
#include <stdio.h>

int main(void) {
    for (int i = 10; i >= 1; i--) printf("%d\n", i);
    printf("Partez !\n");
    return 0;
}
:end
# Mention
Lire une note sur $20$ et afficher : Echec (< 10), Passable (< 12), Assez bien (< 14), Bien (< 16) ou Tres bien.
:code c
#include <stdio.h>

int main(void) {
    float n;
    printf("Note : ");
    scanf("%f", &n);
    if (n < 10) printf("Echec\n");
    else if (n < 12) printf("Passable\n");
    else if (n < 14) printf("Assez bien\n");
    else if (n < 16) printf("Bien\n");
    else printf("Tres bien\n");
    return 0;
}
:end
# Factorielle
Lire $n$ et afficher $n!$ avec une boucle.
:code c
#include <stdio.h>

int main(void) {
    int n, f = 1;
    printf("n = ");
    scanf("%d", &n);
    for (int i = 2; i <= n; i++) f *= i;
    printf("%d! = %d\n", n, f);
    return 0;
}
:end
# Le plus grand du tableau
Trouver le maximum du tableau {4, 9, 2, 7, 5} et son indice.
:code c
#include <stdio.h>

int main(void) {
    int t[5] = {4, 9, 2, 7, 5}, m = 0;
    for (int i = 1; i < 5; i++)
        if (t[i] > t[m]) m = i;
    printf("max = %d, indice %d\n", t[m], m);
    return 0;
}
:end
# Deviner un nombre
Le nombre secret est $37$. Demander un nombre jusqu'à le trouver, avec « trop petit » ou « trop grand ».
:code c
#include <stdio.h>

int main(void) {
    int n;
    do {
        printf("Ton nombre : ");
        scanf("%d", &n);
        if (n < 37) printf("trop petit\n");
        if (n > 37) printf("trop grand\n");
    } while (n != 37);
    printf("Bravo !\n");
    return 0;
}
:end
# Trier un tableau
Trier {5, 1, 4, 2, 3} dans l'ordre croissant avec le tri à bulles.
:code c
#include <stdio.h>

int main(void) {
    int t[5] = {5, 1, 4, 2, 3};
    for (int i = 0; i < 4; i++)
        for (int j = 0; j < 4 - i; j++)
            if (t[j] > t[j + 1]) {
                int x = t[j];
                t[j] = t[j + 1];
                t[j + 1] = x;
            }
    for (int i = 0; i < 5; i++) printf("%d ", t[i]);
    printf("\n");
    return 0;
}
:end
`,
  "c-fonctions": R`
# Carré
Écrire une fonction carre et afficher les carrés de $1$ à $5$.
:code c
#include <stdio.h>

int carre(int x) {
    return x * x;
}

int main(void) {
    for (int i = 1; i <= 5; i++) printf("%d ", carre(i));
    printf("\n");
    return 0;
}
:end
# Une ligne d'étoiles
Écrire une fonction void ligne(int n) qui affiche $n$ étoiles, puis afficher un triangle de $4$ lignes.
:code c
#include <stdio.h>

void ligne(int n) {
    for (int i = 0; i < n; i++) printf("*");
    printf("\n");
}

int main(void) {
    for (int i = 1; i <= 4; i++) ligne(i);
    return 0;
}
:end
# Échanger avec des pointeurs
Écrire echanger(int *a, int *b) et la tester.
:code c
#include <stdio.h>

void echanger(int *a, int *b) {
    int t = *a;
    *a = *b;
    *b = t;
}

int main(void) {
    int x = 3, y = 8;
    echanger(&x, &y);
    printf("x = %d, y = %d\n", x, y);
    return 0;
}
:end
# Moyenne d'un tableau
Écrire float moyenne(int t[], int n) et la tester avec {12, 15, 9, 14}.
:code c
#include <stdio.h>

float moyenne(int t[], int n) {
    int s = 0;
    for (int i = 0; i < n; i++) s += t[i];
    return (float) s / n;
}

int main(void) {
    int notes[4] = {12, 15, 9, 14};
    printf("%.2f\n", moyenne(notes, 4));
    return 0;
}
:end
# Puissance récursive
Écrire une fonction récursive puissance(x, n) pour $n \ge 0$.
:code c
#include <stdio.h>

int puissance(int x, int n) {
    if (n == 0) return 1;
    return x * puissance(x, n - 1);
}

int main(void) {
    printf("%d\n", puissance(2, 10));
    return 0;
}
:end
# Inverser sur place
Écrire une fonction qui inverse un tableau sans en créer un autre.
:code c
#include <stdio.h>

void inverser(int t[], int n) {
    for (int i = 0; i < n / 2; i++) {
        int x = t[i];
        t[i] = t[n - 1 - i];
        t[n - 1 - i] = x;
    }
}

int main(void) {
    int t[5] = {1, 2, 3, 4, 5};
    inverser(t, 5);
    for (int i = 0; i < 5; i++) printf("%d ", t[i]);
    printf("\n");
    return 0;
}
:end
# Dichotomie
Écrire int chercher(int t[], int n, int x) qui retourne l'indice de x dans un tableau trié, ou $-1$.
:code c
#include <stdio.h>

int chercher(int t[], int n, int x) {
    int a = 0, b = n - 1;
    while (a <= b) {
        int m = (a + b) / 2;
        if (t[m] == x) return m;
        if (t[m] < x) a = m + 1;
        else b = m - 1;
    }
    return -1;
}

int main(void) {
    int t[6] = {2, 5, 8, 12, 20, 31};
    printf("%d %d\n", chercher(t, 6, 12), chercher(t, 6, 7));
    return 0;
}
:end
`,
  "python-bases": R`
# Bonjour
Demander le prénom et l'âge, puis afficher une phrase avec les deux.
:code python
prenom = input("Prénom : ")
age = int(input("Âge : "))
print(f"Bonjour {prenom}, tu as {age} ans.")
:end
# Table de multiplication
Afficher la table de $7$, de $1$ à $10$.
:code python
for i in range(1, 11):
    print(f"7 x {i} = {7 * i}")
:end
# Somme des pairs
Calculer la somme des nombres pairs de $0$ à $100$.
:code python
print(sum(range(0, 101, 2)))
:end
# Moyenne d'une liste
Écrire une fonction moyenne(notes) qui retourne $0$ si la liste est vide.
:code python
def moyenne(notes):
    if not notes:
        return 0
    return sum(notes) / len(notes)


print(moyenne([12, 15, 9]))
print(moyenne([]))
:end
# Le mot le plus long
Demander une phrase et afficher son mot le plus long.
:code python
phrase = input("Phrase : ")
plus_long = ""
for mot in phrase.split():
    if len(mot) > len(plus_long):
        plus_long = mot
print(plus_long)
:end
# Répertoire
Créer un petit répertoire téléphonique avec un dictionnaire : ajouter deux contacts, puis chercher un nom.
:code python
contacts = {"Sara": "0600000001", "Omar": "0600000002"}
nom = input("Nom : ")
if nom in contacts:
    print(contacts[nom])
else:
    print("Inconnu")
:end
# Code de César
Écrire cesar(texte, k) qui décale chaque lettre minuscule de $k$ places dans l'alphabet.
:code python
def cesar(texte, k):
    r = ""
    for c in texte:
        if "a" <= c <= "z":
            r += chr((ord(c) - 97 + k) % 26 + 97)
        else:
            r += c
    return r


secret = cesar("bonjour soki", 3)
print(secret)
print(cesar(secret, -3))
:end
`,
};
