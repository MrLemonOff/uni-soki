const R = String.raw;

export default {
  animation: "auto",
  body: R`
## Découvrir Python
Python est un langage interprété, lisible, au typage dynamique. Les blocs sont définis par **l'indentation**, sans accolades.
:code python
nom = input("Ton nom : ")
print("Bonjour", nom)
:end
:check En Python, on doit déclarer le type d'une variable avant de l'utiliser. | false | Le type vient de la valeur affectée.

## Variables et types
:table Types de base
| Type | Exemple |
| int | 42 |
| float | 3.14 |
| str | "Soki" |
| bool | True |
| list | [12, 13.5] |
| tuple | (2.5, 10) |
| dict | {"math": 15} |
:end
:code python
age = int(input("Age : "))
taille = 1.75
print(type(age), type(taille))
print(f"Tu as {age} ans et mesures {taille:.2f} m")
:end
:warn input retourne toujours une chaîne : il faut convertir avec int ou float.
:check "3" + "4" vaut 7 en Python. | false | C'est la concaténation "34".

## Opérateurs et conditions
- arithmétiques : + - * / // % **
- affectation : = += -= *= /= %= **=
- comparaison : == != < <= > >=
- logiques : and, or, not
:code python
if note >= 16:
    print("Très bien")
elif note >= 10:
    print("Validé")
else:
    print("Rattrapage")
:end
:ex Que valent 17 / 5, 17 // 5, 17 % 5 et 2 ** 10 ?
= 3.4, puis 3, puis 2, puis 1024.
:check elif remplace « sinon si ». | true | Il évite les blocs imbriqués.

## Les boucles
:code python
for i in range(1, 6):
    print(i, end=" ")

n = 27
while n != 1:
    n = n // 2 if n % 2 == 0 else 3 * n + 1
:end
range(a, b, pas) va de a jusqu'à b **exclu**. break sort de la boucle, continue passe au tour suivant.
:ex Qu'affiche list(range(2, 11, 3)) ?
= On part de 2 avec un pas de 3 sans atteindre 11.
= [2, 5, 8].
:check range(5) contient 5. | false | Les valeurs vont de 0 à 4.

## Chaînes et listes
:code python
mot = "algorithme"
print(mot[0], mot[-1], mot[2:5], mot[::-1])

notes = [12, 9, 15]
notes.append(18)
notes.sort()
carres = [x * x for x in range(6)]
:end
Les listes sont modifiables, les chaînes et les tuples ne le sont pas.
:ex Calculer la moyenne d'une liste non vide.
:code python
moyenne = sum(notes) / len(notes)
:end
:check On peut modifier un caractère d'une chaîne par mot[0] = "A". | false | Les chaînes sont immuables.

## Fonctions et dictionnaires
:code python
def factorielle(n):
    """Retourne n!"""
    r = 1
    for i in range(2, n + 1):
        r *= i
    return r

capitales = {"Maroc": "Rabat", "France": "Paris"}
for pays, ville in capitales.items():
    print(pays, ":", ville)
:end
:tip Une fonction sans return renvoie None.
:check Un dictionnaire associe des clés à des valeurs. | true | On accède par la clé.
`,
  exercises: [
    { title: R`Palindrome`, q: R`Écrire une fonction qui teste si un mot est un palindrome.`, solution: R`:code python
def palindrome(mot):
    mot = mot.lower()
    return mot == mot[::-1]
:end` },
    { title: R`Compter les voyelles`, q: R`Compter les voyelles d'une chaîne.`, solution: R`:code python
def voyelles(s):
    return sum(1 for c in s.lower() if c in "aeiouy")
:end` },
    { title: R`Fréquences`, q: R`Construire un dictionnaire des occurrences de chaque mot d'une phrase.`, solution: R`:code python
def frequences(phrase):
    f = {}
    for mot in phrase.split():
        f[mot] = f.get(mot, 0) + 1
    return f
:end` },
    { title: R`Liste des premiers`, q: R`Donner la liste des nombres premiers inférieurs à 50.`, solution: R`:code python
premiers = [n for n in range(2, 50) if all(n % d for d in range(2, int(n ** 0.5) + 1))]
:end` },
    { title: R`Maximum sans max`, q: R`Trouver le maximum d'une liste sans utiliser max.`, solution: R`:code python
def maximum(t):
    m = t[0]
    for x in t[1:]:
        if x > m:
            m = x
    return m
:end` },
  ],
  quiz: [
    { q: R`Les blocs en Python sont délimités par :`, choices: [R`des accolades`, R`l'indentation`, R`begin et end`, R`des parenthèses`], answer: 1, why: R`Indentation obligatoire.` },
    { q: R`7 // 2 vaut :`, choices: [R`3.5`, R`4`, R`3`, R`1`], answer: 2, why: R`Division entière.` },
    { q: R`len([1, [2, 3], 4]) vaut :`, choices: [R`3`, R`4`, R`2`, R`5`], answer: 0, why: R`La sous-liste compte pour un.` },
    { q: R`Lequel est immuable ?`, choices: [R`list`, R`dict`, R`set`, R`tuple`], answer: 3, why: R`Un tuple ne se modifie pas.` },
    { q: R`input() retourne :`, choices: [R`un int`, R`une str`, R`un float`, R`un bool`], answer: 1, why: R`Toujours une chaîne.` },
    { q: R`"python"[1:4] vaut :`, choices: [R`"pyt"`, R`"ytho"`, R`"yth"`, R`"tho"`], answer: 2, why: R`Indices 1, 2, 3.` },
    { q: R`2 ** 3 vaut :`, choices: [R`8`, R`6`, R`9`, R`5`], answer: 0, why: R`Puissance.` },
    { q: R`Pour définir une fonction :`, choices: [R`function f():`, R`func f()`, R`void f()`, R`def f():`], answer: 3, why: R`Mot clé def.` },
  ],
};
