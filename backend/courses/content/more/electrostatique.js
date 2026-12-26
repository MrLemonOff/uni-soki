const R = String.raw;

export default {
  "elec-coulomb-champ": R`
# Force entre deux charges
$q_1 = 2\ \mu$C et $q_2 = 3\ \mu$C sont à $30$ cm. Calculer la force. Attraction ou répulsion ?
$F = 9 \times 10^9 \cdot \frac{6 \times 10^{-12}}{0{,}09} = 0{,}6$ N. Même signe : répulsion.
# Champ et force
Dans un champ de $500$ V/m, quelle force subit un électron ? Dans quel sens ?
$F = eE = 1{,}6 \times 10^{-19} \times 500 = 8 \times 10^{-17}$ N, de sens opposé à $\vec{E}$ car la charge est négative.
# Champ au milieu
$q_A = +4$ nC et $q_B = -4$ nC sont distantes de $20$ cm. Calculer le champ au milieu.
Chaque charge donne $9 \times 10^9 \cdot \frac{4 \times 10^{-9}}{0{,}01} = 3600$ V/m, dans le même sens. Total : $7200$ V/m, de $A$ vers $B$.
# Triangle équilatéral
Trois charges $+q$ sont aux sommets d'un triangle équilatéral de côté $a$. Calculer la force sur l'une d'elles.
Chaque voisine exerce $\frac{kq^2}{a^2}$, et l'angle entre les deux forces est $60°$. Résultante : $2 \cdot \frac{kq^2}{a^2}\cos 30° = \sqrt3\,\frac{kq^2}{a^2}$, dirigée vers l'extérieur.
# Équilibre d'un pendule
Une boule de masse $m = 1$ g et de charge $q$, pendue à un fil, s'écarte de $45°$ dans un champ horizontal de $10^4$ V/m. Trouver $|q|$ ($g = 10$).
À l'équilibre, $\tan 45° = \frac{|q|E}{mg}$. Donc $|q| = \frac{10^{-3} \times 10}{10^4} = 10^{-6}$ C $= 1\ \mu$C.
# Anneau chargé
Un anneau de rayon $R$ porte la charge $Q$ uniformément. Calculer le champ sur l'axe à la distance $z$ du centre.
Par symétrie, le champ est sur l'axe. Chaque $dq$ donne $\frac{k\,dq}{R^2 + z^2}\cos\alpha$ avec $\cos\alpha = \frac{z}{\sqrt{R^2+z^2}}$. Donc $E = \frac{kQz}{(R^2+z^2)^{3/2}}$, nul au centre.
# Où le champ est maximal
Pour l'anneau précédent, trouver $z > 0$ où le champ est maximal.
On dérive $\frac{z}{(R^2+z^2)^{3/2}}$ : le numérateur est proportionnel à $R^2 + z^2 - 3z^2$. Il s'annule en $z = \frac{R}{\sqrt2}$.
`,
  "elec-potentiel-gauss": R`
# Potentiel de deux charges
$q_1 = +2$ nC et $q_2 = -1$ nC. Un point $M$ est à $10$ cm de $q_1$ et à $5$ cm de $q_2$. Calculer $V(M)$.
$V = 9 \times 10^9\left(\frac{2 \times 10^{-9}}{0{,}1} - \frac{10^{-9}}{0{,}05}\right) = 180 - 180 = 0$ V.
# Énergie gagnée
Un électron part du repos et passe d'un point à $0$ V à un point à $100$ V. Quelle énergie cinétique gagne-t-il ?
$W = q(V_A - V_B) = -e(0 - 100) = 100$ eV $= 1{,}6 \times 10^{-17}$ J.
# Du potentiel au champ
$V(x) = 3x^2 - 2x$ (en volts, $x$ en mètres). Trouver $E_x$ et le point où le champ est nul.
$E_x = -\frac{dV}{dx} = -6x + 2$. Il est nul en $x = \frac13$ m.
# Fil infini
Avec Gauss, trouver le champ d'un fil infini de densité $\lambda$ à la distance $r$.
Champ radial. Surface : un cylindre de rayon $r$ et de hauteur $h$. $E \cdot 2\pi rh = \frac{\lambda h}{\varepsilon_0}$, donc $E = \frac{\lambda}{2\pi\varepsilon_0 r}$.
# Boule pleine
Une boule de rayon $R$ porte la densité volumique uniforme $\rho$. Calculer $E$ à l'intérieur et à l'extérieur.
Intérieur : $E \cdot 4\pi r^2 = \frac{\rho}{\varepsilon_0}\cdot\frac43\pi r^3$, donc $E = \frac{\rho r}{3\varepsilon_0}$. Extérieur : $E = \frac{\rho R^3}{3\varepsilon_0 r^2}$. Les deux sont égaux en $r = R$.
# Potentiel de la boule
Pour la boule précédente, trouver $V$ au centre avec $V = 0$ à l'infini.
Dehors : $V(R) = \frac{\rho R^2}{3\varepsilon_0}$. Dedans : $V(0) = V(R) + \int_0^R \frac{\rho r}{3\varepsilon_0}dr = \frac{\rho R^2}{3\varepsilon_0} + \frac{\rho R^2}{6\varepsilon_0} = \frac{\rho R^2}{2\varepsilon_0}$.
# Flux dans un cube
Une charge $q$ est au centre d'un cube. Quel est le flux à travers une face ? Et si la charge est à un sommet ?
Total $\frac{q}{\varepsilon_0}$, donc $\frac{q}{6\varepsilon_0}$ par face. À un sommet, il faut $8$ cubes pour l'entourer : ce cube reçoit $\frac{q}{8\varepsilon_0}$, partagé entre les $3$ faces opposées, soit $\frac{q}{24\varepsilon_0}$ chacune.
`,
  "elec-conducteurs": R`
# Charge et énergie
Un condensateur de $10\ \mu$F est chargé sous $12$ V. Calculer $Q$ et $W$.
$Q = CU = 120\ \mu$C. $W = \frac12 CU^2 = 0{,}5 \times 10^{-5} \times 144 = 7{,}2 \times 10^{-4}$ J.
# Condensateur plan
Deux plaques de $100$ cm² sont séparées de $1$ mm d'air. Calculer $C$.
$C = \frac{8{,}85 \times 10^{-12} \times 10^{-2}}{10^{-3}} = 8{,}85 \times 10^{-11}$ F, environ $89$ pF.
# Association
$C_1 = 2\ \mu$F et $C_2 = 4\ \mu$F en parallèle, le tout en série avec $C_3 = 3\ \mu$F. Capacité équivalente ?
Parallèle : $6\ \mu$F. En série avec $3$ : $\frac{6 \times 3}{9} = 2\ \mu$F.
# Tensions en série
$C_1 = 2\ \mu$F et $C_2 = 6\ \mu$F en série sous $24$ V. Quelle est la tension de chacun ?
$C_{eq} = 1{,}5\ \mu$F et $Q = 36\ \mu$C. $U_1 = \frac{36}{2} = 18$ V et $U_2 = \frac{36}{6} = 6$ V. La plus petite capacité a la plus grande tension.
# Ajouter un isolant
Un condensateur chargé puis débranché reçoit un isolant $\varepsilon_r = 4$. Que deviennent $Q$, $C$, $U$ et $W$ ?
$Q$ ne change pas (débranché). $C$ est multipliée par $4$, $U = \frac{Q}{C}$ est divisée par $4$ et $W = \frac{Q^2}{2C}$ est divisée par $4$.
# Deux sphères reliées
Deux sphères de rayons $R_1 = 1$ cm et $R_2 = 3$ cm, très éloignées, portent en tout $8$ nC et sont reliées par un fil. Trouver les charges.
Même potentiel : $\frac{q_1}{R_1} = \frac{q_2}{R_2}$, donc $q_2 = 3q_1$. Avec $q_1 + q_2 = 8$ : $q_1 = 2$ nC et $q_2 = 6$ nC.
# Effet de pointe
Avec les sphères précédentes, comparer les champs juste à la surface.
$E = \frac{kq}{R^2}$ : $\frac{E_1}{E_2} = \frac{2/1}{6/9} = 3$. La petite sphère a le champ le plus fort : c'est l'effet de pointe.
`,
  "optique-principes": R`
# Réfraction
Un rayon passe de l'air dans l'eau ($n = 1{,}33$) avec $i = 45°$. Calculer l'angle réfracté.
$\sin r = \frac{\sin 45°}{1{,}33} = 0{,}532$, donc $r \approx 32°$.
# Reconnaître un milieu
La lumière va à $1{,}24 \times 10^8$ m/s dans un cristal. Quel est son indice ?
$n = \frac{3 \times 10^8}{1{,}24 \times 10^8} \approx 2{,}42$ : c'est l'indice du diamant.
# Angle limite
Calculer l'angle limite pour le passage du verre ($1{,}5$) vers l'eau ($1{,}33$).
$\sin i_l = \frac{1{,}33}{1{,}5} = 0{,}887$, donc $i_l \approx 62{,}5°$.
# Ce que voit le plongeur
Un plongeur regarde vers le haut dans l'eau. Sous quel angle maximal voit-il tout le monde extérieur ?
Un rayon rasant ($90°$) entre dans l'eau avec $\sin r = \frac{1}{1{,}33}$, soit $r \approx 48{,}8°$. Tout le ciel tient dans un cône de demi-angle $48{,}8°$.
# Fibre optique
Une fibre a $n_1 = 1{,}50$ et $n_2 = 1{,}47$. Calculer l'ouverture numérique et l'angle d'entrée maximal dans l'air.
$ON = \sqrt{1{,}50^2 - 1{,}47^2} = \sqrt{0{,}0891} \approx 0{,}30$. $\theta_{max} \approx 17{,}4°$.
# Deux miroirs
Deux miroirs plans forment un angle droit. Montrer qu'un rayon qui se réfléchit sur les deux repart parallèle à lui-même.
Direction $(a, b)$. Le miroir horizontal change $b$ en $-b$, le miroir vertical change $a$ en $-a$. Le rayon repart suivant $(-a, -b)$ : même direction, sens opposé.
# Principe de Fermat
Retrouver la loi de la réflexion avec le principe de Fermat, $A$ et $B$ étant du même côté du miroir.
Soit $A'$ le symétrique de $A$. Pour tout point $I$ du miroir, $AI + IB = A'I + IB$. C'est minimal quand $A'$, $I$, $B$ sont alignés, et alors les angles avec la normale sont égaux.
`,
  "optique-miroirs-lentilles": R`
# Image par une lentille
$f' = 10$ cm, objet à $15$ cm de la lentille. Trouver la position de l'image et $\gamma$.
$\frac{1}{\overline{OA'}} = \frac{1}{10} - \frac{1}{15} = \frac{1}{30}$ : $30$ cm après la lentille. $\gamma = \frac{30}{-15} = -2$ : renversée, deux fois plus grande.
# Loupe
$f' = 5$ cm, objet à $4$ cm. Trouver l'image et le grandissement.
$\frac{1}{\overline{OA'}} = \frac15 - \frac14 = -\frac{1}{20}$ : image virtuelle à $20$ cm du côté de l'objet. $\gamma = \frac{-20}{-4} = 5$ : droite et cinq fois plus grande.
# Miroir concave
Un miroir concave a un rayon de $60$ cm. Un objet est à $45$ cm. Où est l'image ?
$\overline{SC} = -60$ et $\overline{SA} = -45$ : $\frac{1}{\overline{SA'}} = \frac{2}{-60} + \frac{1}{45} = -\frac{1}{90}$. Image réelle à $90$ cm devant le miroir. $\gamma = -\frac{-90}{-45} = -2$.
# Lentille divergente
$f' = -20$ cm, objet à $20$ cm. Où est l'image ?
$\frac{1}{\overline{OA'}} = -\frac{1}{20} - \frac{1}{20} = -\frac{1}{10}$ : image virtuelle à $10$ cm devant la lentille. $\gamma = \frac{-10}{-20} = \frac12$.
# Projeter sur un écran
Un écran est à $90$ cm d'un objet. Où placer une lentille de $f' = 20$ cm pour avoir une image nette ?
Avec $x$ la distance objet-lentille : $\frac1x + \frac{1}{90 - x} = \frac{1}{20}$, soit $x^2 - 90x + 1800 = 0$. $x = 30$ ou $x = 60$ cm : deux positions.
# Prisme
Un prisme a $A = 60°$ et $n = \sqrt2$. Calculer l'incidence au minimum de déviation et $D_m$.
$r = \frac{A}{2} = 30°$. $\sin i = \sqrt2 \cdot \frac12 = \frac{\sqrt2}{2}$, donc $i = 45°$ et $D_m = 2i - A = 30°$.
# Doublet
Deux lentilles $f_1' = 10$ cm et $f_2' = 20$ cm sont séparées de $5$ cm. Calculer la vergence du système.
$V_1 = 10$ et $V_2 = 5$ dioptries. $V = 10 + 5 - 0{,}05 \times 50 = 12{,}5$ dioptries, soit $f' = 8$ cm.
`,
};
