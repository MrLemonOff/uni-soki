const R = String.raw;

const fig = (name) => `/td/${name}.png`;
const ask = (title, q, solution, img) => (img ? { title, q, solution, img: fig(img) } : { title, q, solution });

export default [
  {
    id: "mecanique-td2",
    title: "Mécanique, TD 2 : forces, travail, énergie (QCM)",
    exercises: [
      ask(R`Deux forces`, R`$\vec{F}_1 = 2\vec{i}+6\vec{j}$ et $\vec{F}_2 = \vec{i}-2\vec{j}$ agissent sur un objet de $2$ kg. Accélération ?
A. $2$ m/s²  B. $2{,}5$ m/s²  C. $3$ m/s²  D. $3{,}5$ m/s²`, R`Réponse B : $\vec{F} = 3\vec{i}+4\vec{j}$, de norme $5$ N, donc $a = \frac{5}{2} = 2{,}5$ m/s².`),
      ask(R`Frottement`, R`Un bloc de $0{,}60$ kg soumis à $12$ N accélère à $4{,}0$ m/s². Frottement ?
A. $2{,}4$ N  B. $9{,}6$ N  C. $14$ N  D. $16$ N`, R`Réponse B : $f = 12 - 0{,}60 \times 4{,}0 = 9{,}6$ N.`),
      ask(R`Directions`, R`Une force $F$ agit sur un objet de vitesse $v$ et d'accélération $a$. Qu'est-ce qui a forcément la même direction ?
A. $a$ et $v$  B. $a$ et $F$  C. $v$ et $F$  D. les trois`, R`Réponse B : $\vec{F} = m\vec{a}$. La vitesse peut avoir une autre direction.`),
      ask(R`Force normale`, R`Un bloc de poids $W$ est tiré à vitesse constante par une force inclinée vers le haut. La normale est :
A. supérieure à $W$  B. entre $0$ et $W$  C. égale à $W$  D. nulle`, R`Réponse B : $N = W - F\sin\theta$.`),
      ask(R`Accélération nulle`, R`Dans quel mouvement l'accélération est-elle toujours nulle ?
A. tout mouvement rectiligne  B. harmonique simple  C. à vitesse de norme constante  D. objet isolé à quantité de mouvement constante`, R`Réponse D. Un mouvement circulaire uniforme a une norme de vitesse constante mais une accélération.`),
      ask(R`De la vitesse à la force`, R`La vitesse varie comme $t^2$. Quel graphique représente la force résultante ?`, R`Réponse A : $a = \frac{dv}{dt}$ est proportionnelle à $t$, la force croît linéairement.`, "meca-q6"),
      ask(R`Balle frappée`, R`Une balle horizontale repart verticalement, moins vite. Quelle direction a la force moyenne du bâton ?`, R`Réponse B : la force suit $\vec{v_f}-\vec{v_i}$, vers l'arrière et un peu vers le haut.`, "meca-q7"),
      ask(R`Projectile`, R`Sans frottement, quelle est la direction de la force au point $P$ de la trajectoire ?`, R`Réponse D : seul le poids agit, vers le bas.`, "meca-q8"),
      ask(R`Trois blocs`, R`Des blocs $3m$, $2m$, $m$ sont tirés par la corde $C$, avec le même coefficient de frottement. Quelle corde doit être la plus solide ?
A. A  B. B  C. C  D. toutes pareilles`, R`Réponse C : elle entraîne la masse totale, sa tension est la plus grande.`, "meca-q9"),
      ask(R`Frottement et sens`, R`Une boîte de $10$ kg glisse vers la droite, poussée par $10$ N à droite, avec $20$ N de frottement. Elle a :
A. une accélération vers la gauche  B. vers la droite  C. une vitesse constante`, R`Réponse A : la résultante vaut $10$ N vers la gauche, elle ralentit.`),
      ask(R`Action et réaction`, R`La remorque est 4 fois plus lourde que le tracteur qui accélère. La force de la remorque sur le tracteur est :
A. 4 fois celle du tracteur  B. 2 fois  C. égale  D. le quart`, R`Réponse C : troisième loi de Newton.`),
      ask(R`Trois chariots`, R`D'après les positions à chaque seconde : quel chariot a la plus grande vitesse moyenne ? Comment se comparent les forces ?`, R`Les trois parcourent la même distance en $8$ s : vitesses moyennes égales.
$A$ ralentit, $B$ est uniforme, $C$ accélère : $F_A = F_C > F_B = 0$.`, "meca-q12"),
      ask(R`Parachutiste`, R`La force vers le haut à la vitesse limite, avant et après l'ouverture du parachute, est :
A. dans le rapport des vitesses  B. dépendante de la taille  C. plus grande avant  D. la même`, R`Réponse D : à vitesse constante elle équilibre le poids dans les deux cas.`),
      ask(R`Pièce sur un plateau`, R`Une pièce tourne avec un plateau à vitesse constante. Direction du frottement ?`, R`Réponse C : il fournit la force centripète, dirigée vers le centre.`, "meca-q14"),
      ask(R`Bas de la colline`, R`Une voiture passe à vitesse constante au point le plus bas. Directions de la vitesse et de l'accélération ?`, R`Réponse B : vitesse tangente (horizontale), accélération vers le centre de courbure (vers le haut).`, "meca-q15"),
      ask(R`Travail en rotation`, R`Une balle de $2$ kg tourne sur un cercle horizontal de $0{,}80$ m à $6$ m/s. Travail par tour ?
A. $90$ J  B. $72$ J  C. $16$ J  D. zéro`, R`Réponse D : la tension est perpendiculaire au déplacement.`),
      ask(R`Pendule`, R`Un pendule de longueur $L$ est écarté d'un angle $\theta$. Variation d'énergie potentielle ?
A. $mgL(1-\cos\theta)$  B. $mgL(1-\sin\theta)$  C. $mgL\sin\theta$  D. $mgL\cos\theta$`, R`Réponse A : la masse monte de $h = L(1-\cos\theta)$.`, "meca-q17"),
      ask(R`Sommet de la trajectoire`, R`Au point culminant d'un ballon, quelle affirmation est fausse ?
A. toute l'énergie cinétique est devenue potentielle  B. la vitesse horizontale est inchangée  C. c'est la mi-temps du vol  D. la composante verticale est nulle`, R`Réponse A : la vitesse horizontale subsiste, donc de l'énergie cinétique aussi.`),
      ask(R`Lancer horizontal`, R`Quel graphique représente l'énergie cinétique en fonction du temps ?`, R`Réponse D : $E_c = \frac{1}{2}m(v_0^2+g^2t^2)$, une parabole qui part d'une valeur non nulle.`, "meca-q19"),
      ask(R`Ventilateur`, R`Une heure après l'arrêt du ventilateur, l'énergie cinétique de l'air :
A. disparaît  B. devient potentielle  C. devient thermique  D. devient sonore`, R`Réponse C : les frottements internes la transforment en chaleur.`),
      ask(R`Temps de freinage`, R`Une voiture de masse $m$ à la vitesse $v$ s'arrête en un temps $t$. Avec la même force, pour $2m$ :
A. $t/2$  B. $t$  C. $\sqrt{2}\,t$  D. $2t$`, R`Réponse D : $t = \frac{mv}{F}$.`),
      ask(R`Chute d'une balle`, R`Choc élastique : quel graphique donne l'énergie totale en fonction de la hauteur ?`, R`Réponse A : l'énergie totale est constante.`, "meca-q22"),
      ask(R`Deux rampes`, R`Deux boules partent de la même hauteur sur deux rampes lisses d'inclinaisons différentes. Laquelle arrive en premier ?`, R`La feuille indique « en même temps », ce qui est inexact. La durée est $t = \sqrt{\frac{2h}{g\sin^2\alpha}}$ : la boule sur la rampe la plus raide arrive la première. Les deux ont en revanche la même vitesse en bas.`, "meca-q23"),
      ask(R`Énergie et quantité de mouvement`, R`Quelle affirmation est correcte ?
A. l'énergie cinétique d'un système peut changer sans que sa quantité de mouvement change  B. elle ne le peut pas  C. la quantité de mouvement ne change pas sans l'énergie cinétique  D. pas d'énergie sans quantité de mouvement`, R`Réponse A : dans une explosion, la quantité de mouvement se conserve mais l'énergie cinétique augmente.`),
      ask(R`Masse doublée, vitesse divisée`, R`La masse est doublée et la vitesse divisée par deux :
A. l'énergie cinétique est divisée par deux  B. l'énergie potentielle aussi  C. la quantité de mouvement aussi  D. rien ne change`, R`Réponse A : $\frac{1}{2}(2m)\left(\frac{v}{2}\right)^2 = \frac{1}{2}E_c$. La quantité de mouvement $mv$ est inchangée.`),
      ask(R`Énergie cinétique`, R`Quel cas illustre l'énergie cinétique ?
A. un livre sur une étagère  B. un élastique étiré  C. une voiture en mouvement  D. une batterie chargée`, R`Réponse C.`),
      ask(R`Objet au repos`, R`Un objet au repos :
A. n'a que de l'énergie cinétique  B. n'a que de l'énergie potentielle  C. a les deux  D. n'a ni l'une ni l'autre`, R`Réponse attendue B : son énergie cinétique est nulle. Son énergie potentielle dépend de la référence choisie et peut elle aussi être nulle.`),
      ask(R`Vitesse triplée`, R`Quand la vitesse triple, l'énergie cinétique :
A. reste la même  B. triple  C. est multipliée par quatre  D. par neuf`, R`Réponse D : $E_c$ est proportionnelle à $v^2$.`),
      ask(R`Travail et puissance`, R`Une force de $100$ N déplace un objet de $8$ m en $5$ s. Travail et puissance ?
A. $12{,}5$ J et $2{,}5$ W  B. $800$ J et $4$ kW  C. $800$ J et $160$ W  D. $12{,}5$ J et $62{,}5$ kW`, R`Réponse C : $W = 800$ J, $P = \frac{800}{5} = 160$ W.`),
      ask(R`Travail net`, R`Un objet passe de la vitesse $v$ à $2v$. Travail net ?
A. $\frac{1}{2}mv^2$  B. $\frac{3}{2}mv^2$  C. $mv^2$  D. $2mv^2$`, R`Réponse B : théorème de l'énergie cinétique, $\frac{1}{2}m(4v^2-v^2)$.`),
      ask(R`Aire sous la force`, R`Que représente l'aire sous la courbe de $F$ en fonction de $t$ ?
A. le déplacement  B. l'accélération  C. la variation de quantité de mouvement  D. la variation d'énergie cinétique`, R`Réponse C : $\int F\, dt = \Delta p$.`, "meca-q31"),
    ],
  },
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
];
