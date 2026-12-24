const R = String.raw;

export default {
  animation: "auto",
  body: R`
## Courant et tension
:def Intensité | Le débit de charge : $I = \frac{dq}{dt}$, en ampères.
:def Tension | La différence de potentiel $U_{AB} = V_A - V_B$, en volts.
:def Conventions | En convention récepteur, $U$ et $I$ sont en sens opposés ; en convention générateur, dans le même sens. La puissance est $P = UI$.
:check L'intensité est la même en tout point d'une branche. | true | La charge ne s'accumule pas.

## Loi d'Ohm et associations
:thm Loi d'Ohm | Pour une résistance en convention récepteur : $U = RI$. Puissance dissipée : $P = RI^2$.
:table Associations de résistances
| Montage | Grandeur commune | Résistance équivalente |
| Série | courant | $R_1 + R_2$ |
| Parallèle | tension | $\frac{R_1 R_2}{R_1 + R_2}$ |
:end
:def Diviseurs | Tension en série : $U_1 = U \frac{R_1}{R_1 + R_2}$. Courant en parallèle : $I_1 = I \frac{R_2}{R_1 + R_2}$.
:warn Dans le diviseur de courant, c'est l'**autre** résistance qui est au numérateur.
:check La résistance équivalente en parallèle est plus petite que la plus petite. | true | On ajoute un chemin au courant.

## Générateurs, récepteurs, loi de Pouillet
:def Générateur de Thévenin | Une source $E$ en série avec $r$ : $U = E - rI$.
:def Récepteur | Un moteur ou un électrolyseur : $U = E' + r'I$.
:thm Pouillet | Dans un circuit à une seule maille : $I = \frac{\sum E - \sum E'}{\sum R}$.
:ex $E = 12$ V, $r = 2\ \Omega$, charge $R = 10\ \Omega$.
= $I = \frac{12}{12} = 1$ A.
= $U = 12 - 2 = 10$ V.
:check La tension d'un générateur réel baisse quand le courant augmente. | true | $U = E - rI$.

## Lois de Kirchhoff
:thm Loi des nœuds | La somme des courants entrant dans un nœud égale la somme des courants sortants.
:thm Loi des mailles | La somme algébrique des tensions le long d'une maille est nulle.
Méthode : orienter les courants, écrire les nœuds, puis autant de mailles indépendantes qu'il manque d'équations.
:ex Deux générateurs $E_1 = 10$ V et $E_2 = 4$ V avec $r = 2\ \Omega$ chacun, en parallèle sur $R = 2\ \Omega$. Courant dans $R$ ?
= Mailles : $10 - 2I_1 - 2I = 0$ et $4 - 2I_2 - 2I = 0$.
= Nœud : $I = I_1 + I_2$, avec $I_1 = 5 - I$ et $I_2 = 2 - I$.
= $I = 7 - 2I$, donc $I = \frac{7}{3}$ A.
:check Un courant trouvé négatif signifie que le calcul est faux. | false | Il circule dans le sens contraire à celui choisi.

## Thévenin et Norton
:thm Thévenin | Vu de deux bornes, un circuit linéaire équivaut à une source $E_{th}$ (la tension à vide) en série avec $R_{th}$ (résistance vue quand les sources sont éteintes).
:thm Norton | Il équivaut aussi à une source de courant $I_N = \frac{E_{th}}{R_{th}}$ en parallèle avec $R_{th}$.
Éteindre une source de tension, c'est la remplacer par un fil ; une source de courant, par un circuit ouvert.
:ex Source $12$ V, résistances $R_1 = 6\ \Omega$ en série et $R_2 = 3\ \Omega$ vers la masse, sortie aux bornes de $R_2$.
= $E_{th} = 12 \times \frac{3}{9} = 4$ V.
= $R_{th} = \frac{6 \times 3}{9} = 2\ \Omega$.
:check La résistance de Thévenin se calcule avec les sources allumées. | false | On les éteint.

## Superposition et transformation étoile-triangle
:thm Superposition | Dans un circuit linéaire, chaque courant est la somme des courants dus à chaque source prise seule.
:thm Kennelly | Du triangle vers l'étoile : $R_A = \frac{R_{AB} R_{AC}}{R_{AB} + R_{BC} + R_{CA}}$, et de même pour $B$ et $C$.
:tip Le théorème de Millman donne directement le potentiel d'un nœud : $V = \frac{\sum V_i / R_i}{\sum 1/R_i}$.
:check On peut additionner les puissances dues à chaque source prise séparément. | false | La puissance n'est pas linéaire.
`,
  exercises: [
    { title: R`Résistance équivalente`, q: R`$4\ \Omega$ en série avec deux $12\ \Omega$ en parallèle.`, solution: R`$12 \parallel 12 = 6\ \Omega$, total $10\ \Omega$.` },
    { title: R`Diviseur`, q: R`Sous $9$ V, $R_1 = 1$ k$\Omega$ et $R_2 = 2$ k$\Omega$ en série. Tension sur $R_2$ ?`, solution: R`$U_2 = 9 \times \frac{2}{3} = 6$ V.` },
    { title: R`Puissance maximale`, q: R`Pour quel $R$ un générateur $(E, r)$ fournit-il la puissance maximale à $R$ ?`, solution: R`$P = \frac{E^2 R}{(R + r)^2}$. La dérivée s'annule pour $R = r$, et $P_{max} = \frac{E^2}{4r}$.` },
    { title: R`Millman`, q: R`Un nœud relié à $12$ V par $2\ \Omega$, à $6$ V par $3\ \Omega$ et à la masse par $6\ \Omega$. Potentiel ?`, solution: R`$V = \frac{12/2 + 6/3 + 0}{1/2 + 1/3 + 1/6} = \frac{8}{1} = 8$ V.` },
    { title: R`Thévenin puis charge`, q: R`Avec $E_{th} = 4$ V et $R_{th} = 2\ \Omega$, courant dans une charge de $6\ \Omega$ ?`, solution: R`$I = \frac{4}{2 + 6} = 0{,}5$ A.` },
  ],
  quiz: [
    { q: R`La loi des nœuds traduit la conservation de :`, choices: [R`l'énergie`, R`la charge`, R`la tension`, R`la résistance`], answer: 1, why: R`Aucune accumulation.` },
    { q: R`Deux résistances de $10\ \Omega$ en parallèle :`, choices: [R`$20\ \Omega$`, R`$10\ \Omega$`, R`$5\ \Omega$`, R`$100\ \Omega$`], answer: 2, why: R`La moitié.` },
    { q: R`La puissance dissipée par $R$ est :`, choices: [R`$RI^2$`, R`$RI$`, R`$U/I$`, R`$I/R$`], answer: 0, why: R`$P = UI = RI^2$.` },
    { q: R`Éteindre une source de tension, c'est :`, choices: [R`ouvrir le circuit`, R`doubler $E$`, R`l'inverser`, R`la remplacer par un fil`], answer: 3, why: R`Tension nulle.` },
    { q: R`$I_N$ vaut :`, choices: [R`$E_{th} R_{th}$`, R`$E_{th}/R_{th}$`, R`$R_{th}/E_{th}$`, R`$E_{th}$`], answer: 1, why: R`Équivalence Thévenin-Norton.` },
    { q: R`Pour un récepteur :`, choices: [R`$U = E' - r'I$`, R`$U = 0$`, R`$U = E' + r'I$`, R`$U = r'/I$`], answer: 2, why: R`Convention récepteur.` },
    { q: R`L'intensité s'exprime en :`, choices: [R`ampères`, R`volts`, R`ohms`, R`watts`], answer: 0, why: R`A.` },
    { q: R`$E = 6$ V, résistances totales $3\ \Omega$, une maille : $I$ =`, choices: [R`$18$ A`, R`$0{,}5$ A`, R`$9$ A`, R`$2$ A`], answer: 3, why: R`Pouillet.` },
  ],
};
