const R = String.raw;

export default {
  "algo-fonctions": R`
On découpe un programme en fonctions pour : ~ le relire et réutiliser le code ~ le rendre plus lent ~ éviter les variables ~ cacher les erreurs ~ On écrit une fois, on utilise partout.
Dans une fonction de carré, l'instruction qui donne le résultat est : ~ RETOURNER x * x ~ ECRIRE(x * x) ~ LIRE(x) ~ x <- x + x ~ ECRIRE affiche, RETOURNER donne la valeur.
Une procédure sert à : ~ faire une action ~ retourner une valeur ~ déclarer un type ~ arrêter le programme ~ Par exemple, afficher un menu.
Une variable locale existe : ~ pendant l'exécution de son sous-programme ~ partout ~ après la fin du programme ~ dans l'algorithme principal ~ Elle disparaît au retour.
Pour échanger deux variables de l'appelant, il faut un passage : ~ par référence ~ par valeur ~ par copie ~ sans paramètre ~ Sinon on échange seulement les copies.
fact(4) avec fact(n) = n * fact(n-1) et fact(0) = 1 vaut : ~ $24$ ~ $4$ ~ $10$ ~ $12$ ~ $4 \times 3 \times 2 \times 1$.
Le cas de base d'une fonction récursive : ~ arrête les appels ~ appelle la fonction ~ affiche le résultat ~ double la mémoire ~ Sans lui, la pile déborde.
Dans f(3, x + 1), les valeurs 3 et x + 1 sont : ~ les paramètres effectifs ~ les paramètres formels ~ des variables locales ~ des types ~ Les formels sont dans la définition.
fib(5) avec fib(0) = 0, fib(1) = 1 vaut : ~ $5$ ~ $8$ ~ $3$ ~ $4$ ~ $0, 1, 1, 2, 3, 5$.
Une fonction peut appeler : ~ une autre fonction ou elle-même ~ seulement elle-même ~ seulement une procédure ~ aucune autre ~ C'est ce qui permet de composer.
Après x <- 5 puis un appel Double(x) par valeur, x vaut : ~ $5$ ~ $10$ ~ $0$ ~ indéfini ~ La copie a changé, pas x.
Par rapport à une boucle, une version récursive : ~ utilise plus de mémoire pour la pile ~ est toujours plus rapide ~ n'a pas besoin de condition ~ ne donne pas le même résultat ~ Chaque appel est gardé en mémoire.
`,
  "algo-complexite": R`
Une boucle POUR i DE 1 A n avec une seule opération est en : ~ $O(n)$ ~ $O(1)$ ~ $O(n^2)$ ~ $O(\log n)$ ~ $n$ tours.
Deux boucles de $n$ tours, l'une dans l'autre, sont en : ~ $O(n^2)$ ~ $O(2n)$ ~ $O(n)$ ~ $O(\log n)$ ~ $n \times n$.
Deux boucles de $n$ tours, l'une après l'autre, sont en : ~ $O(n)$ ~ $O(n^2)$ ~ $O(1)$ ~ $O(n^3)$ ~ $n + n = 2n$, et on oublie le $2$.
Une boucle où i est multiplié par $2$ jusqu'à $n$ est en : ~ $O(\log n)$ ~ $O(n)$ ~ $O(n^2)$ ~ $O(1)$ ~ On double environ $\log_2 n$ fois.
Pour chercher dans $1000$ éléments triés par dichotomie, il faut au plus environ : ~ $10$ étapes ~ $1000$ étapes ~ $500$ étapes ~ $100$ étapes ~ $2^{10} = 1024$.
Le meilleur cas de la recherche séquentielle est : ~ l'élément est le premier ~ l'élément est absent ~ l'élément est au milieu ~ le tableau est grand ~ Une seule comparaison.
$3n^3 + 2n + 7$ est en : ~ $O(n^3)$ ~ $O(n)$ ~ $O(3n)$ ~ $O(n^4)$ exactement ~ On garde le terme dominant sans son facteur.
La complexité spatiale mesure : ~ la mémoire ~ le temps ~ la longueur du code ~ le nombre d'erreurs ~ En fonction de la taille des données.
Du plus rapide au plus lent : ~ $\log n,\ n,\ n\log n,\ n^2$ ~ $n,\ \log n,\ n^2,\ n\log n$ ~ $n^2,\ n\log n,\ n,\ \log n$ ~ $n\log n,\ n,\ \log n,\ n^2$ ~ Pour de grandes valeurs de $n$.
Si un algorithme en $O(n^2)$ met $1$ s pour $n = 1000$, pour $n = 2000$ il met environ : ~ $4$ s ~ $2$ s ~ $1$ s ~ $8$ s ~ $2^2 = 4$.
POUR i DE 1 A n puis POUR j DE 1 A i : le nombre de tours est : ~ $\frac{n(n+1)}{2}$ ~ $n^2$ ~ $2n$ ~ $n \log n$ ~ $1 + 2 + \dots + n$.
Dans le pire cas, la recherche séquentielle fait : ~ $n$ comparaisons ~ $1$ comparaison ~ $\log n$ comparaisons ~ $n^2$ comparaisons ~ L'élément est dernier ou absent.
`,
  "c-introduction": R`
En C, chaque instruction se termine par : ~ ; ~ : ~ . ~ rien ~ L'oubli du point-virgule est l'erreur la plus courante.
Le compilateur C produit : ~ un exécutable ~ un fichier texte ~ un tableau ~ une image ~ Il traduit tout le code avant l'exécution.
Le format d'un float dans printf est : ~ %f ~ %d ~ %c ~ %s ~ %d est pour les entiers.
printf("%.2f", 3.14159) affiche : ~ 3.14 ~ 3.14159 ~ 3.1 ~ 3 ~ .2 demande deux décimales.
17 % 5 vaut en C : ~ $2$ ~ $3$ ~ $3{,}4$ ~ $0$ ~ C'est le reste de la division.
Quel nom de variable est valide ? ~ note_1 ~ 1note ~ note-1 ~ int ~ Pas de chiffre au début, pas de tiret, pas de mot réservé.
'A' en C est : ~ un caractère ~ une chaîne ~ un entier à virgule ~ une variable ~ Les chaînes utilisent les guillemets doubles.
(float) 7 / 2 vaut : ~ $3{,}5$ ~ $3$ ~ $4$ ~ $7$ ~ $7$ est converti avant la division.
int x = 5.9; donne x égal à : ~ $5$ ~ $6$ ~ $5{,}9$ ~ une erreur ~ La partie décimale est coupée.
Après int a = 3; a++; a vaut : ~ $4$ ~ $3$ ~ $2$ ~ $5$ ~ ++ ajoute $1$.
\n dans printf sert à : ~ aller à la ligne ~ afficher la lettre n ~ finir le programme ~ faire une tabulation ~ \t fait la tabulation.
Dans scanf("%d", n) avec un int n, il manque : ~ & devant n ~ * devant n ~ un point ~ rien ~ scanf a besoin de l'adresse.
`,
  "c-controle": R`
if (x = 0) puis un bloc : le bloc est : ~ jamais exécuté ~ toujours exécuté ~ exécuté si x vaut 0 ~ une erreur de syntaxe ~ L'affectation vaut $0$, donc faux.
« x entre 1 et 10 » s'écrit en C : ~ x >= 1 && x <= 10 ~ 1 <= x <= 10 ~ x >= 1 || x <= 10 ~ x = 1..10 ~ Il faut deux tests reliés par &&.
!(a > b) est la même chose que : ~ a <= b ~ a < b ~ a == b ~ b > a ~ Ne pas oublier l'égalité.
for (int i = 1; i <= 5; i += 2) affiche i : ~ 1 3 5 ~ 1 2 3 4 5 ~ 2 4 ~ 1 3 ~ i augmente de $2$.
La boucle qui s'exécute au moins une fois est : ~ do while ~ while ~ for ~ aucune ~ Le test est à la fin.
while (1) est : ~ une boucle infinie ~ une boucle d'un tour ~ une erreur ~ une boucle jamais exécutée ~ $1$ est toujours vrai ; on sort avec break.
int t[4] a pour dernier indice : ~ $3$ ~ $4$ ~ $5$ ~ $0$ ~ Les indices vont de $0$ à $3$.
Deux boucles for de 3 et 4 tours, l'une dans l'autre, font : ~ $12$ tours ~ $7$ tours ~ $4$ tours ~ $3$ tours ~ $3 \times 4$.
Sans break dans un switch, l'exécution : ~ continue dans le cas suivant ~ s'arrête ~ revient au début ~ donne une erreur ~ C'est le « fall-through ».
Le cas default d'un switch s'exécute quand : ~ aucun case ne correspond ~ tous les cas correspondent ~ le premier cas est faux ~ jamais ~ C'est le « sinon ».
int s = 0; for (int i = 1; i <= 4; i++) s += i; donne s égal à : ~ $10$ ~ $4$ ~ $6$ ~ $24$ ~ $1 + 2 + 3 + 4$.
break dans deux boucles imbriquées : ~ quitte seulement la boucle la plus proche ~ quitte les deux ~ quitte le programme ~ saute un tour ~ Il faut une autre condition pour sortir des deux.
`,
  "c-fonctions": R`
int max(int a, int b); est : ~ un prototype ~ un appel ~ une définition complète ~ une variable ~ Il annonce la fonction au compilateur.
Le prototype sert à : ~ utiliser la fonction avant sa définition ~ accélérer le programme ~ créer une variable ~ afficher le type ~ Le compilateur connaît déjà ses types.
return dans une fonction : ~ la termine et donne une valeur ~ affiche une valeur ~ recommence la fonction ~ déclare une variable ~ Le code écrit après return n'est pas exécuté.
int x = 5; int *p = &x; *p = 8; donne x égal à : ~ $8$ ~ $5$ ~ l'adresse de x ~ une erreur ~ *p est x lui-même.
&x donne : ~ l'adresse de x ~ la valeur de x ~ le type de x ~ le double de x ~ C'est ce que reçoit un pointeur.
Pour appeler echanger(int *a, int *b) sur x et y, on écrit : ~ echanger(&x, &y); ~ echanger(x, y); ~ echanger(*x, *y); ~ echanger(int x, int y); ~ On donne les adresses.
Une variable static locale appelée 3 fois avec n++ depuis 0 vaut : ~ $3$ ~ $1$ ~ $0$ ~ indéfini ~ Elle garde sa valeur entre les appels.
Une fonction qui reçoit un tableau a besoin aussi : ~ de sa taille ~ de son nom ~ de son type de retour ~ de rien ~ Le tableau passé ne transporte pas sa taille.
Dans f(int t[]), t[0] = 9 change : ~ le tableau de l'appelant ~ une copie ~ rien ~ la taille ~ Un tableau est passé par son adresse.
int f(int n) { return n == 0 ? 0 : n + f(n - 1); } donne pour f(3) : ~ $6$ ~ $3$ ~ $0$ ~ $9$ ~ $3 + 2 + 1 + 0$.
Oublier le cas de base d'une fonction récursive en C provoque : ~ un débordement de pile ~ une erreur de compilation ~ un résultat nul ~ rien ~ Les appels ne s'arrêtent pas.
void afficher(void) : cette fonction : ~ ne reçoit rien et ne retourne rien ~ retourne un entier ~ reçoit un vide ~ est une erreur ~ void veut dire « rien ».
`,
  "python-bases": R`
type(3.0) est : ~ float ~ int ~ str ~ bool ~ Le point suffit pour en faire un float.
7 % 3 vaut : ~ $1$ ~ $2$ ~ $2{,}33$ ~ $0$ ~ Reste de la division.
"3" + "4" donne : ~ "34" ~ 7 ~ "7" ~ une erreur ~ On colle deux chaînes.
"3" + 4 donne : ~ une erreur ~ 7 ~ "34" ~ "7" ~ On ne mélange pas chaîne et entier : TypeError.
list(range(2, 6)) donne : ~ [2, 3, 4, 5] ~ [2, 3, 4, 5, 6] ~ [3, 4, 5, 6] ~ [2, 6] ~ La fin n'est pas comprise.
L = [1, 2, 3]; L[-1] vaut : ~ $3$ ~ $1$ ~ une erreur ~ $-1$ ~ $-1$ désigne le dernier.
L = [1, 2]; L.append(3) donne L égal à : ~ [1, 2, 3] ~ [3, 1, 2] ~ [1, 2, [3]] ~ [4, 5] ~ append ajoute à la fin.
Pour demander un entier au clavier, on écrit : ~ int(input()) ~ input(int) ~ integer() ~ scanf("%d") ~ input retourne une chaîne.
d = {"a": 1}; d["b"] = 2 : la longueur de d est : ~ $2$ ~ $1$ ~ $3$ ~ une erreur ~ Une nouvelle clé est ajoutée.
"Soki"[::-1] donne : ~ "ikoS" ~ "Soki" ~ "S" ~ "oki" ~ Un pas de $-1$ lit à l'envers.
[x * x for x in range(4)] donne : ~ [0, 1, 4, 9] ~ [1, 4, 9, 16] ~ [0, 1, 2, 3] ~ [0, 2, 4, 6] ~ x va de $0$ à $3$.
Une fonction sans return donne : ~ None ~ 0 ~ une erreur ~ "" ~ C'est la valeur par défaut.
`,
};
