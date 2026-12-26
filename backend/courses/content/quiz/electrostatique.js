const R = String.raw;

export default {
  "elec-coulomb-champ": R`
Si on double la distance entre deux charges, la force est : ~ divisée par $4$ ~ divisée par $2$ ~ multipliée par $2$ ~ la même ~ Elle varie en $\frac{1}{r^2}$.
Si on double les deux charges, la force est : ~ multipliée par $4$ ~ multipliée par $2$ ~ la même ~ divisée par $4$ ~ $F \propto q_1 q_2$.
La force de $q_1$ sur $q_2$ et celle de $q_2$ sur $q_1$ sont : ~ opposées et de même norme ~ égales comme vecteurs ~ de normes différentes si $q_1 \ne q_2$ ~ perpendiculaires ~ Principe des actions réciproques.
La constante $k$ vaut environ : ~ $9 \times 10^9$ SI ~ $8{,}85 \times 10^{-12}$ SI ~ $1{,}6 \times 10^{-19}$ SI ~ $9 \times 10^{-9}$ SI ~ $k = \frac{1}{4\pi\varepsilon_0}$.
Un corps chargé à $-3{,}2 \times 10^{-19}$ C a : ~ $2$ électrons en trop ~ $2$ électrons en moins ~ $1$ électron en trop ~ $3$ électrons en trop ~ $\frac{3{,}2}{1{,}6} = 2$.
Au milieu de deux charges égales et de même signe, le champ est : ~ nul ~ maximal ~ dirigé vers l'une d'elles ~ perpendiculaire au segment ~ Les deux champs se compensent.
Au milieu d'un segment portant $+q$ et $-q$, le champ est : ~ dirigé vers $-q$ ~ nul ~ dirigé vers $+q$ ~ perpendiculaire au segment ~ Les deux champs vont dans le même sens et s'ajoutent.
Les lignes de champ partent : ~ des charges positives ~ des charges négatives ~ de l'infini vers les charges positives ~ du milieu ~ Le champ sort d'une charge positive.
Une densité linéique $\lambda$ s'exprime en : ~ C/m ~ C/m² ~ C ~ V/m ~ $dq = \lambda\, dl$.
Un proton et un électron placés dans le même champ subissent des forces : ~ de même norme et de sens opposés ~ égales ~ de normes différentes ~ nulles ~ Leurs charges sont opposées.
Un fil infini uniformément chargé crée un champ : ~ radial ~ parallèle au fil ~ nul ~ uniforme ~ Tout plan contenant le fil ou perpendiculaire au fil est un plan de symétrie.
Si un plan est plan de symétrie des charges, $\vec{E}$ en un point du plan est : ~ contenu dans le plan ~ perpendiculaire au plan ~ nul ~ quelconque ~ Conséquence du principe de Curie.
`,
  "elec-potentiel-gauss": R`
Le potentiel est une grandeur : ~ scalaire ~ vectorielle ~ toujours positive ~ sans unité ~ On additionne des nombres, pas des vecteurs.
Une charge positive laissée libre va vers : ~ les potentiels décroissants ~ les potentiels croissants ~ le potentiel nul seulement ~ nulle part ~ $\vec{F} = q\vec{E}$ et $\vec{E}$ pointe vers les $V$ décroissants.
Le long d'une équipotentielle, le travail de la force électrique est : ~ nul ~ maximal ~ $qV$ ~ négatif ~ $W = q(V_A - V_B) = 0$.
Au milieu de $+q$ et $-q$, le potentiel est : ~ nul ~ maximal ~ égal à $\frac{2kq}{r}$ ~ infini ~ Les deux potentiels sont opposés, mais le champ n'est pas nul.
$1$ V/m est la même chose que : ~ $1$ N/C ~ $1$ J/C ~ $1$ C/m ~ $1$ N·C ~ $E = \frac{F}{q}$.
Le moment dipolaire $\vec{p}$ va : ~ de $-q$ vers $+q$ ~ de $+q$ vers $-q$ ~ perpendiculairement au dipôle ~ vers l'infini ~ C'est la convention du cours.
Loin d'un dipôle, son champ décroît en : ~ $\frac{1}{r^3}$ ~ $\frac{1}{r^2}$ ~ $\frac1r$ ~ $\frac{1}{r^4}$ ~ Plus vite que celui d'une charge seule.
Pour une sphère uniformément chargée en volume, le champ à l'intérieur : ~ est proportionnel à $r$ ~ est nul ~ varie en $\frac{1}{r^2}$ ~ est constant ~ La charge intérieure varie en $r^3$ et la surface en $r^2$.
Le champ d'un plan infini chargé est : ~ $\frac{\sigma}{2\varepsilon_0}$ ~ $\frac{\sigma}{\varepsilon_0}$ ~ $\frac{\sigma}{4\pi\varepsilon_0}$ ~ $0$ ~ Gauss avec un cylindre : $2ES = \frac{\sigma S}{\varepsilon_0}$.
Le champ d'un fil infini varie en : ~ $\frac1r$ ~ $\frac{1}{r^2}$ ~ $r$ ~ $\frac{1}{r^3}$ ~ $E = \frac{\lambda}{2\pi\varepsilon_0 r}$.
Une surface fermée contient $+3q$ et $-q$. Le flux sortant est : ~ $\frac{2q}{\varepsilon_0}$ ~ $\frac{4q}{\varepsilon_0}$ ~ $\frac{3q}{\varepsilon_0}$ ~ $0$ ~ On compte la charge totale intérieure.
Une charge placée à l'extérieur d'une surface fermée apporte un flux total : ~ nul ~ positif ~ négatif ~ $\frac{q}{\varepsilon_0}$ ~ Ce qui entre ressort.
`,
  "elec-conducteurs": R`
À l'intérieur d'un conducteur en équilibre, le potentiel est : ~ constant ~ nul ~ croissant vers le centre ~ infini ~ $\vec{E} = \vec{0}$ donc $V$ ne change pas.
Dans un conducteur en équilibre, les charges en excès sont : ~ à la surface ~ au centre ~ réparties dans le volume ~ détruites ~ Conséquence du théorème de Gauss.
Près d'une pointe, le champ est : ~ plus fort ~ plus faible ~ nul ~ le même qu'ailleurs ~ C'est l'effet de pointe, utilisé dans le paratonnerre.
Deux condensateurs de $3\ \mu$F en parallèle donnent : ~ $6\ \mu$F ~ $1{,}5\ \mu$F ~ $3\ \mu$F ~ $9\ \mu$F ~ En parallèle, les capacités s'ajoutent.
Deux condensateurs de $6\ \mu$F et $3\ \mu$F en série donnent : ~ $2\ \mu$F ~ $9\ \mu$F ~ $4{,}5\ \mu$F ~ $18\ \mu$F ~ $\frac{6 \times 3}{6 + 3}$.
En série, les condensateurs initialement déchargés ont la même : ~ charge ~ tension ~ énergie ~ capacité ~ La charge passe de l'un à l'autre.
Si on double la distance entre les armatures, la capacité est : ~ divisée par $2$ ~ multipliée par $2$ ~ la même ~ divisée par $4$ ~ $C = \frac{\varepsilon_0 S}{e}$.
Un condensateur de $2\ \mu$F sous $10$ V porte : ~ $20\ \mu$C ~ $5\ \mu$C ~ $0{,}2\ \mu$C ~ $200\ \mu$C ~ $Q = CU$.
Si la tension double, l'énergie stockée est : ~ multipliée par $4$ ~ multipliée par $2$ ~ la même ~ divisée par $2$ ~ $W = \frac12 CU^2$.
Un isolant de permittivité relative $\varepsilon_r = 5$ entre les armatures : ~ multiplie $C$ par $5$ ~ divise $C$ par $5$ ~ ne change rien ~ annule $C$ ~ $C = \frac{\varepsilon_0 \varepsilon_r S}{e}$.
Deux conducteurs reliés par un fil ont à l'équilibre le même : ~ potentiel ~ charge ~ capacité ~ rayon ~ Les charges bougent jusqu'à l'égalité des potentiels.
Une cage de Faraday protège l'intérieur car : ~ le champ y est nul ~ le potentiel y est nul ~ elle est isolante ~ elle est ronde ~ Les charges extérieures n'ont pas d'effet dedans.
`,
  "optique-principes": R`
Dans un verre d'indice $1{,}5$, la lumière va à : ~ $2 \times 10^8$ m/s ~ $3 \times 10^8$ m/s ~ $4{,}5 \times 10^8$ m/s ~ $1{,}5 \times 10^8$ m/s ~ $v = \frac{c}{n}$.
En passant de l'air à l'eau, le rayon : ~ se rapproche de la normale ~ s'éloigne de la normale ~ ne change jamais de direction ~ revient en arrière ~ L'indice augmente, donc l'angle diminue.
Un rayon qui arrive perpendiculairement à la surface : ~ n'est pas dévié ~ est dévié de $45°$ ~ est totalement réfléchi ~ disparaît ~ $i_1 = 0$ donne $i_2 = 0$.
La réflexion totale est possible quand la lumière passe : ~ de l'eau vers l'air ~ de l'air vers l'eau ~ du vide vers le verre ~ de l'air vers le diamant ~ Il faut aller vers un indice plus petit.
L'angle limite verre ($n = 2$) vers air est : ~ $30°$ ~ $45°$ ~ $60°$ ~ $90°$ ~ $\sin i_l = \frac12$.
Dans une fibre optique, l'indice du cœur est : ~ plus grand que celui de la gaine ~ plus petit que celui de la gaine ~ égal à celui de la gaine ~ égal à $1$ ~ Condition de la réflexion totale.
Le chemin optique pour $4$ m dans un milieu d'indice $1{,}5$ est : ~ $6$ m ~ $4$ m ~ $2{,}7$ m ~ $5{,}5$ m ~ $L = n \times d$.
L'approximation de Gauss utilise des rayons : ~ peu inclinés et proches de l'axe ~ très inclinés ~ parallèles entre eux seulement ~ de couleurs différentes ~ Alors $\sin i \approx i$.
Une image virtuelle : ~ ne peut pas être reçue sur un écran ~ peut être reçue sur un écran ~ est toujours renversée ~ n'est pas visible ~ Ce sont les prolongements des rayons qui se coupent.
Pour de petits angles, la profondeur apparente d'une pièce sous $4$ cm d'eau ($n = \frac43$) est : ~ $3$ cm ~ $4$ cm ~ $5{,}3$ cm ~ $1{,}3$ cm ~ On divise par l'indice.
Un rayon réfléchi avec $i = 30°$ fait avec le rayon incident un angle de : ~ $60°$ ~ $30°$ ~ $90°$ ~ $120°$ ~ $i + i' = 60°$.
L'indice d'un milieu peut-il être plus petit que $1$ dans ce cours ? ~ Non, car $v \le c$ ~ Oui, dans l'eau ~ Oui, dans l'air ~ Oui, dans le verre ~ $n = \frac{c}{v} \ge 1$.
`,
  "optique-miroirs-lentilles": R`
Une lentille de vergence $5$ dioptries a une distance focale de : ~ $20$ cm ~ $5$ cm ~ $50$ cm ~ $5$ m ~ $f' = \frac15 = 0{,}2$ m.
Un objet placé à $2f'$ d'une lentille convergente donne une image : ~ réelle, renversée, de même taille ~ virtuelle et droite ~ réelle et droite ~ à l'infini ~ $\overline{OA'} = 2f'$ et $\gamma = -1$.
Une loupe donne une image : ~ virtuelle, droite et agrandie ~ réelle et renversée ~ réelle et réduite ~ virtuelle et renversée ~ L'objet est entre le foyer et la lentille.
Un objet au foyer objet d'une lentille convergente a son image : ~ à l'infini ~ au centre optique ~ au foyer image ~ sur l'objet ~ Les rayons sortent parallèles.
Une lentille divergente donne d'un objet réel une image : ~ virtuelle, droite et réduite ~ réelle et renversée ~ réelle et agrandie ~ virtuelle et agrandie ~ Quelle que soit la position de l'objet réel.
Un miroir plan donne d'un objet à $2$ m une image : ~ à $2$ m derrière le miroir ~ sur le miroir ~ à $4$ m derrière le miroir ~ à $1$ m derrière le miroir ~ L'image est symétrique de l'objet.
Un miroir concave de rayon $40$ cm a une distance focale de : ~ $20$ cm ~ $40$ cm ~ $80$ cm ~ $10$ cm ~ $f = \frac{R}{2}$.
Deux lentilles accolées de $2$ et $3$ dioptries forment une lentille de : ~ $5$ dioptries ~ $1$ dioptrie ~ $6$ dioptries ~ $1{,}2$ dioptrie ~ Les vergences s'ajoutent.
$\gamma = -3$ signifie que l'image est : ~ renversée et $3$ fois plus grande ~ droite et $3$ fois plus grande ~ renversée et $3$ fois plus petite ~ virtuelle ~ Le signe donne le sens, la valeur donne la taille.
Un rayon parallèle à l'axe qui traverse une lentille convergente passe ensuite par : ~ le foyer image ~ le centre optique ~ le foyer objet ~ l'objet ~ C'est la définition du foyer image.
Pour un prisme, la déviation est : ~ $D = i + i' - A$ ~ $D = i - i' + A$ ~ $D = r + r'$ ~ $D = nA$ ~ Formule du cours.
Au minimum de déviation d'un prisme : ~ $i = i'$ ~ $r = 0$ ~ $D = A$ ~ $i = 90°$ ~ Le trajet est symétrique.
`,
};
