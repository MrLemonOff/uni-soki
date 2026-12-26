import { Q } from "./question.js";

const B = "`";

export default [
  {
    id: "python-cf-2026",
    title: "Python",
    session: "final",
    year: "2025-2026",
    track: "S1",
    minutes: 90,
    wrong: 0,
    files: { subject: "python-cf-2026", correction: "python-cf-2026-corrige" },
    parts: [
      {
        items: [
          Q(String.raw`Quel est le résultat de l'expression suivante ?
:code python
int("3") + float("3.2")
:end`, ["`6`", "Erreur", "*`6.2`", "`\"33.2\"`"], "`int(\"3\")` vaut 3 et `float(\"3.2\")` vaut 3.2 : entier + réel donne le réel 6.2.", { lesson: "python-bases" }),
          Q(String.raw`Que va afficher ce code ?
:code python
def f(x):
    x = x + 1
a = 5
f(a)
print(a)
:end`, ["`None`", "*`5`", "Erreur", "`6`"], "`x` est une variable locale : la fonction modifie sa copie, `a` reste à 5.", { lesson: "python-bases" }),
          Q(String.raw`Quelle est la sortie de :
:code python
print((lambda x: x + 2)(5))
:end`, ["`2`", "`10`", "`5`", "*`7`"], "La fonction anonyme ajoute 2 à son argument : 5 + 2 = 7.", { lesson: "python-bases" }),
          Q("Quel sera le résultat de `print(\"a\" * 3 + \"b\" * 2)` ?", ["*`\"aaabb\"`", "`\"a3b2\"`", "`\"ab\"`", "`\"aaabbb\"`"], "`*` répète une chaîne, `+` colle : \"aaa\" puis \"bb\".", { lesson: "python-bases" }),
          Q("Quelle affirmation à propos des tuples est vraie ?", ["Ils sont mutables", "Ils ne peuvent pas contenir d'autres tuples", "Ils ne peuvent pas contenir de doublons", "*Ils peuvent contenir des doublons"], "Un tuple est ordonné et non modifiable, mais il accepte les doublons et même d'autres tuples.", { lesson: "python-bases" }),
          Q(String.raw`On considère l'extrait suivant :
:code python
>>> def somme(a, b):
...     return a + b
...
>>> print(somme(2, 3))
5
:end
Ce code est exécuté :`, ["Dans un fichier script Python (.py)", "*Dans l'interpréteur interactif Python", "Dans un éditeur de texte sans exécution", "Dans un programme compilé"], "Les symboles `>>>` et `...` sont l'invite de l'interpréteur interactif.", { lesson: "python-bases" }),
          Q("Lequel des éléments suivants n'est pas un type de data valide en Python ?", ["`dict`", "*`data`", "`tuple`", "`list`"], "`dict`, `tuple` et `list` existent. `data` n'est pas un type Python.", { lesson: "python-bases" }),
          Q(String.raw`Quel est le résultat du script suivant ?
:code python
def mystere(a,b):
    return 4*(a+b)
print(mystere (2 ,5))
:end`, ["`13`", "*`28`", "`10`", "`4 * (a+b)`"], "4 × (2 + 5) = 28.", { lesson: "python-bases" }),
          Q(String.raw`Que va afficher ce code ?
:code python
for i in range(6):
    if i == 2:
        continue
    if i == 4:
        break
    print(i, end=" ")
:end`, ["*`0 1 3`", "`0 1 2 3`", "`0 1 3 4`", "`0 1 2 3 4 5`"], "`continue` saute 2, puis `break` arrête tout à 4 : il reste 0 1 3.", { lesson: "python-bases" }),
          Q(String.raw`Quel est le résultat ?
:code python
def f():
    return 2, 3
x = f()
print(type(x))
:end`, ["`list`", "`dict`", "*`tuple`", "`int`"], "`return 2, 3` renvoie un seul objet : le tuple (2, 3). Python affiche exactement `<class 'tuple'>`.", { lesson: "python-bases" }),
          Q("Quel mot-clé est utilisé pour définir une fonction anonyme ?", ["`anonymous`", "`def`", "*`lambda`", "`function`"], "`lambda` crée une fonction sans nom.", { lesson: "python-bases" }),
          Q("Quel est le rôle de l'instruction `break` dans une boucle en Python ?", ["Réinitialise la boucle et recommence depuis le début", "Passe à l'itération suivante de la boucle", "*Arrête complètement la boucle", "Termine la fonction actuelle"], "`break` sort de la boucle tout de suite. C'est `continue` qui passe au tour suivant.", { lesson: "python-bases" }),
          Q(String.raw`Que renvoie l'extrait de code Python suivant ?
:code python
arr = ['a', 'b', 'c', 'd']
print(arr[1:3])
:end`, ["`['b', 'c', 'd']`", "*`['b', 'c']`", "`['a', 'b']`", "`['a', 'b', 'c']`"], "La tranche `[1:3]` prend les indices 1 et 2 ; l'indice 3 est exclu.", { lesson: "python-bases" }),
          Q(String.raw`On considère les instructions suivantes :
:code python
>>> A = []
>>> B = {}
>>> C = ()
>>> D = set()
:end
À quels types correspondent ces variables ?`, ["A: dictionnaire – B: liste – C: tuple – D: set", "A: tuple – B: set – C: liste – D: dictionnaire", "A: tuple – B: dictionnaire – C: liste – D: set", "*A: liste – B: dictionnaire – C: tuple – D: set"], "`[]` liste, `{}` dictionnaire, `()` tuple. L'ensemble vide s'écrit obligatoirement `set()`.", { lesson: "python-bases" }),
          Q(String.raw`Quel est le résultat du code suivant ?
:code python
def f():
    return 5
x = f()
print(x)
:end`, ["`0`", "Erreur", "`None`", "*`5`"], "`f()` renvoie 5, rangé dans `x`.", { lesson: "python-bases" }),
          Q(String.raw`Quelle est la sortie de ce code ?
:code python
t = (1, 2, 3)
for x in t:
  print(x, end=" ")
:end`, ["`1, 2, 3`", "*`1 2 3`", "`[1 2 3]`", "Erreur"], "La boucle affiche chaque élément suivi d'une espace, sur la même ligne.", { lesson: "python-bases" }),
          Q("Quel est le résultat de l'expression `not (True and False)` ?", ["`False`", "Error", "`None`", "*`True`"], "True and False vaut False ; `not` l'inverse : True.", { lesson: "python-bases" }),
          Q("Que fait `set('aabbcc')` ?", ["Trie les caractères", "*Élimine les doublons", "Ajoute des doublons", "Convertit la chaîne en liste"], "Un ensemble ne garde chaque élément qu'une fois.", { lesson: "python-bases" }),
          Q("Comment obtenir les clés d'un dictionnaire ?", ["`dict.items()`", "`dict.values()`", "*`dict.keys()`", "`dict.get()`"], "`keys()` donne les clés, `values()` les valeurs, `items()` les couples.", { lesson: "python-bases" }),
          Q(String.raw`On considère le programme Python suivant :
:code python
def ajoute(n, p):
    somme = 0
    for i in ...:  # ligne à modifier
        somme = somme + i
    return somme
:end
La fonction doit calculer la somme de tous les entiers compris entre n et p (n et p compris). Par exemple, ${B}ajoute(2, 4)${B} doit renvoyer 9 car 2 + 3 + 4 = 9. Par quoi remplacer les points pour que le programme soit correct ?`, ["`range(n,p)`", "`range(p,n)`", "*`range(n,p+1)`", "`range(p,n+1)`"], "`range(a, b)` s'arrête avant b : pour inclure p il faut p + 1.", { lesson: "python-bases", note: "Sur le sujet, `return somme` est décalé dans la boucle : la fonction s'arrêterait au premier tour. Il est remis à sa place ici." }),
          Q(String.raw`Quelle est la sortie du code suivant ?
:code python
i = 1
while False:
    if i%2 == 0:
        break
    print(i)
    i += 2
:end`, ["`1 3 5 7 …`", "`2 4 6 8 …`", "`1`", "*Aucune de ces réponses n'est vraie."], "`while False` n'entre jamais dans la boucle : rien n'est affiché.", { lesson: "python-bases" }),
          Q("Quel est le rôle de l'instruction `continue` dans une boucle en Python ?", ["Arrête complètement la boucle", "Renvoie une valeur spécifiée", "*Passe à l'itération suivante de la boucle", "Réinitialise l'itérateur de boucle"], "`continue` abandonne le tour en cours et passe au suivant.", { lesson: "python-bases" }),
          Q(String.raw`Que va afficher ce code ?
:code python
d = {"a": 1, "b": 2, "c": 3}
for a, b in d.items():
    print(a, b, end=" | ")
:end`, ["Erreur", "`a b c | 1 2 3 |`", "`1 a | 2 b | 3 c |`", "*`a 1 | b 2 | c 3 |`"], "`items()` donne les couples (clé, valeur) : a reçoit la clé, b la valeur.", { lesson: "python-bases" }),
          Q(String.raw`On considère le code suivant :
:code python
chaine = "Python"
chaine[0] = "p"
:end
Quel est le résultat de l'exécution de ce code ?`, ["La variable chaine devient \"Python\"", "La variable chaine devient \"python\"", "Le programme affiche \"p\"", "*Une erreur est générée"], "Une chaîne est immuable : modifier un caractère lève une erreur TypeError.", { lesson: "python-bases" }),
          Q(String.raw`Quelle est la valeur de la variable "a" après l'exécution de ce code Python ?
:code python
a = 5
a += 3
a *= 2
:end`, ["`24`", "`10`", "*`16`", "`26`"], "5 + 3 = 8, puis 8 × 2 = 16.", { lesson: "python-bases" }),
          Q("Quelle est la fonction Python utilisée pour calculer la longueur d'une liste ?", ["`length()`", "`size()`", "`count()`", "*`len()`"], "`len()` fonctionne pour les listes, chaînes, tuples, dictionnaires et ensembles.", { lesson: "python-bases" }),
          Q(String.raw`On considère la liste suivante :
:code python
L = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]
:end
Que vaut l'expression ${B}L[0][1:3]${B} ?`, ["`[1, 9]`", "`[1, 2]`", "*`[2, 3]`", "Erreur"], "`L[0]` vaut [1, 2, 3, 4], puis `[1:3]` garde les indices 1 et 2.", { lesson: "python-bases" }),
          Q("Quel est le résultat de `[1, 2] + [3, 4]` ?", ["`[4, 6]`", "*`[1, 2, 3, 4]`", "`[ [1, 2], [3, 4] ]`", "\"Error\""], "`+` entre deux listes les met bout à bout, il n'additionne pas terme à terme.", { lesson: "python-bases" }),
          Q(String.raw`Quel est le résultat du code suivant :
:code python
k = 0
while k < 6 :
  print(k,end="#")
k += 2
:end`, ["`0#2#4#`", "`#0#2#4`", "*Boucle infinie", "`0#2#4#6#`"], "`k += 2` n'est pas décalé : il est hors de la boucle. k reste 0 et la boucle ne finit jamais.", { lesson: "python-bases" }),
          Q("Quelle est la portée d'une variable définie à l'intérieur d'une fonction ?", ["Elle est accessible dans la fonction et dans toutes les fonctions appelées après.", "Elle est accessible uniquement si on utilise le mot-clé global", "*Elle est accessible uniquement dans la fonction où elle est définie.", "Elle est accessible partout dans le programme."], "Une variable créée dans une fonction est locale à cette fonction.", { lesson: "python-bases" }),
          Q(String.raw`On considère le programme suivant :
:code python
age = input("Entrez votre âge : ")
age+=5
print(age)
:end
Que se passe-t-il lors de l'exécution du programme si l'utilisateur saisit 20 ?`, ["Le programme affiche 20 5", "*Le programme provoque une erreur", "Le programme affiche 25", "Le programme affiche 205"], "`input` renvoie du texte : \"20\" + 5 est interdit (TypeError). Il faudrait `int(input(...))`.", { lesson: "python-bases" }),
          Q(String.raw`On considère le programme Python suivant :
:code python
i, j = 65, 6.5
x, k = 30, i / j
if (k * 3 == x and x % 3 == 0):
    print("Blue")
else:
    print("Red")
:end
À la fin de l'exécution, quelles sont les valeurs de i, j, x et k ?`, ["i=65, j=6.5, x=30, k=4.5", "i=65, j=6.5, x=30, k=9.23", "i=65, j=6.5, x=30, k=6.5", "*i=65, j=6.5, x=30, k=10"], "k = 65 / 6.5 = 10. La condition affiche Blue mais ne change aucune variable.", { lesson: "python-bases" }),
          Q(String.raw`Que va afficher ce code ?
:code python
L = [1, 2, 3]
L.insert(1, 9)
print(L)
:end`, ["`[1, 2, 9, 3]`", "*`[1, 9, 2, 3]`", "Erreur", "`[9, 1, 2, 3]`"], "`insert(1, 9)` place 9 à l'indice 1 et décale la suite.", { lesson: "python-bases" }),
          Q(String.raw`Quel sera le résultat de :
:code python
a = 3
b = 4
print(f"{a} + {b} = {a + b}")
:end`, ["*`3 + 4 = 7`", "`a + b = 7`", "`3 + 4 = a + b`", "Erreur"], "Dans une f-string, chaque `{...}` est remplacé par sa valeur.", { lesson: "python-bases" }),
          Q(String.raw`Que va afficher ce code ?
:code python
for i in range(1, 4):
    for j in range(i):
        print("*", end="")
    print("|", end="")
:end`, ["`| * | ** |`", "`| * | ** | |`", "*`*|**|***|`", "`| *** ||`"], "Pour i = 1, 2, 3 on affiche i étoiles puis une barre.", { lesson: "python-bases" }),
          Q("Quelle est la méthode utilisée pour ajouter un élément à la fin d'une liste en Python ?", ["`extend()`", "*`append()`", "`insert()`", "`add()`"], "`append` ajoute un élément à la fin. `extend` ajoute tous les éléments d'une autre liste.", { lesson: "python-bases" }),
          Q("Lequel est un type de données immuable ?", ["`list`", "*`tuple`", "`set`", "`data`"], "Le tuple est immuable. La liste et l'ensemble sont modifiables.", { lesson: "python-bases" }),
          Q("Quel est le résultat de `5 // 2` ?", ["`2.5`", "`3`", "\"Error\"", "*`2`"], "`//` est la division entière : 5 = 2 × 2 + 1.", { lesson: "python-bases" }),
          Q("Quel est le résultat de `3 < 4 and 5 > 6` ?", ["`True`", "`None`", "*`False`", "Error"], "3 < 4 est vrai, 5 > 6 est faux : vrai et faux donne False.", { lesson: "python-bases" }),
          Q(String.raw`Quelle est la sortie du code suivant ?
:code python
count = 1
def calculate():
    global count
    for i in (2, 2, 2, 2):
        count += 1
calculate()
print (count)
:end`, ["*`5`", "`9`", "`8`", "Aucune de ces réponses n'est vraie."], "`global count` modifie la variable globale. La boucle fait 4 tours : 1 + 4 = 5.", { lesson: "python-bases" }),
        ],
      },
    ],
  },
  {
    id: "python-cr-2026",
    title: "Python",
    session: "retake",
    year: "2025-2026",
    track: "S1",
    minutes: 90,
    wrong: 0,
    files: { subject: "python-cr-2026", correction: "python-cr-2026-corrige" },
    parts: [
      {
        items: [
          Q(String.raw`Quel est le résultat de :
:code python
[1, 2, 3] + [4] * 2
:end`, ["*`[1, 2, 3, 4, 4]`", "`[1, 2, 3, 4, 1, 2, 3, 4 ]`", "`[1, 2, 3, 8]`", "\"Error\""], "`[4] * 2` vaut [4, 4] (priorité de `*`), puis on concatène.", { lesson: "python-bases" }),
          Q("Quel est le résultat de `10 % 5` ?", ["`5`", "`2`", "*`0`", "\"Error\""], "10 = 5 × 2 + 0 : le reste est 0.", { lesson: "python-bases" }),
          Q("Quel est le résultat de `int(float(\"3.7\"))` ?", ["Erreur", "*`3`", "`3.7`", "`4`"], "`float(\"3.7\")` vaut 3.7, et `int` coupe la partie décimale sans arrondir.", { lesson: "python-bases" }),
          Q("Quelle est la syntaxe correcte pour créer une fonction lambda qui retourne le carré d'un nombre ?", ["`lambda: x * x`", "*`lambda x: x * x`", "`lambda x => x * x`", "`lambda(x): x * x`"], "Forme : `lambda paramètres: expression`.", { lesson: "python-bases" }),
          Q(String.raw`Quel est le résultat de :
:code python
(lambda x, y, z: x + y * z)(2, 3, 4)
:end`, ["`24`", "`20`", "*`14`", "`18`"], "La multiplication passe avant : 2 + 3 × 4 = 14.", { lesson: "python-bases" }),
          Q(String.raw`Quel est le résultat de l'expression suivante ?
:code python
True and ( False or True )
:end`, ["`None`", "*`True`", "`False`", "Erreur"], "False or True vaut True, puis True and True vaut True.", { lesson: "python-bases" }),
          Q(String.raw`Quel est le résultat du code suivant ?
:code python
x = 3
y = 10 if x > 5 else 20
print(y)
:end`, ["*`20`", "`5`", "`10`", "`3`"], "3 > 5 est faux, donc c'est la valeur après `else` : 20.", { lesson: "python-bases" }),
          Q(String.raw`Qu'affiche ce code pour x = 12, y = 8 ?
:code python
if x > 10:
    if y > 5:
        if x < y:
            print("A")
        else:
            print("B")
    else:
        print("C")
else:
    print("D")
:end`, ["`C`", "`D`", "*`B`", "`A`"], "12 > 10 et 8 > 5 sont vrais, mais 12 < 8 est faux : on affiche B.", { lesson: "python-bases" }),
          Q(String.raw`Combien de fois "Test" sera affiché ?
:code python
i = 0
while i < 5:
    print("Test")
    i =+ 1
    i = 0
:end`, ["*Boucle infinie", "0 fois", "1 fois", "5 fois"], "`i =+ 1` veut dire i = +1, et `i = 0` remet i à zéro : la condition reste toujours vraie.", { lesson: "python-bases" }),
          Q(String.raw`Qu'affiche ce code ?
:code python
for i in range(5):
    print(i, end=" ")
:end`, ["*`0 1 2 3 4`", "`0 1 2 3 4 5`", "`1 2 3 4 5`", "`5 4 3 2 1`"], "`range(5)` va de 0 à 4.", { lesson: "python-bases" }),
          Q(String.raw`Qu'affiche ce code ?
:code python
i = 0
while i < 5:
    i += 1
    if i == 3:
        continue
    print(i, end=" ")
:end`, ["*`1 2 4 5`", "`1 2 3 4 5`", "`1 2`", "Boucle infinie"], "Pour i = 3, `continue` saute l'affichage.", { lesson: "python-bases" }),
          Q("Combien d'éléments génère `range(-10, -20, -2)` ?", ["`10`", "Erreur", "`6`", "`0`", "*`5`"], "-10, -12, -14, -16, -18 : cinq valeurs, -20 est exclu.", { lesson: "python-bases" }),
          Q(String.raw`Quel est le résultat du code suivant ?
:code python
for x in [1, "5", 3.5, True]:
    if type(x) == str:
        break
    print(x , end=" ")
:end`, ["Erreur", "`1 3.5 True`", "`1 \"5\"`", "*`1`"], "On affiche 1, puis \"5\" est une chaîne : `break` arrête la boucle.", { lesson: "python-bases" }),
          Q(String.raw`Que se passe-t-il avec ce code ?
:code python
mon_tuple = (1, 2, 3)
mon_tuple[0] = 10
:end`, ["mon_tuple devient (10, 2, 3)", "Aucun changement", "mon_tuple devient [10, 2, 3]", "*Erreur"], "Un tuple est immuable : l'affectation lève TypeError.", { lesson: "python-bases" }),
          Q(String.raw`Quel est le résultat de ce code ?
:code python
e = {1, 2, 2, 3, 3, 3, 4}
print(len(e))
:end`, ["`7`", "`3`", "Erreur", "*`4`"], "Les doublons disparaissent : {1, 2, 3, 4}.", { lesson: "python-bases" }),
          Q(String.raw`Quel est le résultat ?
:code python
liste = ['a', 'b', 'c', 'd', 'e']
print(liste[2:])
:end`, ["`['b', 'c', 'd', 'e']`", "`['a', 'b']`", "`['c', 'd']`", "*`['c', 'd', 'e']`"], "`[2:]` prend de l'indice 2 jusqu'à la fin.", { lesson: "python-bases" }),
          Q(String.raw`Quel est le résultat ?
:code python
liste = [1, 2, 3, 4, 5, 6, 7, 8]
print(liste[::2])
:end`, ["`[1, 4, 7]`", "`[1, 2, 3, 4]`", "*`[1, 3, 5, 7]`", "`[2, 4, 6, 8]`"], "`[::2]` prend un élément sur deux en commençant par le premier.", { lesson: "python-bases" }),
          Q(String.raw`Quel est le résultat ?
:code python
liste = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
print(liste[-5:-1])
:end`, ["`[6, 7, 8, 9]`", "`[4, 5, 6, 7, 8]`", "*`[5, 6, 7, 8]`", "`[5, 6, 7, 8, 9]`"], "-5 désigne le 5, -1 désigne le 9 qui est exclu.", { lesson: "python-bases" }),
          Q(String.raw`Quel est le résultat ?
:code python
liste = [1, 2, 3]
liste.append(4)
liste.insert(2, 10)
print(liste)
:end`, ["`[1, 2, 3, 10, 4]`", "`[1, 10, 2, 3, 4]`", "*`[1, 2, 10, 3, 4]`", "`[1, 2, 3, 4, 10]`"], "Après `append` : [1, 2, 3, 4]. `insert(2, 10)` place 10 à l'indice 2.", { lesson: "python-bases" }),
          Q(String.raw`Quel est le résultat ?
:code python
liste = [3, 1, 4, 1, 5, 9, 2, 6]
liste.remove(1)
print(len(liste))
:end`, ["`9`", "`8`", "`6`", "*`7`"], "`remove(1)` n'enlève que la première valeur 1 : 8 - 1 = 7 éléments.", { lesson: "python-bases" }),
          Q(String.raw`Quelle est la différence ?
:code python
# Option A
liste1 = [1, 2, 3]
copie1 = liste1
liste1.clear()
# Option B
liste2 = [1, 2, 3]
copie2 = liste2.copy()
liste1.clear()
:end`, ["Dans A, copie1 garde [1, 2, 3] ; dans B, copie2 est vide", "Les deux vident les copies", "Les deux copies contiennent [1, 2, 3]", "*Dans A, copie1 est vide ; dans B, copie2 garde [1, 2, 3]"], "`copie1 = liste1` donne deux noms à la même liste. `copy()` crée une vraie copie.", { lesson: "python-bases", note: "Dans l'option B du sujet, c'est `liste1.clear()` qui est écrit à la place de `liste2.clear()`. La réponse est la même." }),
          Q(String.raw`Comment calculer la moyenne d'une liste ?
:code python
notes = [15, 12, 18, 14, 16]
:end`, ["`moyenne = average(notes)`", "`moyenne = notes.mean()`", "`moyenne = sum(notes) / notes.count()`", "*`moyenne = sum(notes) / len(notes)`"], "Somme divisée par le nombre d'éléments : `sum` et `len`. `count` compte une valeur précise.", { lesson: "python-bases" }),
          Q(String.raw`Quel est le résultat ?
:code python
l = [1, 2, 3]
for e in l:
    e = e * 2
print(l)
:end`, ["*`[1, 2, 3]`", "`[1, 1, 2, 2, 3, 3]`", "`[1, 2, 3, 1, 2, 3]`", "`[2, 4, 6]`"], "`e` est une copie locale de chaque nombre : la liste n'est pas modifiée.", { lesson: "python-bases" }),
          Q("Avec `range(len(L))` dans une boucle `for` de variable `i`, comment accède-t-on à chaque élément de la liste `L` ?", ["Via value(i)", "Via element[i]", "*Via L[i]", "Directement via i"], "`i` est un indice, l'élément s'obtient par `L[i]`.", { lesson: "python-bases" }),
          Q("Que se passe-t-il si on tente d'accéder à une clé inexistante avec `D[\"x\"]` ?", ["0 est retourné", "None est retourné", "*Une erreur est levée", "La clé est ajoutée automatiquement"], "Une clé absente lève KeyError. `D.get(\"x\")` renverrait None sans erreur.", { lesson: "python-bases" }),
          Q("Que parcourt par défaut une boucle `for x in D:` où `D` est un dictionnaire ?", ["Les paires clé-valeur", "Les indices", "*Les clés", "Les valeurs"], "Par défaut on parcourt les clés.", { lesson: "python-bases" }),
          Q("Que retourne la méthode `items()` appliquée à un dictionnaire ?", ["*Les paires clé-valeur", "Les valeurs", "Les indices", "Les clés"], "`items()` renvoie les couples (clé, valeur).", { lesson: "python-bases" }),
          Q("Quelle expression donne la valeur associée à la clé \"nom\" du premier dictionnaire d'une liste `L` ?", ["`L[\"nom\"]`", "`L.nom[0]`", "*`L[0][\"nom\"]`", "`L[\"nom\"][0]`"], "On prend d'abord le premier dictionnaire `L[0]`, puis sa clé.", { lesson: "python-bases" }),
          Q(String.raw`Quel est le résultat ?
:code python
x = 10
def modifier():
    x = 20
    print(x)
modifier()
print(x)
:end`, ["`20, 20`", "`10, 10`", "*`20, 10`", "`10, 20`"], "Dans la fonction x vaut 20 (local). Dehors, x vaut toujours 10.", { lesson: "python-bases" }),
          Q(String.raw`Combien de valeurs cette fonction retourne-t-elle ?
:code python
def calculer(a, b):
    return a + b, a - b, a * b
resultat = calculer(10, 5)
:end`, ["3 valeurs séparées", "*1 tuple contenant 3 valeurs", "1 liste contenant 3 valeurs", "Erreur"], "Plusieurs valeurs séparées par des virgules forment un seul tuple.", { lesson: "python-bases" }),
          Q("Quel code génère une erreur ?", ["`def f(a, b, c=3): return b`", "*`def f(a = 2, b, c): return a`", "`def f(a=1, b=2, c=3): return 0`", "`def f(a, b=2, c=3): return c`"], "Un paramètre sans valeur par défaut ne peut pas suivre un paramètre qui en a une.", { lesson: "python-bases" }),
          Q(String.raw`Que se passe-t-il ?
:code python
def ma_fonction():
    return "Bonjour"
print(len(ma_fonction))
:end`, ["*Erreur", "Affiche 1", "Affiche 0", "Affiche 7"], "`len` reçoit la fonction, pas son résultat : il manque les parenthèses. TypeError.", { lesson: "python-bases" }),
          Q(String.raw`Quel est le résultat de ce code si l'utilisateur entre 10 ?
:code python
x = input("Nombre : ")
y = x + 5
print(y)
:end`, ["*Erreur", "`15`", "`\"105\"`", "`105`"], "`input` renvoie du texte : \"10\" + 5 lève TypeError.", { lesson: "python-bases" }),
          Q("Une variable définie dans une fonction est :", ["Globale", "Permanente", "*Locale à la fonction", "Accessible partout"], "Elle n'existe que pendant l'appel de la fonction.", { lesson: "python-bases" }),
          Q("Quelle est la principale différence entre une fonction et une méthode ?", ["Une méthode ne prend pas de paramètres", "*Une méthode appartient à un objet", "Une fonction ne retourne rien", "Une méthode est plus rapide"], "Une méthode s'appelle sur un objet : `liste.append(4)`.", { lesson: "python-bases" }),
          Q("Quand le code à l'intérieur d'une fonction est-il exécuté ?", ["Lors de la déclaration", "*Lors de l'appel", "Lors de l'import du fichier", "Lors de la définition"], "`def` enregistre la fonction ; son corps ne tourne qu'à l'appel.", { lesson: "python-bases" }),
          Q("Qu'est-ce qu'une fonction récursive ?", ["*Une fonction qui s'appelle elle-même", "Une fonction sans paramètres", "Une fonction qui appelle une autre fonction", "Une fonction qui s'exécute une seule fois"], "Il faut aussi un cas d'arrêt, sinon les appels ne finissent jamais.", { lesson: "python-bases" }),
          Q("Quelle est la bonne manière d'utiliser une fonction sans paramètres avec retour ?", ["`myFunction`", "*`var = myFunction()`", "`return myFunction`", "`print myFunction()`"], "Les parenthèses déclenchent l'appel, et on range la valeur renvoyée.", { lesson: "python-bases" }),
          Q("Que peut-on dire de Python concernant la casse ?", ["Seules les variables sont insensibles à la casse", "Seules les fonctions sont sensibles à la casse", "Python ignore la casse", "*Python est sensible à la casse"], "`Note` et `note` sont deux variables différentes.", { lesson: "python-bases" }),
          Q("Quel nom de variable est valide en Python ?", ["`prix-total`", "`in`", "`2age`", "*`prix_total`"], "Pas de tiret, pas de chiffre au début, pas de mot réservé comme `in`.", { lesson: "python-bases" }),
        ],
      },
    ],
  },
];
