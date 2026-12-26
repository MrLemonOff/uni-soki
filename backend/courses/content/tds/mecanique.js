const R = String.raw;

const fig = (name) => `/td/${name}.png`;
const ask = (title, q, solution, img) => (img ? { title, q, solution, img: fig(img) } : { title, q, solution });

export default [
  {
    id: "thermodynamique-td",
    title: "Thermodynamique (QCM)",
    exercises: [
      ask(R`Bouteille thermos`, R`Une bouteille thermos bien bouchée contenant des glaçons est un système :
A. fermé  B. isolé  C. ouvert  D. non thermodynamique`, R`Réponse B : ni matière ni chaleur ne sont échangées (idéalement).`),
      ask(R`Volume constant`, R`Une transformation à volume constant est dite :
A. isochore  B. adiabatique  C. de distorsion  D. détente libre`, R`Réponse A : isochore.`),
      ask(R`Aluminium et fer`, R`$10$ g d'aluminium et $10$ g de fer reçoivent $100$ J. L'aluminium monte de $11\,^\circ$C, le fer de $23\,^\circ$C. Qu'en conclure ?
A. le fer est deux fois plus dense  B. les atomes d'aluminium sont plus petits  C. les capacités thermiques sont égales  D. la chaleur massique du fer est plus faible`, R`Réponse D : $c = \frac{Q}{m\Delta T}$ est d'autant plus petite que $\Delta T$ est grand.`),
      ask(R`Détente isotherme`, R`Dans une détente isotherme, le travail reçu par le gaz vaut $-150$ J. Alors :
A. $150$ J de chaleur sont fournis au gaz  B. $150$ J lui sont retirés  C. $300$ J sont fournis  D. aucune chaleur n'est échangée`, R`Réponse A : $\Delta U = 0$, donc $Q = -W = 150$ J.`),
      ask(R`Milieu extérieur`, R`Le système est un réfrigérateur et son contenu. Le milieu extérieur est :
A. l'air de la cuisine  B. les casseroles et la cuisinière  C. l'air à l'intérieur  D. tout l'univers hors du système`, R`Réponse D.`),
      ask(R`Travail isotherme`, R`Deux moles d'un gaz parfait passent de $V$ à $10V$ à $27\,^\circ$C. Travail fourni ?
A. $4{,}5 \times 10^2$ J  B. $10^3$ J  C. $5 \times 10^3$ J  D. $1{,}1 \times 10^4$ J`, R`Réponse D : $W = nRT\ln 10 = 2 \times 8{,}314 \times 300 \times 2{,}303 \approx 1{,}15 \times 10^4$ J.`),
      ask(R`Processus naturels`, R`Les processus naturels sont :
A. irréversibles  B. réversibles  C. les deux  D. ni l'un ni l'autre`, R`Réponse A.`),
      ask(R`Glace qui freine`, R`Un bloc de glace de $50$ kg lancé à $5$ m/s s'arrête après $25$ m par frottement. Masse de glace fondue ?
A. $0{,}86$ g  B. $1{,}86$ g  C. $100$ g  D. $1000$ g`, R`Réponse B : $E_c = 625$ J et $L_f \approx 334$ J/g, soit environ $1{,}87$ g.`),
      ask(R`Travail sur un cycle`, R`Sur le diagramme, donner le travail échangé sur $AB$, $BC$, $CD$ et $DA$.
A. $6000$, $0$, $1000$, $0$  B. $5000$, $0$, $0$, $1000$  C. $0$, $0$, $6000$, $1000$  D. $6000$, $0$, $1000$, $1000$ (en joules)`, R`Réponse A : $AB$ donne $12 \times 10^5 \times 5 \times 10^{-3} = 6000$ J, $CD$ donne $1000$ J en valeur absolue, les isochores ne travaillent pas.`, "thermo-q15"),
      ask(R`Premier principe`, R`Quelle affirmation sur le premier principe est correcte ?
A. il dit que la chaleur se conserve  B. il ne s'applique à aucun cycle  C. il introduit l'entropie  D. il introduit l'énergie interne`, R`Réponse D.`),
      ask(R`Deux cylindres`, R`Deux cylindres contiennent autant de gaz diatomique à $300$ K. Le piston de A est libre, celui de B bloqué. Même chaleur fournie. A monte de $30$ K. B monte de :
A. $30$ K  B. $18$ K  C. $20$ K  D. $42$ K`, R`Réponse D : $C_p \times 30 = C_v \Delta T$, donc $\Delta T = 1{,}4 \times 30 = 42$ K.`),
      ask(R`Énoncé de Clausius`, R`Selon Clausius :
A. la chaleur peut passer du froid au chaud  B. ce passage est impossible sans intervention extérieure  C. il est possible avec un cycle de réfrigération  D. aucune des réponses`, R`Réponse B. Le réfrigérateur le réalise justement grâce à un travail extérieur.`),
      ask(R`Loi de Boyle`, R`Pour un gaz parfait, la loi de Boyle dit :
A. $pV$ constant à $T$ constante  B. $V/T$ constant à $p$ constante  C. $p/T$ constant à $V$ constant  D. $T/p$ constant à $V$ constant`, R`Réponse A.`),
      ask(R`Variable d'état`, R`Laquelle est une fonction d'état ?
A. le travail  B. la chaleur  C. l'énergie interne  D. aucune`, R`Réponse C.`),
      ask(R`Principe zéro`, R`Deux systèmes en équilibre thermique ont la même :
A. masse  B. pression  C. volume  D. température`, R`Réponse D.`),
      ask(R`Cycle rectangulaire`, R`Travail fourni par le gaz sur le cycle $ABCDA$ ?
A. $6P_0V_0$  B. $-2P_0V_0$  C. $2P_0V_0$  D. $4P_0V_0$`, R`Réponse B : l'aire vaut $P_0 \times 2V_0$ et le cycle tourne dans le sens trigonométrique, le gaz reçoit donc du travail.`, "thermo-q23"),
      ask(R`Deux chemins`, R`Sur le chemin $acb$, le système reçoit $60$ J de chaleur et fournit $30$ J. Sur $adb$ il fournit $10$ J. Chaleur reçue ?
A. $100$ J  B. $20$ J  C. $80$ J  D. $40$ J`, R`Réponse D : $\Delta U = 60-30 = 30$ J, puis $Q = 30+10 = 40$ J.`, "thermo-q25"),
      ask(R`Indépendant du chemin`, R`Quelle quantité ne dépend pas du chemin suivi ($W$ reçu) ?
A. $Q$  B. $W$  C. $Q$ mais pas $W$  D. $Q+W$`, R`Réponse D : $Q + W = \Delta U$.`),
      ask(R`Retour au ventilateur`, R`Une heure après l'arrêt, l'énergie cinétique de l'air se transforme en :
A. thermique  B. sonore  C. potentielle  D. électrique`, R`Réponse A.`),
      ask(R`Nombre de moles`, R`Un gaz parfait de $6{,}0$ L à $100\,^\circ$C et $2{,}5$ atm contient :
A. $0{,}0048$ mol  B. $0{,}018$ mol  C. $0{,}49$ mol  D. $1{,}83$ mol`, R`Réponse C : $n = \frac{pV}{RT} = \frac{2{,}5 \times 6}{0{,}082 \times 373} \approx 0{,}49$.`),
      ask(R`Variables d'un gaz parfait`, R`Ce qui fixe les propriétés d'un gaz parfait :
A. la pression  B. la température  C. le volume  D. tout ce qui précède`, R`Réponse D.`),
    ],
  },
  {
    id: "thermodynamique-calculs",
    title: R`Entraînement : calculs de thermodynamique`,
    by: "soki",
    exercises: [
      {
        title: R`Chauffer une bouteille fermée`,
        q: R`$2$ mol de gaz parfait occupent $10$ L à $27\,^\circ$C. On donne $R = 8{,}314$ J/(mol·K).
a) Calculer la pression.
b) On chauffe à $127\,^\circ$C sans changer le volume. Nouvelle pression ?`,
        solution: R`a) $P = \frac{nRT}{V} = \frac{2 \times 8{,}314 \times 300}{0{,}010} \approx 4{,}99 \times 10^5$ Pa.
b) À volume constant, $\frac{P}{T}$ est constant : $P' = P \times \frac{400}{300} \approx 6{,}65 \times 10^5$ Pa.`,
      },
      {
        title: R`Détente isotherme réversible`,
        q: R`$1$ mol de gaz parfait passe de $10$ L à $20$ L à $300$ K.
a) Calculer le travail reçu par le gaz.
b) En déduire $\Delta U$ et $Q$.`,
        solution: R`a) $W = -nRT\ln\frac{V_2}{V_1} = -8{,}314 \times 300 \times \ln 2 \approx -1729$ J.
b) $T$ est constante, donc $\Delta U = 0$ et $Q = -W \approx 1729$ J.`,
      },
      {
        title: R`Chauffage isobare`,
        q: R`$1$ mol de gaz parfait diatomique est chauffée de $300$ K à $400$ K sous pression constante. On donne $C_p = \frac{7}{2}R$ et $C_v = \frac{5}{2}R$.
a) Calculer $Q$.
b) Calculer $W$.
c) Vérifier le premier principe avec $\Delta U = nC_v\Delta T$.`,
        solution: R`a) $Q = nC_p\Delta T = 3{,}5 \times 8{,}314 \times 100 \approx 2910$ J.
b) $W = -P\Delta V = -nR\Delta T \approx -831$ J.
c) $\Delta U = 2{,}5 \times 8{,}314 \times 100 \approx 2079$ J, et $W + Q = 2910 - 831 = 2079$ J.`,
      },
      {
        title: R`Mélange dans un calorimètre`,
        q: R`On plonge $100$ g de cuivre à $100\,^\circ$C dans $200$ g d'eau à $20\,^\circ$C. Le calorimètre est parfait et sa capacité est négligée. $c_{eau} = 4185$ et $c_{Cu} = 385$ J/(kg·K).
a) Écrire le bilan d'énergie.
b) Calculer la température finale.`,
        solution: R`a) $m_1c_{eau}(T_f - 20) + m_2c_{Cu}(T_f - 100) = 0$.
b) $T_f = \frac{0{,}2 \times 4185 \times 20 + 0{,}1 \times 385 \times 100}{0{,}2 \times 4185 + 0{,}1 \times 385} \approx 23{,}5\,^\circ$C.`,
      },
      {
        title: R`Un glaçon dans l'eau`,
        q: R`On met $50$ g de glace à $0\,^\circ$C dans $300$ g d'eau à $40\,^\circ$C. $L_f = 334$ kJ/kg, $c_{eau} = 4185$ J/(kg·K).
a) La glace fond-elle entièrement ?
b) Calculer la température finale.`,
        solution: R`a) Fondre demande $0{,}05 \times 334\,000 = 16\,700$ J. L'eau peut céder $0{,}3 \times 4185 \times 40 = 50\,220$ J avant d'atteindre $0\,^\circ$C : oui.
b) $T_f = \frac{50\,220 - 16\,700}{0{,}35 \times 4185} \approx 22{,}9\,^\circ$C.`,
      },
      {
        title: R`Compression adiabatique`,
        q: R`De l'air ($\gamma = 1{,}4$) à $300$ K est comprimé de façon adiabatique réversible jusqu'au dixième de son volume.
a) Calculer la température finale.
b) Par combien la pression est-elle multipliée ?`,
        solution: R`a) $TV^{\gamma-1}$ est constant : $T_2 = 300 \times 10^{0{,}4} \approx 754$ K.
b) $PV^\gamma$ est constant : la pression est multipliée par $10^{1{,}4} \approx 25$.`,
      },
    ],
  },
];
