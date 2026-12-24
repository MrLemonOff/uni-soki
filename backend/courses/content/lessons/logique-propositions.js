const R = String.raw;

export default {
  animation: "auto",
  body: R`
## Propositions et valeurs de vérité
:def Proposition | Un énoncé qui est soit vrai, soit faux, mais pas les deux à la fois.
« $7$ est premier » est une proposition vraie. « $2 + 2 = 5$ » est une proposition fausse. « Ferme la porte » n'en est pas une.
On range les cas possibles dans une table de vérité, avec $V$ pour vrai et $F$ pour faux. Deux propositions sont équivalentes quand elles ont la même table.
:check « $x + 1 = 3$ », sans rien dire sur $x$, est une proposition. | false | Sa valeur dépend de $x$ : c'est un prédicat.

## Négation, conjonction, disjonction
:def Négation | $\overline{P}$ (ou $\neg P$) est vraie exactement quand $P$ est fausse.
:def Et, ou | $P \wedge Q$ est vraie quand les deux le sont. $P \vee Q$ est vraie dès que l'une au moins l'est.
:table Table de vérité
| $P$ | $Q$ | $P \wedge Q$ | $P \vee Q$ |
| V | V | V | V |
| V | F | F | V |
| F | V | F | V |
| F | F | F | F |
:end
:warn Le « ou » mathématique est inclusif : les deux peuvent être vraies en même temps.
:ex Donner la négation de « $x > 0$ et $x \le 5$ ».
= La négation de « et » est « ou » des négations.
= Résultat : $x \le 0$ ou $x > 5$.
:check $P \wedge \overline{P}$ est toujours fausse. | true | $P$ et sa négation ne sont jamais vraies ensemble.

## Implication
:def Implication | $P \Rightarrow Q$ est la proposition $\overline{P} \vee Q$. Elle n'est fausse que si $P$ est vraie et $Q$ fausse.
$P$ est une condition suffisante de $Q$, et $Q$ une condition nécessaire de $P$.
- la réciproque de $P \Rightarrow Q$ est $Q \Rightarrow P$
- la contraposée est $\overline{Q} \Rightarrow \overline{P}$
- la négation est $P \wedge \overline{Q}$
:ex Que vaut « $1 = 2 \Rightarrow$ la Terre est plate » ?
= La prémisse est fausse.
= Une implication à prémisse fausse est vraie, quelle que soit la conclusion.
:warn La négation d'une implication n'est pas une implication.
:check Une implication et sa réciproque ont toujours la même valeur. | false | $x = 2 \Rightarrow x^2 = 4$ est vraie, sa réciproque est fausse.

## Équivalence et lois logiques
:def Équivalence | $P \Leftrightarrow Q$ est $(P \Rightarrow Q) \wedge (Q \Rightarrow P)$. Elle est vraie quand $P$ et $Q$ ont la même valeur.
:thm Lois de De Morgan | $\overline{P \wedge Q} \Leftrightarrow \overline{P} \vee \overline{Q}$ et $\overline{P \vee Q} \Leftrightarrow \overline{P} \wedge \overline{Q}$.
- $\overline{\overline{P}} \Leftrightarrow P$
- « et » et « ou » sont commutatifs et associatifs
- $P \wedge (Q \vee R) \Leftrightarrow (P \wedge Q) \vee (P \wedge R)$
- $P \vee (Q \wedge R) \Leftrightarrow (P \vee Q) \wedge (P \vee R)$
- $(P \Rightarrow Q) \Leftrightarrow (\overline{Q} \Rightarrow \overline{P})$
- $(P \Rightarrow Q) \wedge (Q \Rightarrow R)$ implique $P \Rightarrow R$
:ex Montrer que $(P \Rightarrow Q) \Leftrightarrow (\overline{Q} \Rightarrow \overline{P})$.
= $\overline{Q} \Rightarrow \overline{P}$ s'écrit $\overline{\overline{Q}} \vee \overline{P}$.
= C'est $Q \vee \overline{P}$, c'est-à-dire $P \Rightarrow Q$.
:check La négation de « $P$ ou $Q$ » est « non $P$ ou non $Q$ ». | false | C'est « non $P$ et non $Q$ ».

## Quantificateurs
:def Quantificateurs | $\forall$ : « pour tout ». $\exists$ : « il existe au moins un ». $\exists!$ : « il existe un unique ».
La négation échange les quantificateurs et nie la propriété :
> $\overline{\forall x,\ P(x)} \Leftrightarrow \exists x,\ \overline{P(x)} \qquad \overline{\exists x,\ P(x)} \Leftrightarrow \forall x,\ \overline{P(x)}$
L'ordre compte : $\forall x, \exists y$ (le $y$ peut dépendre de $x$) n'a pas le même sens que $\exists y, \forall x$.
:ex Nier « $\forall \varepsilon > 0,\ \exists n_0,\ \forall n \ge n_0,\ |u_n| < \varepsilon$ ».
= On échange les quantificateurs un par un et on nie la fin.
= $\exists \varepsilon > 0,\ \forall n_0,\ \exists n \ge n_0,\ |u_n| \ge \varepsilon$.
:check « $\forall x \in \mathbb{R},\ \exists y \in \mathbb{R},\ y > x$ » est vraie. | true | Il suffit de prendre $y = x + 1$.
`,
  exercises: [
    { title: R`Valeurs de vérité`, q: R`Dire si chaque proposition est vraie : 1) $\forall x \in \mathbb{R},\ x^2 > 0$ 2) $\exists x \in \mathbb{R},\ x^2 = x$ 3) $\exists y, \forall x, x + y = 0$.`, solution: R`1) Fausse : $x = 0$. 2) Vraie : $x = 0$ ou $x = 1$. 3) Fausse : $y$ devrait valoir $-x$ pour tous les $x$.` },
    { title: R`Table de vérité`, q: R`Montrer que $((P \Rightarrow Q) \wedge P) \Rightarrow Q$ est toujours vraie.`, solution: R`$(P \Rightarrow Q) \wedge P$ n'est vraie que si $P$ est vraie et $\overline{P} \vee Q$ vraie, donc $Q$ vraie.
La prémisse n'est donc vraie que lorsque la conclusion l'est : l'implication est une tautologie.` },
    { title: R`Négations`, q: R`Nier : 1) tout étudiant a réussi un module 2) $\forall x, (x > 1 \Rightarrow x^2 > 1)$.`, solution: R`1) Il existe un étudiant qui n'a réussi aucun module.
2) $\exists x,\ x > 1$ et $x^2 \le 1$.` },
    { title: R`Simplification`, q: R`Simplifier $(P \wedge Q) \vee (P \wedge \overline{Q})$.`, solution: R`Par distributivité : $P \wedge (Q \vee \overline{Q})$. Comme $Q \vee \overline{Q}$ est vraie, il reste $P$.` },
    { title: R`Ordre des quantificateurs`, q: R`Comparer « $\forall n \in \mathbb{N}, \exists m \in \mathbb{N}, m > n$ » et « $\exists m \in \mathbb{N}, \forall n \in \mathbb{N}, m > n$ ».`, solution: R`La première est vraie ($m = n + 1$). La seconde dit qu'il existe un entier plus grand que tous les autres : elle est fausse.` },
  ],
  quiz: [
    { q: R`$P \Rightarrow Q$ est fausse seulement si :`, choices: [R`$P$ fausse et $Q$ vraie`, R`les deux fausses`, R`$P$ vraie et $Q$ fausse`, R`les deux vraies`], answer: 2, why: R`C'est la seule ligne fausse de la table.` },
    { q: R`La contraposée de « s'il pleut, le sol est mouillé » est :`, choices: [R`si le sol n'est pas mouillé, il ne pleut pas`, R`si le sol est mouillé, il pleut`, R`s'il ne pleut pas, le sol est sec`, R`il pleut et le sol est sec`], answer: 0, why: R`$\overline{Q} \Rightarrow \overline{P}$.` },
    { q: R`La négation de $\exists x,\ f(x) = 0$ est :`, choices: [R`$\exists x,\ f(x) \ne 0$`, R`$\forall x,\ f(x) \ne 0$`, R`$\forall x,\ f(x) = 0$`, R`$\exists! x,\ f(x) = 0$`], answer: 1, why: R`On échange le quantificateur et on nie.` },
    { q: R`$\overline{P \wedge Q}$ équivaut à :`, choices: [R`$\overline{P} \wedge \overline{Q}$`, R`$P \vee Q$`, R`$\overline{P} \Rightarrow Q$`, R`$\overline{P} \vee \overline{Q}$`], answer: 3, why: R`Loi de De Morgan.` },
    { q: R`La négation de $P \Rightarrow Q$ est :`, choices: [R`$\overline{P} \Rightarrow \overline{Q}$`, R`$P \wedge \overline{Q}$`, R`$Q \Rightarrow P$`, R`$\overline{P} \wedge Q$`], answer: 1, why: R`$\overline{\overline{P} \vee Q}$.` },
    { q: R`Laquelle est toujours vraie ?`, choices: [R`$P \wedge \overline{P}$`, R`$P \Rightarrow \overline{P}$`, R`$P \vee \overline{P}$`, R`$P \Leftrightarrow \overline{P}$`], answer: 2, why: R`Tiers exclu.` },
    { q: R`$\exists!$ signifie :`, choices: [R`il existe un unique`, R`pour tout`, R`il n'existe pas`, R`il existe au moins deux`], answer: 0, why: R`Existence et unicité.` },
    { q: R`$x = 3$ est pour $x^2 = 9$ une condition :`, choices: [R`nécessaire et suffisante`, R`nécessaire seulement`, R`ni l'une ni l'autre`, R`suffisante seulement`], answer: 3, why: R`$-3$ convient aussi.` },
  ],
};
