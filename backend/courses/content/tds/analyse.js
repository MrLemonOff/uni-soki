const R = String.raw;

export default [
  {
    id: "analyse-td1",
    title: "TD 1 : Nombres réels",
    exercises: [
      {
        title: R`Rationnels et racines`,
        q: R`a) Montrer que la somme d'un rationnel et d'un irrationnel est irrationnelle.
b) Montrer que $\sqrt{3} \notin \mathbb{Q}$.
c) Montrer que $0{,}336433643364\dots \in \mathbb{Q}$.
d) Pour $a \ge 1$, simplifier $x = \sqrt{a + 2\sqrt{a-1}} + \sqrt{a - 2\sqrt{a-1}}$.`,
        solution: R`a) Soient $r \in \mathbb{Q}$ et $x$ irrationnel. Si $s = r + x$ était rationnel, alors $x = s - r$ le serait : contradiction.
b) Si $\sqrt{3} = \frac{p}{q}$ irréductible, alors $p^2 = 3q^2$, donc $3 \mid p$. Avec $p = 3k$ : $q^2 = 3k^2$, donc $3 \mid q$. Contradiction.
c) La période est $3364$ : $10^4 x - x = 3364$, donc $x = \frac{3364}{9999}$.
d) On pose $t = \sqrt{a-1} \ge 0$. Alors $a \pm 2t = (t \pm 1)^2$, donc $x = (t+1) + \vert t-1 \vert$.
Si $a \ge 2$ : $x = 2\sqrt{a-1}$. Si $1 \le a \le 2$ : $x = 2$.`,
      },
      {
        title: R`Quantificateurs`,
        q: R`Soit $A \subset \mathbb{R}$. Écrire avec des quantificateurs :
a) $a$ n'est pas un majorant de $A$.
b) $A$ n'est pas minorée.
c) $A$ n'a pas de plus petit élément.
d) $A$ est bornée.
e) $a$ est la borne supérieure de $A$.`,
        solution: R`a) $\exists x \in A,\ x > a$.
b) $\forall m \in \mathbb{R},\ \exists x \in A,\ x < m$.
c) $\forall m \in A,\ \exists x \in A,\ x < m$.
d) $\exists M > 0,\ \forall x \in A,\ \vert x \vert \le M$.
e) $(\forall x \in A,\ x \le a)$ et $(\forall \varepsilon > 0,\ \exists x \in A,\ x > a - \varepsilon)$.`,
      },
      {
        title: R`Majorants, bornes, extremums`,
        q: R`Déterminer les majorants, minorants, $\sup$, $\inf$, $\min$ et $\max$ dans $\mathbb{R}$ de :
a) $[-\alpha, \alpha]$, $[-\alpha, \alpha[$, $]-\alpha, \alpha]$, $]-\alpha, \alpha[$ avec $\alpha > 0$.
b) $A = \{x \in \mathbb{R} : x^2 < 2\}$.
c) $A = \{1 - \frac{1}{n} : n \in \mathbb{N}^*\}$.`,
        solution: R`a) Pour les quatre : majorants $[\alpha, +\infty[$, minorants $]-\infty, -\alpha]$, $\sup = \alpha$, $\inf = -\alpha$. Le minimum existe ($-\alpha$) quand la borne gauche est fermée, le maximum ($\alpha$) quand la borne droite est fermée.
b) $A = \,]-\sqrt{2}, \sqrt{2}[$ : majorants $[\sqrt{2}, +\infty[$, minorants $]-\infty, -\sqrt{2}]$, $\sup = \sqrt{2}$, $\inf = -\sqrt{2}$, ni maximum ni minimum.
c) Minorants $]-\infty, 0]$, majorants $[1, +\infty[$, $\inf = \min = 0$, $\sup = 1$, pas de maximum.`,
      },
      {
        title: R`Bornes et réunion`,
        q: R`Soient $A, B$ deux parties non vides et bornées de $\mathbb{R}$.
a) Si $A \subset B$, comparer $\inf A$, $\sup A$, $\inf B$, $\sup B$.
b) Montrer que $\sup(A \cup B) = \max(\sup A, \sup B)$.
c) Montrer que $\inf(A \cup B) = \min(\inf A, \inf B)$.`,
        solution: R`a) $\sup B$ majore $A$, donc $\sup A \le \sup B$. De même $\inf B \le \inf A$. Ainsi $\inf B \le \inf A \le \sup A \le \sup B$.
b) Soit $M = \max(\sup A, \sup B)$. Tout élément de $A \cup B$ est inférieur à $M$, donc $\sup(A \cup B) \le M$. Comme $A$ et $B$ sont incluses dans $A \cup B$, d'après a) $\sup A$ et $\sup B$ sont inférieurs à $\sup(A \cup B)$, d'où l'égalité.
c) Même raisonnement avec les minorants.`,
      },
      {
        title: R`Diamètre d'un ensemble`,
        q: R`Soit $A$ non vide bornée et $B = \{\vert x - y \vert : (x,y) \in A^2\}$. Montrer que $B$ est majorée et que $\sup B = \sup A - \inf A$.`,
        solution: R`Pour $x, y \in A$ : $x - y \le \sup A - \inf A$ et $y - x \le \sup A - \inf A$. Donc $\sup A - \inf A$ majore $B$.
Soit $\varepsilon > 0$. Il existe $x \in A$ avec $x > \sup A - \frac{\varepsilon}{2}$ et $y \in A$ avec $y < \inf A + \frac{\varepsilon}{2}$. Alors $\vert x - y \vert \ge x - y > \sup A - \inf A - \varepsilon$.
La caractérisation de la borne supérieure conclut.`,
      },
      {
        title: R`Caractérisation de sup et inf`,
        q: R`Montrer que :
a) $\sup A = \frac{3}{2}$ et $\inf A = 1$ pour $A = \{\frac{3n+1}{2n+1} : n \in \mathbb{N}\}$.
b) $\sup B = 2$ et $\inf B = 0$ pour $B = \{\frac{1}{n} + \frac{1}{n^2} : n \in \mathbb{N}^*\}$.
c) $\sup C = 1$ et $\inf C = 0$ pour $C = \{e^{-n} : n \in \mathbb{N}\}$.
d) $\sup D = -1$ et $\inf D = -2$ pour $D = \{\frac{1}{n^2} - 2 : n \in \mathbb{N}^*\}$.
Préciser les maximums et minimums.`,
        solution: R`a) $\frac{3n+1}{2n+1} = \frac{3}{2} - \frac{1}{2(2n+1)}$. Donc $1 \le x < \frac{3}{2}$ avec $1$ atteint en $n = 0$. Pour $\varepsilon > 0$, on choisit $n$ tel que $\frac{1}{2(2n+1)} < \varepsilon$. $\min A = 1$, pas de maximum.
b) La suite décroît, de valeur $2$ en $n = 1$ : $\max B = 2$. Tous les termes sont positifs et $\frac{1}{n} + \frac{1}{n^2} \le \frac{2}{n} < \varepsilon$ pour $n > \frac{2}{\varepsilon}$. Donc $\inf B = 0$, pas de minimum.
c) $0 < e^{-n} \le 1$, $\max C = 1$. Pour $n > -\ln\varepsilon$ on a $e^{-n} < \varepsilon$ : $\inf C = 0$, pas de minimum.
d) $\max D = -1$ (pour $n = 1$). Tous les termes dépassent $-2$ et s'en approchent : $\inf D = -2$, pas de minimum.`,
      },
      {
        title: R`Un quotient borné`,
        q: R`Soit $A = \{\frac{2xy}{x^2+y^2} : (x,y) \in \mathbb{R}^* \times \mathbb{R}^*\}$. Montrer que $A$ a des bornes, les calculer et dire si elles sont atteintes.`,
        solution: R`$(\vert x \vert - \vert y \vert)^2 \ge 0$ donne $\vert 2xy \vert \le x^2 + y^2$, donc $A \subset [-1, 1]$.
$x = y$ donne $1$ et $x = -y$ donne $-1$. Ainsi $\sup A = \max A = 1$ et $\inf A = \min A = -1$.`,
      },
      {
        title: R`Inégalités et partie entière`,
        q: R`a) Montrer que $\vert x \vert + \vert y \vert \le \vert x+y \vert + \vert x-y \vert$.
b) Pour $x, y \ge 0$, montrer que $\sqrt{x+y} \le \sqrt{x} + \sqrt{y}$ puis $\vert \sqrt{x} - \sqrt{y} \vert \le \sqrt{\vert x-y \vert}$.
c) Montrer que $x \le y \Rightarrow E(x) \le E(y)$ et que $E(x) + E(y) \le E(x+y) \le E(x) + E(y) + 1$.`,
        solution: R`a) $2x = (x+y) + (x-y)$ donne $2\vert x \vert \le \vert x+y \vert + \vert x-y \vert$. De même pour $y$. On additionne et on divise par $2$.
b) $(\sqrt{x} + \sqrt{y})^2 = x + y + 2\sqrt{xy} \ge x + y$. Pour $x \ge y$ : $\sqrt{x} = \sqrt{(x-y) + y} \le \sqrt{x-y} + \sqrt{y}$.
c) $E(x) \le x \le y$ et $E(y)$ est le plus grand entier inférieur à $y$, donc $E(x) \le E(y)$.
Ensuite $E(x) + E(y) \le x + y < E(x) + E(y) + 2$, d'où l'encadrement de $E(x+y)$.`,
      },
      {
        title: R`Propriétés de la partie entière`,
        q: R`Pour $n \in \mathbb{N}^*$, montrer que :
a) $\forall a \in \mathbb{Z},\ E(x+a) = E(x) + a$.
b) $E\left(\frac{E(nx)}{n}\right) = E(x)$.`,
        solution: R`a) $E(x) \le x < E(x) + 1$ donne $E(x) + a \le x + a < E(x) + a + 1$, et $E(x) + a$ est entier.
b) Soit $k = E(x)$. De $k \le x < k+1$ on tire $nk \le nx < nk + n$, donc $nk \le E(nx) \le nk + n - 1$. Ainsi $k \le \frac{E(nx)}{n} < k+1$.`,
      },
    ],
  },
  {
    id: "analyse-td2",
    title: "TD 2 : Suites numériques",
    exercises: [
      {
        title: R`Valeur absolue, sup et inf`,
        q: R`a) Si $u_n \to l$, montrer que $\vert u_n \vert \to \vert l \vert$.
b) Si $(u_n)$ et $(v_n)$ convergent, montrer que $x_n = \max(u_n, v_n)$ et $y_n = \min(u_n, v_n)$ convergent.`,
        solution: R`a) $\big\vert \vert u_n \vert - \vert l \vert \big\vert \le \vert u_n - l \vert \to 0$.
b) $\max(a,b) = \frac{a+b+\vert a-b \vert}{2}$ et $\min(a,b) = \frac{a+b-\vert a-b \vert}{2}$. Avec a) et les opérations sur les limites, $x_n \to \max(l, l')$ et $y_n \to \min(l, l')$.`,
      },
      {
        title: R`Gendarmes et vrai ou faux`,
        q: R`a) Si $u_n \le v_n \le w_n$ à partir d'un rang et $\lim u_n = \lim w_n = l$, montrer que $v_n \to l$.
b) Si $u_n \le a$, $v_n \le b$ et $u_n + v_n \to a+b$, montrer que $u_n \to a$ et $v_n \to b$.
c) Vrai ou faux : (i) $u_n - v_n \to 0$ entraîne que les deux suites convergent. (ii) $u_n \to 0$ et $(v_n)$ bornée entraînent $u_n v_n \to 0$. (iii) Deux suites divergentes ont une somme divergente.`,
        solution: R`a) Pour $\varepsilon > 0$ et $n$ assez grand : $l - \varepsilon \le u_n \le v_n \le w_n \le l + \varepsilon$.
b) $v_n \le b$ donne $(u_n + v_n) - b \le u_n \le a$. Le membre de gauche tend vers $a$, donc $u_n \to a$. De même pour $v_n$.
c) (i) Faux : $u_n = v_n = n$. (ii) Vrai : $\vert u_n v_n \vert \le M \vert u_n \vert \to 0$. (iii) Faux : $u_n = n$ et $v_n = -n$.`,
      },
      {
        title: R`Bornes et définition de la limite`,
        q: R`a) Les suites $n^2+1$, $e^{-n^2}$, $\cos(n^2+1)$ et $\frac{n^5+1}{n^2+2}$ sont-elles majorées, minorées, bornées ?
b) Calculer $\lim \frac{n^2 + \sin^2 n}{n^2}$.
c) Montrer par la définition que $\frac{1-2\sqrt{n}}{1+\sqrt{n}} \to -2$ et que $\frac{1-2n}{1+\sqrt{n}} \to -\infty$.`,
        solution: R`a) $n^2+1$ : minorée, non majorée. $e^{-n^2}$ : bornée. $\cos(n^2+1)$ : bornée. $\frac{n^5+1}{n^2+2}$ : minorée, non majorée.
b) $1 + \frac{\sin^2 n}{n^2} \to 1$.
c) $\frac{1-2\sqrt{n}}{1+\sqrt{n}} + 2 = \frac{3}{1+\sqrt{n}} < \varepsilon$ dès que $n > \frac{9}{\varepsilon^2}$.
Pour $n \ge 1$, $1 - 2n \le -n$ et $1 + \sqrt{n} \le 2\sqrt{n}$, donc la seconde suite est inférieure à $-\frac{\sqrt{n}}{2}$, elle-même inférieure à $-A$ dès que $n > 4A^2$.`,
      },
      {
        title: R`Suites croissantes et série géométrique`,
        q: R`a) Montrer qu'une suite croissante non majorée tend vers $+\infty$.
b) En déduire la limite de $q^n$ pour $q > 1$.
c) Montrer que $u_n = \sum_{k=0}^{n} q^k$ converge si et seulement si $\vert q \vert < 1$.
d) Montrer que $\sum_{k=0}^{n} \frac{1}{k!}$ converge.`,
        solution: R`a) Pour tout $A$ il existe $n_0$ avec $u_{n_0} > A$ ; par croissance $u_n > A$ pour $n \ge n_0$.
b) Avec $q = 1+h$, $q^n \ge 1 + nh$ : la suite croissante n'est pas majorée, donc $q^n \to +\infty$.
c) Si $\vert q \vert < 1$ : $u_n = \frac{1-q^{n+1}}{1-q} \to \frac{1}{1-q}$. Si $\vert q \vert \ge 1$, $u_{n+1} - u_n = q^{n+1}$ ne tend pas vers $0$ : divergence.
d) Pour $k \ge 1$, $k! \ge 2^{k-1}$, donc la somme est inférieure à $1 + \sum_{k=1}^{n} \frac{1}{2^{k-1}} < 3$. Croissante et majorée, elle converge (vers $e$).`,
      },
      {
        title: R`Monotonie`,
        q: R`Étudier la monotonie de $u_n = n^2 - 2n$, $v_n = n! - n$ et $w_n = 4n - (-1)^n$.`,
        solution: R`$u_{n+1} - u_n = 2n - 1$ : négatif pour $n = 0$, positif ensuite. Croissante à partir du rang $1$.
$v_{n+1} - v_n = n \cdot n! - 1$ : nul pour $n = 1$, positif ensuite. Croissante à partir du rang $1$.
$w_{n+1} - w_n = 4 + 2(-1)^n > 0$ : strictement croissante.`,
      },
      {
        title: R`Moyennes arithmétique et géométrique`,
        q: R`$u_0 > 0$, $v_0 \ge u_0$, $u_{n+1} = \sqrt{u_n v_n}$ et $v_{n+1} = \frac{u_n+v_n}{2}$.
a) Montrer que $u_n \le v_n$.
b) Montrer que les deux suites convergent vers la même limite.`,
        solution: R`a) Vrai pour $n = 0$, puis $\sqrt{ab} \le \frac{a+b}{2}$ pour $a, b > 0$ (les termes restent positifs).
b) $u_{n+1} = \sqrt{u_n v_n} \ge u_n$ et $v_{n+1} \le v_n$. $(u_n)$ croît et est majorée par $v_0$, $(v_n)$ décroît et est minorée par $u_0$ : elles convergent vers $l$ et $l'$. En passant à la limite, $l' = \frac{l+l'}{2}$, donc $l = l'$.`,
      },
      {
        title: R`Quatre limites`,
        q: R`Étudier la convergence de :
a) $u_1 = 1$, $u_{n+1} = \sqrt{6+u_n}$.
b) $u_n = \sum_{k=1}^{n} \frac{1}{\sqrt{n^2+k}}$.
c) $u_0 = 4$ et $u_{n+2} = \frac{7}{6}u_{n+1} - \frac{1}{3}u_n$.
d) $u_n = \sum_{k=1}^{n} \frac{1}{k(k+1)}$.`,
        solution: R`a) Par récurrence $u_n < 3$ et la suite croît. La limite vérifie $l^2 = l + 6$ avec $l > 0$ : $l = 3$.
b) $\frac{n}{\sqrt{n^2+n}} \le u_n \le \frac{n}{\sqrt{n^2+1}}$ : limite $1$.
c) L'équation $6r^2 - 7r + 2 = 0$ a pour racines $\frac{2}{3}$ et $\frac{1}{2}$, donc $u_n = A(\frac{2}{3})^n + B(\frac{1}{2})^n \to 0$, quelle que soit la valeur de $u_1$ (non donnée dans l'énoncé).
d) $\frac{1}{k(k+1)} = \frac{1}{k} - \frac{1}{k+1}$, donc $u_n = 1 - \frac{1}{n+1} \to 1$.`,
      },
    ],
  },
  {
    id: "analyse-td3",
    title: "TD 3 : Fonctions, dérivation et développements limités",
    exercises: [
      {
        title: R`Limites`,
        q: R`Calculer, si elles existent :
a) $\lim_{x \to 0} \frac{\sqrt{1+x^m} - \sqrt{1-x^m}}{x^n}$ avec $m \ge 1$.
b) $\lim_{x \to 0} (1+x)^{1/x}$.
c) $\lim_{x \to +\infty} \frac{E(\ln\sqrt{x})}{\sqrt{x}}$.
d) $\lim_{x \to 0} \frac{\ln(1+x^2)}{\sin^2 x}$.
e) $\lim_{x \to +\infty} \frac{\ln(1+e^{2x})}{x}$.
f) $\lim_{x \to 1} \left(\frac{1}{1-x} - \frac{2}{1-x^2}\right)$.
g) $\lim_{x \to +\infty} \cos(\ln x)$.
h) $\lim_{x \to 0^+} \frac{E(1/x) + x}{E(1/x) - x}$.`,
        solution: R`a) La quantité conjuguée donne $\frac{2x^{m-n}}{\sqrt{1+x^m} + \sqrt{1-x^m}}$, équivalente à $x^{m-n}$. Si $m > n$ : $0$. Si $m = n$ : $1$. Si $m < n$ : pas de limite finie ($+\infty$ si $n - m$ est pair, limites à gauche et à droite opposées sinon).
b) $\exp\left(\frac{\ln(1+x)}{x}\right) \to e$.
c) $0 \le \frac{E(\ln\sqrt{x})}{\sqrt{x}} \le \frac{\ln\sqrt{x}}{\sqrt{x}} \to 0$ pour $x \ge e^2$.
d) Les deux termes sont équivalents à $x^2$ : $1$.
e) $\frac{2x + \ln(1+e^{-2x})}{x} \to 2$.
f) L'expression vaut $-\frac{1}{1+x} \to -\frac{1}{2}$.
g) Pas de limite : $x = e^{2\pi n}$ donne $1$ et $x = e^{(2n+1)\pi}$ donne $-1$.
h) $E(1/x) \to +\infty$ : la limite est $1$.`,
      },
      {
        title: R`Domaines et limites`,
        q: R`Soit $a > 0$, $f_1 = \frac{\vert 2x^2+x-1 \vert}{2x-1}$, $f_2 = \frac{a\cos x - x\cos a}{x-a}$, $f_3 = \frac{1-\cos^2 x}{x^2(x^2+3)}$, $f_4 = \frac{a^x-1}{\sin x}$, $f_5 = \left(1+\frac{1}{x}\right)^{2x}$, $f_6 = x\ln\vert\sin x\vert$, $f_7 = \arccos(\sqrt{x+4}-1)$.
a) Domaines de $f_1, f_2, f_3, f_6, f_7$.
b) Limites de $f_1$ en $\frac{1}{2}$, $f_2$ en $a$, $f_4$ en $0$, $f_5$ en $+\infty$.`,
        solution: R`a) $D_1 = \mathbb{R} \setminus \{\frac{1}{2}\}$, $D_2 = \mathbb{R} \setminus \{a\}$, $D_3 = \mathbb{R}^*$, $D_6 = \mathbb{R} \setminus \pi\mathbb{Z}$, $D_7 = [-4, 0]$ (il faut $0 \le \sqrt{x+4} \le 2$).
b) $2x^2+x-1 = (2x-1)(x+1)$ : $f_1$ tend vers $\frac{3}{2}$ à droite et $-\frac{3}{2}$ à gauche, pas de limite.
$f_2$ est un taux d'accroissement : limite $-a\sin a - \cos a$.
$f_4 = \frac{a^x-1}{x} \cdot \frac{x}{\sin x} \to \ln a$.
$f_5 \to e^2$.`,
      },
      {
        title: R`Continuité et prolongement`,
        q: R`a) Pour quels $a, b$ la fonction égale à $2x^3+ax+b$ si $x \le 0$, à $3e^{x-x^2}-2$ si $0<x<1$ et à $x\ln x + ae^x$ si $x \ge 1$ est-elle continue ?
b) $f(x) = \frac{\sqrt{x^2+x^4}}{x}$ si $x>0$ et $\frac{\sin(ax)}{x^2+2x}$ si $x<0$ : pour quel $a$ est-elle prolongeable en $0$ ?`,
        solution: R`a) En $0$ : $b = 1$. En $1$ : la limite à gauche vaut $1$ et $f(1) = ae$, donc $a = \frac{1}{e}$.
b) À droite $f(x) = \sqrt{1+x^2} \to 1$. À gauche $f(x) \to \frac{a}{2}$. Donc $a = 2$.`,
      },
      {
        title: R`Étude de continuité`,
        q: R`Étudier la continuité et le prolongement de :
a) $\frac{1-\cos x}{x^2}$ b) $x^2\sin\frac{1}{x}$ c) $\frac{\sin(\pi x)}{\vert x-1 \vert}$
d) $e^x$ si $x \ge 0$, $\cos x$ sinon e) $x^2\cos\frac{1}{x}$, $0$ en $0$
f) $x+1$ si $x \le -1$, $\cos^2\frac{\pi x}{2}$ sinon g) $x^2\arctan\frac{1}{x}$, $0$ en $0$.`,
        solution: R`a) Continue sur $\mathbb{R}^*$, prolongeable par $\frac{1}{2}$.
b) Prolongeable par $0$.
c) $\sin(\pi x) = -\sin(\pi(x-1))$ : limite $-\pi$ à droite et $\pi$ à gauche de $1$, non prolongeable.
d) Les deux limites valent $1$ en $0$ : continue.
e) $\vert x^2\cos\frac{1}{x} \vert \le x^2$ : continue.
f) En $-1$ les deux côtés valent $0$ : continue.
g) $\arctan$ est bornée : continue.`,
      },
      {
        title: R`Existence de solutions`,
        q: R`a) Montrer que $x^3-4x^2+1=0$ a trois solutions, dans $]-1,0[$, $]0,1[$ et $]3,4[$.
b) Montrer que $\cos x = x$ a une solution dans $]0, \frac{\pi}{2}[$.
c) Montrer que $e^x = \frac{\alpha - x}{x^2-2x+2}$ a une unique solution pour tout $\alpha$ réel.`,
        solution: R`a) $f(-1) = -4$, $f(0) = 1$, $f(1) = -2$, $f(3) = -8$, $f(4) = 1$. Trois changements de signe, et un polynôme de degré $3$ n'a pas plus de trois racines.
b) $g(x) = \cos x - x$ vaut $1$ en $0$ et $-\frac{\pi}{2}$ en $\frac{\pi}{2}$.
c) L'équation s'écrit $h(x) = \alpha$ avec $h(x) = (x^2-2x+2)e^x + x$. $h'(x) = x^2e^x + 1 > 0$, $h \to -\infty$ puis $+\infty$ : bijection de $\mathbb{R}$ sur $\mathbb{R}$.`,
      },
      {
        title: R`Partie entière et racine`,
        q: R`Étudier la continuité sur $\mathbb{R}$ de $f(x) = E(x) + \sqrt{x - E(x)}$.`,
        solution: R`Sur $[n, n+1[$, $f(x) = n + \sqrt{x-n}$ est continue. À gauche de $n$, $f(x) = n-1 + \sqrt{x-n+1} \to n = f(n)$. Donc $f$ est continue sur $\mathbb{R}$.`,
      },
      {
        title: R`Calculs de dérivées`,
        q: R`a) Dériver $\arcsin\sqrt{x}$, $xe^{-1/x^2}$, $\arccos\frac{1}{x}$ et donner la tangente à la deuxième courbe au point d'abscisse $1$.
b) Dériver $\ln(3+\sin x)$, $\ln\sqrt{1+x^2}$, $\ln\frac{2+\cos x}{2-\cos x}$, $x^{x+1}$, $\sin((e^x)^2)$, $x^{\sin x / x}$.`,
        solution: R`a) $\frac{1}{2\sqrt{x(1-x)}}$ ; $e^{-1/x^2}\left(1+\frac{2}{x^2}\right)$ ; $\frac{1}{\vert x \vert \sqrt{x^2-1}}$.
Tangente : $y = \frac{3x-2}{e}$.
b) $\frac{\cos x}{3+\sin x}$ ; $\frac{x}{1+x^2}$ ; $\frac{-4\sin x}{4-\cos^2 x}$.
$x^{x+1}\left(\ln x + \frac{x+1}{x}\right)$ ; $2e^{2x}\cos(e^{2x})$.
$x^{\sin x/x}\left(\frac{x\cos x - \sin x}{x^2}\ln x + \frac{\sin x}{x^2}\right)$.`,
      },
      {
        title: R`Raccordements`,
        q: R`a) $f(x) = \frac{1}{1+x}$ sur $[0, \frac{1}{2}[$ et $2x+\lambda x^2$ sur $[\frac{1}{2}, 1[$. Pour quel $\lambda$ est-elle continue ? dérivable ?
b) $f(x) = e^{-x}$ si $x \le 0$ et $x^2+rx+1$ si $x>0$. Calculer $f'$, trouver $r$ pour la dérivabilité en $0$. Est-elle $C^1$ ?`,
        solution: R`a) Continuité : $\frac{2}{3} = 1 + \frac{\lambda}{4}$, donc $\lambda = -\frac{4}{3}$. La dérivée à gauche vaut alors $-\frac{4}{9}$ et à droite $2+\lambda = \frac{2}{3}$ : jamais dérivable.
b) $f'(x) = -e^{-x}$ si $x<0$ et $2x+r$ si $x>0$. Il faut $r = -1$. Alors $f'$ tend vers $-1$ des deux côtés : $f$ est $C^1$.`,
      },
      {
        title: R`Étude complète`,
        q: R`$f(x) = \frac{1}{x}\left(\sqrt{1-x^2} - \sqrt{x^2+1}\right)$ et $f(0)=0$ sur $[-1,1]$.
Montrer que $f$ est continue, dérivable sur $]-1,1[$ avec $f'$ continue, chercher les zéros de $f'$, dresser les variations et calculer $f^{-1}(0)$.`,
        solution: R`La quantité conjuguée donne $f(x) = \frac{-2x}{D(x)}$ avec $D(x) = \sqrt{1-x^2}+\sqrt{1+x^2} > 0$, valable aussi en $0$ : $f$ est continue et impaire.
En dérivant puis en simplifiant : $f'(x) = \frac{-2}{D(x)\sqrt{1-x^4}}$, continue sur $]-1,1[$, qui ne s'annule jamais.
$f$ décroît de $f(-1) = \sqrt{2}$ à $f(1) = -\sqrt{2}$. C'est une bijection de $[-1,1]$ sur $[-\sqrt{2}, \sqrt{2}]$ et $f^{-1}(0) = 0$.`,
      },
      {
        title: R`Accroissements finis`,
        q: R`Montrer que :
a) $\left\vert \frac{x}{1+x^2} - \frac{y}{1+y^2} \right\vert \le \vert x-y \vert$.
b) Pour $x>1$ : $\frac{\pi}{4} + \frac{x-1}{x^2+1} \le \arctan x \le \frac{\pi}{4} + \frac{x-1}{2}$.
c) Pour $0 \le a<b<1$ : $\frac{1}{\sqrt{1-a^2}} < \frac{\arcsin b - \arcsin a}{b-a} < \frac{1}{\sqrt{1-b^2}}$.
d) Toute fonction $C^1$ sur un segment est lipschitzienne.
e) $\lim_{x \to 0} \left(\frac{e^x - e^{\sin x}}{x - \sin x}\right)^{1/3} = 1$.`,
        solution: R`a) $g(t) = \frac{t}{1+t^2}$ a une dérivée $\frac{1-t^2}{(1+t^2)^2}$ de valeur absolue au plus $1$.
b) $\arctan x - \frac{\pi}{4} = \frac{x-1}{1+c^2}$ avec $1<c<x$.
c) Le TAF donne $\frac{1}{\sqrt{1-c^2}}$ avec $a<c<b$, fonction croissante de $c$.
d) $f'$ est continue donc bornée par $M$ sur le segment, et le TAF donne $\vert f(x)-f(y) \vert \le M\vert x-y \vert$.
e) Le quotient vaut $e^c$ avec $c$ entre $\sin x$ et $x$, et $c \to 0$.`,
      },
      {
        title: R`Points critiques`,
        q: R`Trouver les points critiques de $f(x) = x^4 - x^3 + 1$ et leur nature.`,
        solution: R`$f'(x) = x^2(4x-3)$. En $0$, $f'$ ne change pas de signe : point d'inflexion à tangente horizontale. En $\frac{3}{4}$ : minimum, $f\left(\frac{3}{4}\right) = \frac{229}{256}$.`,
      },
      {
        title: R`DL du formulaire`,
        q: R`Donner les DL en $0$ de $\frac{1}{1-x}$ (ordre 7), $\frac{1}{1+x}$ (5), $e^x$ (3), $e^{-x}$ (5), $\ln(1+x)$ et $\ln(1-x)$ (3), $\cos x$ (4 puis 7), $\sin x$ (5), $\sqrt{1+x}$ et $\sqrt{1-x}$ (3).`,
        solution: R`$1+x+x^2+\dots+x^7$ ; $1-x+x^2-x^3+x^4-x^5$.
$1+x+\frac{x^2}{2}+\frac{x^3}{6}$ ; $1-x+\frac{x^2}{2}-\frac{x^3}{6}+\frac{x^4}{24}-\frac{x^5}{120}$.
$x-\frac{x^2}{2}+\frac{x^3}{3}$ ; $-x-\frac{x^2}{2}-\frac{x^3}{3}$.
$\cos x = 1-\frac{x^2}{2}+\frac{x^4}{24}$, puis on ajoute $-\frac{x^6}{720}$ à l'ordre 7 ; $\sin x = x-\frac{x^3}{6}+\frac{x^5}{120}$.
$1+\frac{x}{2}-\frac{x^2}{8}+\frac{x^3}{16}$ ; $1-\frac{x}{2}-\frac{x^2}{8}-\frac{x^3}{16}$.
Chaque fois on ajoute un reste $o(x^n)$.`,
      },
      {
        title: R`Opérations sur les DL`,
        q: R`Calculer : DL3 de $e^x - \sin x$ et de $\ln(1+x)\cos x$ ; DL2 de $(x-3)\sqrt{1+x}$ ; DL3 de $\frac{e^x}{1-x}$.`,
        solution: R`$e^x - \sin x = 1+\frac{x^2}{2}+\frac{x^3}{3}+o(x^3)$.
$\ln(1+x)\cos x = x-\frac{x^2}{2}-\frac{x^3}{6}+o(x^3)$.
$(x-3)\sqrt{1+x} = -3-\frac{x}{2}+\frac{7x^2}{8}+o(x^2)$.
$\frac{e^x}{1-x} = 1+2x+\frac{5x^2}{2}+\frac{8x^3}{3}+o(x^3)$, par produit des deux DL ou par division selon les puissances croissantes.`,
      },
      {
        title: R`Composition`,
        q: R`Calculer : DL4 de $\cos(x^2)$ ; DL9 de $e^{x^3}$ ; DL3 de $\ln(\cos x)$ et de $e^{\sin x}$ ; DL5 de $\frac{1}{3-x}$.`,
        solution: R`$\cos(x^2) = 1-\frac{x^4}{2}+o(x^4)$.
$e^{x^3} = 1+x^3+\frac{x^6}{2}+\frac{x^9}{6}+o(x^9)$.
$\ln(\cos x) = -\frac{x^2}{2}+o(x^3)$.
$e^{\sin x} = 1+x+\frac{x^2}{2}+o(x^3)$.
$\frac{1}{3-x} = \frac{1}{3}+\frac{x}{9}+\frac{x^2}{27}+\frac{x^3}{81}+\frac{x^4}{243}+\frac{x^5}{729}+o(x^5)$.`,
      },
      {
        title: R`DL en d'autres points`,
        q: R`Calculer : DL3 en $1$ de $\cos(x-1)$ ; DL3 en $10$ de $\cos x$ ; DL4 en $0$ de $e^{\cos x}$ ; DL3 de $\arctan x$ ; DL2 de $(1+\sin x)^{1/x}$ ; DL2 en $1$ de $\frac{\ln(1+x)}{(x+1)^2}$.`,
        solution: R`Avec $u = x-1$ : $1-\frac{u^2}{2}+o(u^3)$.
Avec $h = x-10$ : $\cos 10 - h\sin 10 - \frac{h^2}{2}\cos 10 + \frac{h^3}{6}\sin 10 + o(h^3)$.
$e^{\cos x} = e\left(1-\frac{x^2}{2}+\frac{x^4}{6}\right)+o(x^4)$.
$\arctan x = x-\frac{x^3}{3}+o(x^3)$.
$(1+\sin x)^{1/x} = e\left(1-\frac{x}{2}+\frac{7x^2}{24}\right)+o(x^2)$.
Avec $u = x-1$ : $\frac{\ln 2}{4} + \left(\frac{1}{8}-\frac{\ln 2}{4}\right)u + \left(\frac{3\ln 2}{16}-\frac{5}{32}\right)u^2 + o(u^2)$.`,
      },
      {
        title: R`Quotients`,
        q: R`Calculer : a) DL3 de $\frac{\sin x}{1-\cos x}$ b) DL4 de $\frac{\sin x}{x}$ c) DL2 de $\frac{x^2}{\sin x}$ d) DL4 de $\frac{1}{\cos x}$ e) développement en $+\infty$ à l'ordre 3 de $\frac{\sqrt{1+x}}{\sqrt{x}}$.`,
        solution: R`a) La fonction tend vers l'infini en $0$ : elle n'a pas de DL. On a le développement $\frac{2}{x}-\frac{x}{6}-\frac{x^3}{360}+o(x^3)$.
b) $1-\frac{x^2}{6}+\frac{x^4}{120}+o(x^4)$.
c) $x + o(x^2)$.
d) $1+\frac{x^2}{2}+\frac{5x^4}{24}+o(x^4)$.
e) Avec $u = \frac{1}{x}$ : $\sqrt{1+u} = 1+\frac{1}{2x}-\frac{1}{8x^2}+\frac{1}{16x^3}+o\left(\frac{1}{x^3}\right)$.`,
      },
      {
        title: R`Tangente et position`,
        q: R`$f(x) = \ln(x^2+2x+1)$. Domaine, DL2 en $0$, tangente en $0$ et position de la courbe.`,
        solution: R`$f(x) = 2\ln\vert x+1 \vert$, définie sur $\mathbb{R}\setminus\{-1\}$. $f(x) = 2x - x^2 + o(x^2)$. Tangente $y = 2x$. La différence $-x^2$ est négative : la courbe est sous la tangente.`,
      },
      {
        title: R`Limites par DL`,
        q: R`Calculer en $0$ : a) $\frac{\ln(1+x)-x}{x^2}$ b) $\frac{\sin x - x}{x^3}$ c) $\frac{1+\ln(1+x)-e^x}{1-\cos x}$.`,
        solution: R`a) $-\frac{1}{2}$.
b) $-\frac{1}{6}$.
c) Numérateur $= -x^2 + o(x^2)$, dénominateur $= \frac{x^2}{2}+o(x^2)$ : limite $-2$.`,
      },
      {
        title: R`Asymptotes`,
        q: R`$h(x) = \sqrt{x^2+x+1}$. Domaine, variations, asymptotes en $\pm\infty$ et position de la courbe.`,
        solution: R`Le discriminant est négatif : $D_h = \mathbb{R}$. $h'(x) = \frac{2x+1}{2h(x)}$ : minimum $\frac{\sqrt{3}}{2}$ en $-\frac{1}{2}$.
En $+\infty$ : $h(x) = x+\frac{1}{2}+\frac{3}{8x}+o\left(\frac{1}{x}\right)$. En $-\infty$ : $h(x) = -x-\frac{1}{2}-\frac{3}{8x}+o\left(\frac{1}{x}\right)$.
Asymptotes $y = x+\frac{1}{2}$ et $y = -x-\frac{1}{2}$. La courbe est au-dessus des deux.`,
      },
    ],
  },
];
