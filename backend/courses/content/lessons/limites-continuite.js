const R = String.raw;

export default {
  animation: "auto",
  body: R`
## Fonctions : le vocabulaire
:def Fonction réelle | Une application $f : D \to \mathbb{R}$ avec $D \subset \mathbb{R}$. $D$ est l'ensemble de définition.
:def Parité et période | $f$ est paire si $f(-x) = f(x)$, impaire si $f(-x) = -f(x)$, sur un domaine symétrique. $f$ est $T$-périodique si $f(x + T) = f(x)$.
:def Fonction bornée | Il existe $M$ tel que $\lvert f(x) \rvert \le M$ pour tout $x \in D$. On note alors $\sup_D f$ et $\inf_D f$ les bornes de $f(D)$.
:ex Étudier la parité de $f(x) = \frac{x}{x^2 + 1}$ et montrer qu'elle est bornée.
= $f(-x) = -f(x)$ : $f$ est impaire.
= $(|x| - 1)^2 \ge 0$ donne $x^2 + 1 \ge 2|x|$.
= Donc $|f(x)| \le \frac{1}{2}$.
:check Une fonction définie sur un intervalle borné est toujours bornée. | false | $f(x) = \frac{1}{x}$ sur $]0, 1]$ ne l'est pas.

## La limite d'une fonction
:def Limite finie en un point | $f(x) \to \ell$ quand $x \to a$ si $\forall \varepsilon > 0,\ \exists \alpha > 0,\ \forall x \in D,\ \lvert x - a \rvert \le \alpha \Rightarrow \lvert f(x) - \ell \rvert \le \varepsilon$.
Les autres cas s'écrivent sur le même modèle : « $x$ proche de $a$ » devient $x > A$ en $+\infty$, et « $f(x)$ proche de $\ell$ » devient $f(x) > M$ pour une limite $+\infty$.
:thm Unicité et limites latérales | La limite, si elle existe, est unique. $f$ a pour limite $\ell$ en $a$ (sans la valeur en $a$) si et seulement si les limites à gauche et à droite valent $\ell$.
:ex La partie entière a-t-elle une limite en $3$ ?
= Sur $[2, 3[$, $E(x) = 2$ : la limite à gauche est $2$.
= Sur $]3, 4[$, $E(x) = 3$ : la limite à droite est $3$.
= Les deux diffèrent, il n'y a pas de limite en $3$.
:check Si $f$ a une limite à droite en $a$, elle a une limite en $a$. | false | Il faut aussi la limite à gauche, égale.

## Suites et limites
:thm Caractérisation séquentielle | $f(x) \to \ell$ en $a$ si et seulement si, pour toute suite $(u_n)$ de $D$ qui tend vers $a$, $f(u_n) \to \ell$.
:ex Montrer que $\sin\left(\frac{1}{x}\right)$ n'a pas de limite en $0$.
= $u_n = \frac{1}{n\pi}$ tend vers $0$ et $f(u_n) = 0$.
= $v_n = \frac{1}{\pi/2 + 2n\pi}$ tend vers $0$ et $f(v_n) = 1$.
= Deux limites différentes : $f$ n'a pas de limite en $0$.
:thm Gendarmes | Si $f \le g \le h$ près de $a$ et $f, h \to \ell$, alors $g \to \ell$.
:ex Calculer $\lim_{x \to 0} x \sin\left(\frac{1}{x}\right)$.
= $\left|x \sin\left(\frac{1}{x}\right)\right| \le |x|$.
= Comme $|x| \to 0$, la limite est $0$.
:check $\lim_{x \to +\infty} \frac{\sin x}{x} = 1$. | false | La limite vaut $0$ en $+\infty$ ; c'est en $0$ qu'elle vaut $1$.

## La continuité
:def Continuité | $f$ est continue en $x_0 \in D$ si $\lim_{x \to x_0} f(x) = f(x_0)$. Elle est continue sur $D$ si elle l'est en tout point.
Les sommes, produits, quotients (dénominateur non nul) et composées de fonctions continues sont continues.
:def Prolongement par continuité | Si $f$ n'est pas définie en $a$ mais a une limite finie $\ell$ en $a$, la fonction qui vaut $\ell$ en $a$ prolonge $f$ par continuité.
:ex Prolonger $f(x) = \frac{x^2 - 4}{x - 2}$ en $2$.
= Pour $x \ne 2$, $f(x) = x + 2$.
= La limite en $2$ est $4$ : on pose $\tilde f(2) = 4$.
:check La fonction partie entière est continue en $0$. | false | Sa limite à gauche vaut $-1$ et $E(0) = 0$.

## Valeurs intermédiaires et bijection
:thm Valeurs intermédiaires | Si $f$ est continue sur $[a, b]$, elle prend toute valeur comprise entre $f(a)$ et $f(b)$. En particulier, si $f(a)f(b) < 0$, l'équation $f(x) = 0$ a au moins une solution dans $]a, b[$.
:thm Bornes atteintes | Une fonction continue sur un segment $[a, b]$ est bornée et atteint ses bornes.
:thm Théorème de la bijection | Si $f$ est continue et strictement monotone sur un intervalle $I$, elle est une bijection de $I$ sur $J = f(I)$, et $f^{-1}$ est continue et de même sens de variation.
:ex Montrer que $x^3 + x - 1 = 0$ a une unique solution dans $]0, 1[$.
= $f(x) = x^3 + x - 1$ est continue et strictement croissante.
= $f(0) = -1 < 0$ et $f(1) = 1 > 0$.
= Il existe une solution, et la stricte monotonie la rend unique.
:tip La dichotomie coupe l'intervalle en deux à chaque étape et garde la moitié où le signe change.
:check Une fonction continue sur $]0, 1[$ est toujours bornée. | false | L'intervalle doit être fermé et borné.

## Continuité uniforme
:def Continuité uniforme | $\forall \varepsilon > 0,\ \exists \alpha > 0,\ \forall x, y \in I,\ \lvert x - y \rvert \le \alpha \Rightarrow \lvert f(x) - f(y) \rvert \le \varepsilon$. Le même $\alpha$ sert partout.
:thm Heine | Une fonction continue sur un segment $[a, b]$ est uniformément continue sur ce segment.
Une fonction lipschitzienne, c'est-à-dire telle que $|f(x) - f(y)| \le k|x - y|$, est uniformément continue.
:ex Montrer que $x \mapsto x^2$ n'est pas uniformément continue sur $\mathbb{R}$.
= Prenons $x_n = n$ et $y_n = n + \frac{1}{n}$ : $|x_n - y_n| \to 0$.
= Mais $y_n^2 - x_n^2 = 2 + \frac{1}{n^2} \ge 2$.
= Aucun $\alpha$ ne convient pour $\varepsilon = 1$.
:check La fonction $x \mapsto x^2$ est uniformément continue sur $[0, 10]$. | true | Théorème de Heine.
`,
  exercises: [
    { title: R`Limites`, q: R`Calculer $\lim_{x \to 0} \frac{\sqrt{1+x} - 1}{x}$ et $\lim_{x \to +\infty} (\sqrt{x^2 + x} - x)$.`, solution: R`$\frac{\sqrt{1+x}-1}{x} = \frac{1}{\sqrt{1+x}+1} \to \frac{1}{2}$.
$\sqrt{x^2+x} - x = \frac{x}{\sqrt{x^2+x}+x} = \frac{1}{\sqrt{1+1/x}+1} \to \frac{1}{2}$.` },
    { title: R`Continuité par morceaux`, q: R`Pour quelle valeur de $a$ la fonction définie par $f(x) = \frac{\sin 3x}{x}$ si $x \ne 0$ et $f(0) = a$ est-elle continue ?`, solution: R`$\frac{\sin 3x}{x} = 3 \cdot \frac{\sin 3x}{3x} \to 3$. Il faut $a = 3$.` },
    { title: R`Point fixe`, q: R`Soit $f : [0,1] \to [0,1]$ continue. Montrer qu'il existe $c \in [0,1]$ tel que $f(c) = c$.`, solution: R`Posons $g(x) = f(x) - x$, continue. $g(0) = f(0) \ge 0$ et $g(1) = f(1) - 1 \le 0$.
Par le théorème des valeurs intermédiaires, $g$ s'annule en un point $c$.` },
    { title: R`Bijection réciproque`, q: R`Montrer que $f(x) = x^2 - 2x$ est une bijection de $[1, +\infty[$ sur un intervalle à préciser, puis donner $f^{-1}$.`, solution: R`$f(x) = (x-1)^2 - 1$ est continue et strictement croissante sur $[1, +\infty[$, avec $f(1) = -1$ et $f \to +\infty$. C'est une bijection sur $[-1, +\infty[$.
$y = (x-1)^2 - 1$ avec $x \ge 1$ donne $f^{-1}(y) = 1 + \sqrt{y+1}$.` },
    { title: R`Uniforme continuité`, q: R`Montrer que $\sqrt{x}$ est uniformément continue sur $[0, +\infty[$.`, solution: R`Pour $x, y \ge 0$ : $|\sqrt{x} - \sqrt{y}| \le \sqrt{|x - y|}$.
Pour $\varepsilon > 0$, on prend $\alpha = \varepsilon^2$, qui ne dépend pas de $x$ ni de $y$.` },
  ],
  quiz: [
    { q: R`$\lim_{x \to 0} \frac{\sin x}{x}$ vaut :`, choices: [R`$1$`, R`$0$`, R`$+\infty$`, R`n'existe pas`], answer: 0, why: R`Limite usuelle.` },
    { q: R`Le théorème des valeurs intermédiaires exige :`, choices: [R`la dérivabilité`, R`la monotonie`, R`la continuité`, R`la parité`], answer: 2, why: R`La continuité sur l'intervalle.` },
    { q: R`Pour avoir une seule solution à $f(x) = 0$, on ajoute :`, choices: [R`$f$ paire`, R`$f$ strictement monotone`, R`$f$ bornée`, R`$f$ périodique`], answer: 1, why: R`Une fonction strictement monotone est injective.` },
    { q: R`L'image d'un segment par une fonction continue est :`, choices: [R`un intervalle ouvert`, R`non bornée`, R`un point`, R`un segment`], answer: 3, why: R`Elle est bornée, atteint ses bornes et prend les valeurs intermédiaires.` },
    { q: R`Le théorème de Heine concerne :`, choices: [R`la dérivée`, R`la continuité uniforme sur un segment`, R`les suites de Cauchy`, R`la bijection`], answer: 1, why: R`Continue sur un segment implique uniformément continue.` },
    { q: R`$f(x) = x\sin\frac{1}{x}$ se prolonge en $0$ par :`, choices: [R`$1$`, R`$-1$`, R`$0$`, R`impossible`], answer: 2, why: R`La limite en $0$ est $0$.` },
    { q: R`Une fonction impaire définie en $0$ vérifie :`, choices: [R`$f(0) = 0$`, R`$f(0) = 1$`, R`$f(0) > 0$`, R`aucune contrainte`], answer: 0, why: R`$f(0) = -f(0)$.` },
    { q: R`Pour montrer qu'une limite n'existe pas, on peut :`, choices: [R`calculer $f(a)$`, R`dériver`, R`tracer un point`, R`trouver deux suites donnant deux limites`], answer: 3, why: R`Caractérisation séquentielle.` },
  ],
};
