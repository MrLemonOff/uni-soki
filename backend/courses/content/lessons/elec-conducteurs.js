const R = String.raw;

export default {
  animation: "auto",
  body: R`
## Conducteur en équilibre
:def Équilibre électrostatique | Les charges mobiles du conducteur ne se déplacent plus.
Conséquences :
- le champ est nul à l'intérieur
- le conducteur entier est au même potentiel
- il n'y a pas de charge à l'intérieur : elle se place en surface
- à la surface, le champ est perpendiculaire à celle-ci
:check Le potentiel est nul à l'intérieur d'un conducteur en équilibre. | false | C'est le champ qui est nul ; le potentiel est constant.

## Théorème de Coulomb et effet de pointe
:thm Coulomb (conducteurs) | Juste à l'extérieur, $\vec{E} = \frac{\sigma}{\varepsilon_0}\, \vec{n}$.
La densité de charge est plus forte là où la courbure est grande : c'est l'**effet de pointe**, principe du paratonnerre.
:ex Deux sphères conductrices de rayons $R_1 > R_2$ reliées par un fil. Comparer les densités.
= Même potentiel : $\frac{kQ_1}{R_1} = \frac{kQ_2}{R_2}$.
= Avec $\sigma = \frac{Q}{4\pi R^2}$ : $\frac{\sigma_1}{\sigma_2} = \frac{R_2}{R_1}$.
= La petite sphère a la plus forte densité.
:check Le champ est plus intense près d'une pointe. | true | La densité y est plus élevée.

## Capacité d'un conducteur
:def Capacité | Pour un conducteur isolé, $Q = CV$. $C$ s'exprime en farads et ne dépend que de la géométrie et du milieu.
:ex Capacité d'une sphère de rayon $R$.
= $V = \frac{Q}{4\pi\varepsilon_0 R}$.
= $C = 4\pi\varepsilon_0 R$.
Pour la Terre, $R \approx 6400$ km, on trouve environ $0{,}7$ mF : le farad est une très grande unité.
:check La capacité d'un conducteur double si on double sa charge. | false | C'est le potentiel qui double.

## Influence et condensateur
Un conducteur chargé placé près d'un autre y sépare les charges : c'est l'**influence**. Elle est totale quand l'un entoure l'autre.
:def Condensateur | Deux conducteurs (armatures) en influence, portant $+Q$ et $-Q$. $Q = C (V_1 - V_2)$.
:thm Condensateur plan | $C = \frac{\varepsilon_0 \varepsilon_r S}{e}$.
:ex Calculer $C$ pour $S = 100$ cm², $e = 1$ mm, dans le vide.
= $C = \frac{8{,}85 \times 10^{-12} \times 10^{-2}}{10^{-3}}$.
= $C = 8{,}85 \times 10^{-11}$ F, soit $88{,}5$ pF.
:check Éloigner les armatures augmente la capacité. | false | $C$ est inversement proportionnelle à l'épaisseur.

## Associations de condensateurs
:table Formules
| Montage | Grandeur commune | Capacité équivalente |
| Parallèle | tension | $C_{eq} = C_1 + C_2$ |
| Série | charge | $\frac{1}{C_{eq}} = \frac{1}{C_1} + \frac{1}{C_2}$ |
:end
:ex $C_1 = 6\ \mu$F et $C_2 = 3\ \mu$F.
= En parallèle : $9\ \mu$F.
= En série : $\frac{6 \times 3}{6 + 3} = 2\ \mu$F.
:warn C'est l'inverse des résistances.
:check En série, la capacité équivalente est plus petite que chacune. | true | On additionne les inverses.

## Énergie emmagasinée
> $W = \frac{1}{2}CU^2 = \frac{Q^2}{2C} = \frac{1}{2}QU$
L'énergie est répartie dans le champ avec la densité $\frac{1}{2}\varepsilon_0 E^2$.
:ex Énergie d'un condensateur de $100\ \mu$F sous $12$ V.
= $W = \frac{1}{2} \times 10^{-4} \times 144 = 7{,}2$ mJ.
:check Doubler la tension quadruple l'énergie. | true | Elle varie comme $U^2$.
`,
  exercises: [
    { title: R`Partage de charge`, q: R`Un condensateur $C_1$ chargé sous $U_0$ est relié à $C_2$ déchargé. Tension finale ?`, solution: R`La charge $C_1 U_0$ se conserve et se répartit sous la même tension : $U = \frac{C_1 U_0}{C_1 + C_2}$.` },
    { title: R`Énergie perdue`, q: R`Dans le cas précédent avec $C_1 = C_2 = C$, quelle fraction de l'énergie est perdue ?`, solution: R`Avant : $\frac{1}{2}CU_0^2$. Après : $2 \times \frac{1}{2}C\left(\frac{U_0}{2}\right)^2 = \frac{1}{4}CU_0^2$. La moitié est dissipée.` },
    { title: R`Association mixte`, q: R`$C_1 = 2\ \mu$F en série avec l'association parallèle de $C_2 = 3\ \mu$F et $C_3 = 1\ \mu$F.`, solution: R`$C_{23} = 4\ \mu$F, puis $C_{eq} = \frac{2 \times 4}{6} = \frac{4}{3}\ \mu$F.` },
    { title: R`Sphérique`, q: R`Capacité d'un condensateur sphérique de rayons $R_1 < R_2$.`, solution: R`$V_1 - V_2 = \int_{R_1}^{R_2} \frac{Q}{4\pi\varepsilon_0 r^2}dr = \frac{Q}{4\pi\varepsilon_0}\left(\frac{1}{R_1} - \frac{1}{R_2}\right)$, donc $C = \frac{4\pi\varepsilon_0 R_1 R_2}{R_2 - R_1}$.` },
    { title: R`Force entre armatures`, q: R`Montrer que l'attraction entre les armatures d'un condensateur plan vaut $\frac{Q^2}{2\varepsilon_0 S}$.`, solution: R`Chaque armature subit le champ créé par l'autre, $\frac{\sigma}{2\varepsilon_0}$. La force vaut $Q \frac{Q}{2\varepsilon_0 S}$.` },
  ],
  quiz: [
    { q: R`Dans un conducteur en équilibre :`, choices: [R`$V = 0$`, R`$E = 0$`, R`$\sigma = 0$`, R`$Q = 0$`], answer: 1, why: R`Les charges ne bougent plus.` },
    { q: R`La capacité d'une sphère est :`, choices: [R`$4\pi\varepsilon_0 R^2$`, R`$\varepsilon_0 / R$`, R`$4\pi\varepsilon_0 R$`, R`$R$`], answer: 2, why: R`$Q/V$.` },
    { q: R`L'unité de capacité est :`, choices: [R`le farad`, R`le volt`, R`le henry`, R`l'ohm`], answer: 0, why: R`F.` },
    { q: R`Deux condensateurs de $4\ \mu$F en série donnent :`, choices: [R`$8\ \mu$F`, R`$4\ \mu$F`, R`$16\ \mu$F`, R`$2\ \mu$F`], answer: 3, why: R`La moitié.` },
    { q: R`L'énergie d'un condensateur est :`, choices: [R`$CU$`, R`$\frac{1}{2}CU^2$`, R`$CU^2$`, R`$\frac{1}{2}QC$`], answer: 1, why: R`Formule.` },
    { q: R`Un diélectrique entre les armatures :`, choices: [R`diminue $C$`, R`annule $C$`, R`augmente $C$`, R`ne change rien`], answer: 2, why: R`Facteur $\varepsilon_r > 1$.` },
    { q: R`Le champ à la surface d'un conducteur est :`, choices: [R`normal à la surface`, R`tangent`, R`nul`, R`aléatoire`], answer: 0, why: R`Sinon les charges glisseraient.` },
    { q: R`En parallèle, les condensateurs ont la même :`, choices: [R`charge`, R`capacité`, R`énergie`, R`tension`], answer: 3, why: R`Mêmes bornes.` },
  ],
};
