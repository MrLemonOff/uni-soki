const R = String.raw;

export default {
  "logique-propositions": R`
Laquelle est une proposition ? ~ $7$ est pair ~ Quelle heure est-il ? ~ Ferme la porte ~ $x + 1 = 3$ ~ Elle est fausse, mais elle a une valeur de vérité.
$P \vee Q$ est fausse quand : ~ $P$ et $Q$ sont fausses ~ $P$ est fausse ~ $P$ et $Q$ sont vraies ~ une seule est fausse ~ Le « ou » est vrai dès que l'une des deux est vraie.
« Si $2 = 3$ alors $5$ est pair » est : ~ vraie ~ fausse ~ ni vraie ni fausse ~ une question ~ Quand $P$ est fausse, $P \Rightarrow Q$ est vraie.
La réciproque de $P \Rightarrow Q$ est : ~ $Q \Rightarrow P$ ~ $\overline{Q} \Rightarrow \overline{P}$ ~ $\overline{P} \Rightarrow \overline{Q}$ ~ $P \wedge \overline{Q}$ ~ On échange les deux côtés.
$P \Rightarrow Q$ est équivalente à : ~ $\overline{Q} \Rightarrow \overline{P}$ ~ $Q \Rightarrow P$ ~ $\overline{P} \Rightarrow \overline{Q}$ ~ $P \wedge Q$ ~ C'est la contraposée.
La négation de « tous les étudiants sont présents » est : ~ au moins un étudiant est absent ~ tous sont absents ~ aucun n'est présent ~ un seul est absent ~ $\overline{\forall}$ devient $\exists$.
La négation de $x > 2$ est : ~ $x \le 2$ ~ $x < 2$ ~ $x \ne 2$ ~ $x \ge 2$ ~ Ne pas oublier l'égalité.
$\forall x \in \mathbb{R},\ \exists y \in \mathbb{R},\ y > x$ est : ~ vraie ~ fausse ~ vraie pour $x > 0$ seulement ~ indécidable ~ Il suffit de prendre $y = x + 1$.
$\exists y \in \mathbb{R},\ \forall x \in \mathbb{R},\ y > x$ est : ~ fausse ~ vraie ~ équivalente à la phrase où l'on échange les quantificateurs ~ vraie si $y = 0$ ~ Aucun réel n'est plus grand que tous les autres.
Une proposition toujours vraie s'appelle : ~ une tautologie ~ une contradiction ~ une réciproque ~ un contre-exemple ~ Par exemple $P \vee \overline{P}$.
La table de vérité avec $3$ propositions a : ~ $8$ lignes ~ $6$ lignes ~ $9$ lignes ~ $3$ lignes ~ $2^3 = 8$.
$P \wedge (Q \vee R)$ équivaut à : ~ $(P \wedge Q) \vee (P \wedge R)$ ~ $(P \vee Q) \wedge (P \vee R)$ ~ $P \wedge Q \wedge R$ ~ $(P \wedge Q) \vee R$ ~ Distributivité.
`,
  "types-raisonnement": R`
Pour montrer que « tout nombre premier est impair » est fausse, on donne : ~ $2$ ~ $3$ ~ $9$ ~ $1$ ~ $2$ est premier et pair : un contre-exemple suffit.
Pour montrer que $\sqrt2$ est irrationnel, on raisonne en général : ~ par l'absurde ~ par récurrence ~ par contre-exemple ~ par disjonction de cas ~ On suppose $\sqrt2 = \frac{p}{q}$ irréductible.
« Si $n^2$ est pair alors $n$ est pair » se montre facilement par : ~ contraposée ~ récurrence ~ contre-exemple ~ calcul d'une limite ~ On montre : $n$ impair donne $n^2$ impair.
Vérifier $P(0)$, $P(1)$ et $P(2)$ : ~ ne prouve pas $\forall n,\ P(n)$ ~ prouve $\forall n,\ P(n)$ ~ est une récurrence ~ est une preuve par l'absurde ~ Des exemples ne suffisent pas pour « pour tout ».
Dans l'hérédité, on suppose : ~ $P(n)$ vraie pour un $n$ fixé ~ $P(n+1)$ vraie ~ $P(n)$ vraie pour tout $n$ ~ $P(0)$ fausse ~ Puis on montre $P(n+1)$.
$1 + 3 + 5 + \dots + (2n - 1)$ vaut : ~ $n^2$ ~ $n(n+1)$ ~ $2n^2$ ~ $n^2 + 1$ ~ Se prouve par récurrence.
Pour prouver que $n(n+1)$ est pair, on peut étudier : ~ $n$ pair puis $n$ impair ~ $n = 0$ seulement ~ $n$ premier ~ $n > 10$ ~ Disjonction de cas.
$x = -3 \Rightarrow x^2 = 9$ est vraie. Sa réciproque est : ~ fausse ~ vraie ~ équivalente ~ une contraposée ~ $x = 3$ donne aussi $x^2 = 9$.
Un raisonnement par l'absurde se termine quand on trouve : ~ une contradiction ~ une égalité ~ un exemple ~ la conclusion supposée ~ L'hypothèse de départ est alors fausse.
$2^n > n$ pour tout $n \ge 0$. L'initialisation est : ~ $1 > 0$ ~ $2 > 1$ ~ $4 > 2$ ~ $0 > 0$ ~ $n = 0$ : $2^0 = 1 > 0$.
Pour résoudre $\sqrt{x + 2} = x$ en élevant au carré, il faut : ~ vérifier que $x \ge 0$ ~ rien vérifier ~ prendre $x < 0$ ~ diviser par $x$ ~ Élever au carré n'est pas toujours une équivalence.
Pour prouver $P \Leftrightarrow Q$, on montre souvent : ~ $P \Rightarrow Q$ puis $Q \Rightarrow P$ ~ $P \Rightarrow Q$ seulement ~ $P$ et $Q$ fausses ~ un exemple pour chacune ~ C'est la double implication.
`,
  "ensembles-relations": R`
$\{1, 2\} \cup \{2, 3\}$ égale : ~ $\{1, 2, 3\}$ ~ $\{2\}$ ~ $\{1, 2, 2, 3\}$ ~ $\{1, 3\}$ ~ Un élément ne se répète pas.
$\{1, 2\} \,\Delta\, \{2, 3\}$ égale : ~ $\{1, 3\}$ ~ $\{2\}$ ~ $\{1, 2, 3\}$ ~ $\emptyset$ ~ Les éléments d'un seul des deux ensembles.
$\{1, 2, 3\} \setminus \{2\}$ égale : ~ $\{1, 3\}$ ~ $\{2\}$ ~ $\{1, 2, 3\}$ ~ $\{3\}$ ~ On enlève $2$.
Laquelle est vraie ? ~ $\emptyset \subset \{1, 2\}$ ~ $1 \subset \{1, 2\}$ ~ $\{1\} \in \{1, 2\}$ ~ $\emptyset \in \{1, 2\}$ ~ Le vide est inclus dans tout ensemble.
$\mathcal{P}(\emptyset)$ a : ~ $1$ élément ~ $0$ élément ~ $2$ éléments ~ une infinité ~ $\mathcal{P}(\emptyset) = \{\emptyset\}$.
Pour montrer $A = B$, on montre : ~ $A \subset B$ et $B \subset A$ ~ $A \cap B = \emptyset$ ~ $A \subset B$ seulement ~ $|A| = |B|$ ~ C'est la double inclusion.
« Être perpendiculaire à » sur les droites du plan est : ~ symétrique et non réflexive ~ réflexive ~ transitive ~ une équivalence ~ Une droite n'est pas perpendiculaire à elle-même.
Sur $\mathbb{N}^*$, la divisibilité est une relation d'ordre : ~ partiel ~ total ~ symétrique ~ d'équivalence ~ $2$ et $3$ ne sont pas comparables.
Pour la relation « même reste modulo $3$ » sur $\mathbb{Z}$, il y a : ~ $3$ classes ~ $2$ classes ~ une infinité de classes ~ $1$ classe ~ Les restes possibles sont $0$, $1$ et $2$.
Deux classes d'équivalence différentes sont : ~ disjointes ~ égales ~ incluses l'une dans l'autre ~ de même taille ~ Les classes forment une partition.
$|A| = 5$, $|B| = 4$ et $|A \cap B| = 2$. Alors $|A \cup B| =$ ~ $7$ ~ $9$ ~ $11$ ~ $5$ ~ $5 + 4 - 2$.
$x \mathcal{R} y$ et $y \mathcal{R} z$ donnent $x \mathcal{R} z$ : la relation est : ~ transitive ~ symétrique ~ réflexive ~ antisymétrique ~ C'est la définition.
`,
  applications: R`
$f : \mathbb{R} \to \mathbb{R}$, $f(x) = 2x + 1$ est : ~ bijective ~ injective seulement ~ surjective seulement ~ ni l'une ni l'autre ~ Tout $y$ a un unique antécédent $\frac{y - 1}{2}$.
$f : \mathbb{R} \to \mathbb{R}$, $f(x) = x^2$ est : ~ ni injective ni surjective ~ bijective ~ injective ~ surjective ~ $f(1) = f(-1)$ et $-1$ n'est pas atteint.
$x \mapsto x^2$ de $\mathbb{R}^+$ vers $\mathbb{R}^+$ est : ~ bijective ~ ni injective ni surjective ~ injective et non surjective ~ surjective et non injective ~ Changer les ensembles change la réponse.
La réciproque de $f(x) = 3x - 6$ est : ~ $\frac{x + 6}{3}$ ~ $\frac{x}{3} - 6$ ~ $3x + 6$ ~ $\frac{x - 6}{3}$ ~ On résout $y = 3x - 6$.
Pour $f(x) = x^2$, $f^{-1}(\{4\})$ est : ~ $\{-2, 2\}$ ~ $\{2\}$ ~ $\{16\}$ ~ $\emptyset$ ~ Ce sont tous les antécédents de $4$.
Pour $f(x) = x^2$, $f([-1, 2])$ est : ~ $[0, 4]$ ~ $[1, 4]$ ~ $[-1, 4]$ ~ $[0, 1]$ ~ Le minimum $0$ est atteint en $0$.
Si $g \circ f$ est injective, alors : ~ $f$ est injective ~ $g$ est injective ~ $g$ est surjective ~ $f$ est surjective ~ Si $f(x) = f(x')$, alors $g(f(x)) = g(f(x'))$.
Une injection d'un ensemble à $4$ éléments vers un ensemble à $3$ éléments : ~ n'existe pas ~ existe toujours ~ est bijective ~ est surjective ~ Deux éléments auraient la même image.
$f(A \cap B)$ est toujours : ~ inclus dans $f(A) \cap f(B)$ ~ égal à $f(A) \cap f(B)$ ~ égal à $f(A \cup B)$ ~ vide ~ L'égalité a lieu si $f$ est injective.
$(g \circ f)(x)$ avec $f(x) = x + 1$ et $g(x) = x^2$ est : ~ $(x + 1)^2$ ~ $x^2 + 1$ ~ $x^2 + x$ ~ $2x + 1$ ~ On applique d'abord $f$.
Pour montrer que $f$ n'est pas surjective, on trouve : ~ un $y$ sans antécédent ~ deux $x$ de même image ~ un $x$ sans image ~ un $y$ avec deux antécédents ~ Négation de la définition.
Il y a combien de bijections d'un ensemble à $3$ éléments sur lui-même ? ~ $6$ ~ $3$ ~ $9$ ~ $27$ ~ $3! = 6$.
`,
  "divisibilite-pgcd": R`
Si $a \mid b$ et $b \mid c$, alors : ~ $a \mid c$ ~ $c \mid a$ ~ $a = c$ ~ $b \mid a$ ~ La divisibilité est transitive.
Le quotient et le reste de $17$ par $5$ sont : ~ $3$ et $2$ ~ $2$ et $7$ ~ $4$ et $-3$ ~ $3$ et $5$ ~ $17 = 5 \times 3 + 2$ avec $0 \le 2 < 5$.
Le quotient de $-17$ par $5$ est : ~ $-4$ ~ $-3$ ~ $3$ ~ $4$ ~ $-17 = 5 \times (-4) + 3$.
$25$ en base $2$ s'écrit : ~ $11001$ ~ $10011$ ~ $11010$ ~ $10101$ ~ $16 + 8 + 1$.
$(24)_5$ vaut en base $10$ : ~ $14$ ~ $24$ ~ $13$ ~ $29$ ~ $2 \times 5 + 4$.
$a \wedge 0$ pour $a > 0$ vaut : ~ $a$ ~ $0$ ~ $1$ ~ il n'existe pas ~ Tout entier divise $0$.
$a \wedge b = 6$ et $ab = 360$. Le PPCM vaut : ~ $60$ ~ $2160$ ~ $54$ ~ $36$ ~ $\frac{360}{6}$.
Dans l'algorithme d'Euclide, le PGCD est : ~ le dernier reste non nul ~ le premier reste ~ le dernier quotient ~ $0$ ~ On s'arrête quand le reste vaut $0$.
$15 \wedge 28$ vaut : ~ $1$ ~ $3$ ~ $7$ ~ $5$ ~ $15 = 3 \times 5$ et $28 = 4 \times 7$.
$n$ et $n + 1$ ont pour PGCD : ~ $1$ ~ $n$ ~ $2$ ~ cela dépend de $n$ ~ Un diviseur commun divise leur différence $1$.
Si $a = 12a'$ et $b = 12b'$ avec $a \wedge b = 12$, alors : ~ $a' \wedge b' = 1$ ~ $a' = b'$ ~ $a' \wedge b' = 12$ ~ $a'b' = 12$ ~ On a enlevé tout le facteur commun.
Le nombre de diviseurs positifs de $12$ est : ~ $6$ ~ $4$ ~ $5$ ~ $12$ ~ $1, 2, 3, 4, 6, 12$.
`,
  "bezout-gauss-diophantiennes": R`
$6x + 9y = 5$ dans $\mathbb{Z}$ : ~ n'a pas de solution ~ a une seule solution ~ a une infinité de solutions ~ a $3$ solutions ~ $6 \wedge 9 = 3$ ne divise pas $5$.
$6x + 9y = 12$ est équivalente à : ~ $2x + 3y = 4$ ~ $x + y = 4$ ~ $6x + 9y = 4$ ~ $2x + 3y = 12$ ~ On divise par le PGCD $3$.
Une solution de $7x + 5y = 1$ est : ~ $(-2, 3)$ ~ $(2, -3)$ ~ $(1, -1)$ ~ $(3, -2)$ ~ $-14 + 15 = 1$.
Si $(x_0, y_0)$ est solution de $2x + 3y = 4$, les autres sont : ~ $(x_0 + 3k,\ y_0 - 2k)$ ~ $(x_0 + 2k,\ y_0 - 3k)$ ~ $(x_0 + k,\ y_0 + k)$ ~ $(3k x_0,\ 2k y_0)$ ~ $2 \cdot 3k - 3 \cdot 2k = 0$.
$4u + 6v = 2$ possible prouve que : ~ $4 \wedge 6$ divise $2$ ~ $4 \wedge 6 = 1$ ~ $4$ divise $6$ ~ $4 \wedge 6 = 4$ ~ Seul $au + bv = 1$ donne directement le PGCD.
Si $3 \mid 5n$, alors : ~ $3 \mid n$ ~ $5 \mid n$ ~ $15 \mid n$ ~ $n = 3$ ~ Théorème de Gauss avec $3 \wedge 5 = 1$.
$6 \mid 4 \times 3$, mais $6$ ne divise ni $4$ ni $3$, car : ~ $6$ n'est premier ni avec $4$ ni avec $3$ ~ Gauss est faux ~ $12$ est pair ~ $4 \wedge 3 = 1$ ~ L'hypothèse de Gauss manque.
Si $2 \mid n$ et $4 \mid n$, alors sûrement : ~ $4 \mid n$ ~ $8 \mid n$ ~ $6 \mid n$ ~ $16 \mid n$ ~ $2 \wedge 4 \ne 1$ : on ne multiplie pas.
On paie $23$ DH avec des pièces de $5$ et de $2$. L'équation est : ~ $5x + 2y = 23$ ~ $x + y = 23$ ~ $7(x + y) = 23$ ~ $5x = 2y$ ~ Avec en plus $x, y \ge 0$.
Avec $5x + 2y = 23$ et $x, y \ge 0$, il y a : ~ $2$ solutions ~ $1$ solution ~ $3$ solutions ~ aucune solution ~ $x$ est impair : $x = 1$ ou $x = 3$ (alors $y = 9$ ou $y = 4$).
Si $a \wedge b = 1$ et $a \wedge c = 1$, alors $a \wedge bc$ vaut : ~ $1$ ~ $a$ ~ $bc$ ~ on ne sait pas ~ On multiplie les deux relations de Bézout.
Les coefficients de Bézout $(u, v)$ d'un couple $(a, b)$ sont : ~ jamais uniques ~ toujours uniques ~ toujours positifs ~ égaux ~ On peut ajouter $(b', -a')$.
`,
  "premiers-congruences": R`
$91$ est : ~ composé ~ premier ~ pair ~ divisible par $3$ ~ $91 = 7 \times 13$.
Pour savoir si $97$ est premier, on teste les premiers jusqu'à : ~ $7$ ~ $97$ ~ $48$ ~ $13$ ~ $\sqrt{97} < 10$ : on teste $2, 3, 5, 7$.
$60$ se décompose en : ~ $2^2 \times 3 \times 5$ ~ $2 \times 3 \times 10$ ~ $2^3 \times 5$ ~ $4 \times 15$ ~ Seulement des facteurs premiers.
$2^{10} \bmod 7$ vaut : ~ $2$ ~ $1$ ~ $4$ ~ $0$ ~ $2^3 \equiv 1$ donc $2^{10} = (2^3)^3 \times 2 \equiv 2$.
$-1 \equiv ? \pmod 8$ ~ $7$ ~ $1$ ~ $-7$ ~ $0$ ~ $-1 + 8 = 7$.
$\varphi(10)$ vaut : ~ $4$ ~ $10$ ~ $5$ ~ $9$ ~ $1, 3, 7, 9$.
$4x \equiv 2 \pmod 6$ a, modulo $6$ : ~ $2$ solutions ~ aucune solution ~ $1$ solution ~ $4$ solutions ~ $4 \wedge 6 = 2$ divise $2$ : $x \equiv 2$ et $x \equiv 5$.
$5$ est inversible modulo $12$ car : ~ $5 \wedge 12 = 1$ ~ $5 < 12$ ~ $5$ est impair ~ $12$ est pair ~ Son inverse est $5$, car $25 \equiv 1$.
$3^{100} \bmod 5$ vaut : ~ $1$ ~ $3$ ~ $0$ ~ $4$ ~ Fermat : $3^4 \equiv 1 \pmod 5$ et $100$ est multiple de $4$.
Le dernier chiffre de $7^4$ est : ~ $1$ ~ $7$ ~ $9$ ~ $3$ ~ $7^2 = 49 \equiv -1 \pmod{10}$, donc $7^4 \equiv 1$.
$x \equiv 1 \pmod 2$ et $x \equiv 2 \pmod 3$ donnent : ~ $x \equiv 5 \pmod 6$ ~ $x \equiv 3 \pmod 6$ ~ $x \equiv 1 \pmod 6$ ~ pas de solution ~ $5$ est impair et $5 = 3 + 2$.
Un entier est divisible par $9$ si et seulement si : ~ la somme de ses chiffres l'est ~ son dernier chiffre l'est ~ il est divisible par $3$ ~ il est impair ~ $10 \equiv 1 \pmod 9$.
`,
};
