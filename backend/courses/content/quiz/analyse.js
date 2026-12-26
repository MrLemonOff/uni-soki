const R = String.raw;

export default {
  "suites-numeriques": R`
$u_n = 3 + \frac{(-1)^n}{n+1}$ converge vers : ~ $3$ ~ $4$ ~ $0$ ~ elle diverge ~ Le deuxième terme tend vers $0$.
$\lim (\sqrt{n+1} - \sqrt{n})$ vaut : ~ $0$ ~ $1$ ~ $+\infty$ ~ $\frac12$ ~ C'est $\frac{1}{\sqrt{n+1}+\sqrt n}$, qui tend vers $0$.
Si $u_n \to 2$, alors à partir d'un certain rang : ~ $u_n > 1$ ~ $u_n = 2$ ~ $u_n \ge 2$ ~ $u_n > 3$ ~ Avec $\varepsilon = \frac12$, $u_n$ est entre $1{,}5$ et $2{,}5$.
Une suite bornée : ~ peut diverger ~ converge toujours ~ est monotone ~ tend vers $0$ ~ $(-1)^n$ est bornée et diverge.
Si $u_n < v_n$ pour tout $n$ et si les deux convergent, alors : ~ $\lim u_n \le \lim v_n$ ~ $\lim u_n < \lim v_n$ ~ $\lim u_n = \lim v_n$ ~ on ne peut rien dire ~ L'inégalité stricte devient large : $0 < \frac1n$ mais les limites sont égales.
$\lim \frac{\sin n}{n}$ vaut : ~ $0$ ~ $1$ ~ elle n'existe pas ~ $+\infty$ ~ $-\frac1n \le \frac{\sin n}{n} \le \frac1n$ : théorème des gendarmes.
$\lim \frac{2^n + 3^n}{3^n}$ vaut : ~ $1$ ~ $2$ ~ $+\infty$ ~ $\frac53$ ~ $\left(\frac23\right)^n \to 0$.
Une suite croissante non majorée : ~ tend vers $+\infty$ ~ converge ~ est bornée ~ oscille ~ C'est la deuxième partie du théorème de la convergence monotone.
La négation de « $(u_n)$ est majorée » est : ~ $\forall M,\ \exists n,\ u_n > M$ ~ $\exists M,\ \forall n,\ u_n > M$ ~ $\forall M,\ \forall n,\ u_n > M$ ~ $\exists n,\ \forall M,\ u_n > M$ ~ On échange $\forall$ et $\exists$, puis on nie l'inégalité.
$\lim \frac{n^2 + 1}{n + 5}$ vaut : ~ $+\infty$ ~ $0$ ~ $1$ ~ $\frac15$ ~ Le plus grand degré est au numérateur.
Le produit d'une suite bornée et d'une suite qui tend vers $0$ : ~ tend vers $0$ ~ diverge ~ tend vers $1$ ~ on ne peut pas savoir ~ $|u_n v_n| \le M|v_n| \to 0$.
$u_n = 1 - \frac1n$ et $v_n = 1 + \frac1n$ sont : ~ adjacentes ~ toutes les deux croissantes ~ divergentes ~ de limites différentes ~ $u$ croît, $v$ décroît et $v_n - u_n = \frac2n \to 0$.
`,
  "suites-recurrentes-cauchy": R`
De $(-1)^n$, on peut extraire une suite qui converge vers : ~ $1$ ~ $0$ ~ $2$ ~ aucune limite ~ Les termes pairs valent tous $1$.
Si $u_{2n} \to 1$ et $u_{2n+1} \to 3$, alors $(u_n)$ : ~ diverge ~ converge vers $2$ ~ converge vers $1$ ~ tend vers $+\infty$ ~ Une suite convergente n'a qu'une seule limite pour ses suites extraites.
$1 + 2 + 4 + \dots + 2^n$ vaut : ~ $2^{n+1} - 1$ ~ $2^n - 1$ ~ $2^{n+1}$ ~ $n2^n$ ~ $\frac{1 - 2^{n+1}}{1 - 2}$.
Une suite arithmétique de raison $r \ne 0$ : ~ diverge ~ converge vers $r$ ~ converge vers $0$ ~ est bornée ~ $u_0 + nr$ tend vers $\pm\infty$.
Pour étudier $u_{n+1} = \frac12 u_n + 3$, on pose : ~ $v_n = u_n - 6$ ~ $v_n = u_n - 3$ ~ $v_n = u_n + 6$ ~ $v_n = 2u_n$ ~ Le point fixe vérifie $\ell = \frac{\ell}{2} + 3$, donc $\ell = 6$.
Avec $u_{n+1} = \frac12 u_n + 3$, la suite : ~ converge vers $6$ ~ converge vers $3$ ~ diverge ~ converge vers $0$ ~ $u_n - 6 = (u_0 - 6)\left(\frac12\right)^n \to 0$.
$\lim \frac{n}{2^n}$ vaut : ~ $0$ ~ $1$ ~ $\frac12$ ~ $+\infty$ ~ Le rapport de deux termes tend vers $\frac12 < 1$ : critère de d'Alembert.
Si $\frac{u_{n+1}}{u_n} \to 1$ avec $u_n > 0$ : ~ on ne peut pas conclure ~ $u_n \to 1$ ~ $u_n \to 0$ ~ $u_n \to +\infty$ ~ $n$ et $\frac1n$ ont tous les deux ce rapport limite.
$u_{n+1} - u_n \to 0$ entraîne : ~ rien de sûr sur la convergence ~ la convergence ~ que la suite est de Cauchy ~ que $u_n \to 0$ ~ $\ln n$ vérifie cela et tend vers $+\infty$.
Pour $u_{n+1} = \sqrt{2 + u_n}$ et $u_0 = 0$, la limite est : ~ $2$ ~ $-1$ ~ $\sqrt2$ ~ $4$ ~ $\ell^2 = 2 + \ell$ donne $2$ ou $-1$, et les termes sont positifs.
Une suite géométrique de raison $-1$ et $u_0 \ne 0$ : ~ diverge et reste bornée ~ converge vers $0$ ~ tend vers $+\infty$ ~ est constante ~ Elle prend tour à tour $u_0$ et $-u_0$.
$\sum_{k=1}^{n} k$ vaut : ~ $\frac{n(n+1)}{2}$ ~ $\frac{n^2}{2}$ ~ $n(n+1)$ ~ $\frac{n(n-1)}{2}$ ~ Somme arithmétique : nombre de termes fois la moyenne des extrêmes.
`,
  "limites-continuite": R`
$\lim_{x \to 2} \frac{x^2 - 4}{x - 2}$ vaut : ~ $4$ ~ $0$ ~ $2$ ~ elle n'existe pas ~ On simplifie : $x + 2 \to 4$.
$\lim_{x \to 0} \frac{\sin 3x}{x}$ vaut : ~ $3$ ~ $1$ ~ $\frac13$ ~ $0$ ~ $3 \times \frac{\sin 3x}{3x}$.
$\lim_{x \to 0^+} \frac{|x|}{x}$ vaut : ~ $1$ ~ $-1$ ~ $0$ ~ $+\infty$ ~ Pour $x > 0$, $|x| = x$.
$f(x) = \frac{|x|}{x}$ en $0$ : ~ n'a pas de limite ~ a pour limite $0$ ~ a pour limite $1$ ~ est continue ~ Les limites à gauche et à droite sont $-1$ et $1$.
$\lim_{x \to +\infty} \frac{\ln x}{x}$ vaut : ~ $0$ ~ $1$ ~ $+\infty$ ~ $e$ ~ La puissance l'emporte sur le logarithme.
$\lim_{x \to 0^+} x \ln x$ vaut : ~ $0$ ~ $-\infty$ ~ $1$ ~ $-1$ ~ Croissance comparée.
L'équation $x^3 + x - 1 = 0$ a dans $\mathbb{R}$ : ~ une seule solution ~ aucune solution ~ deux solutions ~ trois solutions ~ La fonction est continue, strictement croissante, de $-\infty$ à $+\infty$.
$\sin$ n'a pas de limite en $+\infty$ car : ~ deux suites donnent des limites différentes ~ elle n'est pas bornée ~ elle n'est pas continue ~ elle est impaire ~ Avec $n\pi$ on trouve $0$, avec $\frac{\pi}{2} + 2n\pi$ on trouve $1$.
Pour que $f(x) = \frac{e^x - 1}{x}$ soit continue en $0$, on pose $f(0) =$ ~ $1$ ~ $0$ ~ $e$ ~ $-1$ ~ C'est la limite de $f$ en $0$.
$x \mapsto x^2$ est uniformément continue sur : ~ $[0, 5]$ ~ $\mathbb{R}$ ~ $[0, +\infty[$ ~ aucun intervalle ~ Théorème de Heine sur un segment ; sur $\mathbb{R}$ la pente n'est pas bornée.
La composée de deux fonctions continues est : ~ continue ~ discontinue ~ dérivable ~ croissante ~ Règle du cours.
$f(x) = \cos x + x^2$ est : ~ paire ~ impaire ~ périodique ~ ni paire ni impaire ~ $f(-x) = \cos x + x^2 = f(x)$.
`,
  derivabilite: R`
La dérivée de $\ln(x^2 + 1)$ est : ~ $\frac{2x}{x^2+1}$ ~ $\frac{1}{x^2+1}$ ~ $2x$ ~ $\frac{x}{x^2+1}$ ~ $(\ln u)' = \frac{u'}{u}$.
La dérivée de $x e^x$ est : ~ $(1 + x)e^x$ ~ $e^x$ ~ $x e^x$ ~ $x^2 e^x$ ~ $u'v + uv' = e^x + xe^x$.
La dérivée de $\frac{1}{x}$ est : ~ $-\frac{1}{x^2}$ ~ $\frac{1}{x^2}$ ~ $\ln x$ ~ $-\frac1x$ ~ $(x^{-1})' = -x^{-2}$.
La dérivée de $\sin(x^2)$ est : ~ $2x\cos(x^2)$ ~ $\cos(x^2)$ ~ $2x\sin(x^2)$ ~ $-2x\cos(x^2)$ ~ Dérivée de la composée.
$|x|$ en $0$ est : ~ continue et non dérivable ~ dérivable ~ non continue ~ de classe $C^1$ ~ Les dérivées latérales sont $-1$ et $1$.
Si $f' = 0$ sur un intervalle, $f$ est : ~ constante ~ nulle ~ croissante ~ linéaire ~ Conséquence des accroissements finis.
$|\sin a - \sin b|$ est toujours : ~ $\le |a - b|$ ~ $\ge |a - b|$ ~ $\le 1$ ~ égal à $|a - b|$ ~ $|\cos| \le 1$ : inégalité des accroissements finis.
Pour $f(x) = x^2$ sur $[0, 2]$, le $c$ du TAF est : ~ $1$ ~ $0{,}5$ ~ $2$ ~ $\sqrt2$ ~ $\frac{4 - 0}{2} = 2 = 2c$.
$\lim_{x \to 0} \frac{1 - \cos x}{x^2}$ vaut : ~ $\frac12$ ~ $0$ ~ $1$ ~ $2$ ~ L'Hôpital deux fois : $\frac{\sin x}{2x} \to \frac12$.
La dérivée de $f^{-1}$ au point $f(a)$ est : ~ $\frac{1}{f'(a)}$ ~ $f'(a)$ ~ $-f'(a)$ ~ $\frac{1}{f(a)}$ ~ Valable si $f'(a) \ne 0$.
$x^3 - 3x$ a un maximum local en : ~ $-1$ ~ $1$ ~ $0$ ~ $3$ ~ $f' = 3(x^2 - 1)$ passe de $+$ à $-$ en $-1$.
La dérivée de $\arcsin x$ est : ~ $\frac{1}{\sqrt{1 - x^2}}$ ~ $\frac{1}{1 + x^2}$ ~ $-\frac{1}{\sqrt{1-x^2}}$ ~ $\cos x$ ~ Formule à connaître, sur $]-1, 1[$.
`,
  "developpements-limites": R`
Le DL de $e^x$ à l'ordre $2$ en $0$ est : ~ $1 + x + \frac{x^2}{2} + o(x^2)$ ~ $1 + x + x^2 + o(x^2)$ ~ $x + \frac{x^2}{2} + o(x^2)$ ~ $1 - x + \frac{x^2}{2} + o(x^2)$ ~ $\sum \frac{x^k}{k!}$.
Le DL de $\ln(1+x)$ à l'ordre $2$ en $0$ est : ~ $x - \frac{x^2}{2} + o(x^2)$ ~ $x + \frac{x^2}{2} + o(x^2)$ ~ $1 + x + o(x^2)$ ~ $x - x^2 + o(x^2)$ ~ Les signes alternent.
Le DL de $\sqrt{1 + x}$ à l'ordre $1$ est : ~ $1 + \frac{x}{2} + o(x)$ ~ $1 + x + o(x)$ ~ $\frac{x}{2} + o(x)$ ~ $1 - \frac{x}{2} + o(x)$ ~ $(1+x)^\alpha = 1 + \alpha x + o(x)$.
En $0$, $\ln(1 + x)$ est équivalent à : ~ $x$ ~ $1$ ~ $x^2$ ~ $1 + x$ ~ Premier terme non nul du DL.
$\lim_{x \to 0} \frac{\sin x - x}{x^3}$ vaut : ~ $-\frac16$ ~ $\frac16$ ~ $0$ ~ $-\frac13$ ~ $\sin x = x - \frac{x^3}{6} + o(x^3)$.
Le DL de $\cos x$ à l'ordre $4$ se termine par : ~ $+\frac{x^4}{24}$ ~ $-\frac{x^4}{24}$ ~ $+\frac{x^4}{4}$ ~ $+\frac{x^4}{12}$ ~ $1 - \frac{x^2}{2} + \frac{x^4}{4!}$.
$o(x^2) + o(x^3)$ en $0$ est : ~ $o(x^2)$ ~ $o(x^3)$ ~ $o(x^5)$ ~ $o(x)$ seulement ~ Le terme le moins précis l'emporte.
$x^2 \cdot o(x)$ en $0$ est : ~ $o(x^3)$ ~ $o(x^2)$ seulement ~ $o(x)$ seulement ~ $o(1)$ seulement ~ On multiplie les puissances.
$x + x^2 \sim x$ en $0$, mais $(x + x^2) - x$ est équivalent à : ~ $x^2$ ~ $0$ ~ $x$ ~ $1$ ~ On ne soustrait pas des équivalents.
Le DL de $\frac{1}{1 - x}$ à l'ordre $3$ est : ~ $1 + x + x^2 + x^3 + o(x^3)$ ~ $1 - x + x^2 - x^3 + o(x^3)$ ~ $1 + x + \frac{x^2}{2} + \frac{x^3}{6} + o(x^3)$ ~ $x + x^2 + x^3 + o(x^3)$ ~ Somme géométrique.
Le DL de $e^{-x^2}$ à l'ordre $2$ est : ~ $1 - x^2 + o(x^2)$ ~ $1 + x^2 + o(x^2)$ ~ $1 - x + o(x^2)$ ~ $1 - \frac{x^2}{2} + o(x^2)$ ~ On remplace $u$ par $-x^2$ dans $1 + u + o(u)$.
Si $f(x) = 2 + 3x - x^2 + o(x^2)$ en $0$, la courbe est, près de $0$ : ~ sous sa tangente ~ au-dessus de sa tangente ~ confondue avec elle ~ parallèle à l'axe ~ $f(x) - (2 + 3x) \approx -x^2 < 0$.
`,
};
