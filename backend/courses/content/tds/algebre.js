const R = String.raw;

export default [
  {
    id: "algebre-td1",
    title: "TD 1 : Logique",
    exercises: [
      {
        title: R`Négations`,
        q: R`Écrire la négation de :
a) $\exists x \in \mathbb{R},\ (x+1=0 \text{ et } x+2=0)$
b) $(\exists x \in \mathbb{R},\ x+1=0) \text{ ou } (\exists x \in \mathbb{R},\ x+2=0)$
c) $\forall x \in \mathbb{R},\ f(x) \ne 0$
d) $\forall x>0,\ \exists a \in \mathbb{R}^*,\ \vert ax \vert > x^2$
e) $\forall M>0,\ \exists A>0,\ \forall x \ge A,\ f(x)>M$
f) $\forall x, \forall y,\ x \ne y \Rightarrow f(x) \ne f(y)$
g) $\forall \varepsilon>0,\ \exists \eta>0,\ \forall (x,y) \in [0,1]^2,\ \vert x-y \vert \le \eta \Rightarrow \vert f(x)-f(y) \vert \le \varepsilon$`,
        solution: R`a) $\forall x,\ x+1 \ne 0$ ou $x+2 \ne 0$.
b) $(\forall x,\ x+1 \ne 0)$ et $(\forall x,\ x+2 \ne 0)$.
c) $\exists x,\ f(x)=0$.
d) $\exists x>0,\ \forall a \in \mathbb{R}^*,\ \vert ax \vert \le x^2$.
e) $\exists M>0,\ \forall A>0,\ \exists x \ge A,\ f(x) \le M$.
f) $\exists x, \exists y,\ x \ne y$ et $f(x)=f(y)$.
g) $\exists \varepsilon>0,\ \forall \eta>0,\ \exists (x,y),\ \vert x-y \vert \le \eta$ et $\vert f(x)-f(y) \vert > \varepsilon$.`,
      },
      {
        title: R`Vrai ou faux`,
        q: R`Lesquelles sont vraies ?
a) $136$ est multiple de $17$ et $2$ divise $167$.
b) $\forall x,\ (x+1 \ne 0 \text{ ou } x+2 \ne 0)$
c) $136$ est multiple de $17$ ou $2$ divise $167$.
d) $(\exists x,\ x+1=0)$ ou $(\exists x,\ x+2=0)$
e) $\exists x,\ (x+1=0 \text{ et } x+2=0)$
f) $(\exists x,\ x+1=0)$ et $(\exists x,\ x+2=0)$
h) $\forall x>0,\ \exists a \in \mathbb{R}^*,\ \vert ax \vert > x$`,
        solution: R`$136 = 8 \times 17$ et $167$ est impair.
a) Fausse. b) Vraie : $x$ ne peut valoir à la fois $-1$ et $-2$. c) Vraie. d) Vraie. e) Fausse. f) Vraie : les deux $x$ peuvent être différents. h) Vraie avec $a = 2$.`,
      },
      {
        title: R`Ensembles définis par des propositions`,
        q: R`Écrire autrement :
$P_1 = \{x : (x>0 \wedge x<1) \vee x=0\}$, $P_2 = \{x : (x>3 \wedge x<5) \wedge x \ne 4\}$, $P_3 = \{x : (x \le 0 \wedge x>1) \vee x=4\}$, $P_4 = \{x : x \ge 0 \Rightarrow x \ge 2\}$.`,
        solution: R`$P_1 = [0,1[$, $P_2 = \,]3,4[ \,\cup\, ]4,5[$, $P_3 = \{4\}$, $P_4 = \,]-\infty, 0[ \,\cup\, [2, +\infty[$.`,
      },
      {
        title: R`Ordre des quantificateurs`,
        q: R`Vrai ou faux ?
a) $\forall x, \forall y,\ x+y>0$
b) $\exists x \in \mathbb{R}^*, \forall y \in \mathbb{R}^*, \forall z \in \mathbb{R}^*,\ z-xy=0$
d) $\forall y, \exists x, \forall z,\ z-xy=0$ (dans $\mathbb{R}^*$)
e) $\forall \varepsilon>0, \exists a \in \mathbb{R}^*,\ \vert a \vert < \varepsilon$
f) $\forall y, \forall z, \exists x,\ z-xy=0$ (dans $\mathbb{R}^*$)
g) $\exists a \in \mathbb{R}^*, \forall \varepsilon>0,\ \vert a \vert < \varepsilon$`,
        solution: R`a) Fausse ($x = y = -1$). En revanche $\forall x, \exists y,\ x+y>0$ est vraie.
b) Fausse : $xy$ ne peut pas égaler tous les $z$. d) Fausse pour la même raison. e) Vraie : $a = \frac{\varepsilon}{2}$. f) Vraie : $x = \frac{z}{y}$. g) Fausse : prendre $\varepsilon = \vert a \vert$.`,
      },
      {
        title: R`Négations en français`,
        q: R`Nier :
a) Tout triangle rectangle possède un angle droit.
b) Certains de mes enseignants ont plus de 60 ans.
c) Tous les enfants de moins de cinq ans seront vaccinés et inscrits à l'école avant six ans.
d) Dans tous les stades, tous les sièges sont bleus.
e) $\forall \varepsilon>0, \exists \alpha>0,\ \vert x - \frac{7}{5} \vert < \alpha \Rightarrow \vert 5x-7 \vert < \varepsilon$`,
        solution: R`a) Il existe un triangle rectangle sans angle droit.
b) Aucun de mes enseignants n'a plus de 60 ans.
c) Il existe un enfant de moins de cinq ans qui ne sera pas vacciné ou ne sera pas inscrit avant six ans.
d) Il existe un stade avec au moins un siège qui n'est pas bleu.
e) $\exists \varepsilon>0, \forall \alpha>0, \exists x,\ \vert x-\frac{7}{5} \vert < \alpha$ et $\vert 5x-7 \vert \ge \varepsilon$.`,
      },
      {
        title: R`Traduire les propriétés d'une fonction`,
        q: R`Traduire puis nier, pour $f : \mathbb{R} \to \mathbb{R}$ :
a) $f(x) \ge 1$ pour tout réel b) croissante c) paire d) croissante et positive e) non constante f) $f$ s'annule g) périodique h) il existe $x$ positif avec $f(x)$ positif.`,
        solution: R`a) $\forall x,\ f(x) \ge 1$ ; négation $\exists x,\ f(x)<1$.
b) $\forall x, y,\ x \le y \Rightarrow f(x) \le f(y)$ ; négation $\exists x, y,\ x \le y$ et $f(x)>f(y)$.
c) $\forall x,\ f(-x)=f(x)$ ; négation $\exists x,\ f(-x) \ne f(x)$.
d) la phrase b) et $\forall x,\ f(x) \ge 0$ ; négation : non b) ou $\exists x,\ f(x)<0$.
e) $\exists x, y,\ f(x) \ne f(y)$ ; négation $\forall x, y,\ f(x)=f(y)$.
f) $\exists x,\ f(x)=0$ ; négation $\forall x,\ f(x) \ne 0$.
g) $\exists T \ne 0, \forall x,\ f(x+T)=f(x)$ ; négation $\forall T \ne 0, \exists x,\ f(x+T) \ne f(x)$.
h) $\exists x \ge 0,\ f(x) \ge 0$ ; négation $\forall x \ge 0,\ f(x)<0$.`,
      },
      {
        title: R`Traduire et évaluer`,
        q: R`Écrire symboliquement puis juger :
a) Le carré de tout réel est positif. b) Certains réels sont strictement supérieurs à leur carré. c) Parmi trois réels distincts non nuls, deux au moins sont de même signe. d) Aucun entier naturel n'est supérieur à tous les autres. e) Un entier est multiple de tous les entiers. f) Entre deux réels distincts il y a un rationnel.`,
        solution: R`a) $\forall x,\ x^2 \ge 0$ : vraie.
b) $\exists x,\ x>x^2$ : vraie ($x = \frac{1}{2}$).
c) Vraie : trois nombres pour deux signes.
d) $\forall n \in \mathbb{N}, \exists m \in \mathbb{N},\ m>n$ : vraie.
e) $\exists m \in \mathbb{Z}, \forall n \in \mathbb{Z}, \exists k \in \mathbb{Z},\ m=kn$ : vraie avec $m=0$.
f) $\forall a<b, \exists r \in \mathbb{Q},\ a<r<b$ : vraie par densité.`,
      },
      {
        title: R`En langage courant`,
        q: R`Traduire en français, $f$ définie sur un intervalle $I$ :
a) $\exists a, \forall x \in I,\ f(x)=a$ b) $\forall x \in I,\ f(x)=0 \Rightarrow x=0$ c) $\forall y \in \mathbb{R}, \exists x \in I,\ f(x)=y$ d) $x \le y \Rightarrow f(x) \le f(y)$ e) $f(x)=f(y) \Rightarrow x=y$`,
        solution: R`a) $f$ est constante. b) $f$ ne peut s'annuler qu'en $0$. c) $f$ prend toutes les valeurs réelles. d) $f$ est croissante. e) $f$ est injective.`,
      },
      {
        title: R`Les notes`,
        q: R`Alia a $14$, $11$, $12$ et Ali $13$, $9$, $15$ en analyse, algèbre, physique. $P(x,y)$ : « l'étudiant $x$ a la moyenne en $y$ ». Juger :
a) $\forall x \forall y\, P$ b) $\exists x \exists y\, P$ c) $\exists x \forall y\, P$ d) $\forall y \exists x\, P$ e) $\exists y \forall x\, P$ f) $\exists y \forall x\, \neg P$`,
        solution: R`a) Fausse (Ali a $9$ en algèbre). b) Vraie. c) Vraie (Alia). d) Vraie. e) Vraie (l'analyse). f) Fausse : chaque matière a au moins un étudiant qui a la moyenne.`,
      },
    ],
  },
  {
    id: "algebre-td2",
    title: "TD 2 : Raisonnements",
    exercises: [
      {
        title: R`Raisonnements directs`,
        q: R`Montrer :
1) Pour $x \ge 0$ : $\frac{1}{1+\sqrt{x}} = 1-\sqrt{x} \Rightarrow x=0$.
2) $0<x<2$ et $0<y<2$ entraînent $\frac{1}{x}+\frac{1}{y}>1$.
3) $a^2+b^2=0 \Rightarrow a=0$ et $b=0$.
4) Pour $x, y \ge 0$ : $x+y+2 = 2\sqrt{x}+2\sqrt{y} \Rightarrow x=y=1$.`,
        solution: R`1) $1 = (1-\sqrt{x})(1+\sqrt{x}) = 1-x$, donc $x=0$.
2) $\frac{1}{x} > \frac{1}{2}$ et $\frac{1}{y} > \frac{1}{2}$, on additionne.
3) Une somme de carrés nulle impose que chaque carré soit nul.
4) L'égalité s'écrit $(\sqrt{x}-1)^2 + (\sqrt{y}-1)^2 = 0$.`,
      },
      {
        title: R`Encadrements et parité`,
        q: R`Montrer :
5) $n \in \mathbb{N} \Rightarrow \frac{n+1}{n+2} \notin \mathbb{N}$.
6) $\forall x,\ \vert x-1 \vert \le x^2-x+1$.
7) Si $n^2$ est pair alors $n$ est pair.
8) $x \ne y \Rightarrow (x+1)(y-1) \ne (x-1)(y+1)$.
9) $f(x) = \frac{x+1}{x^2+1}$ n'est ni paire ni impaire.`,
        solution: R`5) $0 < \frac{n+1}{n+2} < 1$.
6) Si $x \ge 1$ : la différence vaut $(x-1)^2+1>0$. Si $x<1$ : elle vaut $x^2 \ge 0$.
7) Contraposée : $n = 2k+1$ donne $n^2 = 2(2k^2+2k)+1$.
8) Contraposée : l'égalité développée donne $-x+y = x-y$, soit $x=y$.
9) $f(1)=1$ et $f(-1)=0$ : ni $f(-1)=f(1)$, ni $f(-1)=-f(1)$.`,
      },
      {
        title: R`Sommes de carrés et de cubes`,
        q: R`Montrer par récurrence que $\sum_{k=1}^{n} k^2 = \frac{n(n+1)(2n+1)}{6}$ et $\sum_{k=1}^{n} k^3 = \frac{n^2(n+1)^2}{4}$.`,
        solution: R`Les deux sont vraies en $n=1$.
Carrés : $\frac{n(n+1)(2n+1)}{6} + (n+1)^2 = \frac{(n+1)(n+2)(2n+3)}{6}$.
Cubes : $\frac{n^2(n+1)^2}{4} + (n+1)^3 = \frac{(n+1)^2(n^2+4n+4)}{4} = \frac{(n+1)^2(n+2)^2}{4}$.`,
      },
      {
        title: R`Suites et récurrence`,
        q: R`12) $u_0=2$, $u_{n+1} = \frac{u_n}{1+u_n}$ : montrer $u_n = \frac{2}{1+2n}$.
13) $u_0=1$, $u_{n+1} = \sqrt{2+u_n}$ : montrer $0<u_n<2$.
14) $u_0=3$, $u_{n+1} = 2u_n-1$ : montrer $u_n = 2^{n+1}+1$.
15) $u_0=0$, $u_{n+1} = \frac{1+2u_n}{2+u_n}$ : montrer $0<u_n \le 1$ pour $n \ge 1$.`,
        solution: R`12) $u_{n+1} = \frac{2/(1+2n)}{(3+2n)/(1+2n)} = \frac{2}{3+2n}$.
13) Si $0<u_n<2$ alors $0 < 2+u_n < 4$, donc $0<u_{n+1}<2$.
14) $u_{n+1} = 2(2^{n+1}+1)-1 = 2^{n+2}+1$.
15) $u_1 = \frac{1}{2}$. Si $0<u_n \le 1$, le quotient est positif et $1+2u_n \le 2+u_n$ car $u_n \le 1$.`,
      },
      {
        title: R`Trois réels`,
        q: R`$a,b,c>0$ avec $abc>1$ et $a+b+c < \frac{1}{a}+\frac{1}{b}+\frac{1}{c}$.
a) Donner un exemple. b) Montrer qu'aucun ne vaut $1$. c) L'un au moins dépasse $1$. d) L'un au moins est inférieur à $1$.`,
        solution: R`a) $(2, 2, \frac{3}{10})$ : $abc = 1{,}2$, somme $4{,}3$, somme des inverses $\approx 4{,}33$.
b) Si $a=1$ : $bc>1$ et $b+c < \frac{b+c}{bc}$, donc $bc<1$. Contradiction.
c) Si tous étaient $\le 1$, on aurait $abc \le 1$.
d) Si tous étaient $\ge 1$, chaque terme vérifierait $a \ge \frac{1}{a}$, donc $a+b+c \ge \frac{1}{a}+\frac{1}{b}+\frac{1}{c}$.`,
      },
    ],
  },
  {
    id: "algebre-dl1",
    title: "Devoir libre 1",
    exercises: [
      {
        title: R`Équivalences sans table de vérité`,
        q: R`Démontrer avec les lois des connecteurs :
a) $(P \Rightarrow Q) \wedge (P \Rightarrow R) \Leftrightarrow P \Rightarrow (Q \wedge R)$
b) $(P \Rightarrow R) \wedge (Q \Rightarrow R) \Leftrightarrow (P \vee Q) \Rightarrow R$`,
        solution: R`a) $(\neg P \vee Q) \wedge (\neg P \vee R) \Leftrightarrow \neg P \vee (Q \wedge R)$ par distributivité.
b) $(\neg P \vee R) \wedge (\neg Q \vee R) \Leftrightarrow (\neg P \wedge \neg Q) \vee R \Leftrightarrow \neg(P \vee Q) \vee R$ par De Morgan.`,
      },
      {
        title: R`Quantificateurs`,
        q: R`Nier sans utiliser $\neg$, puis dire si c'est vrai :
A1) $\forall x \in \mathbb{R}^*, \exists y, \forall z,\ (z>y \Rightarrow xz>1)$
A2) $\exists M>0, \forall x,\ \left\vert \frac{3x^2+1}{x^2+1} \right\vert \le M$
A3) $\forall y \in [-1,1], \exists! x \in [0,\pi],\ \cos x = y$
Puis traduire et nier : B1) $f$ n'est pas constante. B2) $f(x)=0$ a au moins deux solutions distinctes.`,
        solution: R`A1 : négation $\exists x \ne 0, \forall y, \exists z,\ z>y$ et $xz \le 1$. Fausse : avec $x=-1$, $z = \max(y+1, 0)$.
A2 : négation $\forall M>0, \exists x,\ \left\vert \frac{3x^2+1}{x^2+1} \right\vert > M$. Vraie : le quotient vaut $3-\frac{2}{x^2+1} < 3$.
A3 : négation : il existe $y \in [-1,1]$ sans antécédent dans $[0,\pi]$, ou avec deux antécédents distincts. Vraie : $\cos$ est continue et strictement décroissante de $1$ à $-1$.
B1 : $\exists x, y,\ f(x) \ne f(y)$ ; négation $\forall x, y,\ f(x)=f(y)$.
B2 : $\exists a, b,\ a \ne b$ et $f(a)=f(b)=0$ ; négation $\forall a, b,\ f(a)=f(b)=0 \Rightarrow a=b$.`,
      },
      {
        title: R`Équation, divisibilité, implication`,
        q: R`1) Résoudre $\sqrt{2x+3} = x$.
2) Montrer que $6$ divise $n(n^2+5)$.
3) Vrai ou faux : $\forall a,b,\ (\forall \varepsilon>0,\ a<b+\varepsilon) \Rightarrow a<b$.`,
        solution: R`1) L'équation équivaut à $x \ge 0$ et $x^2-2x-3=0$, donc $x=3$.
2) $n(n^2+5) = (n-1)n(n+1) + 6n$, et le produit de trois entiers consécutifs est divisible par $6$.
3) Fausse : $a=b=0$ vérifie l'hypothèse.`,
      },
      {
        title: R`Irrationnels et carrés`,
        q: R`1) Montrer que $(\forall \varepsilon>0,\ \vert a-b \vert < \varepsilon) \Rightarrow a=b$.
2) Montrer que $\sqrt{6} \notin \mathbb{Q}$ puis que $\sqrt{2}+\sqrt{3}$ est irrationnel.
3) Montrer que $\sqrt{4n^2+3n+1}$ n'est pas entier pour $n \ge 1$.`,
        solution: R`1) Sinon, on prend $\varepsilon = \vert a-b \vert > 0$ : contradiction.
2) Si $\sqrt{6} = \frac{p}{q}$ irréductible, $p^2 = 6q^2$ : $p$ est pair, puis $q$ est pair. Contradiction. Si $s = \sqrt{2}+\sqrt{3}$ était rationnel, $\sqrt{6} = \frac{s^2-5}{2}$ le serait.
3) $(2n)^2 < 4n^2+3n+1 < (2n+1)^2$ : entre deux carrés consécutifs.`,
      },
      {
        title: R`Récurrences`,
        q: R`1) Montrer que $2^n > 5n+1$ pour $n \ge 5$.
2) $u_0=1$, $u_1=4$, $u_{n+2}=4u_{n+1}-4u_n$ : montrer $u_n = (n+1)2^n$.
3) $a_1=1$, $a_n>0$ et $a_{n+1} \le a_1+\dots+a_n$ : montrer $a_n \le 2^{n-2}$ pour $n \ge 2$.`,
        solution: R`1) $32>26$. Puis $2^{n+1} > 10n+2 \ge 5(n+1)+1$ car $5n \ge 4$.
2) Récurrence double : $4(n+2)2^{n+1} - 4(n+1)2^n = (n+3)2^{n+2}$.
3) $a_2 \le 1$. Si la propriété est vraie jusqu'à $n$ : $a_{n+1} \le 1 + \sum_{k=2}^{n} 2^{k-2} = 2^{n-1}$.`,
      },
    ],
  },
  {
    id: "algebre-td3",
    title: "TD 3 : Ensembles et relations",
    exercises: [
      {
        title: R`Parties et inclusions`,
        q: R`1) Donner les parties de $E=\{1,2,3\}$.
2) Montrer que $A \subset B \Leftrightarrow \mathcal{P}(A) \subset \mathcal{P}(B)$.
3) Montrer l'équivalence de : $A \subset B$, $\bar{B} \subset \bar{A}$, $A \cap B = A$, $A \cup B = B$, $A \setminus B = \emptyset$.`,
        solution: R`1) $\emptyset$, $\{1\}$, $\{2\}$, $\{3\}$, $\{1,2\}$, $\{1,3\}$, $\{2,3\}$, $E$.
2) Si $A \subset B$, toute partie de $A$ est une partie de $B$. Réciproquement $A \in \mathcal{P}(A) \subset \mathcal{P}(B)$.
3) Chaque propriété signifie « tout élément de $A$ est dans $B$ » : la deuxième en est la contraposée, les autres s'en déduisent directement. L'énoncé écrit $B \setminus A = \emptyset$ : c'est $A \setminus B = \emptyset$.`,
      },
      {
        title: R`Réunions, produits, partition`,
        q: R`4) $C \subset A \cup B$ entraîne-t-il $C \subset A$ ou $C \subset B$ ? Si $A \cup B = B \cap C$, montrer $A \subset B \subset C$.
5) Comparer $\mathcal{P}(E \cap F)$ et $\mathcal{P}(E) \cap \mathcal{P}(F)$, puis $\mathcal{P}(E) \cup \mathcal{P}(F)$ et $\mathcal{P}(E \cup F)$.
6) Montrer $(A \times B) \cap (C \times D) = (A \cap C) \times (B \cap D)$.
7) Les pairs et les impairs forment-ils une partition de $\mathbb{Z}$ ?`,
        solution: R`4) Non : $A=\{1\}$, $B=\{2\}$, $C=\{1,2\}$. Ensuite $A \subset A \cup B \subset B$ et $B \subset A \cup B \subset C$.
5) $\mathcal{P}(E \cap F) = \mathcal{P}(E) \cap \mathcal{P}(F)$. On a seulement $\mathcal{P}(E) \cup \mathcal{P}(F) \subset \mathcal{P}(E \cup F)$ : avec $E=\{1\}$, $F=\{2\}$, la partie $\{1,2\}$ manque à gauche.
6) $(x,y)$ est à gauche si et seulement si $x \in A \cap C$ et $y \in B \cap D$.
7) Oui : ils sont non vides, disjoints et de réunion $\mathbb{Z}$.`,
      },
      {
        title: R`Propriétés de relations`,
        q: R`Étudier réflexivité, symétrie, antisymétrie, transitivité :
a) sur $\mathbb{Z}$ : $x R y \Leftrightarrow x=-y$
b) sur $\mathbb{R}$ : $x R y \Leftrightarrow \cos^2 x + \sin^2 y = 1$
c) sur $\mathbb{N}$ : $x R y \Leftrightarrow \exists p,q \in \mathbb{N}^*,\ y = p x^q$`,
        solution: R`a) Seulement symétrique : $1 R 1$ est faux, et $1 R -1$, $-1 R 1$ sans $1 R 1$.
b) La condition s'écrit $\sin^2 x = \sin^2 y$ : relation d'équivalence, non antisymétrique.
c) Réflexive ($p=q=1$), antisymétrique ($x R y$ et $y R x$ imposent $x \le y \le x$), transitive ($z = r p^s x^{qs}$), non symétrique : c'est un ordre.`,
      },
      {
        title: R`Ordres et classes`,
        q: R`2) Sur $\mathbb{R}^2$, $(x,y) \prec (x',y') \Leftrightarrow x<x'$ ou ($x=x'$ et $y \le y'$) : montrer que c'est un ordre total.
3) $(x,y) \prec (x',y') \Leftrightarrow x \le x'$ et $y \le y'$ : ordre ? total ?
4) $x R y \Leftrightarrow x^2-y^2 = x-y$ : montrer que c'est une équivalence et donner les classes.`,
        solution: R`2) Réflexif, antisymétrique et transitif en comparant d'abord $x$ puis $y$. Deux couples sont toujours comparables : ordre lexicographique total.
3) C'est un ordre, mais partiel : $(0,1)$ et $(1,0)$ ne sont pas comparables.
4) $x R y \Leftrightarrow f(x)=f(y)$ avec $f(t)=t^2-t$ : équivalence. La classe de $x$ est $\{x, 1-x\}$.`,
      },
    ],
  },
  {
    id: "algebre-td4",
    title: "TD 4 : Applications",
    exercises: [
      {
        title: R`Images et images réciproques`,
        q: R`1) $f : [1,+\infty[ \to [0,+\infty[$, $f(x)=x^2-1$ est-elle bijective ?
2) Donner $\sin(\mathbb{R})$, $\exp(\mathbb{R})$ et l'image réciproque de $[-1,4]$ par $x^2$.
3) Pour $f(x)=2x^2+1$, donner $f(\mathbb{R})$, $f([2,3])$, $f([-1,1])$, $f^{-1}(\{0\})$, $f^{-1}(\{1\})$, $f^{-1}(\mathbb{R}_-)$.`,
        solution: R`1) Oui : continue, strictement croissante, de $0$ à $+\infty$. $f^{-1}(y)=\sqrt{y+1}$.
2) $[-1,1]$, $]0,+\infty[$, $[-2,2]$.
3) $[1,+\infty[$, $[9,19]$, $[1,3]$, $\emptyset$, $\{0\}$, $\emptyset$.`,
      },
      {
        title: R`La parabole x(1-x)`,
        q: R`$f(x)=x(1-x)$. Calculer $f^{-1}(\{y\})$, étudier injectivité et surjectivité, puis trouver des intervalles $I$, $J$ maximaux rendant $f : I \to J$ bijective.`,
        solution: R`$x^2-x+y=0$ a pour discriminant $1-4y$. Si $y<\frac{1}{4}$ : deux antécédents $\frac{1 \pm \sqrt{1-4y}}{2}$. Si $y=\frac{1}{4}$ : un seul, $\frac{1}{2}$. Si $y>\frac{1}{4}$ : aucun.
Ni injective ni surjective. $I = \,]-\infty, \frac{1}{2}]$ (ou $[\frac{1}{2}, +\infty[$) et $J = \,]-\infty, \frac{1}{4}]$.`,
      },
      {
        title: R`Fonctions caractéristiques`,
        q: R`$f, g$ caractéristiques de $A, B$. De quels ensembles sont caractéristiques $1-f$, $fg$, $f+g-fg$, $\min(f,g)$, $\max(f,g)$ ?`,
        solution: R`$1-f$ : complémentaire de $A$. $fg$ et $\min(f,g)$ : $A \cap B$. $f+g-fg$ et $\max(f,g)$ : $A \cup B$.`,
      },
      {
        title: R`Injective, surjective, bijective`,
        q: R`Étudier : $\frac{2x}{x^2+1}$ sur $\mathbb{R}$ ; $4x^3+x$ sur $\mathbb{R}$ ; $\frac{x+3}{x-3}$ de $\mathbb{R}\setminus\{3\}$ dans $\mathbb{R}$. Puis sur les entiers : $n \mapsto 2n$, $n \mapsto -n$, $n \mapsto n+1$ sur $\mathbb{N}$ puis sur $\mathbb{Z}$ ; $x \mapsto x^2$ sur $\mathbb{R}$ ; $n \mapsto 2^n$ de $\mathbb{R}$ dans $\mathbb{R}_+$.`,
        solution: R`$\frac{2x}{x^2+1}$ : ni l'un ni l'autre ($f(2)=f(\frac{1}{2})$, et $\vert f \vert \le 1$). $4x^3+x$ : bijective. $\frac{x+3}{x-3}$ : injective, la valeur $1$ n'est pas atteinte.
$2n$ : injective seulement. $-n$ : bijective. $n+1$ : injective sur $\mathbb{N}$, bijective sur $\mathbb{Z}$. $x^2$ : ni l'un ni l'autre. $2^x$ : injective ; bijective si l'arrivée est $\mathbb{R}_+^*$, non surjective si elle contient $0$.`,
      },
      {
        title: R`Associativité`,
        q: R`Montrer que $h \circ (g \circ f) = (h \circ g) \circ f$ et que $\mathrm{Id}_B \circ f = f = f \circ \mathrm{Id}_A$.`,
        solution: R`Pour tout $x \in A$, les deux composées valent $h(g(f(x)))$ et ont mêmes départ et arrivée. De même $\mathrm{Id}_B(f(x)) = f(x) = f(\mathrm{Id}_A(x))$.`,
      },
      {
        title: R`Composées sur les entiers`,
        q: R`$f, g : \mathbb{N} \to \mathbb{N}$ avec $f(k)=2k$ et $g(k)=E(k/2)$. Étudier $f$, $g$, $f \circ g$, $g \circ f$.`,
        solution: R`$f$ injective non surjective, $g$ surjective non injective.
$f \circ g(k)$ vaut $k$ si $k$ est pair et $k-1$ sinon : ni injective ni surjective.
$g \circ f = \mathrm{Id}$ : bijective.`,
      },
      {
        title: R`Sur les réels positifs`,
        q: R`$f(x)=x+1$, $g(x)=x-1$ si $x \ge 1$ et $0$ sinon, de $\mathbb{R}_+$ dans $\mathbb{R}_+$. Étudier $f, g, f \circ g, g \circ f$. Puis $h(x)=\sin(\pi/x)$ sur $\mathbb{R}_+^*$ : injective ? surjective ? $h(]0,1])$ et $h^{-1}(\{0\})$ ?`,
        solution: R`$f \circ g(x) = x$ si $x \ge 1$ et $1$ sinon ; $g \circ f(x)=x$.
$f$ injective non surjective, $g$ surjective non injective, $f \circ g$ ni l'un ni l'autre, $g \circ f$ bijective.
$h$ n'est ni injective ($h(1)=h(\frac{1}{2})$) ni surjective sur $\mathbb{R}$. $h(]0,1]) = [-1,1]$ et $h^{-1}(\{0\}) = \{\frac{1}{n} : n \in \mathbb{N}^*\}$.`,
      },
    ],
  },
  {
    id: "algebre-td5",
    title: "TD 5 : Arithmétique",
    exercises: [
      {
        title: R`Restes`,
        q: R`1) La division de $n$ par $12$ laisse $8$ ; par $10$ le quotient augmente de $2$ et le reste est $2$. Trouver $n$.
2) Reste de $7^{43}$ puis de $7^n$ par $6$.
3) Reste de $9^n$ par $5$.
4) Montrer que $5$ divise $7^n-2^n$.
5) Reste de $5328^{38}$ par $5$, puis de $2^{2013}+5^{62}$ par $4$.`,
        solution: R`1) $12q+8 = 10(q+2)+2$ donne $q=7$ et $n=92$.
2) $7 \equiv 1 \pmod 6$ : le reste est toujours $1$.
3) $9 \equiv -1$ : $1$ si $n$ pair, $4$ si impair.
4) $7 \equiv 2 \pmod 5$.
5) $5328 \equiv 3$ et $3^4 \equiv 1$, donc reste $3^2 \equiv 4$. $2^{2013} \equiv 0$ et $5 \equiv 1 \pmod 4$ : reste $1$.`,
      },
      {
        title: R`Divisibilité par congruences`,
        q: R`6) Reste de $10^n-1$ par $9$. 7) Montrer $4 \mid 7^n-3^n$.
8) Quelles valeurs peut prendre un diviseur commun positif de $5n+9$ et $2n+3$ ?
9) Reste de $2^n$ par $5$, puis de $1357^{2013}$.
10) Montrer que $13$ divise $3^{126}+5^{126}$.`,
        solution: R`6) $0$. 7) $7 \equiv 3 \pmod 4$.
8) Il divise $2(5n+9)-5(2n+3) = 3$ : $1$ ou $3$.
9) Selon $n$ modulo $4$ : $1, 2, 4, 3$. $1357 \equiv 2$ et $2013 \equiv 1 \pmod 4$ : reste $2$.
10) $3^3 \equiv 1$, donc $3^{126} \equiv 1$. $5^4 \equiv 1$, donc $5^{126} \equiv 5^2 \equiv -1$. La somme est nulle. La feuille écrit l'exposant $12$, pour lequel le reste vaut $2$ : c'est une coquille.`,
      },
      {
        title: R`PGCD`,
        q: R`11) $\mathrm{pgcd}(128, 284)$ et $\mathrm{pgcd}(5664, 984)$.
12) Avec $x=7a+5b$, $y=4a+3b$, montrer $x \wedge y = a \wedge b$.
13) $\mathrm{pgcd}(n-3, 2n+5)$.
14) Montrer $\mathrm{pgcd}(a,b)=\mathrm{pgcd}(b,a-b)$ et en déduire $\mathrm{pgcd}(325,42)$.
15) $a \wedge b=1$, $A=4a+15b$, $B=2a+11b$ : montrer $\mathrm{pgcd}(A,B) \mid 14$.`,
        solution: R`11) $4$ et $24$.
12) $3x-5y=a$ et $7y-4x=b$ : les diviseurs communs de $(x,y)$ et de $(a,b)$ sont les mêmes.
13) $(2n+5)-2(n-3)=11$ : le PGCD vaut $11$ si $n \equiv 3 \pmod{11}$, sinon $1$.
14) Tout diviseur commun de $a$ et $b$ divise $a-b$ et réciproquement. $\mathrm{pgcd}(325,42)=1$.
15) $11A-15B=14a$ et $4B-2A=14b$. Le PGCD divise $14(a \wedge b) = 14$.`,
      },
      {
        title: R`Diviseurs`,
        q: R`16) Le produit de trois entiers successifs est multiple de $2$ et de $3$.
17) Quels entiers $a$ vérifient $(a-7) \mid (a-1)$ ?
18) Diviseurs communs de $2n-3$ et $5n-3$.
19) Montrer $(3n+2) \mid (3n^2+11n+6)$.
20) Montrer que $7 \mid 2m+3n$ équivaut à $7 \mid 5m+4n$.
22) Un palindrome ayant un nombre pair de chiffres est divisible par $11$.`,
        solution: R`16) Parmi trois consécutifs, l'un est pair et l'un est multiple de $3$.
17) $(a-7) \mid 6$ : $a \in \{1,4,5,6,8,9,10,13\}$.
18) Ils divisent $9$. Si $n \equiv 6 \pmod 9$ : $\pm1, \pm3, \pm9$. Sinon, si $3 \mid n$ : $\pm1, \pm3$. Sinon $\pm1$.
19) $(3n+2)(n+3) = 3n^2+11n+6$.
20) $6(2m+3n) \equiv 5m+4n \pmod 7$ et $6$ est premier avec $7$.
22) Les chiffres symétriques occupent des rangs de parités contraires, et $10^i \equiv (-1)^i \pmod{11}$ : ils s'annulent deux à deux.`,
      },
      {
        title: R`Équations diophantiennes`,
        q: R`21) et 28) Résoudre dans $\mathbb{Z}^2$ :
a) $3x+5y=2$ b) $323x-39y=612$ c) $207y+162x=27$ d) $221x+247y=15$ e) $5x+7y=0$ f) $5x+7y=1$ g) $1089x-3920y=1$`,
        solution: R`Dans la suite $k \in \mathbb{Z}$.
a) $x=-1+5k$, $y=1-3k$.
b) $x=6+39k$, $y=34+323k$.
c) On divise par $9$ : $18x+23y=3$, d'où $x=4+23k$, $y=-3-18k$.
d) $\mathrm{pgcd}(221,247)=13$ ne divise pas $15$ : aucune solution.
e) $x=7k$, $y=-5k$.
f) $x=3+7k$, $y=-2-5k$.
g) En remontant Euclide : $x=1969+3920k$, $y=547+1089k$.`,
      },
      {
        title: R`PGCD et PPCM`,
        q: R`23) PGCD et PPCM de $(34300, 1960)$, $(247, 221)$, $(323, 39)$, $(207, 162)$.
24) $\mathrm{pgcd}(2n+1, n-5)$.
26) Montrer que $1089$ et $3920$ sont premiers entre eux, ainsi que $n$ et $n+1$.
29) a) Entiers naturels de PPCM $315$ et de produit $4725$. b) Avec $m$ le PPCM et $d$ le PGCD de $a, b$, résoudre $m-2d=5$.`,
        solution: R`23) $(980, 68600)$, $(13, 4199)$, $(1, 12597)$, $(9, 3726)$.
24) $11$ si $n \equiv 5 \pmod{11}$, sinon $1$.
26) $1089=3^2 \cdot 11^2$ et $3920=2^4 \cdot 5 \cdot 7^2$. Un diviseur de $n$ et $n+1$ divise $1$.
29) a) PGCD $15$, donc $\{15, 315\}$ ou $\{45, 105\}$. b) $d$ divise $5$ : $d=1$, $m=7$ donne $\{1,7\}$ ; $d=5$, $m=15$ donne $\{5,15\}$.`,
      },
      {
        title: R`Fermat, congruences, restes chinois`,
        q: R`27) Reste de $37^{12}-1$ par $13$ et de $37^{17}-37$ par $17$.
30) Résoudre $3x \equiv 7 \pmod 9$, $4n \equiv 2 \pmod 5$, puis $2\bar{x}=\bar{6}$ dans $\mathbb{Z}/8\mathbb{Z}$.
31) Résoudre $x \equiv 1 \pmod 3$, $x \equiv 2 \pmod 5$, $x \equiv 3 \pmod 7$.`,
        solution: R`27) Les deux restes sont nuls, par le petit théorème de Fermat.
30) Pas de solution ($3$ ne divise pas $7$). $n \equiv 3 \pmod 5$. $\bar{x} \in \{\bar{3}, \bar{7}\}$.
31) $x \equiv 52 \pmod{105}$.`,
      },
    ],
  },
];
