const R = String.raw;

export default {
  animation: "auto",
  body: R`
## Le potentiel électrique
:def Potentiel | $V$ est tel que $\vec{E} = -\overrightarrow{\mathrm{grad}}\, V$, soit $dV = -\vec{E} \cdot d\vec{l}$. Il s'exprime en volts.
> $V_A - V_B = \int_A^B \vec{E} \cdot d\vec{l}$
La circulation ne dépend pas du chemin suivi : sur un contour fermé elle est nulle.
:thm Charge ponctuelle | $V(M) = k \frac{q}{r}$, avec $V = 0$ à l'infini. Pour plusieurs charges on **additionne** les potentiels, qui sont des scalaires.
:ex Potentiel au centre d'un carré de côté $a$ portant quatre charges $q$.
= Chaque sommet est à $r = \frac{a}{\sqrt{2}}$.
= $V = 4 k \frac{q\sqrt{2}}{a}$, alors que le champ y est nul.
:check Là où le champ est nul, le potentiel est forcément nul. | false | Le potentiel peut y être constant et non nul.

## Équipotentielles et énergie
:def Surface équipotentielle | L'ensemble des points de même potentiel. Le champ lui est perpendiculaire et pointe vers les potentiels décroissants.
:thm Énergie potentielle | Une charge $q$ au potentiel $V$ a l'énergie $E_p = qV$. Le travail de la force électrique de $A$ à $B$ est $W = q(V_A - V_B)$.
:ex Un électron accéléré sous $100$ V : quelle énergie gagne-t-il ?
= $W = e \times 100 = 1{,}6 \times 10^{-17}$ J.
= Soit $100$ eV.
:check Le champ pointe vers les potentiels croissants. | false | Vers les potentiels décroissants.

## Le dipôle électrostatique
:def Dipôle | Deux charges $-q$ et $+q$ séparées de $a$. Son moment est $\vec{p} = q\, \overrightarrow{AB}$, de $-q$ vers $+q$.
Loin du dipôle ($r \gg a$) :
> $V = k \frac{p \cos\theta}{r^2} \qquad E_r = \frac{2kp\cos\theta}{r^3} \qquad E_\theta = \frac{kp\sin\theta}{r^3}$
Dans un champ extérieur uniforme, il subit un couple $\vec{p} \wedge \vec{E}$ et a l'énergie $-\vec{p} \cdot \vec{E}$.
:check Le potentiel d'un dipôle décroît plus vite que celui d'une charge. | true | En $1/r^2$ contre $1/r$.

## Le flux et le théorème de Gauss
:def Flux | $\Phi = \oint_S \vec{E} \cdot d\vec{S}$, avec la normale orientée vers l'extérieur.
:thm Gauss | Le flux sortant d'une surface fermée vaut $\frac{Q_{int}}{\varepsilon_0}$.
Les charges extérieures créent du champ sur la surface mais leur flux total est nul.
Méthode :
1. étudier les symétries et invariances
2. choisir une surface fermée où le flux se calcule facilement
3. calculer la charge intérieure
4. appliquer le théorème
:check Une charge extérieure à la surface contribue au flux total. | false | Ce qui entre ressort.

## Trois cas classiques
:ex Sphère de rayon $R$ chargée uniformément en volume, charge $Q$.
= Surface de Gauss : sphère de rayon $r$, flux $E \cdot 4\pi r^2$.
= Si $r \ge R$ : $E = \frac{Q}{4\pi\varepsilon_0 r^2}$.
= Si $r < R$ : la charge intérieure vaut $Q \frac{r^3}{R^3}$, donc $E = \frac{Qr}{4\pi\varepsilon_0 R^3}$.
:ex Fil infini de densité $\lambda$.
= Surface : cylindre de rayon $r$ et de hauteur $h$, flux $E \cdot 2\pi r h$.
= $E = \frac{\lambda}{2\pi\varepsilon_0 r}$.
:ex Plan infini de densité $\sigma$.
= Surface : cylindre traversant le plan, flux $2ES$.
= $E = \frac{\sigma}{2\varepsilon_0}$, indépendant de la distance.
:check Le champ d'un plan infini diminue quand on s'éloigne. | false | Il est uniforme de chaque côté.
`,
  exercises: [
    { title: R`Potentiel et champ`, q: R`$V(x,y) = 3x^2 - 2y$. Trouver $\vec{E}$.`, solution: R`$\vec{E} = -\overrightarrow{\mathrm{grad}}\,V = (-6x,\ 2,\ 0)$.` },
    { title: R`Sphère creuse`, q: R`Sphère de rayon $R$ chargée en surface (charge $Q$). Donner $E$ et $V$ partout.`, solution: R`Intérieur : aucune charge, $E = 0$. Extérieur : $E = \frac{kQ}{r^2}$. Potentiel : $V = \frac{kQ}{r}$ dehors et $V = \frac{kQ}{R}$, constant, dedans.` },
    { title: R`Deux plans`, q: R`Deux plans parallèles de densités $+\sigma$ et $-\sigma$. Champ entre eux et dehors ?`, solution: R`Les champs s'ajoutent entre les plans : $E = \frac{\sigma}{\varepsilon_0}$. Ils se compensent à l'extérieur : $E = 0$.` },
    { title: R`Cylindre`, q: R`Cylindre infini de rayon $R$, densité volumique $\rho$. Champ à la distance $r$.`, solution: R`Pour $r < R$ : $E \cdot 2\pi r h = \frac{\rho \pi r^2 h}{\varepsilon_0}$, donc $E = \frac{\rho r}{2\varepsilon_0}$. Pour $r \ge R$ : $E = \frac{\rho R^2}{2\varepsilon_0 r}$.` },
    { title: R`Travail`, q: R`Travail pour amener $q = 2$ nC de l'infini à $10$ cm d'une charge $Q = 5$ nC.`, solution: R`$W_{ext} = qV = 2 \times 10^{-9} \times \frac{9 \times 10^9 \times 5 \times 10^{-9}}{0{,}1} = 9 \times 10^{-7}$ J.` },
  ],
  quiz: [
    { q: R`$\vec{E}$ et $V$ sont liés par :`, choices: [R`$\vec{E} = V\vec{u}$`, R`$\vec{E} = -\mathrm{grad}\,V$`, R`$V = \mathrm{grad}\,E$`, R`$E = V r$`], answer: 1, why: R`Définition du potentiel.` },
    { q: R`Le potentiel d'une charge ponctuelle varie en :`, choices: [R`$1/r^2$`, R`$r$`, R`$1/r$`, R`$1/r^3$`], answer: 2, why: R`$kq/r$.` },
    { q: R`Le flux total à travers une surface fermée sans charge intérieure est :`, choices: [R`nul`, R`infini`, R`$Q/\varepsilon_0$`, R`positif`], answer: 0, why: R`Gauss.` },
    { q: R`À l'intérieur d'une sphère chargée en surface, $E$ :`, choices: [R`vaut $kQ/R^2$`, R`croît avec $r$`, R`décroît`, R`est nul`], answer: 3, why: R`Charge intérieure nulle.` },
    { q: R`Le champ d'un fil infini varie en :`, choices: [R`$1/r^2$`, R`$1/r$`, R`constant`, R`$r$`], answer: 1, why: R`$\lambda/(2\pi\varepsilon_0 r)$.` },
    { q: R`Le champ est, par rapport aux équipotentielles :`, choices: [R`parallèle`, R`à $45$ degrés`, R`perpendiculaire`, R`nul`], answer: 2, why: R`Aucun travail le long d'une équipotentielle.` },
    { q: R`Le moment dipolaire est orienté :`, choices: [R`de $-q$ vers $+q$`, R`de $+q$ vers $-q$`, R`perpendiculairement`, R`au hasard`], answer: 0, why: R`Convention.` },
    { q: R`Un électron-volt est :`, choices: [R`une tension`, R`une charge`, R`une puissance`, R`une énergie`], answer: 3, why: R`$1{,}6 \times 10^{-19}$ J.` },
  ],
};
