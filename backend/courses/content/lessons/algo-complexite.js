const R = String.raw;

export default {
  animation: "auto",
  body: R`
## Pourquoi mesurer
Plusieurs algorithmes résolvent le même problème de tri ou de recherche, avec des coûts très différents. On les compare sans dépendre de la machine.
:def Complexité temporelle | Le nombre d'opérations élémentaires effectuées, en fonction de la taille $n$ des données.
:def Complexité spatiale | La quantité de mémoire utilisée en fonction de $n$.
Une opération élémentaire : affectation, opération arithmétique, comparaison, lecture, écriture, appel et retour.
:check La complexité mesure le temps en secondes sur ta machine. | false | Elle compte des opérations, indépendamment du matériel.

## Pire cas, meilleur cas, moyenne
Dans une recherche séquentielle, l'élément peut être en première position (meilleur cas), ou absent (pire cas).
:def Pire cas | Le coût maximal sur toutes les données de taille $n$. C'est la mesure la plus utilisée.
:ex Coût de la recherche séquentielle dans un tableau de $n$ éléments.
= Meilleur cas : $1$ comparaison.
= Pire cas : $n$ comparaisons.
= En moyenne (élément présent, positions équiprobables) : $\frac{n+1}{2}$.
:check Le pire cas donne une garantie sur le temps maximal. | true | Aucune entrée de taille $n$ ne coûte plus.

## Règles de calcul
- séquence : on **additionne** les coûts
- condition : test plus le coût de la branche la plus chère
- boucle : nombre de tours multiplié par le coût du corps (plus le test)
- boucles imbriquées : on multiplie
:code text
s <- 0
POUR i DE 1 A n FAIRE
    POUR j DE 1 A n FAIRE
        s <- s + 1
:end
:ex Compter les additions de ce code.
= La boucle intérieure fait $n$ additions.
= Elle est répétée $n$ fois : $n^2$ additions.
:check Deux boucles de $n$ tours placées l'une après l'autre coûtent $n^2$. | false | On additionne : $2n$.

## La notation grand O
:def Grand O | $f(n) = O(g(n))$ s'il existe $c > 0$ et $n_0$ tels que $f(n) \le c\,g(n)$ pour tout $n \ge n_0$.
On garde le terme dominant et on oublie les constantes : $3n^2 + 5n + 7 = O(n^2)$.
:ex Montrer que $4n + 10 = O(n)$.
= Pour $n \ge 10$, $4n + 10 \le 5n$.
= On prend $c = 5$ et $n_0 = 10$.
:check $100n = O(n)$. | true | La constante $100$ est absorbée.

## Les grandes classes
:table Du plus rapide au plus lent
| Classe | Nom | Exemple |
| $O(1)$ | constante | accès à une case |
| $O(\log n)$ | logarithmique | recherche dichotomique |
| $O(n)$ | linéaire | parcours |
| $O(n \log n)$ | quasi linéaire | tri fusion |
| $O(n^2)$ | quadratique | tri à bulles |
| $O(2^n)$ | exponentielle | sous-ensembles |
:end
:ex Pour $n = 1\,000\,000$, comparer $\log_2 n$ et $n$.
= $\log_2 10^6 \approx 20$.
= La dichotomie fait une vingtaine de comparaisons au lieu d'un million.
:check Un algorithme en $O(2^n)$ reste praticable pour $n = 100$. | false | $2^{100}$ est d'ordre $10^{30}$.

## Deux exemples
:code python
def dichotomie(t, x):
    g, d = 0, len(t) - 1
    while g <= d:
        m = (g + d) // 2
        if t[m] == x:
            return m
        if t[m] < x:
            g = m + 1
        else:
            d = m - 1
    return -1
:end
L'intervalle est divisé par deux à chaque tour : la complexité est $O(\log n)$.
:code python
def tri_bulles(t):
    n = len(t)
    for i in range(n - 1):
        for j in range(n - 1 - i):
            if t[j] > t[j + 1]:
                t[j], t[j + 1] = t[j + 1], t[j]
:end
Le nombre de comparaisons vaut $\frac{n(n-1)}{2}$, donc $O(n^2)$.
:warn La dichotomie exige un tableau **trié**.
:check La dichotomie fonctionne sur un tableau quelconque. | false | Il doit être trié.
`,
  exercises: [
    { title: R`Ordre de grandeur`, q: R`Donner le grand O de : $5n^3 + 2n$, $\log n + 8$, $n + n\log n$, $2^n + n^5$.`, solution: R`$O(n^3)$, $O(\log n)$, $O(n \log n)$ et $O(2^n)$.` },
    { title: R`Boucle dépendante`, q: R`Quelle est la complexité de : POUR i de 1 à n, POUR j de 1 à i, instruction ?`, solution: R`Le nombre d'exécutions vaut $1 + 2 + \dots + n = \frac{n(n+1)}{2}$, donc $O(n^2)$.` },
    { title: R`Boucle logarithmique`, q: R`i <- 1 ; TANT QUE i < n : i <- i * 2. Combien de tours ?`, solution: R`Après $k$ tours $i = 2^k$. La boucle s'arrête quand $2^k \ge n$, soit $k = \lceil \log_2 n \rceil$ : $O(\log n)$.` },
    { title: R`Maximum`, q: R`Donner un algorithme pour le maximum d'un tableau et sa complexité.`, solution: R`:code python
def maximum(t):
    m = t[0]
    for x in t:
        if x > m:
            m = x
    return m
:end
Un seul parcours : $O(n)$, et on ne peut pas faire mieux car il faut lire chaque élément.` },
    { title: R`Exponentiation rapide`, q: R`Calculer $x^n$ en $O(\log n)$.`, solution: R`:code python
def puissance(x, n):
    r = 1
    while n > 0:
        if n % 2 == 1:
            r *= x
        x *= x
        n //= 2
    return r
:end
$n$ est divisé par deux à chaque tour.` },
  ],
  quiz: [
    { q: R`$7n^2 + 100n$ est en :`, choices: [R`$O(n)$`, R`$O(n^2)$`, R`$O(100n)$`, R`$O(\log n)$`], answer: 1, why: R`Terme dominant.` },
    { q: R`L'accès à t[5] est en :`, choices: [R`$O(n)$`, R`$O(\log n)$`, R`$O(1)$`, R`$O(n^2)$`], answer: 2, why: R`Accès direct.` },
    { q: R`La recherche dichotomique est en :`, choices: [R`$O(\log n)$`, R`$O(n)$`, R`$O(1)$`, R`$O(n^2)$`], answer: 0, why: R`On divise par deux.` },
    { q: R`Le tri à bulles est en :`, choices: [R`$O(n)$`, R`$O(n \log n)$`, R`$O(\log n)$`, R`$O(n^2)$`], answer: 3, why: R`Deux boucles imbriquées.` },
    { q: R`La plus rapide pour de grands $n$ :`, choices: [R`$O(n^2)$`, R`$O(n \log n)$`, R`$O(2^n)$`, R`$O(n^3)$`], answer: 1, why: R`Croissance la plus faible ici.` },
    { q: R`La complexité spatiale mesure :`, choices: [R`le temps`, R`le nombre de lignes`, R`la mémoire`, R`les erreurs`], answer: 2, why: R`Définition.` },
    { q: R`La recherche séquentielle au pire cas coûte :`, choices: [R`$n$ comparaisons`, R`$1$`, R`$n^2$`, R`$\log n$`], answer: 0, why: R`Élément absent.` },
    { q: R`En grand O, les constantes multiplicatives sont :`, choices: [R`ajoutées`, R`élevées au carré`, R`essentielles`, R`ignorées`], answer: 3, why: R`Elles sont absorbées par $c$.` },
  ],
};
