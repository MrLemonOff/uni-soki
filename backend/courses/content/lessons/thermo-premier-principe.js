const R = String.raw;

export default {
  animation: "auto",
  body: R`
## Chaleur et capacités thermiques
:def Chaleur | L'énergie échangée à cause d'une différence de température. $Q > 0$ : reçue par le système.
> $Q = m\,c\,\Delta T = n\,C_m\,\Delta T$
$c$ est la capacité thermique massique. Pour l'eau, $c \approx 4180$ J kg⁻¹ K⁻¹.
Lors d'un changement d'état, la température reste constante : $Q = mL$.
:ex Chaleur pour porter $2$ kg d'eau de $20$ à $100$ degrés.
= $Q = 2 \times 4180 \times 80$.
= $Q \approx 6{,}7 \times 10^5$ J.
:check La température augmente pendant l'ébullition d'un corps pur à pression fixe. | false | Elle reste constante.

## Calorimétrie
Dans un calorimètre isolé, la somme des chaleurs échangées est nulle : $\sum Q_i = 0$.
:ex On mélange $200$ g d'eau à $80$ degrés et $300$ g à $20$ degrés.
= $200(T - 80) + 300(T - 20) = 0$.
= $T = 44$ degrés.
:check La température finale d'un mélange est entre les deux températures initiales. | true | Sans changement d'état ni réaction.

## Le premier principe
:thm Premier principe | Pour un système fermé : $\Delta U + \Delta E_c + \Delta E_p = W + Q$, soit $\Delta U = W + Q$ au repos.
$U$ est l'**énergie interne** : une fonction d'état. $W$ et $Q$ dépendent du chemin.
- système isolé : $\Delta U = 0$
- cycle : $\Delta U = 0$, donc $W = -Q$
:check Sur un cycle, la chaleur reçue est toujours nulle. | false | On a $Q = -W$, pas forcément nul.

## Enthalpie et lois de Joule
:def Enthalpie | $H = U + PV$. À pression constante, $Q_p = \Delta H$. À volume constant, $Q_v = \Delta U$.
:thm Lois de Joule | Pour un gaz parfait, $U$ et $H$ ne dépendent que de $T$ : $\Delta U = nC_v\Delta T$ et $\Delta H = nC_p\Delta T$.
:thm Mayer | $C_p - C_v = R$. On note $\gamma = \frac{C_p}{C_v}$.
Gaz monoatomique : $C_v = \frac{3}{2}R$ et $\gamma = \frac{5}{3}$. Diatomique : $C_v = \frac{5}{2}R$ et $\gamma = 1{,}4$.
:check Pour une isotherme d'un gaz parfait, $\Delta U = 0$. | true | $U$ ne dépend que de $T$.

## Les quatre transformations
:table Gaz parfait, transformations réversibles
| Transformation | $W$ | $Q$ |
| isochore | $0$ | $nC_v\Delta T$ |
| isobare | $-nR\Delta T$ | $nC_p\Delta T$ |
| isotherme | $-nRT\ln\frac{V_2}{V_1}$ | $-W$ |
| adiabatique | $nC_v\Delta T$ | $0$ |
:end
:thm Laplace | Adiabatique réversible : $PV^\gamma$, $TV^{\gamma - 1}$ et $P^{1-\gamma}T^\gamma$ sont constants.
:ex Un gaz diatomique à $300$ K est comprimé de façon adiabatique réversible jusqu'à $V/10$.
= $T_2 = 300 \times 10^{0{,}4}$.
= $T_2 \approx 754$ K.
:check Dans une détente adiabatique, le gaz se refroidit. | true | Il puise le travail dans son énergie interne.

## Cycles et machines
Un moteur reçoit $Q_c$ de la source chaude, fournit un travail et rejette $Q_f$. Son rendement :
> $\eta = \frac{\vert W\vert}{Q_c} = 1 - \frac{\vert Q_f\vert}{Q_c}$
Le **cycle de Carnot** (deux isothermes et deux adiabatiques réversibles) a le rendement maximal $\eta = 1 - \frac{T_f}{T_c}$.
:ex Moteur de Carnot entre $500$ K et $300$ K.
= $\eta = 1 - \frac{300}{500}$.
= $\eta = 40$ pour cent.
:tip L'entropie $S$ mesure le sens d'évolution : pour un système isolé elle ne peut qu'augmenter.
:check Un moteur peut avoir un rendement de $100$ pour cent avec une seule source. | false | Le second principe l'interdit.
`,
  exercises: [
    { title: R`Fusion`, q: R`Chaleur pour faire fondre $100$ g de glace à $0$ degré ($L_f = 334$ kJ/kg).`, solution: R`$Q = 0{,}1 \times 334 = 33{,}4$ kJ.` },
    { title: R`Isochore`, q: R`$2$ mol d'un gaz monoatomique passent de $300$ à $400$ K à volume constant. $Q$, $W$, $\Delta U$ ?`, solution: R`$W = 0$ et $Q = \Delta U = 2 \times 1{,}5 \times 8{,}314 \times 100 \approx 2494$ J.` },
    { title: R`Isobare`, q: R`Même gaz, même variation de température, à pression constante.`, solution: R`$Q = 2 \times 2{,}5 \times 8{,}314 \times 100 \approx 4157$ J, $W = -nR\Delta T \approx -1663$ J, $\Delta U \approx 2494$ J.` },
    { title: R`Cycle`, q: R`Un cycle reçoit $500$ J de chaleur et en rejette $300$ J. Travail et rendement ?`, solution: R`$\Delta U = 0$ donne $W = -(500 - 300) = -200$ J. $\eta = 40$ pour cent.` },
    { title: R`Laplace`, q: R`Un gaz avec $\gamma = 1{,}4$ à $1$ bar est détendu adiabatiquement jusqu'à doubler son volume. Pression ?`, solution: R`$P_2 = P_1 \times 2^{-1{,}4} \approx 0{,}38$ bar.` },
  ],
  quiz: [
    { q: R`Le premier principe s'écrit :`, choices: [R`$\Delta U = Q - T$`, R`$\Delta U = W + Q$`, R`$\Delta U = PV$`, R`$\Delta U = 0$ toujours`], answer: 1, why: R`Système fermé au repos.` },
    { q: R`Laquelle est une fonction d'état ?`, choices: [R`$W$`, R`$Q$`, R`$U$`, R`aucune`], answer: 2, why: R`Elle ne dépend que de l'état.` },
    { q: R`La relation de Mayer est :`, choices: [R`$C_p - C_v = R$`, R`$C_p + C_v = R$`, R`$C_p C_v = R$`, R`$C_v - C_p = R$`], answer: 0, why: R`Gaz parfait.` },
    { q: R`À pression constante, $Q$ égale :`, choices: [R`$\Delta U$`, R`$W$`, R`$0$`, R`$\Delta H$`], answer: 3, why: R`Enthalpie.` },
    { q: R`Pour une adiabatique réversible :`, choices: [R`$PV$ constant`, R`$PV^\gamma$ constant`, R`$P$ constante`, R`$T$ constante`], answer: 1, why: R`Laplace.` },
    { q: R`Le rendement de Carnot dépend :`, choices: [R`du gaz`, R`de la masse`, R`des deux températures`, R`de la pression`], answer: 2, why: R`$1 - T_f/T_c$.` },
    { q: R`Pour un gaz diatomique, $\gamma$ vaut :`, choices: [R`$1{,}4$`, R`$1{,}67$`, R`$2$`, R`$1$`], answer: 0, why: R`$7/5$.` },
    { q: R`La capacité thermique de l'eau vaut environ :`, choices: [R`$1$ J/kg/K`, R`$100$ J/kg/K`, R`$41800$ J/kg/K`, R`$4180$ J/kg/K`], answer: 3, why: R`Valeur usuelle.` },
  ],
};
