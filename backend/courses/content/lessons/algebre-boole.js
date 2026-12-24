const R = String.raw;

export default {
  animation: "auto",
  body: R`
## La variable logique
:def Variable logique | Une variable qui ne prend que deux valeurs, $0$ (faux, éteint) ou $1$ (vrai, allumé).
:def Fonction logique | Une sortie qui dépend de variables logiques. On la décrit par une **table de vérité**.
Avec $n$ variables, la table compte $2^n$ lignes.
:check Une fonction de $4$ variables a une table de $8$ lignes. | false | Elle en a $2^4 = 16$.

## Les trois opérateurs de base
:table NON, ET, OU
| $A$ | $B$ | $\overline{A}$ | $A \cdot B$ | $A + B$ |
| 0 | 0 | 1 | 0 | 0 |
| 0 | 1 | 1 | 0 | 1 |
| 1 | 0 | 0 | 0 | 1 |
| 1 | 1 | 0 | 1 | 1 |
:end
- NON inverse la valeur
- ET vaut $1$ si les deux entrées valent $1$
- OU vaut $1$ si au moins une entrée vaut $1$
:warn Ici $1 + 1 = 1$ : le signe $+$ désigne le OU, pas l'addition.
:ex Un coffre s'ouvre si la clé $K$ est présente et si le code $C$ est bon, sauf en cas d'effraction $E$. Écrire $O$.
= Il faut $C = 1$, $K = 1$ et $E = 0$.
= $O = C \cdot K \cdot \overline{E}$.
:check $\overline{\overline{A}} = A$. | true | Double complément.

## NAND, NOR, XOR, XNOR
- NAND : $\overline{A \cdot B}$, vaut $0$ seulement si les deux entrées valent $1$
- NOR : $\overline{A + B}$, vaut $1$ seulement si les deux entrées valent $0$
- XOR : $A \oplus B = \overline{A}B + A\overline{B}$, vaut $1$ si les entrées sont différentes
- XNOR : $\overline{A \oplus B}$, vaut $1$ si elles sont égales
:warn $\overline{A \cdot B}$ n'est pas $\overline{A} \cdot \overline{B}$ : la longueur de la barre compte.
:def Portes universelles | NAND seule, ou NOR seule, permet de construire toutes les autres.
:ex Construire NON, ET et OU avec des NAND.
= $\overline{A} = \overline{A \cdot A}$.
= $A \cdot B = \overline{\overline{A B}}$ : une NAND suivie d'une NAND montée en inverseur.
= $A + B = \overline{\overline{A} \cdot \overline{B}}$.
:check $A \oplus A = 0$. | true | Les deux entrées sont égales.

## Propriétés et théorèmes
:table Lois de base
| Loi | ET | OU |
| Neutre | $A \cdot 1 = A$ | $A + 0 = A$ |
| Absorbant | $A \cdot 0 = 0$ | $A + 1 = 1$ |
| Idempotence | $A \cdot A = A$ | $A + A = A$ |
| Complément | $A \cdot \overline{A} = 0$ | $A + \overline{A} = 1$ |
:end
- commutativité et associativité
- $A(B + C) = AB + AC$ et $A + BC = (A + B)(A + C)$
- absorption : $A + AB = A$ et $A + \overline{A}B = A + B$
:thm De Morgan | $\overline{A + B} = \overline{A} \cdot \overline{B}$ et $\overline{A \cdot B} = \overline{A} + \overline{B}$.
:ex Simplifier $S = AB + A\overline{B} + \overline{A}B$.
= $AB + A\overline{B} = A(B + \overline{B}) = A$.
= $S = A + \overline{A}B = A + B$.
:check $A + AB = B$. | false | $A + AB = A(1 + B) = A$.

## De l'énoncé au logigramme
1. choisir les variables d'entrée et de sortie
2. remplir la table de vérité
3. écrire l'équation
4. simplifier
5. dessiner le logigramme avec les portes
:ex Une alarme sonne si le système est armé $M$ et qu'une porte $P$ ou une fenêtre $F$ est ouverte.
= Entrées $M$, $P$, $F$ ; sortie $S$.
= $S = M \cdot (P + F)$.
= Logigramme : une porte OU sur $P$, $F$, puis une porte ET avec $M$.
:check La simplification réduit le nombre de portes nécessaires. | true | C'est son but.
`,
  exercises: [
    { title: R`Table de vérité`, q: R`Dresser la table de $S = A \cdot \overline{B} + C$. Combien de lignes valent $1$ ?`, solution: R`$S = 1$ si $C = 1$ ($4$ lignes) ou si $C = 0$ avec $A = 1$, $B = 0$ ($1$ ligne) : $5$ lignes.` },
    { title: R`Simplifier`, q: R`Simplifier $(A + B)(A + \overline{B})$.`, solution: R`$= A + B\overline{B} = A + 0 = A$.` },
    { title: R`De Morgan`, q: R`Développer $\overline{AB + C}$.`, solution: R`$\overline{AB} \cdot \overline{C} = (\overline{A} + \overline{B})\,\overline{C}$.` },
    { title: R`NOR universelle`, q: R`Exprimer NON, OU et ET avec des portes NOR.`, solution: R`$\overline{A} = \overline{A + A}$. $A + B$ est la NOR inversée par une seconde NOR. $A \cdot B = \overline{\overline{A} + \overline{B}}$.` },
    { title: R`Vote`, q: R`Trois juges $A, B, C$ : le résultat est validé s'il y a au moins deux oui. Donner l'équation.`, solution: R`$S = AB + AC + BC$.` },
  ],
  quiz: [
    { q: R`$A + 1$ vaut :`, choices: [R`$A$`, R`$1$`, R`$0$`, R`$\overline{A}$`], answer: 1, why: R`$1$ est absorbant pour OU.` },
    { q: R`XOR vaut $1$ quand les entrées :`, choices: [R`sont nulles`, R`valent $1$`, R`sont différentes`, R`sont égales`], answer: 2, why: R`Ou exclusif.` },
    { q: R`$\overline{A \cdot B}$ égale :`, choices: [R`$\overline{A} + \overline{B}$`, R`$\overline{A} \cdot \overline{B}$`, R`$A + B$`, R`$AB$`], answer: 0, why: R`De Morgan.` },
    { q: R`Les portes universelles sont :`, choices: [R`ET et OU`, R`XOR et XNOR`, R`NON et ET`, R`NAND et NOR`], answer: 3, why: R`Chacune suffit seule.` },
    { q: R`$A + \overline{A}B$ égale :`, choices: [R`$A$`, R`$A + B$`, R`$B$`, R`$AB$`], answer: 1, why: R`Absorption.` },
    { q: R`NOR vaut $1$ si :`, choices: [R`une entrée vaut $1$`, R`les deux valent $1$`, R`les deux valent $0$`, R`jamais`], answer: 2, why: R`Inverse du OU.` },
    { q: R`$A \cdot \overline{A}$ vaut :`, choices: [R`$0$`, R`$1$`, R`$A$`, R`$\overline{A}$`], answer: 0, why: R`Jamais vraies ensemble.` },
    { q: R`Le nombre de lignes pour $3$ variables :`, choices: [R`$3$`, R`$6$`, R`$9$`, R`$8$`], answer: 3, why: R`$2^3$.` },
  ],
};
