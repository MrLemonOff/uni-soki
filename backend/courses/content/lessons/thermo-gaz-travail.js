const R = String.raw;

export default {
  animation: "auto",
  body: R`
## Systèmes et variables d'état
:def Système | La partie de l'univers qu'on étudie. Le reste est le milieu extérieur.
:table Types de systèmes
| Système | Matière | Énergie |
| ouvert | échangée | échangée |
| fermé | non | échangée |
| isolé | non | non |
:end
L'approche **macroscopique** décrit le système par quelques variables d'état : pression $P$, volume $V$, température $T$, quantité de matière $n$. L'approche **microscopique** (statistique) part des molécules.
:check Une casserole couverte et étanche sur le feu est un système fermé. | true | Elle reçoit de la chaleur sans perdre de matière.

## Équilibre et température
:thm Principe zéro | Si $A$ est en équilibre thermique avec $C$ et $B$ aussi, alors $A$ et $B$ sont en équilibre entre eux.
C'est ce qui permet de définir la température. En kelvins : $T(\mathrm{K}) = t(^\circ\mathrm{C}) + 273{,}15$.
:check Une variation de $10$ degrés Celsius vaut $283$ K. | false | Une variation vaut $10$ K.

## Le gaz parfait
Hypothèses : les molécules sont ponctuelles et n'interagissent pas en dehors des chocs.
> $PV = nRT \qquad R = 8{,}314\ \mathrm{J\,mol^{-1}\,K^{-1}}$
- Boyle-Mariotte : à $T$ fixe, $PV$ = constante
- Gay-Lussac : à $P$ fixe, $V/T$ = constante
- Charles : à $V$ fixe, $P/T$ = constante
:ex Volume d'une mole à $273$ K sous $1{,}013 \times 10^5$ Pa.
= $V = \frac{8{,}314 \times 273}{1{,}013 \times 10^5}$.
= $V \approx 0{,}0224$ m³, soit $22{,}4$ L.
:warn Utilise les unités SI : pascals, mètres cubes, kelvins.
:check À température constante, doubler la pression divise le volume par deux. | true | $PV$ reste constant.

## Les transformations
- **isotherme** : $T$ constante
- **isobare** : $P$ constante
- **isochore** : $V$ constant
- **adiabatique** : pas d'échange de chaleur
- **cyclique** : retour à l'état initial
:def Réversible | Une suite d'états d'équilibre très proches, qu'on peut parcourir dans les deux sens.
:check Une transformation adiabatique se fait à température constante. | false | C'est l'isotherme ; l'adiabatique n'échange pas de chaleur.

## Le travail des forces de pression
> $\delta W = -P_{ext}\,dV \qquad W = -\int P\,dV \ \text{(réversible)}$
Compression : $W > 0$, le système reçoit. Détente : $W < 0$, il fournit.
:table Travail d'un gaz parfait
| Transformation | $W$ |
| isochore | $0$ |
| isobare | $-P(V_2 - V_1)$ |
| isotherme réversible | $-nRT\ln\frac{V_2}{V_1}$ |
:end
:ex $2$ mol à $300$ K se détendent de façon isotherme de $10$ L à $20$ L.
= $W = -2 \times 8{,}314 \times 300 \times \ln 2$.
= $W \approx -3458$ J : le gaz fournit du travail.
:tip Sur un diagramme $(V, P)$, le travail est l'aire sous la courbe ; sur un cycle, l'aire enfermée.
:check Le travail dépend du chemin suivi. | true | Ce n'est pas une fonction d'état.
`,
  exercises: [
    { title: R`Équation d'état`, q: R`Pression de $0{,}5$ mol dans $10$ L à $27$ degrés Celsius.`, solution: R`$P = \frac{0{,}5 \times 8{,}314 \times 300}{0{,}01} \approx 1{,}25 \times 10^5$ Pa.` },
    { title: R`Changement d'état`, q: R`Un gaz passe de ($2$ bar, $3$ L, $300$ K) à $4$ bar et $2$ L. Température finale ?`, solution: R`$\frac{P_1V_1}{T_1} = \frac{P_2V_2}{T_2}$ donne $T_2 = 300 \times \frac{8}{6} = 400$ K.` },
    { title: R`Isobare`, q: R`Sous $10^5$ Pa, un gaz passe de $2$ L à $5$ L. Travail ?`, solution: R`$W = -10^5 \times 3 \times 10^{-3} = -300$ J.` },
    { title: R`Deux chemins`, q: R`De ($P_0$, $V_0$) à ($2P_0$, $2V_0$) : isobare puis isochore, ou isochore puis isobare. Comparer les travaux.`, solution: R`Isobare sous $P_0$ puis isochore : $W = -P_0V_0$. Isochore puis isobare sous $2P_0$ : $W = -2P_0V_0$.` },
    { title: R`Compression isotherme`, q: R`Travail reçu par $1$ mol à $300$ K comprimée au tiers de son volume.`, solution: R`$W = -RT\ln\frac{1}{3} = 8{,}314 \times 300 \times 1{,}0986 \approx 2740$ J.` },
  ],
  quiz: [
    { q: R`Un système isolé échange :`, choices: [R`de la matière`, R`rien`, R`de la chaleur`, R`du travail`], answer: 1, why: R`Définition.` },
    { q: R`$27$ degrés Celsius valent environ :`, choices: [R`$27$ K`, R`$246$ K`, R`$300$ K`, R`$373$ K`], answer: 2, why: R`On ajoute $273$.` },
    { q: R`L'équation du gaz parfait est :`, choices: [R`$PV = nRT$`, R`$P = VT$`, R`$PT = nRV$`, R`$V = nRP$`], answer: 0, why: R`Équation d'état.` },
    { q: R`Dans une isochore, le travail est :`, choices: [R`positif`, R`négatif`, R`égal à $Q$`, R`nul`], answer: 3, why: R`$dV = 0$.` },
    { q: R`Lors d'une compression, $W$ est :`, choices: [R`négatif`, R`positif`, R`nul`, R`indéfini`], answer: 1, why: R`Le système reçoit.` },
    { q: R`Isotherme signifie :`, choices: [R`sans chaleur`, R`$P$ constante`, R`$T$ constante`, R`$V$ constant`], answer: 2, why: R`Même température.` },
    { q: R`$1$ bar vaut :`, choices: [R`$10^5$ Pa`, R`$10^3$ Pa`, R`$1$ Pa`, R`$10^6$ Pa`], answer: 0, why: R`Conversion.` },
    { q: R`Le principe zéro permet de définir :`, choices: [R`l'entropie`, R`la pression`, R`l'énergie`, R`la température`], answer: 3, why: R`Équilibre thermique.` },
  ],
};
