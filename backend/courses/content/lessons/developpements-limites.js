const R = String.raw;

export default {
  animation: "auto",
  body: R`
## Négligeable et équivalent
:def Négligeable | $f = o(g)$ en $a$ si $f(x) = \varepsilon(x) g(x)$ avec $\varepsilon(x) \to 0$ quand $x \to a$. Si $g$ ne s'annule pas, cela revient à $\frac{f}{g} \to 0$.
- En $+\infty$ : $x^\alpha = o(x^\beta)$ si $\alpha < \beta$, $(\ln x)^\alpha = o(x^\beta)$ et $x^\alpha = o(e^{\beta x})$ si $\beta > 0$.
- En $0$ : $x^\alpha = o(x^\beta)$ si $\alpha > \beta$.
:def Équivalent | $f \sim g$ en $a$ si $\frac{f}{g} \to 1$.
:table Équivalents usuels en $0$
| Fonction | Équivalent |
| $\sin x$, $\tan x$, $\arctan x$ | $x$ |
| $\ln(1+x)$, $e^x - 1$ | $x$ |
| $1 - \cos x$ | $\frac{x^2}{2}$ |
| $(1+x)^\alpha - 1$ | $\alpha x$ |
:end
:warn On peut multiplier et diviser des équivalents, jamais les additionner.
:check $x^2 = o(x)$ en $0$. | true | $\frac{x^2}{x} = x \to 0$.

## Les formules de Taylor
:thm Taylor-Young | Si $f$ est de classe $C^n$ près de $a$ : $f(x) = \sum_{k=0}^{n} \frac{f^{(k)}(a)}{k!}(x-a)^k + o\big((x-a)^n\big)$.
:thm Taylor-Lagrange | Si $f$ est $n+1$ fois dérivable entre $a$ et $x$, il existe $c$ entre eux tel que le reste vaut $\frac{f^{(n+1)}(c)}{(n+1)!}(x-a)^{n+1}$.
:thm Reste intégral | Si $f$ est $C^{n+1}$, le reste vaut $\int_a^x \frac{(x-t)^n}{n!} f^{(n+1)}(t)\,dt$.
:ex Écrire le développement de $e^x$ à l'ordre $3$ en $0$.
= Toutes les dérivées valent $1$ en $0$.
= $e^x = 1 + x + \frac{x^2}{2} + \frac{x^3}{6} + o(x^3)$.
:check Taylor-Young donne une estimation locale, près de $a$ seulement. | true | Le reste $o((x-a)^n)$ n'a de sens qu'au voisinage de $a$.

## Développement limité
:def DL d'ordre n en a | $f(x) = a_0 + a_1(x-a) + \dots + a_n(x-a)^n + o\big((x-a)^n\big)$. Le polynôme est la partie régulière.
:thm Unicité | Si le DL existe, il est unique. Une fonction paire a en $0$ une partie régulière paire, une fonction impaire une partie impaire.
:thm Continuité et dérivabilité | $f$ a un DL d'ordre $0$ en $a$ si et seulement si elle a une limite finie en $a$. Elle est dérivable en $a$ si et seulement si (étant continue) elle a un DL d'ordre $1$.
:warn À partir de l'ordre $2$, avoir un DL ne signifie pas être deux fois dérivable : $x^3 \sin\frac{1}{x}$ en est l'exemple.
:check Le DL de $\cos$ en $0$ contient des puissances impaires. | false | $\cos$ est paire.

## Les DL usuels en 0
:table À connaître par cœur
| Fonction | Développement |
| $e^x$ | $1 + x + \frac{x^2}{2!} + \dots + \frac{x^n}{n!} + o(x^n)$ |
| $\sin x$ | $x - \frac{x^3}{3!} + \frac{x^5}{5!} - \dots$ |
| $\cos x$ | $1 - \frac{x^2}{2!} + \frac{x^4}{4!} - \dots$ |
| $\sinh x$ | $x + \frac{x^3}{3!} + \frac{x^5}{5!} + \dots$ |
| $\cosh x$ | $1 + \frac{x^2}{2!} + \frac{x^4}{4!} + \dots$ |
| $\frac{1}{1-x}$ | $1 + x + x^2 + \dots + x^n + o(x^n)$ |
| $\ln(1+x)$ | $x - \frac{x^2}{2} + \frac{x^3}{3} - \dots$ |
| $(1+x)^\alpha$ | $1 + \alpha x + \frac{\alpha(\alpha-1)}{2}x^2 + \dots$ |
:end
:ex Donner le DL de $\sqrt{1+x}$ à l'ordre $2$.
= $\alpha = \frac{1}{2}$ et $\frac{\alpha(\alpha-1)}{2} = -\frac{1}{8}$.
= $\sqrt{1+x} = 1 + \frac{x}{2} - \frac{x^2}{8} + o(x^2)$.
:check En $0$, $\ln(1+x) = x + \frac{x^2}{2} + o(x^2)$. | false | Le terme en $x^2$ est $-\frac{x^2}{2}$.

## Opérations sur les DL
:thm Somme et produit | On ajoute les parties régulières. Pour un produit, on multiplie puis on tronque à l'ordre $n$.
:thm Composition | Si $f(0) = 0$, on pose $u = f(x)$ et on remplace dans le DL de $g(u)$, en tronquant à l'ordre $n$.
Pour un quotient, on écrit $\frac{1}{1 - u}$ avec $u \to 0$, après avoir factorisé le terme constant.
Pour un DL en $a \ne 0$, on pose $h = x - a$.
:ex DL à l'ordre $3$ de $\sin(\ln(1+x))$.
= $u = \ln(1+x) = x - \frac{x^2}{2} + \frac{x^3}{3} + o(x^3)$.
= $\sin u = u - \frac{u^3}{6} + o(u^3)$ et $u^3 = x^3 + o(x^3)$.
= $\sin(\ln(1+x)) = x - \frac{x^2}{2} + \frac{x^3}{6} + o(x^3)$.
:ex DL à l'ordre $4$ de $\frac{1}{\cos x}$.
= $\cos x = 1 - u$ avec $u = \frac{x^2}{2} - \frac{x^4}{24} + o(x^4)$.
= $\frac{1}{1-u} = 1 + u + u^2 + o(u^2)$ et $u^2 = \frac{x^4}{4} + o(x^4)$.
= $\frac{1}{\cos x} = 1 + \frac{x^2}{2} + \frac{5x^4}{24} + o(x^4)$.
:tip Avant de composer, vérifie que la fonction intérieure tend bien vers le point du DL extérieur.
:check Pour un produit à l'ordre $n$, il faut garder tous les termes obtenus. | false | On supprime ceux de degré supérieur à $n$.

## Applications
Un DL sert à lever les formes indéterminées, à placer une courbe par rapport à sa tangente et à trouver des asymptotes.
:ex Calculer $\lim_{x \to 0} \frac{\sin x - x}{x^3}$.
= $\sin x - x = -\frac{x^3}{6} + o(x^3)$.
= La limite est $-\frac{1}{6}$.
:ex Position de $e^x$ par rapport à sa tangente en $0$.
= $e^x - (1 + x) = \frac{x^2}{2} + o(x^2)$, positif près de $0$.
= La courbe est au-dessus de la tangente.
:check Si $f(x) = 1 + x - x^3 + o(x^3)$, la courbe traverse sa tangente en $0$. | true | La différence $-x^3$ change de signe.
`,
  exercises: [
    { title: R`Limite`, q: R`Calculer $\lim_{x \to 0} \frac{e^x - \cos x - x}{x^2}$.`, solution: R`$e^x = 1 + x + \frac{x^2}{2} + o(x^2)$ et $\cos x = 1 - \frac{x^2}{2} + o(x^2)$.
Le numérateur vaut $x^2 + o(x^2)$, la limite est $1$.` },
    { title: R`Produit`, q: R`DL à l'ordre $4$ de $\cos x \cdot \sin x$.`, solution: R`$\left(1 - \frac{x^2}{2}\right)\left(x - \frac{x^3}{6}\right) = x - \frac{2x^3}{3} + o(x^4)$.` },
    { title: R`Autre point`, q: R`DL à l'ordre $2$ de $\ln x$ en $a = 2$.`, solution: R`$h = x - 2$ : $\ln(2 + h) = \ln 2 + \ln\left(1 + \frac{h}{2}\right) = \ln 2 + \frac{h}{2} - \frac{h^2}{8} + o(h^2)$.` },
    { title: R`Puissance`, q: R`DL à l'ordre $2$ de $\left(\frac{\ln(1+x)}{x}\right)^2$.`, solution: R`$\frac{\ln(1+x)}{x} = 1 - \frac{x}{2} + \frac{x^2}{3} + o(x^2)$. Au carré : $1 - x + \left(\frac{1}{4} + \frac{2}{3}\right)x^2 = 1 - x + \frac{11}{12}x^2 + o(x^2)$.` },
    { title: R`Asymptote`, q: R`Trouver l'asymptote en $+\infty$ de $f(x) = \sqrt{x^2 + 4x + 1}$.`, solution: R`Pour $x > 0$ : $f(x) = x\sqrt{1 + \frac{4}{x} + \frac{1}{x^2}}$. Avec $u = \frac{4}{x} + \frac{1}{x^2}$ : $f(x) = x\left(1 + \frac{u}{2} - \frac{u^2}{8}\right) = x + 2 - \frac{3}{2x} + o\left(\frac{1}{x}\right)$.
L'asymptote est $y = x + 2$ et la courbe est en dessous.` },
  ],
  quiz: [
    { q: R`En $0$, $1 - \cos x$ est équivalent à :`, choices: [R`$x$`, R`$x^2$`, R`$\frac{x^2}{2}$`, R`$\frac{x}{2}$`], answer: 2, why: R`$\cos x = 1 - \frac{x^2}{2} + o(x^2)$.` },
    { q: R`Le coefficient de $x^3$ dans le DL de $\sin x$ est :`, choices: [R`$-\frac{1}{6}$`, R`$\frac{1}{6}$`, R`$-\frac{1}{3}$`, R`$0$`], answer: 0, why: R`$-\frac{1}{3!}$.` },
    { q: R`Le DL de $\frac{1}{1+x}$ à l'ordre $2$ est :`, choices: [R`$1 + x + x^2$`, R`$1 - x + x^2$`, R`$1 - x - x^2$`, R`$x - x^2$`], answer: 1, why: R`On remplace $x$ par $-x$ dans $\frac{1}{1-x}$.` },
    { q: R`Un DL d'ordre $1$ en $a$ (fonction continue) équivaut à :`, choices: [R`la continuité seule`, R`être de classe $C^2$`, R`être bornée`, R`la dérivabilité en $a$`], answer: 3, why: R`Le coefficient de $(x-a)$ est $f'(a)$.` },
    { q: R`En $+\infty$, on a :`, choices: [R`$x = o(\ln x)$`, R`$e^x = o(x^{10})$`, R`$\ln x = o(x)$`, R`$x^2 = o(x)$`], answer: 2, why: R`Croissances comparées.` },
    { q: R`$\lim_{x \to 0} \frac{\ln(1+x) - x}{x^2}$ vaut :`, choices: [R`$0$`, R`$-\frac{1}{2}$`, R`$\frac{1}{2}$`, R`$-1$`], answer: 1, why: R`Le numérateur vaut $-\frac{x^2}{2} + o(x^2)$.` },
    { q: R`Le DL d'une fonction impaire en $0$ :`, choices: [R`n'a que des puissances impaires`, R`n'a que des puissances paires`, R`est nul`, R`n'existe pas`], answer: 0, why: R`Unicité du DL.` },
    { q: R`Pour le DL en $x = 3$, on pose :`, choices: [R`$h = 3x$`, R`$h = \frac{1}{x}$`, R`$h = x + 3$`, R`$h = x - 3$`], answer: 3, why: R`$h$ doit tendre vers $0$.` },
  ],
};
