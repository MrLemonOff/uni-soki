const R = String.raw;

export default {
  animation: "auto",
  body: R`
## Formes canoniques
:def Minterme | Un produit où chaque variable apparaît une fois, directe ou complémentée. Il vaut $1$ sur une seule ligne de la table.
:def Maxterme | Une somme où chaque variable apparaît une fois. Elle vaut $0$ sur une seule ligne.
:thm Première forme canonique | La fonction est la somme des mintermes des lignes où elle vaut $1$.
:thm Deuxième forme canonique | La fonction est le produit des maxtermes des lignes où elle vaut $0$.
:ex $F(A,B)$ vaut $1$ sur les lignes $01$ et $10$.
= Première forme : $F = \overline{A}B + A\overline{B}$.
= Deuxième forme : $F = (A + B)(\overline{A} + \overline{B})$.
:check Le minterme $A\overline{B}C$ correspond à la ligne $101$. | true | Une variable barrée vaut $0$.

## Construire un tableau de Karnaugh
Le tableau range la table de vérité de sorte que deux cases voisines ne diffèrent que d'**une** variable. Pour cela on numérote les lignes et colonnes en **code de Gray** : $00, 01, 11, 10$.
:table Trois variables
| $A \backslash BC$ | 00 | 01 | 11 | 10 |
| 0 | $m_0$ | $m_1$ | $m_3$ | $m_2$ |
| 1 | $m_4$ | $m_5$ | $m_7$ | $m_6$ |
:end
:warn L'ordre n'est pas $00, 01, 10, 11$ : on perdrait l'adjacence.
:check La première et la dernière colonne sont voisines. | true | $00$ et $10$ diffèrent d'un seul bit.

## Regrouper les 1
Règles :
- les groupes sont des rectangles de $1, 2, 4, 8$ cases
- on prend les plus **grands** possibles
- on en prend le **moins** possible, en couvrant tous les $1$
- un $1$ peut servir à plusieurs groupes, et les bords se referment
Chaque groupe donne un terme formé des variables qui **ne changent pas** dans le groupe.
:ex Simplifier $F(A,B,C) = \sum m(1, 3, 5, 7)$.
= Les quatre $1$ sont dans les colonnes $01$ et $11$.
= $A$ et $B$ changent, $C = 1$ reste.
= $F = C$.
:check Un groupe peut contenir $6$ cases. | false | La taille est une puissance de $2$.

## Quatre variables et cases indifférentes
Avec $4$ variables le tableau est un carré $4 \times 4$, et les quatre coins sont voisins.
:def Case indifférente | Une combinaison qui ne se produit jamais, notée X. On la prend à $1$ seulement si elle agrandit un groupe.
:ex Les quatre coins $m_0, m_2, m_8, m_{10}$ valent $1$. Quel terme donnent-ils ?
= $A$ et $C$ changent.
= $B = 0$ et $D = 0$ restent : terme $\overline{B}\,\overline{D}$.
:check Il faut couvrir toutes les cases X. | false | On n'est jamais obligé de les prendre.

## Application : l'additionneur
:def Demi-additionneur | Il additionne deux bits : somme $S = A \oplus B$ et retenue $R = AB$.
:def Additionneur complet | Il ajoute aussi la retenue entrante $C$.
> $S = A \oplus B \oplus C \qquad R = AB + C(A \oplus B)$
En chaînant des additionneurs complets, on additionne des nombres de plusieurs bits.
:ex Que donne l'additionneur complet pour $A = 1$, $B = 1$, $C = 1$ ?
= La somme vaut $1 + 1 + 1 = 3 = (11)_2$.
= $S = 1$ et $R = 1$.
:check Un demi-additionneur gère la retenue entrante. | false | Il n'a que deux entrées.
`,
  exercises: [
    { title: R`Forme canonique`, q: R`$F(A,B,C)$ vaut $1$ quand au moins deux variables valent $1$. Écrire la première forme canonique.`, solution: R`$F = \overline{A}BC + A\overline{B}C + AB\overline{C} + ABC$.` },
    { title: R`Karnaugh 3 variables`, q: R`Simplifier la fonction précédente.`, solution: R`Trois groupes de deux cases, qui partagent $ABC$ : $F = AB + AC + BC$.` },
    { title: R`Karnaugh 2 variables`, q: R`Simplifier $F = \overline{A}\,\overline{B} + \overline{A}B + AB$.`, solution: R`La ligne $A = 0$ donne $\overline{A}$, la colonne $B = 1$ donne $B$ : $F = \overline{A} + B$.` },
    { title: R`4 variables`, q: R`Simplifier $F = \sum m(0,1,2,3,8,9,10,11)$.`, solution: R`Ces huit cases sont celles où $B = 0$ : $F = \overline{B}$.` },
    { title: R`Indifférents`, q: R`$F(A,B,C) = \sum m(1,3)$ avec $X = \{5,7\}$.`, solution: R`En prenant les deux cases X, on obtient un groupe de quatre où seul $C = 1$ reste : $F = C$.` },
  ],
  quiz: [
    { q: R`L'ordre des colonnes d'un Karnaugh est :`, choices: [R`$00,01,10,11$`, R`$00,01,11,10$`, R`$11,10,01,00$ uniquement`, R`libre`], answer: 1, why: R`Code de Gray.` },
    { q: R`Un groupe de $4$ cases dans $3$ variables donne un terme de :`, choices: [R`$3$ variables`, R`$2$ variables`, R`$1$ variable`, R`aucune`], answer: 2, why: R`Deux variables s'éliminent.` },
    { q: R`La première forme canonique est une :`, choices: [R`somme de mintermes`, R`somme de maxtermes`, R`produit de mintermes`, R`porte`], answer: 0, why: R`Lignes à $1$.` },
    { q: R`La retenue d'un demi-additionneur est :`, choices: [R`$A + B$`, R`$A \oplus B$`, R`$\overline{AB}$`, R`$AB$`], answer: 3, why: R`Les deux à $1$.` },
    { q: R`Les cases X servent à :`, choices: [R`ajouter des termes`, R`agrandir les groupes`, R`rendre faux`, R`compter les lignes`], answer: 1, why: R`Uniquement si utile.` },
    { q: R`Avec $4$ variables, le tableau a :`, choices: [R`$8$ cases`, R`$12$ cases`, R`$16$ cases`, R`$4$ cases`], answer: 2, why: R`$2^4$.` },
    { q: R`La somme d'un demi-additionneur est :`, choices: [R`$A \oplus B$`, R`$AB$`, R`$A + B$`, R`$\overline{A}$`], answer: 0, why: R`XOR.` },
    { q: R`Dans un groupe, on garde les variables qui :`, choices: [R`changent`, R`sont barrées`, R`sont en ligne`, R`ne changent pas`], answer: 3, why: R`Les autres s'éliminent.` },
  ],
};
