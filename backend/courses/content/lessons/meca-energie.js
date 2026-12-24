const R = String.raw;

export default {
  animation: "auto",
  body: R`
## Travail et puissance
:def Travail élémentaire | $\delta W = \vec{F} \cdot d\vec{l}$. Le travail de $A$ à $B$ est $W_{AB} = \int_A^B \vec{F} \cdot d\vec{l}$, en joules.
:def Puissance | $P = \vec{F} \cdot \vec{v}$, en watts.
Le travail est **moteur** s'il est positif, **résistant** s'il est négatif, nul si la force est perpendiculaire au déplacement.
:ex Travail du poids d'une masse de $2$ kg qui descend de $5$ m ($g = 10$).
= $W = mgh$.
= $W = 100$ J, quel que soit le chemin.
:check La réaction normale d'un support fixe travaille. | false | Elle est perpendiculaire au déplacement.

## Énergie cinétique
:def Énergie cinétique | $E_c = \frac{1}{2}mv^2$.
:thm Théorème de l'énergie cinétique | Dans un référentiel galiléen : $\Delta E_c = \sum W_{AB}(\vec{F})$.
:ex Une voiture de $1000$ kg à $20$ m/s freine sur $40$ m. Force de freinage ?
= $\Delta E_c = 0 - 200\,000$ J.
= $-F \times 40 = -200\,000$.
= $F = 5000$ N.
:check Doubler la vitesse double l'énergie cinétique. | false | Elle est multipliée par quatre.

## Forces conservatives et énergie potentielle
:def Force conservative | Son travail ne dépend que des points de départ et d'arrivée. Il existe $E_p$ avec $\vec{F} = -\overrightarrow{\mathrm{grad}}\,E_p$ et $W_{AB} = E_p(A) - E_p(B)$.
:table Énergies potentielles usuelles
| Force | $E_p$ |
| Poids (axe $z$ vers le haut) | $mgz$ |
| Ressort | $\frac{1}{2}kx^2$ |
| Gravitation | $-\frac{G M m}{r}$ |
:end
L'énergie potentielle est définie à une constante près : seules ses variations comptent.
:check Le frottement est une force conservative. | false | Son travail dépend du chemin suivi.

## Énergie mécanique
:def Énergie mécanique | $E_m = E_c + E_p$.
:thm Théorème | $\Delta E_m = W_{nc}$, travail des forces non conservatives. Sans elles, $E_m$ se conserve.
:ex Pendule de longueur $1$ m lâché à $60$ degrés. Vitesse au point le plus bas ?
= Hauteur perdue : $h = l(1 - \cos 60) = 0{,}5$ m.
= $\frac{1}{2}v^2 = gh$.
= $v = \sqrt{10} \approx 3{,}2$ m/s.
:check Avec du frottement, l'énergie mécanique diminue. | true | Le travail du frottement est négatif.

## Équilibre et stabilité
À une dimension, les positions d'équilibre vérifient $\frac{dE_p}{dx} = 0$.
- minimum de $E_p$ : équilibre **stable**
- maximum de $E_p$ : équilibre **instable**
:ex $E_p = x^3 - 3x$. Étudier les équilibres.
= $E_p' = 3x^2 - 3 = 0$ donne $x = \pm 1$.
= $E_p'' = 6x$ : $x = 1$ est stable, $x = -1$ instable.
:tip Autour d'un équilibre stable, un système se comporte comme un oscillateur harmonique.
:check Une bille au sommet d'une colline est en équilibre stable. | false | Le moindre écart l'éloigne.
`,
  exercises: [
    { title: R`Travail d'une force`, q: R`$F = 50$ N à $60$ degrés du déplacement de $10$ m. Travail ?`, solution: R`$W = 50 \times 10 \times 0{,}5 = 250$ J.` },
    { title: R`Ressort lanceur`, q: R`Un ressort $k = 200$ N/m comprimé de $10$ cm lance une bille de $20$ g. Vitesse ?`, solution: R`$\frac{1}{2}kx^2 = \frac{1}{2}mv^2$ donne $v = x\sqrt{k/m} = 0{,}1 \times 100 = 10$ m/s.` },
    { title: R`Boucle`, q: R`De quelle hauteur minimale lâcher une bille pour franchir une boucle de rayon $R$ sans frottement ?`, solution: R`Au sommet il faut $v^2 \ge gR$. Par conservation, $g h = 2gR + \frac{v^2}{2}$, donc $h \ge \frac{5R}{2}$.` },
    { title: R`Glissade`, q: R`Un solide à $6$ m/s glisse sur le sol avec $\mu = 0{,}3$ ($g = 10$). Distance ?`, solution: R`$-\mu mg d = -\frac{1}{2}mv^2$, $d = \frac{36}{6} = 6$ m.` },
    { title: R`Libération`, q: R`Vitesse de libération à la surface d'un astre de masse $M$ et de rayon $R$.`, solution: R`$\frac{1}{2}mv^2 - \frac{GMm}{R} = 0$ donne $v = \sqrt{\frac{2GM}{R}}$.` },
  ],
  quiz: [
    { q: R`L'énergie cinétique vaut :`, choices: [R`$mv$`, R`$\frac{1}{2}mv^2$`, R`$mgh$`, R`$\frac{1}{2}kx^2$`], answer: 1, why: R`Définition.` },
    { q: R`L'unité du travail est :`, choices: [R`watt`, R`newton`, R`joule`, R`pascal`], answer: 2, why: R`J = N m.` },
    { q: R`L'énergie potentielle d'un ressort est :`, choices: [R`$\frac{1}{2}kx^2$`, R`$kx$`, R`$mgx$`, R`$kx^2$`], answer: 0, why: R`Formule usuelle.` },
    { q: R`Un équilibre stable correspond à :`, choices: [R`un maximum de $E_p$`, R`$E_c$ maximale`, R`$E_p = 0$`, R`un minimum de $E_p$`], answer: 3, why: R`La force ramène le système.` },
    { q: R`La puissance d'une force est :`, choices: [R`$F \cdot d$`, R`$\vec{F} \cdot \vec{v}$`, R`$F/v$`, R`$mv$`], answer: 1, why: R`Travail par seconde.` },
    { q: R`Laquelle n'est pas conservative ?`, choices: [R`le poids`, R`le rappel élastique`, R`le frottement`, R`la gravitation`], answer: 2, why: R`Dépend du chemin.` },
    { q: R`$E_m$ se conserve si :`, choices: [R`seules des forces conservatives travaillent`, R`la vitesse est nulle`, R`la masse est grande`, R`il y a des frottements`], answer: 0, why: R`Théorème de l'énergie mécanique.` },
    { q: R`Le travail du poids à altitude constante est :`, choices: [R`$mg$`, R`positif`, R`négatif`, R`nul`], answer: 3, why: R`Pas de dénivelé.` },
  ],
};
