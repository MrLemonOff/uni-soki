const R = String.raw;

export default {
  animation: "auto",
  body: R`
## Le nombre dérivé
:def Dérivée en un point | $f$ est dérivable en $a$ si le taux $\frac{f(x) - f(a)}{x - a}$ a une limite finie quand $x \to a$. Cette limite est $f'(a)$.
Géométriquement, $f'(a)$ est la pente de la tangente au point d'abscisse $a$ :
> $y = f(a) + f'(a)(x - a)$
:def Dérivées latérales | On définit de même $f'_d(a)$ et $f'_g(a)$. $f$ est dérivable en $a$ si elles existent et sont égales.
:ex Calculer la dérivée de $x \mapsto x^2$ en $a$ avec la définition.
= $\frac{x^2 - a^2}{x - a} = x + a$.
= La limite quand $x \to a$ est $2a$.
:thm Dérivable donc continue | Si $f$ est dérivable en $a$, elle est continue en $a$.
:warn La réciproque est fausse : $|x|$ est continue en $0$ mais les dérivées latérales valent $1$ et $-1$.
:check Toute fonction continue est dérivable. | false | $x \mapsto |x|$ en $0$.

## Règles de calcul
> $(u + v)' = u' + v' \qquad (uv)' = u'v + uv' \qquad \left(\frac{u}{v}\right)' = \frac{u'v - uv'}{v^2}$
:thm Composée | $(g \circ f)'(x) = f'(x)\, g'(f(x))$.
:thm Réciproque | Si $f$ est bijective, dérivable en $a$ avec $f'(a) \ne 0$, alors $(f^{-1})'(f(a)) = \frac{1}{f'(a)}$.
:table Dérivées usuelles
| $f(x)$ | $f'(x)$ |
| $x^n$ | $n x^{n-1}$ |
| $\sqrt{x}$ | $\frac{1}{2\sqrt{x}}$ |
| $\ln x$ | $\frac{1}{x}$ |
| $e^x$ | $e^x$ |
| $\sin x$ | $\cos x$ |
| $\cos x$ | $-\sin x$ |
| $\arctan x$ | $\frac{1}{1 + x^2}$ |
| $\arcsin x$ | $\frac{1}{\sqrt{1 - x^2}}$ |
:end
:ex Dériver $f(x) = \ln(1 + x^2)$ et $g(x) = e^{x}\sin x$.
= $f'(x) = \frac{2x}{1 + x^2}$.
= $g'(x) = e^x(\sin x + \cos x)$.
:check La dérivée d'un produit est le produit des dérivées. | false | $(uv)' = u'v + uv'$.

## Extremum local
:def Extremum local | $f$ admet un maximum local en $c$ si $f(x) \le f(c)$ pour $x$ assez proche de $c$.
:thm Condition nécessaire | Si $f$ est dérivable en un point $c$ intérieur à l'intervalle et admet un extremum local en $c$, alors $f'(c) = 0$.
:warn $f'(c) = 0$ ne suffit pas : $x^3$ en $0$ n'a ni maximum ni minimum.
:ex Trouver les extremums de $f(x) = x^3 - 3x$.
= $f'(x) = 3(x - 1)(x + 1)$.
= $f'$ change de signe en $-1$ et en $1$.
= Maximum local $f(-1) = 2$, minimum local $f(1) = -2$.
:check Sur $[0, 1]$, la fonction $x$ a son maximum en un point où la dérivée est nulle. | false | Le maximum est au bord de l'intervalle.

## Théorème de Rolle
:thm Rolle | Si $f$ est continue sur $[a, b]$, dérivable sur $]a, b[$ et $f(a) = f(b)$, alors il existe $c \in \; ]a, b[$ tel que $f'(c) = 0$.
La preuve : $f$ atteint un maximum et un minimum. Si les deux sont aux bords, $f$ est constante. Sinon l'un d'eux est à l'intérieur et la dérivée s'y annule.
:ex Soit $P$ un polynôme avec trois racines réelles distinctes. Combien de racines a au moins $P'$ ?
= Entre deux racines consécutives, Rolle donne une racine de $P'$.
= $P'$ a donc au moins deux racines réelles distinctes.
:check Rolle garantit l'unicité du point $c$. | false | Il peut y en avoir plusieurs.

## Accroissements finis
:thm TAF | Si $f$ est continue sur $[a, b]$ et dérivable sur $]a, b[$, il existe $c \in \; ]a, b[$ tel que $f(b) - f(a) = f'(c)(b - a)$.
:thm Inégalité des accroissements finis | Si $\lvert f'(x) \rvert \le M$ sur $]a, b[$, alors $\lvert f(b) - f(a) \rvert \le M \lvert b - a \rvert$.
:ex Montrer que $\frac{x}{1+x} < \ln(1+x) < x$ pour $x > 0$.
= On applique le TAF à $\ln$ sur $[1, 1+x]$ : $\ln(1+x) = \frac{x}{c}$ avec $1 < c < 1 + x$.
= Donc $\frac{x}{1+x} < \frac{x}{c} < x$.
:check Pour tous réels $a$ et $b$, $\lvert \sin b - \sin a \rvert \le \lvert b - a \rvert$. | true | La dérivée de $\sin$ est bornée par $1$.

## Applications
:thm Sens de variation | Sur un intervalle : $f' \ge 0$ équivaut à $f$ croissante, $f' \le 0$ à $f$ décroissante, $f' = 0$ à $f$ constante.
:thm Règle de L'Hôpital | Si $f(a) = g(a) = 0$, $g'$ ne s'annule pas près de $a$ et $\frac{f'(x)}{g'(x)} \to \ell$, alors $\frac{f(x)}{g(x)} \to \ell$.
:ex Calculer $\lim_{x \to 0} \frac{1 - \cos x}{x^2}$.
= C'est une forme $\frac{0}{0}$.
= $\frac{\sin x}{2x} \to \frac{1}{2}$, donc la limite est $\frac{1}{2}$.
:def Classe | $f$ est de classe $C^n$ si elle est $n$ fois dérivable et si sa dérivée $n$-ième est continue.
:check Une fonction de dérivée nulle sur $\mathbb{R}^*$ est constante sur $\mathbb{R}^*$. | false | $\mathbb{R}^*$ n'est pas un intervalle.
`,
  exercises: [
    { title: R`Dérivabilité en un point`, q: R`Soit $f(x) = x^2 \sin\frac{1}{x}$ si $x \ne 0$ et $f(0) = 0$. Est-elle dérivable en $0$ ? de classe $C^1$ ?`, solution: R`$\frac{f(x) - f(0)}{x} = x\sin\frac{1}{x} \to 0$, donc $f'(0) = 0$.
Pour $x \ne 0$, $f'(x) = 2x\sin\frac{1}{x} - \cos\frac{1}{x}$, qui n'a pas de limite en $0$. $f$ est dérivable mais pas $C^1$.` },
    { title: R`Rolle`, q: R`Montrer que l'équation $x^3 + 3x + 1 = 0$ a exactement une solution réelle.`, solution: R`$f(-1) = -3 < 0$ et $f(0) = 1 > 0$ : il y a une solution. S'il y en avait deux, Rolle donnerait $c$ avec $f'(c) = 3c^2 + 3 = 0$, impossible.` },
    { title: R`Encadrement`, q: R`À l'aide du TAF, encadrer $\sqrt{101}$.`, solution: R`$\sqrt{101} - \sqrt{100} = \frac{1}{2\sqrt{c}}$ avec $100 < c < 101$.
Donc $\frac{1}{2\sqrt{121}} < \sqrt{101} - 10 < \frac{1}{20}$, soit $10{,}045 < \sqrt{101} < 10{,}05$.` },
    { title: R`Inégalité`, q: R`Montrer que $e^x \ge 1 + x$ pour tout réel $x$.`, solution: R`$g(x) = e^x - 1 - x$ a pour dérivée $e^x - 1$, négative avant $0$ et positive après. Le minimum est $g(0) = 0$.` },
    { title: R`Raccordement`, q: R`Trouver $a$ et $b$ pour que $f(x) = x^2$ si $x \le 1$ et $f(x) = ax + b$ si $x > 1$ soit dérivable sur $\mathbb{R}$.`, solution: R`Continuité en $1$ : $a + b = 1$. Dérivées latérales : $2 = a$. Donc $a = 2$ et $b = -1$.` },
  ],
  quiz: [
    { q: R`La dérivée de $\arctan x$ est :`, choices: [R`$\frac{1}{\cos^2 x}$`, R`$\frac{1}{1+x^2}$`, R`$\frac{1}{\sqrt{1-x^2}}$`, R`$-\sin x$`], answer: 1, why: R`Formule usuelle.` },
    { q: R`La tangente à $y = x^2$ en $1$ est :`, choices: [R`$y = 2x + 1$`, R`$y = x$`, R`$y = 2x - 1$`, R`$y = 2x$`], answer: 2, why: R`$y = 1 + 2(x - 1)$.` },
    { q: R`Rolle suppose en particulier :`, choices: [R`$f(a) = f(b)$`, R`$f(a) = 0$`, R`$f$ croissante`, R`$f'(a) = 0$`], answer: 0, why: R`Les valeurs aux bornes sont égales.` },
    { q: R`Le TAF donne l'existence de $c$ tel que $f'(c)$ égale :`, choices: [R`$0$`, R`$f(c)$`, R`$f(b) - f(a)$`, R`$\frac{f(b)-f(a)}{b-a}$`], answer: 3, why: R`La pente de la corde.` },
    { q: R`$f'(c) = 0$ entraîne :`, choices: [R`un maximum en $c$`, R`rien de sûr sur un extremum`, R`un minimum en $c$`, R`$f(c) = 0$`], answer: 1, why: R`Pense à $x^3$.` },
    { q: R`$(e^{2x})'$ vaut :`, choices: [R`$e^{2x}$`, R`$2x e^{2x-1}$`, R`$2e^{2x}$`, R`$e^{2}$`], answer: 2, why: R`Dérivée d'une composée.` },
    { q: R`Si $f' > 0$ sur un intervalle, $f$ est :`, choices: [R`strictement croissante`, R`positive`, R`bornée`, R`convexe`], answer: 0, why: R`Conséquence du TAF.` },
    { q: R`$\lim_{x \to 0} \frac{e^x - 1}{x}$ vaut :`, choices: [R`$0$`, R`$e$`, R`$+\infty$`, R`$1$`], answer: 3, why: R`C'est la dérivée de $e^x$ en $0$.` },
  ],
};
