const R = String.raw;

export default {
  animation: "auto",
  body: R`
## Les outils vectoriels
Une grandeur **scalaire** est donnée par un nombre (masse, température). Une grandeur **vectorielle** a une norme, une direction et un sens (vitesse, force).
:def Produit scalaire | $\vec{a} \cdot \vec{b} = ab\cos\theta = a_x b_x + a_y b_y + a_z b_z$.
:def Produit vectoriel | $\vec{a} \wedge \vec{b}$ est perpendiculaire aux deux vecteurs, de norme $ab\,\vert\sin\theta\vert$.
:check Le produit scalaire de deux vecteurs perpendiculaires est nul. | true | $\cos 90 = 0$.

## Décrire le mouvement
:def Référentiel | Un solide de référence muni d'une horloge. Le mouvement n'a de sens que par rapport à un référentiel.
:def Position, vitesse, accélération | $\overrightarrow{OM}(t)$, $\vec{v} = \frac{d\overrightarrow{OM}}{dt}$, $\vec{a} = \frac{d\vec{v}}{dt}$.
La **trajectoire** est l'ensemble des positions. On l'obtient en éliminant $t$ entre les équations horaires.
:ex $x = 2t$, $y = 4t^2 - 1$. Trajectoire, vitesse et accélération ?
= $t = \frac{x}{2}$ donne $y = x^2 - 1$ : une parabole.
= $\vec{v} = (2,\ 8t)$ et $\vec{a} = (0,\ 8)$.
:check Si la norme de la vitesse est constante, l'accélération est nulle. | false | La direction peut changer, comme dans un mouvement circulaire.

## Mouvements rectilignes
- uniforme : $a = 0$, $x = x_0 + vt$
- uniformément varié : $v = v_0 + at$, $x = x_0 + v_0 t + \frac{1}{2}at^2$
- sans le temps : $v^2 - v_0^2 = 2a(x - x_0)$
- sinusoïdal : $x = X_m\cos(\omega t + \varphi)$ et $a = -\omega^2 x$
:ex Une voiture à $20$ m/s freine avec $a = -4$ m/s². Distance d'arrêt ?
= $0 - 400 = 2 \times (-4) \times d$.
= $d = 50$ m.
:check Dans un mouvement uniformément accéléré, la distance est proportionnelle au temps. | false | Elle contient un terme en $t^2$.

## Coordonnées polaires et cylindriques
:table Vitesse et accélération
| Grandeur | Composante radiale | Composante orthoradiale |
| $\vec{v}$ | $\dot r$ | $r\dot\theta$ |
| $\vec{a}$ | $\ddot r - r\dot\theta^2$ | $r\ddot\theta + 2\dot r\dot\theta$ |
:end
En cylindriques on ajoute $\dot z$ et $\ddot z$ selon $\vec{k}$.
:ex Mouvement circulaire de rayon $R$.
= $\dot r = 0$ : $\vec{v} = R\dot\theta\, \vec{u}_\theta$.
= $\vec{a} = -R\dot\theta^2\, \vec{u}_r + R\ddot\theta\, \vec{u}_\theta$.
:check Dans un mouvement circulaire uniforme, l'accélération est centripète. | true | Seul le terme $-R\omega^2$ reste.

## Base de Frenet
On projette sur la tangente $\vec{T}$ et la normale $\vec{N}$ tournée vers l'intérieur de la courbe.
> $\vec{v} = v\,\vec{T} \qquad \vec{a} = \frac{dv}{dt}\,\vec{T} + \frac{v^2}{\rho}\,\vec{N}$
$\rho$ est le rayon de courbure.
:ex Voiture à $15$ m/s dans un virage de rayon $45$ m, à vitesse constante.
= $a_t = 0$.
= $a_n = \frac{225}{45} = 5$ m/s².
:check L'accélération normale fait varier la norme de la vitesse. | false | Elle en change la direction.

## Changement de référentiel
:thm Composition des vitesses | $\vec{v}_a = \vec{v}_r + \vec{v}_e$ : absolue = relative + entraînement.
:thm Composition des accélérations | $\vec{a}_a = \vec{a}_r + \vec{a}_e + \vec{a}_c$, avec $\vec{a}_c = 2\,\vec{\omega} \wedge \vec{v}_r$ (Coriolis).
Si $R'$ est en translation par rapport à $R$, $\vec{\omega} = \vec{0}$ et l'accélération de Coriolis disparaît.
:ex Un passager marche à $1$ m/s vers l'avant d'un train à $30$ m/s. Vitesse par rapport au sol ?
= $v_a = 1 + 30$.
= $v_a = 31$ m/s.
:check L'accélération de Coriolis est nulle si le point est immobile dans $R'$. | true | $\vec{v}_r = \vec{0}$.
`,
  exercises: [
    { title: R`Produits`, q: R`$\vec{a} = (1, 2, 2)$ et $\vec{b} = (2, -1, 0)$. Calculer les deux produits.`, solution: R`$\vec{a} \cdot \vec{b} = 0$, les vecteurs sont perpendiculaires. $\vec{a} \wedge \vec{b} = (2, 4, -5)$.` },
    { title: R`Chute libre`, q: R`Un objet tombe de $45$ m sans vitesse initiale ($g = 10$). Durée et vitesse à l'arrivée ?`, solution: R`$45 = 5t^2$ donne $t = 3$ s, $v = 30$ m/s.` },
    { title: R`Trajectoire circulaire`, q: R`$x = 3\cos 2t$, $y = 3\sin 2t$. Décrire le mouvement.`, solution: R`$x^2 + y^2 = 9$ : cercle de rayon $3$. $v = 6$, constante, et $a = 12$, dirigée vers le centre.` },
    { title: R`Spirale`, q: R`$r = t$, $\theta = t$. Calculer $\vec{v}$ et $\vec{a}$.`, solution: R`$\vec{v} = \vec{u}_r + t\,\vec{u}_\theta$. $\vec{a} = -t\,\vec{u}_r + 2\,\vec{u}_\theta$.` },
    { title: R`Rivière`, q: R`Un nageur à $1$ m/s nage perpendiculairement à un courant de $0{,}75$ m/s dans une rivière de $60$ m. Vitesse au sol et dérive ?`, solution: R`$v_a = \sqrt{1 + 0{,}5625} = 1{,}25$ m/s. Traversée en $60$ s, dérive de $45$ m.` },
  ],
  quiz: [
    { q: R`La vitesse est la dérivée de :`, choices: [R`l'accélération`, R`la position`, R`la force`, R`l'énergie`], answer: 1, why: R`Définition.` },
    { q: R`Dans un mouvement rectiligne uniforme :`, choices: [R`$a > 0$`, R`$v = 0$`, R`$a = 0$`, R`$x$ constant`], answer: 2, why: R`Vitesse constante.` },
    { q: R`L'accélération normale vaut :`, choices: [R`$v^2/\rho$`, R`$dv/dt$`, R`$v\rho$`, R`$\rho/v$`], answer: 0, why: R`Frenet.` },
    { q: R`La composante orthoradiale de la vitesse est :`, choices: [R`$\dot r$`, R`$\ddot\theta$`, R`$r$`, R`$r\dot\theta$`], answer: 3, why: R`Coordonnées polaires.` },
    { q: R`L'accélération de Coriolis est :`, choices: [R`$\vec{\omega} \cdot \vec{v}_r$`, R`$2\,\vec{\omega} \wedge \vec{v}_r$`, R`$\omega^2 r$`, R`$\vec{a}_e$`], answer: 1, why: R`Définition.` },
    { q: R`L'unité de l'accélération est :`, choices: [R`m/s`, R`m`, R`m/s²`, R`N`], answer: 2, why: R`Variation de vitesse par seconde.` },
    { q: R`La trajectoire dépend :`, choices: [R`du référentiel`, R`de la masse`, R`de l'unité`, R`de l'observateur seulement s'il dort`], answer: 0, why: R`Le mouvement est relatif.` },
    { q: R`$\vec{a} \wedge \vec{a}$ vaut :`, choices: [R`$a^2$`, R`$1$`, R`$2\vec{a}$`, R`$\vec{0}$`], answer: 3, why: R`Angle nul.` },
  ],
};
