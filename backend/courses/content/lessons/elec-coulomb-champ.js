const R = String.raw;

export default {
  animation: "auto",
  body: R`
## Électrisation et charge électrique
On électrise un corps par **frottement**, par **contact** ou par **influence**. Dans un conducteur (un métal) certains électrons se déplacent ; dans un isolant les charges restent là où on les dépose.
:def Charge élémentaire | $e = 1{,}6 \times 10^{-19}$ C. Toute charge est un multiple entier : $q = ne$.
- il existe deux sortes de charges, positives et négatives
- deux charges de même signe se repoussent, de signes contraires s'attirent
- la charge totale d'un système isolé se conserve
:check Un corps peut porter une charge égale à $2{,}5e$. | false | La charge est quantifiée.

## La loi de Coulomb
:thm Coulomb | La force exercée par $q_1$ sur $q_2$, à la distance $r$, est $\vec{F}_{1 \to 2} = k \frac{q_1 q_2}{r^2} \vec{u}_{12}$, avec $k = \frac{1}{4\pi\varepsilon_0} \approx 9 \times 10^9$ N m² C⁻².
La force est portée par la droite qui joint les charges, et $\vec{F}_{2 \to 1} = -\vec{F}_{1 \to 2}$.
:ex Force entre deux charges de $1\ \mu$C distantes de $10$ cm.
= $F = 9 \times 10^9 \times \frac{10^{-12}}{10^{-2}}$.
= $F = 0{,}9$ N.
:check Si la distance double, la force est divisée par deux. | false | Elle est divisée par quatre.

## Principe de superposition
La force subie par une charge en présence de plusieurs autres est la **somme vectorielle** des forces individuelles.
> $\vec{F} = \sum_{i} \vec{F}_{i \to q}$
:ex Trois charges égales $q > 0$ sont alignées et équidistantes. Force sur celle du milieu ?
= Les deux voisines la repoussent avec la même intensité.
= Les forces sont opposées : la résultante est nulle.
:warn On additionne des vecteurs, pas des normes.
:check La force de deux charges sur une troisième est la somme de leurs normes. | false | C'est la somme vectorielle.

## Le champ électrique
:def Champ électrique | Une charge $q_0$ placée en $M$ subit $\vec{F} = q_0 \vec{E}(M)$. Le champ s'exprime en V/m.
:thm Champ d'une charge ponctuelle | $\vec{E}(M) = k \frac{q}{r^2} \vec{u}_r$. Il est radial, sortant si $q > 0$, rentrant si $q < 0$.
Les **lignes de champ** sont tangentes au champ en chaque point. Elles partent des charges positives et arrivent sur les négatives, sans se croiser.
:check Deux lignes de champ peuvent se couper en un point où le champ est non nul. | false | Le champ y aurait deux directions.

## Distributions continues
:def Densités | Linéique $dq = \lambda\, dl$, surfacique $dq = \sigma\, dS$, volumique $dq = \rho\, dV$.
> $\vec{E}(M) = k \int \frac{dq}{r^2}\, \vec{u}$
:ex Champ sur l'axe d'un anneau de rayon $R$ et de charge $Q$, à la distance $z$.
= Les composantes perpendiculaires à l'axe se compensent.
= Chaque élément donne $dE_z = k \frac{dq}{R^2 + z^2} \cdot \frac{z}{\sqrt{R^2 + z^2}}$.
= $E_z = \frac{kQz}{(R^2 + z^2)^{3/2}}$.
:check Au centre de l'anneau, le champ est nul. | true | On pose $z = 0$.

## Symétries et invariances
:thm Principe de Curie | Les effets ont au moins les symétries des causes.
- un plan de **symétrie** des charges contient le champ en ses points
- un plan d'**antisymétrie** a un champ perpendiculaire en ses points
- une **invariance** par translation ou rotation supprime une variable
:ex Fil infini uniformément chargé : de quoi dépend $\vec{E}$ ?
= Invariance par translation le long du fil et par rotation autour : $E$ ne dépend que de $r$.
= Les plans de symétrie imposent un champ radial.
:tip Étudie toujours les symétries avant de calculer : elles suppriment des intégrales.
:check Le champ appartient à tout plan de symétrie passant par le point considéré. | true | C'est la règle de symétrie.
`,
  exercises: [
    { title: R`Électrons`, q: R`Combien d'électrons faut-il pour une charge de $-1$ nC ?`, solution: R`$n = \frac{10^{-9}}{1{,}6 \times 10^{-19}} = 6{,}25 \times 10^9$ électrons.` },
    { title: R`Champ nul`, q: R`Deux charges $+q$ et $+4q$ sont distantes de $d$. Où le champ est-il nul ?`, solution: R`Entre les deux, à la distance $x$ de $+q$ : $\frac{q}{x^2} = \frac{4q}{(d-x)^2}$, donc $d - x = 2x$ et $x = \frac{d}{3}$.` },
    { title: R`Segment`, q: R`Champ d'un anneau : en quel point de l'axe est-il maximal ?`, solution: R`On dérive $\frac{z}{(R^2+z^2)^{3/2}}$ : la dérivée s'annule pour $R^2 - 2z^2 = 0$, soit $z = \frac{R}{\sqrt{2}}$.` },
    { title: R`Disque`, q: R`Déduire de l'anneau le champ sur l'axe d'un disque de rayon $R$, de densité $\sigma$, pour $z > 0$.`, solution: R`On intègre les anneaux de rayon $a$ et de charge $\sigma 2\pi a\, da$ :
> $E_z = \frac{\sigma}{2\varepsilon_0}\left(1 - \frac{z}{\sqrt{R^2 + z^2}}\right)$
Pour $R \to \infty$ on retrouve $\frac{\sigma}{2\varepsilon_0}$.` },
    { title: R`Carré`, q: R`Quatre charges égales aux sommets d'un carré : champ au centre ?`, solution: R`Les charges diamétralement opposées donnent des champs opposés : le champ est nul.` },
  ],
  quiz: [
    { q: R`L'unité du champ électrique est :`, choices: [R`C`, R`V/m`, R`N`, R`J`], answer: 1, why: R`Ou N/C.` },
    { q: R`Deux charges de signes opposés :`, choices: [R`se repoussent`, R`n'interagissent pas`, R`s'attirent`, R`s'annulent`], answer: 2, why: R`Loi de Coulomb.` },
    { q: R`Le champ d'une charge ponctuelle décroît en :`, choices: [R`$1/r^2$`, R`$1/r$`, R`$1/r^3$`, R`$r$`], answer: 0, why: R`Formule de Coulomb.` },
    { q: R`Une charge négative dans $\vec{E}$ subit une force :`, choices: [R`dans le sens du champ`, R`perpendiculaire`, R`nulle`, R`opposée au champ`], answer: 3, why: R`$\vec{F} = q\vec{E}$.` },
    { q: R`La densité surfacique s'exprime en :`, choices: [R`C/m`, R`C/m²`, R`C/m³`, R`C`], answer: 1, why: R`Charge par surface.` },
    { q: R`Les lignes de champ partent :`, choices: [R`des charges négatives`, R`de l'infini seulement`, R`des charges positives`, R`des isolants`], answer: 2, why: R`Elles arrivent sur les négatives.` },
    { q: R`Le champ d'une distribution de symétrie sphérique est :`, choices: [R`radial`, R`tangent`, R`nul partout`, R`uniforme`], answer: 0, why: R`Symétries.` },
    { q: R`La charge d'un système isolé :`, choices: [R`augmente`, R`diminue`, R`oscille`, R`se conserve`], answer: 3, why: R`Principe de conservation.` },
  ],
};
