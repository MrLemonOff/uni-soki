import { BASICS, PLAIN, starterOf } from "./basics";

export { starterOf };

const x = (id, level, topic, title, tests, solution) => ({ id, level, topic, title, text: PLAIN[id][0], clues: PLAIN[id][1], tests: tests.map(([input, output]) => ({ input, output })), solution });

export const TOPICS = ["bases", "conditions", "boucles", "tableaux", "textes", "fonctions"];

const MORE = [
  x("cercle", 1, "bases", "Aire d'un disque", [["1", "3.14"], ["5", "78.54"], ["2.5", "19.63"]], {
    py: `r = float(input())
print(f"{3.14159 * r ** 2:.2f}")`,
    c: `#include <stdio.h>

int main(void) {
    double r;
    scanf("%lf", &r);
    printf("%.2f\\n", 3.14159 * r * r);
    return 0;
}`,
    algo: `VAR r : REEL
DEBUT
    LIRE(r)
    ECRIRE(arrondi(3.14159 * r * r, 2))
FIN`,
  }),
  x("temps", 1, "bases", "Heures, minutes, secondes", [["3661", "1 1 1"], ["59", "0 0 59"], ["86399", "23 59 59"]], {
    py: `s = int(input())
print(s // 3600, s % 3600 // 60, s % 60)`,
    c: `#include <stdio.h>

int main(void) {
    int s;
    scanf("%d", &s);
    printf("%d %d %d\\n", s / 3600, s % 3600 / 60, s % 60);
    return 0;
}`,
    algo: `VAR s : ENTIER
DEBUT
    LIRE(s)
    ECRIRE(s DIV 3600, " ", s MOD 3600 DIV 60, " ", s MOD 60)
FIN`,
  }),
  x("echange", 1, "bases", "Échanger deux variables", [["3\n8", "8 3"], ["-1\n0", "0 -1"]], {
    py: `a = int(input())
b = int(input())
a, b = b, a
print(a, b)`,
    c: `#include <stdio.h>

int main(void) {
    int a, b, tmp;
    scanf("%d %d", &a, &b);
    tmp = a;
    a = b;
    b = tmp;
    printf("%d %d\\n", a, b);
    return 0;
}`,
    algo: `VAR a, b, tmp : ENTIER
DEBUT
    LIRE(a, b)
    tmp <- a
    a <- b
    b <- tmp
    ECRIRE(a, " ", b)
FIN`,
  }),
  x("parite", 1, "conditions", "Pair ou impair", [["4", "pair"], ["7", "impair"], ["0", "pair"], ["-3", "impair"]], {
    py: `n = int(input())
if n % 2 == 0:
    print("pair")
else:
    print("impair")`,
    c: `#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    if (n % 2 == 0)
        printf("pair\\n");
    else
        printf("impair\\n");
    return 0;
}`,
    algo: `VAR n : ENTIER
DEBUT
    LIRE(n)
    SI n MOD 2 = 0 ALORS
        ECRIRE("pair")
    SINON
        ECRIRE("impair")
    FIN SI
FIN`,
  }),
  x("max3", 1, "conditions", "Le plus grand de trois", [["3\n9\n5", "9"], ["-4\n-2\n-8", "-2"], ["7\n7\n1", "7"]], {
    py: `a = int(input())
b = int(input())
c = int(input())
m = a
if b > m:
    m = b
if c > m:
    m = c
print(m)`,
    c: `#include <stdio.h>

int main(void) {
    int a, b, c, m;
    scanf("%d %d %d", &a, &b, &c);
    m = a;
    if (b > m) m = b;
    if (c > m) m = c;
    printf("%d\\n", m);
    return 0;
}`,
    algo: `VAR a, b, c, m : ENTIER
DEBUT
    LIRE(a, b, c)
    m <- a
    SI b > m ALORS m <- b
    SI c > m ALORS m <- c
    ECRIRE(m)
FIN`,
  }),
  x("bissextile", 2, "conditions", "Année bissextile", [["2024", "oui"], ["1900", "non"], ["2000", "oui"], ["2023", "non"]], {
    py: `a = int(input())
if (a % 4 == 0 and a % 100 != 0) or a % 400 == 0:
    print("oui")
else:
    print("non")`,
    c: `#include <stdio.h>

int main(void) {
    int a;
    scanf("%d", &a);
    if ((a % 4 == 0 && a % 100 != 0) || a % 400 == 0)
        printf("oui\\n");
    else
        printf("non\\n");
    return 0;
}`,
    algo: `VAR a : ENTIER
DEBUT
    LIRE(a)
    SI (a MOD 4 = 0 ET a MOD 100 <> 0) OU a MOD 400 = 0 ALORS
        ECRIRE("oui")
    SINON
        ECRIRE("non")
    FIN SI
FIN`,
  }),
  x("trinome", 2, "conditions", "Équation du second degré", [["1\n-3\n2", "1.00 2.00"], ["1\n2\n1", "-1.00"], ["1\n0\n1", "aucune"], ["-1\n0\n4", "-2.00 2.00"]], {
    py: `from math import sqrt

a = float(input())
b = float(input())
c = float(input())
d = b * b - 4 * a * c
if d < 0:
    print("aucune")
elif d == 0:
    print(f"{-b / (2 * a):.2f}")
else:
    x = (-b - sqrt(d)) / (2 * a)
    y = (-b + sqrt(d)) / (2 * a)
    if x > y:
        x, y = y, x
    print(f"{x:.2f} {y:.2f}")`,
    c: `#include <stdio.h>
#include <math.h>

int main(void) {
    double a, b, c, d, x, y, t;
    scanf("%lf %lf %lf", &a, &b, &c);
    d = b * b - 4 * a * c;
    if (d < 0) {
        printf("aucune\\n");
    } else if (d == 0) {
        printf("%.2f\\n", -b / (2 * a));
    } else {
        x = (-b - sqrt(d)) / (2 * a);
        y = (-b + sqrt(d)) / (2 * a);
        if (x > y) {
            t = x;
            x = y;
            y = t;
        }
        printf("%.2f %.2f\\n", x, y);
    }
    return 0;
}`,
    algo: `VAR a, b, c, d, x, y, t : REEL
DEBUT
    LIRE(a, b, c)
    d <- b * b - 4 * a * c
    SI d < 0 ALORS
        ECRIRE("aucune")
    SINON SI d = 0 ALORS
        ECRIRE(-b / (2 * a))
    SINON
        x <- (-b - racine(d)) / (2 * a)
        y <- (-b + racine(d)) / (2 * a)
        SI x > y ALORS
            t <- x
            x <- y
            y <- t
        FIN SI
        ECRIRE(x, " ", y)
    FIN SI
FIN`,
  }),
  x("somme", 1, "boucles", "Somme de 1 à n", [["5", "15"], ["100", "5050"], ["0", "0"]], {
    py: `n = int(input())
s = 0
for i in range(1, n + 1):
    s += i
print(s)`,
    c: `#include <stdio.h>

int main(void) {
    int n, s = 0;
    scanf("%d", &n);
    for (int i = 1; i <= n; i++)
        s += i;
    printf("%d\\n", s);
    return 0;
}`,
    algo: `VAR n, i, s : ENTIER
DEBUT
    LIRE(n)
    s <- 0
    POUR i DE 1 A n FAIRE
        s <- s + i
    FIN POUR
    ECRIRE(s)
FIN`,
  }),
  x("table", 1, "boucles", "Table de multiplication", [["7", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((k) => `7 x ${k} = ${7 * k}`).join("\n")], ["1", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((k) => `1 x ${k} = ${k}`).join("\n")]], {
    py: `n = int(input())
for k in range(1, 11):
    print(n, "x", k, "=", n * k)`,
    c: `#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    for (int k = 1; k <= 10; k++)
        printf("%d x %d = %d\\n", n, k, n * k);
    return 0;
}`,
    algo: `VAR n, k : ENTIER
DEBUT
    LIRE(n)
    POUR k DE 1 A 10 FAIRE
        ECRIRE(n, " x ", k, " = ", n * k)
    FIN POUR
FIN`,
  }),
  x("factorielle", 1, "boucles", "Factorielle", [["5", "120"], ["0", "1"], ["20", "2432902008176640000"]], {
    py: `n = int(input())
f = 1
for i in range(2, n + 1):
    f *= i
print(f)`,
    c: `#include <stdio.h>

int main(void) {
    int n;
    long long f = 1;
    scanf("%d", &n);
    for (int i = 2; i <= n; i++)
        f *= i;
    printf("%lld\\n", f);
    return 0;
}`,
    algo: `VAR n, i, f : ENTIER
DEBUT
    LIRE(n)
    f <- 1
    POUR i DE 2 A n FAIRE
        f <- f * i
    FIN POUR
    ECRIRE(f)
FIN`,
  }),
  x("triangle", 2, "boucles", "Triangle d'étoiles", [["3", "*\n**\n***"], ["5", "*\n**\n***\n****\n*****"]], {
    py: `n = int(input())
for i in range(1, n + 1):
    print("*" * i)`,
    c: `#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= i; j++)
            printf("*");
        printf("\\n");
    }
    return 0;
}`,
    algo: `VAR n, i, j : ENTIER
DEBUT
    LIRE(n)
    POUR i DE 1 A n FAIRE
        POUR j DE 1 A i FAIRE
            ECRIRE("*")
        FIN POUR
        RETOUR_LIGNE
    FIN POUR
FIN`,
  }),
  x("chiffres", 2, "boucles", "Somme des chiffres", [["1234", "10"], ["9", "9"], ["100200", "3"], ["0", "0"]], {
    py: `n = int(input())
s = 0
while n > 0:
    s += n % 10
    n //= 10
print(s)`,
    c: `#include <stdio.h>

int main(void) {
    int n, s = 0;
    scanf("%d", &n);
    while (n > 0) {
        s += n % 10;
        n /= 10;
    }
    printf("%d\\n", s);
    return 0;
}`,
    algo: `VAR n, s : ENTIER
DEBUT
    LIRE(n)
    s <- 0
    TANT QUE n > 0 FAIRE
        s <- s + n MOD 10
        n <- n DIV 10
    FIN TANT QUE
    ECRIRE(s)
FIN`,
  }),
  x("syracuse", 2, "boucles", "Suite de Syracuse", [["6", "8"], ["1", "0"], ["27", "111"]], {
    py: `n = int(input())
k = 0
while n != 1:
    if n % 2 == 0:
        n //= 2
    else:
        n = 3 * n + 1
    k += 1
print(k)`,
    c: `#include <stdio.h>

int main(void) {
    int n, k = 0;
    scanf("%d", &n);
    while (n != 1) {
        if (n % 2 == 0)
            n /= 2;
        else
            n = 3 * n + 1;
        k++;
    }
    printf("%d\\n", k);
    return 0;
}`,
    algo: `VAR n, k : ENTIER
DEBUT
    LIRE(n)
    k <- 0
    TANT QUE n <> 1 FAIRE
        SI n MOD 2 = 0 ALORS
            n <- n DIV 2
        SINON
            n <- 3 * n + 1
        FIN SI
        k <- k + 1
    FIN TANT QUE
    ECRIRE(k)
FIN`,
  }),
  x("moyenne", 1, "tableaux", "Moyenne d'un tableau", [["3\n12\n15\n9", "12.00"], ["4\n10.5\n14\n8\n17.5", "12.50"], ["1\n7", "7.00"]], {
    py: `n = int(input())
notes = []
for i in range(n):
    notes.append(float(input()))
print(f"{sum(notes) / n:.2f}")`,
    c: `#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    double t[100], s = 0;
    for (int i = 0; i < n; i++) {
        scanf("%lf", &t[i]);
        s += t[i];
    }
    printf("%.2f\\n", s / n);
    return 0;
}`,
    algo: `VAR n, i : ENTIER
    t : TABLEAU[1..100] DE REEL
    s : REEL
DEBUT
    LIRE(n)
    s <- 0
    POUR i DE 1 A n FAIRE
        LIRE(t[i])
        s <- s + t[i]
    FIN POUR
    ECRIRE(s / n)
FIN`,
  }),
  x("maxtab", 1, "tableaux", "Maximum et sa position", [["5\n3\n8\n2\n8\n1", "8 2"], ["3\n-5\n-2\n-9", "-2 2"], ["1\n4", "4 1"]], {
    py: `n = int(input())
t = [int(input()) for i in range(n)]
p = 0
for i in range(1, n):
    if t[i] > t[p]:
        p = i
print(t[p], p + 1)`,
    c: `#include <stdio.h>

int main(void) {
    int n, p = 0, t[100];
    scanf("%d", &n);
    for (int i = 0; i < n; i++)
        scanf("%d", &t[i]);
    for (int i = 1; i < n; i++)
        if (t[i] > t[p])
            p = i;
    printf("%d %d\\n", t[p], p + 1);
    return 0;
}`,
    algo: `VAR n, i, p : ENTIER
    t : TABLEAU[1..100] DE ENTIER
DEBUT
    LIRE(n)
    POUR i DE 1 A n FAIRE
        LIRE(t[i])
    FIN POUR
    p <- 1
    POUR i DE 2 A n FAIRE
        SI t[i] > t[p] ALORS p <- i
    FIN POUR
    ECRIRE(t[p], " ", p)
FIN`,
  }),
  x("inverser", 2, "tableaux", "Inverser un tableau", [["4\n1\n2\n3\n4", "4 3 2 1"], ["3\n7\n0\n5", "5 0 7"], ["1\n6", "6"]], {
    py: `n = int(input())
t = [int(input()) for i in range(n)]
for i in range(n // 2):
    t[i], t[n - 1 - i] = t[n - 1 - i], t[i]
print(*t)`,
    c: `#include <stdio.h>

int main(void) {
    int n, t[100];
    scanf("%d", &n);
    for (int i = 0; i < n; i++)
        scanf("%d", &t[i]);
    for (int i = 0; i < n / 2; i++) {
        int tmp = t[i];
        t[i] = t[n - 1 - i];
        t[n - 1 - i] = tmp;
    }
    for (int i = 0; i < n; i++)
        printf("%d ", t[i]);
    printf("\\n");
    return 0;
}`,
    algo: `VAR n, i, tmp : ENTIER
    t : TABLEAU[1..100] DE ENTIER
DEBUT
    LIRE(n)
    POUR i DE 1 A n FAIRE
        LIRE(t[i])
    FIN POUR
    POUR i DE 1 A n DIV 2 FAIRE
        tmp <- t[i]
        t[i] <- t[n + 1 - i]
        t[n + 1 - i] <- tmp
    FIN POUR
    POUR i DE 1 A n FAIRE
        ECRIRE(t[i], " ")
    FIN POUR
    RETOUR_LIGNE
FIN`,
  }),
  x("tri", 2, "tableaux", "Trier un tableau", [["5\n4\n2\n9\n1\n7", "1 2 4 7 9"], ["3\n3\n3\n1", "1 3 3"], ["2\n-1\n-6", "-6 -1"]], {
    py: `n = int(input())
t = [int(input()) for i in range(n)]
for i in range(n - 1):
    for j in range(n - 1 - i):
        if t[j] > t[j + 1]:
            t[j], t[j + 1] = t[j + 1], t[j]
print(*t)`,
    c: `#include <stdio.h>

int main(void) {
    int n, t[100];
    scanf("%d", &n);
    for (int i = 0; i < n; i++)
        scanf("%d", &t[i]);
    for (int i = 0; i < n - 1; i++)
        for (int j = 0; j < n - 1 - i; j++)
            if (t[j] > t[j + 1]) {
                int tmp = t[j];
                t[j] = t[j + 1];
                t[j + 1] = tmp;
            }
    for (int i = 0; i < n; i++)
        printf("%d ", t[i]);
    printf("\\n");
    return 0;
}`,
    algo: `VAR n, i, j, tmp : ENTIER
    t : TABLEAU[1..100] DE ENTIER
DEBUT
    LIRE(n)
    POUR i DE 1 A n FAIRE
        LIRE(t[i])
    FIN POUR
    POUR i DE 1 A n - 1 FAIRE
        POUR j DE 1 A n - i FAIRE
            SI t[j] > t[j + 1] ALORS
                tmp <- t[j]
                t[j] <- t[j + 1]
                t[j + 1] <- tmp
            FIN SI
        FIN POUR
    FIN POUR
    POUR i DE 1 A n FAIRE
        ECRIRE(t[i], " ")
    FIN POUR
    RETOUR_LIGNE
FIN`,
  }),
  x("dichotomie", 3, "tableaux", "Recherche dichotomique", [["5\n1\n3\n5\n7\n9\n7", "4"], ["4\n2\n4\n6\n8\n5", "-1"], ["1\n3\n3", "1"]], {
    py: `n = int(input())
t = [int(input()) for i in range(n)]
x = int(input())
a, b, p = 0, n - 1, -1
while a <= b and p == -1:
    m = (a + b) // 2
    if t[m] == x:
        p = m + 1
    elif t[m] < x:
        a = m + 1
    else:
        b = m - 1
print(p)`,
    c: `#include <stdio.h>

int recherche(int t[], int n, int x) {
    int a = 0, b = n - 1;
    while (a <= b) {
        int m = (a + b) / 2;
        if (t[m] == x) return m + 1;
        if (t[m] < x) a = m + 1;
        else b = m - 1;
    }
    return -1;
}

int main(void) {
    int n, x, t[100];
    scanf("%d", &n);
    for (int i = 0; i < n; i++)
        scanf("%d", &t[i]);
    scanf("%d", &x);
    printf("%d\\n", recherche(t, n, x));
    return 0;
}`,
    algo: `Fonction recherche(t : TABLEAU, n : ENTIER, x : ENTIER) : ENTIER
VAR a, b, m : ENTIER
DEBUT
    a <- 1
    b <- n
    TANT QUE a <= b FAIRE
        m <- (a + b) DIV 2
        SI t[m] = x ALORS RETOURNER m
        SI t[m] < x ALORS
            a <- m + 1
        SINON
            b <- m - 1
        FIN SI
    FIN TANT QUE
    RETOURNER -1
Fin Fonction

VAR n, i, x : ENTIER
    t : TABLEAU[1..100] DE ENTIER
DEBUT
    LIRE(n)
    POUR i DE 1 A n FAIRE
        LIRE(t[i])
    FIN POUR
    LIRE(x)
    ECRIRE(recherche(t, n, x))
FIN`,
  }),
  x("voyelles", 1, "textes", "Compter les voyelles", [["bonjour", "3"], ["rythme", "2"], ["pst", "0"]], {
    py: `mot = input()
n = 0
for c in mot:
    if c in "aeiouy":
        n += 1
print(n)`,
    c: `#include <stdio.h>
#include <string.h>

int main(void) {
    char mot[100];
    int n = 0;
    scanf("%99s", mot);
    for (int i = 0; mot[i] != '\\0'; i++)
        if (strchr("aeiouy", mot[i]) != NULL)
            n++;
    printf("%d\\n", n);
    return 0;
}`,
    algo: `VAR mot, c : CHAINE
    i, n : ENTIER
DEBUT
    LIRE(mot)
    n <- 0
    POUR i DE 1 A longueur(mot) FAIRE
        c <- mot[i]
        SI c = "a" OU c = "e" OU c = "i" OU c = "o" OU c = "u" OU c = "y" ALORS n <- n + 1
    FIN POUR
    ECRIRE(n)
FIN`,
  }),
  x("palindrome", 2, "textes", "Palindrome", [["radar", "oui"], ["maroc", "non"], ["abba", "oui"], ["a", "oui"]], {
    py: `mot = input()
if mot == mot[::-1]:
    print("oui")
else:
    print("non")`,
    c: `#include <stdio.h>
#include <string.h>

int main(void) {
    char mot[100];
    int ok = 1;
    scanf("%99s", mot);
    int n = strlen(mot);
    for (int i = 0; i < n / 2; i++)
        if (mot[i] != mot[n - 1 - i])
            ok = 0;
    printf("%s\\n", ok ? "oui" : "non");
    return 0;
}`,
    algo: `VAR mot : CHAINE
    i, n : ENTIER
    ok : BOOLEEN
DEBUT
    LIRE(mot)
    n <- longueur(mot)
    ok <- VRAI
    POUR i DE 1 A n DIV 2 FAIRE
        SI mot[i] <> mot[n + 1 - i] ALORS ok <- FAUX
    FIN POUR
    SI ok ALORS
        ECRIRE("oui")
    SINON
        ECRIRE("non")
    FIN SI
FIN`,
  }),
  x("pgcd", 2, "fonctions", "PGCD par Euclide", [["48\n18", "6"], ["17\n5", "1"], ["1071\n462", "21"], ["12\n0", "12"]], {
    py: `def pgcd(a, b):
    while b != 0:
        a, b = b, a % b
    return a

x = int(input())
y = int(input())
print(pgcd(x, y))`,
    c: `#include <stdio.h>

int pgcd(int a, int b) {
    while (b != 0) {
        int r = a % b;
        a = b;
        b = r;
    }
    return a;
}

int main(void) {
    int x, y;
    scanf("%d %d", &x, &y);
    printf("%d\\n", pgcd(x, y));
    return 0;
}`,
    algo: `Fonction pgcd(a : ENTIER, b : ENTIER) : ENTIER
VAR r : ENTIER
DEBUT
    TANT QUE b <> 0 FAIRE
        r <- a MOD b
        a <- b
        b <- r
    FIN TANT QUE
    RETOURNER a
Fin Fonction

VAR x, y : ENTIER
DEBUT
    LIRE(x, y)
    ECRIRE(pgcd(x, y))
FIN`,
  }),
  x("premiers", 2, "fonctions", "Nombres premiers", [["20", "2 3 5 7 11 13 17 19"], ["2", "2"], ["30", "2 3 5 7 11 13 17 19 23 29"]], {
    py: `def est_premier(n):
    if n < 2:
        return False
    d = 2
    while d * d <= n:
        if n % d == 0:
            return False
        d += 1
    return True

n = int(input())
for k in range(2, n + 1):
    if est_premier(k):
        print(k, end=" ")
print()`,
    c: `#include <stdio.h>

int est_premier(int n) {
    if (n < 2) return 0;
    for (int d = 2; d * d <= n; d++)
        if (n % d == 0) return 0;
    return 1;
}

int main(void) {
    int n;
    scanf("%d", &n);
    for (int k = 2; k <= n; k++)
        if (est_premier(k))
            printf("%d ", k);
    printf("\\n");
    return 0;
}`,
    algo: `Fonction est_premier(n : ENTIER) : BOOLEEN
VAR d : ENTIER
DEBUT
    SI n < 2 ALORS RETOURNER FAUX
    d <- 2
    TANT QUE d * d <= n FAIRE
        SI n MOD d = 0 ALORS RETOURNER FAUX
        d <- d + 1
    FIN TANT QUE
    RETOURNER VRAI
Fin Fonction

VAR n, k : ENTIER
DEBUT
    LIRE(n)
    POUR k DE 2 A n FAIRE
        SI est_premier(k) ALORS ECRIRE(k, " ")
    FIN POUR
    RETOUR_LIGNE
FIN`,
  }),
  x("fibonacci", 2, "fonctions", "Fibonacci récursif", [["10", "55"], ["0", "0"], ["1", "1"], ["15", "610"]], {
    py: `def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(int(input())))`,
    c: `#include <stdio.h>

int fib(int n) {
    if (n < 2) return n;
    return fib(n - 1) + fib(n - 2);
}

int main(void) {
    int n;
    scanf("%d", &n);
    printf("%d\\n", fib(n));
    return 0;
}`,
    algo: `Fonction fib(n : ENTIER) : ENTIER
DEBUT
    SI n < 2 ALORS RETOURNER n
    RETOURNER fib(n - 1) + fib(n - 2)
Fin Fonction

VAR n : ENTIER
DEBUT
    LIRE(n)
    ECRIRE(fib(n))
FIN`,
  }),
  x("binaire", 3, "fonctions", "Écriture en base 2", [["13", "1101"], ["0", "0"], ["255", "11111111"], ["8", "1000"]], {
    py: `def binaire(n):
    if n < 2:
        return str(n)
    return binaire(n // 2) + str(n % 2)

print(binaire(int(input())))`,
    c: `#include <stdio.h>

void binaire(int n) {
    if (n >= 2) binaire(n / 2);
    printf("%d", n % 2);
}

int main(void) {
    int n;
    scanf("%d", &n);
    binaire(n);
    printf("\\n");
    return 0;
}`,
    algo: `Procedure binaire(n : ENTIER)
DEBUT
    SI n >= 2 ALORS binaire(n DIV 2)
    ECRIRE(n MOD 2)
Fin Procedure

VAR n : ENTIER
DEBUT
    LIRE(n)
    binaire(n)
    RETOUR_LIGNE
FIN`,
  }),
  x("pointeurs", 2, "fonctions", "Échange par une fonction", [["3\n8", "8 3"], ["10\n-2", "-2 10"]], {
    py: `def echanger(a, b):
    return b, a

x = int(input())
y = int(input())
x, y = echanger(x, y)
print(x, y)`,
    c: `#include <stdio.h>

void echanger(int *a, int *b) {
    int tmp = *a;
    *a = *b;
    *b = tmp;
}

int main(void) {
    int x, y;
    scanf("%d %d", &x, &y);
    echanger(&x, &y);
    printf("%d %d\\n", x, y);
    return 0;
}`,
    algo: `Procedure echanger(VAR a : ENTIER, VAR b : ENTIER)
VAR tmp : ENTIER
DEBUT
    tmp <- a
    a <- b
    b <- tmp
Fin Procedure

VAR x, y : ENTIER
DEBUT
    LIRE(x, y)
    echanger(x, y)
    ECRIRE(x, " ", y)
FIN`,
  }),
];

export const EXERCISES = TOPICS.flatMap((topic) => [...BASICS, ...MORE].filter((e) => e.topic === topic).sort((a, b) => a.level - b.level));

const numeric = (w) => (/^[+-]?\d+(?:[.,]\d+)?$/.test(w) ? Number(w.replace(",", ".")) : NaN);

export function matches(output, expected) {
  const got = output.trim().split(/\s+/);
  const want = expected.trim().split(/\s+/);
  if (got.length < want.length) return false;
  const tail = got.slice(-want.length);
  return want.every((w, i) => {
    if (tail[i] === w) return true;
    if (!/[.,]/.test(w + tail[i])) return tail[i].toLowerCase() === w.toLowerCase();
    return Math.abs(numeric(tail[i]) - numeric(w)) < 0.0051;
  });
}

export const STARTERS = {
  py: "",
  c: "#include <stdio.h>\n\nint main(void) {\n    \n    return 0;\n}\n",
  algo: "VAR n : ENTIER\nDEBUT\n    \nFIN\n",
};
