const R = String.raw;

export default {
  "algo-fonctions": R`
Une fonction, c'est un petit robot
> Tu apprends à un robot à faire un jus d'orange. Ensuite, tu dis juste « jus ! » et il le fait. Tu n'expliques plus jamais.
Ce que tu lui donnes (les oranges), ce sont les paramètres. Ce qu'il te rend (le jus), c'est le résultat.
Une fonction rend quelque chose. Une procédure fait seulement une action, comme dire bonjour.
Par valeur : tu donnes une photocopie au robot. Il peut écrire dessus, ton papier ne change pas. Par référence : tu donnes le vrai papier.
Récursive : le robot demande de l'aide à une copie de lui-même, avec un travail plus petit.
Il faut toujours un travail tout petit qu'il sait faire seul. Sinon il appelle des copies sans fin !
= Paramètres : ce qui entre. Retour : ce qui sort. Récursive : elle s'appelle, avec un cas simple pour finir.
? Avec une photocopie (par valeur), ton papier : ~ ne change pas ~ change ~ disparaît
`,
  "algo-complexite": R`
Combien de travail ?
> Tu cherches un mot dans le dictionnaire. Lire toutes les pages : très long. Ouvrir au milieu et choisir le bon côté : très rapide !
On ne compte pas les secondes. On compte combien le travail grandit quand il y a plus de données.
$O(1)$ : toujours pareil, comme prendre le premier livre. $O(n)$ : deux fois plus de livres, deux fois plus de travail.
$O(n^2)$ : chacun serre la main de chacun. Deux fois plus de gens, quatre fois plus de poignées de main.
$O(\log n)$ : on coupe en deux à chaque fois. Un million de mots ? Vingt essais.
Une boucle : $O(n)$. Une boucle dans une boucle : $O(n^2)$.
= Regarde comment le travail grandit. Couper en deux est très fort.
? Une boucle dans une boucle, chacune de $n$ tours : ~ $O(n^2)$ ~ $O(n)$ ~ $O(1)$
`,
  "c-introduction": R`
Parler à l'ordinateur en C
> L'ordinateur ne comprend que des $0$ et des $1$. Tu écris en C, et le compilateur traduit, comme un interprète.
Tout commence dans main. C'est la porte d'entrée.
Une variable est une boîte avec une étiquette. int age = 18; : la boîte « age » contient $18$.
int : nombre entier. float : nombre à virgule. char : une lettre.
printf écrit à l'écran. scanf écoute le clavier. Avec scanf, on met & pour dire où est la boîte.
Chaque ordre finit par un point-virgule, comme une phrase finit par un point.
= Boîte = variable. printf parle, scanf écoute, ; termine.
? Pour garder $3{,}5$ il faut une boîte : ~ float ~ int ~ char
`,
  "c-controle": R`
Choisir et répéter
> Au feu rouge : SI c'est vert, je passe, SINON, j'attends. Un programme fait pareil avec if et else.
= met une valeur dans la boîte. == pose la question « est-ce égal ? ». Ne les mélange pas !
for : je sais combien de fois. « Fais $10$ pompes. »
while : je ne sais pas combien. « Mange tant que tu as faim. »
do while : on fait une fois, puis on demande. « Goûte. Tu en veux encore ? »
Un tableau est une rangée de casiers. Le premier porte le numéro $0$ !
= if choisit. for compte. while répète tant que c'est vrai. Les casiers commencent à $0$.
? Dans un tableau de $5$ cases, le dernier numéro est : ~ $4$ ~ $5$ ~ $6$
`,
  "c-fonctions": R`
Fabriquer ses propres ordres
> printf est un ordre déjà fait. Toi aussi, tu peux en fabriquer !
int double_(int x) { return 2 * x; } : il reçoit un nombre et rend le double.
Le mot devant dit ce qui sort : int, float... ou void, qui veut dire « rien ».
Le C donne des photocopies aux fonctions. Si la fonction change x, le vrai x ne bouge pas.
Pour changer le vrai, on donne son adresse, comme l'adresse d'une maison. &x : l'adresse de x. *p : va dans la maison.
Un tableau est toujours donné par son adresse : la fonction peut changer ses cases.
= return rend le résultat. & donne l'adresse, * ouvre la porte.
? void devant une fonction veut dire : ~ elle ne rend rien ~ elle est vide ~ elle est cassée
`,
  "python-bases": R`
Python, presque comme parler
> print("Salut") : l'ordinateur dit « Salut ». C'est ton premier programme. Oui, une seule ligne !
Pas de point-virgule, pas d'accolades. On décale les lignes vers la droite pour dire « c'est dedans ».
input() écoute le clavier, mais donne toujours du texte. Pour un nombre : int(input()).
Une liste est un train : [3, 7, 9]. Le premier wagon a le numéro $0$. append accroche un wagon à la fin.
for x in [3, 7, 9] : je visite chaque wagon, l'un après l'autre.
Un dictionnaire est un carnet : {"Sara": 18}. Je cherche un nom, je trouve l'âge.
= Décaler = être dedans. Liste = train. Dictionnaire = carnet.
? L = [3, 7, 9]. L[0] vaut : ~ $3$ ~ $7$ ~ $0$
`,
};
