const R = String.raw;

export default {
  animation: "auto",
  body: R`
## Ensembles
:def Ensemble | Une collection d'objets, appelés éléments. On écrit $x \in E$ ou $x \notin E$. L'ensemble vide $\emptyset$ n'a aucun élément.
Un ensemble se donne en extension, $E = \{1, 2, 3\}$, ou en compréhension, $E = \{x \in \mathbb{R} : x^2 < 4\}$.
:def Inclusion | $A \subset E$ si tout élément de $A$ est dans $E$. $A = B$ si $A \subset B$ et $B \subset A$.
:def Ensemble des parties | $\mathcal{P}(E)$ est l'ensemble de tous les sous-ensembles de $E$.
:ex Écrire $\mathcal{P}(E)$ pour $E = \{a, b\}$.
= $\mathcal{P}(E) = \big\{\emptyset, \{a\}, \{b\}, E\big\}$.
= Il a $2^2 = 4$ éléments.
:check L'ensemble vide est inclus dans tout ensemble. | true | Il n'a aucun élément qui pourrait ne pas y être.

## Opérations sur les ensembles
:def Opérations | $A \cup B$ : dans l'un au moins. $A \cap B$ : dans les deux. $\complement_E A$ : dans $E$ mais pas dans $A$. $A \setminus B = A \cap \complement_E B$. $A \,\Delta\, B = (A \setminus B) \cup (B \setminus A)$.
:thm Lois de De Morgan | $\complement(A \cup B) = \complement A \cap \complement B$ et $\complement(A \cap B) = \complement A \cup \complement B$.
- $A \cap (B \cup C) = (A \cap B) \cup (A \cap C)$
- $A \cup (B \cap C) = (A \cup B) \cap (A \cup C)$
:def Produit cartésien | $E \times F = \{(x, y) : x \in E,\ y \in F\}$.
:ex Pour $A = \{1,2,3\}$ et $B = \{3,4\}$, calculer $A \,\Delta\, B$.
= $A \setminus B = \{1, 2\}$ et $B \setminus A = \{4\}$.
= $A \,\Delta\, B = \{1, 2, 4\}$.
:check $A \setminus B = B \setminus A$. | false | Avec $A = \{1\}$ et $B = \emptyset$ on obtient $\{1\}$ et $\emptyset$.

## Relations binaires
:def Relation binaire | Une relation $\mathcal{R}$ sur $E$ est définie par les couples $(x, y)$ de $E \times E$ pour lesquels on a $x \mathcal{R} y$.
:def Propriétés | Réflexive : $\forall x,\ x \mathcal{R} x$. Symétrique : $x \mathcal{R} y \Rightarrow y \mathcal{R} x$. Antisymétrique : $(x \mathcal{R} y \text{ et } y \mathcal{R} x) \Rightarrow x = y$. Transitive : $(x \mathcal{R} y \text{ et } y \mathcal{R} z) \Rightarrow x \mathcal{R} z$.
:ex Étudier la relation « être parallèle » sur les droites du plan.
= Une droite est parallèle à elle-même : réflexive.
= Symétrique et transitive.
= C'est une relation d'équivalence.
:check La relation $<$ sur $\mathbb{R}$ est réflexive. | false | $x < x$ est faux.

## Relation d'ordre
:def Relation d'ordre | Réflexive, antisymétrique et transitive. L'ensemble est alors ordonné.
L'ordre est **total** si deux éléments sont toujours comparables, sinon il est **partiel**.
$(\mathbb{R}, \le)$ est totalement ordonné. $(\mathcal{P}(E), \subset)$ ne l'est que partiellement dès que $E$ a deux éléments. La divisibilité sur $\mathbb{N}^*$ est un ordre partiel.
:ex Montrer que la divisibilité est antisymétrique sur $\mathbb{N}^*$.
= Si $a \mid b$ et $b \mid a$, alors $b = ka$ et $a = lb$.
= Donc $a = lka$, soit $lk = 1$.
= Avec des entiers naturels, $k = l = 1$ et $a = b$.
:warn Sur $\mathbb{Z}^*$ la divisibilité n'est pas antisymétrique : $2 \mid -2$ et $-2 \mid 2$.
:check L'inclusion est un ordre total sur $\mathcal{P}(\{1,2\})$. | false | $\{1\}$ et $\{2\}$ ne sont pas comparables.

## Relation d'équivalence et classes
:def Relation d'équivalence | Réflexive, symétrique et transitive.
:def Classe et quotient | La classe de $x$ est $\dot{x} = \{y \in E : y \mathcal{R} x\}$. L'ensemble des classes est l'ensemble quotient $E / \mathcal{R}$.
:thm Partition | Deux classes sont égales ou disjointes, et la réunion des classes est $E$.
:ex Sur $\mathbb{R}$ : $x \mathcal{R} y \iff x^2 = y^2$. Trouver les classes.
= C'est bien une équivalence, car l'égalité en est une.
= $\dot{x} = \{x, -x\}$, et $\dot{0} = \{0\}$.
:tip Une relation de la forme $f(x) = f(y)$ est toujours une relation d'équivalence.
:check Deux classes d'équivalence différentes peuvent avoir un élément commun. | false | Elles seraient alors égales.
`,
  exercises: [
    { title: R`Égalité d'ensembles`, q: R`Montrer que $A \setminus (B \cup C) = (A \setminus B) \cap (A \setminus C)$.`, solution: R`$x \in A \setminus (B \cup C) \iff x \in A$, $x \notin B$ et $x \notin C \iff x \in A \setminus B$ et $x \in A \setminus C$.` },
    { title: R`Inclusion`, q: R`Montrer que $A \cup B = A \cap B$ implique $A = B$.`, solution: R`Si $x \in A$, alors $x \in A \cup B = A \cap B$, donc $x \in B$. Ainsi $A \subset B$. Par symétrie $B \subset A$.` },
    { title: R`Ordre sur les couples`, q: R`Sur $\mathbb{R}^2$ : $(x, y) \preceq (x', y') \iff x \le x'$ et $y \le y'$. Montrer que c'est un ordre. Est-il total ?`, solution: R`Réflexivité, antisymétrie et transitivité découlent de celles de $\le$ sur chaque coordonnée. Il n'est pas total : $(0, 1)$ et $(1, 0)$ ne sont pas comparables.` },
    { title: R`Classes`, q: R`Sur $\mathbb{R}$ : $x \mathcal{R} y \iff x - y \in \mathbb{Z}$. Montrer que c'est une équivalence et décrire la classe de $0{,}5$.`, solution: R`$x - x = 0 \in \mathbb{Z}$, $y - x = -(x - y)$, $x - z = (x-y) + (y-z)$ : réflexive, symétrique, transitive.
La classe de $0{,}5$ est $\{0{,}5 + k : k \in \mathbb{Z}\}$.` },
    { title: R`Cardinal`, q: R`Combien $\mathcal{P}(E)$ a-t-il d'éléments si $E$ en a $5$ ? Combien de parties à $2$ éléments ?`, solution: R`$2^5 = 32$ parties en tout, dont $\binom{5}{2} = 10$ à deux éléments.` },
  ],
  quiz: [
    { q: R`Une relation d'équivalence est :`, choices: [R`réflexive, symétrique, transitive`, R`réflexive, antisymétrique, transitive`, R`symétrique seulement`, R`antisymétrique et transitive`], answer: 0, why: R`Définition.` },
    { q: R`$\complement(A \cap B)$ égale :`, choices: [R`$\complement A \cap \complement B$`, R`$A \cup B$`, R`$\complement A \cup \complement B$`, R`$A \setminus B$`], answer: 2, why: R`De Morgan.` },
    { q: R`Si $E$ a $3$ éléments, $\mathcal{P}(E)$ en a :`, choices: [R`$3$`, R`$8$`, R`$6$`, R`$9$`], answer: 1, why: R`$2^3$.` },
    { q: R`La relation $\le$ sur $\mathbb{R}$ est :`, choices: [R`une équivalence`, R`non transitive`, R`un ordre partiel`, R`un ordre total`], answer: 3, why: R`Deux réels sont toujours comparables.` },
    { q: R`$A \cap \emptyset$ égale :`, choices: [R`$A$`, R`$\emptyset$`, R`$\{0\}$`, R`$\mathcal{P}(A)$`], answer: 1, why: R`Aucun élément commun.` },
    { q: R`Si $E$ a $2$ éléments et $F$ en a $3$, $E \times F$ en a :`, choices: [R`$5$`, R`$9$`, R`$6$`, R`$8$`], answer: 2, why: R`$2 \times 3$.` },
    { q: R`Les classes d'équivalence forment :`, choices: [R`une partition de $E$`, R`une chaîne`, R`un ordre`, R`un produit`], answer: 0, why: R`Disjointes et de réunion $E$.` },
    { q: R`« Avoir le même âge » est une relation :`, choices: [R`d'ordre total`, R`antisymétrique`, R`non réflexive`, R`d'équivalence`], answer: 3, why: R`De la forme $f(x) = f(y)$.` },
  ],
};
