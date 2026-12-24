const R = String.raw;

const fig = (name) => `/td/${name}.png`;

export default [
  {
    id: "electrostatique-td1",
    title: "Électrostatique, série 1 : champ, flux, circulation",
    exercises: [
      {
        title: R`Champ en 1/r²`,
        q: R`Soit $\vec{E} = \frac{k}{r^2}\vec{u}_r$. Calculer $\mathrm{div}\,\vec{E}$ et $\overrightarrow{\mathrm{rot}}\,\vec{E}$, puis montrer que $\vec{E}$ dérive d'un potentiel $V(r)$.`,
        solution: R`Pour un champ radial : $\mathrm{div}\,\vec{E} = \frac{1}{r^2}\frac{d(r^2E_r)}{dr} = 0$ pour $r \ne 0$.
$E_r$ ne dépend que de $r$, donc $\overrightarrow{\mathrm{rot}}\,\vec{E} = \vec{0}$.
Il existe donc $V$ avec $\vec{E} = -\overrightarrow{\mathrm{grad}}\,V$ : $\frac{dV}{dr} = -\frac{k}{r^2}$, d'où $V(r) = \frac{k}{r} + C$.`,
      },
      {
        title: R`Angles solides`,
        q: R`a) Sous quel angle solide voit-on un disque de rayon $R$ depuis un point de son axe à la distance $d$ ? Et un plan infini ?
b) Sous quel angle solide voit-on, depuis le centre, une calotte sphérique de demi-angle $\theta_0$ ?`,
        solution: R`Un cône de demi-angle $\theta_0$ découpe l'angle solide $\Omega = \int_0^{2\pi}\int_0^{\theta_0} \sin\theta\, d\theta\, d\varphi = 2\pi(1-\cos\theta_0)$.
a) $\cos\theta_0 = \frac{d}{\sqrt{d^2+R^2}}$, donc $\Omega = 2\pi\left(1-\frac{d}{\sqrt{d^2+R^2}}\right)$. Quand $R \to \infty$ : $\Omega = 2\pi$.
b) $\Omega = 2\pi(1-\cos\theta_0)$, indépendant du rayon.`,
      },
      {
        title: R`Flux à travers un hémisphère`,
        q: R`Un hémisphère de rayon $a$ est posé sur un plan horizontal dans un champ uniforme $\vec{E} = E\vec{u}_z$. Calculer le flux à travers la base puis à travers la surface courbe.`,
        solution: R`Avec les normales sortantes, la base a pour normale $-\vec{u}_z$ : $\Phi_b = -E\pi a^2$.
Sur la surface courbe, une couronne d'angle $\theta$ a pour aire $2\pi a^2 \sin\theta\, d\theta$ et sa normale fait l'angle $\theta$ avec le champ :
$\Phi_h = \int_0^{\pi/2} E\cos\theta\, 2\pi a^2 \sin\theta\, d\theta = E\pi a^2$.
Le flux total est nul : il n'y a pas de charge à l'intérieur.`,
      },
      {
        title: R`Circulation du champ d'une charge`,
        q: R`Une charge $q>0$ crée $\vec{E}$. Les points $A$, $B$, $C$ sont aux distances $r_A$, $r_B$, $r_C$ avec $r_B = r_C$. Calculer la circulation de $\vec{E}$ de $A$ à $B$ en ligne droite, puis le long de $A \to C \to B$, où $CB$ est un arc de cercle centré sur la charge.`,
        img: fig("elec-serie1-ex4"),
        solution: R`$\vec{E}\cdot d\vec{l} = \frac{q}{4\pi\varepsilon_0}\frac{dr}{r^2}$, donc la circulation de $A$ à $B$ vaut $\frac{q}{4\pi\varepsilon_0}\left(\frac{1}{r_A}-\frac{1}{r_B}\right)$.
Sur $A \to C$ on obtient $\frac{q}{4\pi\varepsilon_0}\left(\frac{1}{r_A}-\frac{1}{r_C}\right)$. Sur l'arc, $\vec{E}$ est perpendiculaire au déplacement : circulation nulle. Comme $r_B=r_C$, le total est le même.
La circulation ne dépend pas du chemin : le champ est conservatif.`,
      },
      {
        title: R`Quatre charges sur un carré`,
        q: R`Aux sommets $A, B, C, D$ d'un carré de côté $a = 1$ m et de centre $O$ : $q_1=q$, $q_2=-2q$, $q_3=2q$, $q_4=-q$. Calculer le champ et le potentiel en $O$, puis la force sur une charge $q'$ placée en $O$.`,
        img: fig("elec-serie1-ex5"),
        solution: R`La distance de chaque sommet à $O$ est $d = \frac{a}{\sqrt{2}}$, donc $d^2 = \frac{a^2}{2}$. Chaque paire de sommets opposés donne un champ sur sa diagonale :
- diagonale $AC$ : $q$ en $A$ et $2q$ en $C$ donnent $k\frac{q}{d^2}$ dirigé de $C$ vers $A$
- diagonale $BD$ : $-2q$ en $B$ et $-q$ en $D$ donnent $k\frac{q}{d^2}$ dirigé de $D$ vers $B$
La somme de ces deux vecteurs est verticale vers le haut : $\vec{E} = \sqrt{2}\,k\frac{q}{d^2}\vec{u}_y = \frac{2\sqrt{2}\,kq}{a^2}\vec{u}_y$.
$V_O = \frac{k}{d}(q-2q+2q-q) = 0$.
$\vec{F} = q'\vec{E}$.`,
      },
      {
        title: R`Volume conique chargé`,
        q: R`Un cône de demi-angle $\theta_0$ découpe, entre les sphères de rayons $R_1<R_2$ de centre $O$, un volume de densité uniforme $\rho>0$. Calculer sa charge $Q$ et la force sur une charge $q_0>0$ placée en $O$.`,
        img: fig("elec-serie1-ex6"),
        solution: R`$Q = \rho\int_{R_1}^{R_2} r^2 dr \int_0^{\theta_0}\sin\theta\, d\theta \int_0^{2\pi} d\varphi = \frac{2\pi\rho}{3}(1-\cos\theta_0)(R_2^3-R_1^3)$.
Par symétrie le champ en $O$ est porté par l'axe du cône. Seule la composante $\cos\theta$ subsiste :
$E_z = -\frac{\rho}{4\pi\varepsilon_0}\int_{R_1}^{R_2}dr\int_0^{\theta_0}\sin\theta\cos\theta\, d\theta\int_0^{2\pi}d\varphi = -\frac{\rho}{4\varepsilon_0}(R_2-R_1)\sin^2\theta_0$.
La force est $\vec{F} = q_0 E_z \vec{u}_z$ : $q_0$ est repoussée à l'opposé du cône.`,
      },
    ],
  },
  {
    id: "electrostatique-td2",
    title: "Électrostatique, série 2 : distributions continues",
    exercises: [
      {
        title: R`Segment et fil chargés`,
        q: R`Un segment $AB$ de longueur $2L$, de densité $\lambda>0$, est porté par $Ox$. $M$ est à la distance $a$ du fil sur $Oy$. a) Champ en $M$. b) Cas où $M$ est sur l'axe de symétrie. c) Fil infini. d) Deux demi-droites alignées séparées d'un intervalle $2d$ : champ sur le plan médiateur à la distance $a$.`,
        img: fig("elec-serie2-ex1"),
        solution: R`Soit $\alpha$ l'angle entre la perpendiculaire $MO$ et la direction de l'élément, de $\alpha_1$ (vers $A$) à $\alpha_2$ (vers $B$). Avec $x = a\tan\alpha$ :
a) $E_x = \frac{\lambda}{4\pi\varepsilon_0 a}(\cos\alpha_2-\cos\alpha_1)$ et $E_y = \frac{\lambda}{4\pi\varepsilon_0 a}(\sin\alpha_2-\sin\alpha_1)$.
b) $\alpha_2 = -\alpha_1 = \alpha_0$ : $E_x = 0$ et $E_y = \frac{\lambda}{2\pi\varepsilon_0 a}\frac{L}{\sqrt{L^2+a^2}}$.
c) $L \to \infty$ : $E = \frac{\lambda}{2\pi\varepsilon_0 a}$.
d) Par superposition : fil infini moins le segment central de longueur $2d$. $E = \frac{\lambda}{2\pi\varepsilon_0 a}\left(1-\frac{d}{\sqrt{d^2+a^2}}\right)$, dirigé du côté de $M$.`,
      },
      {
        title: R`Arcs de cercle`,
        q: R`Un arc de rayon $R$ et d'angle $2\theta$ porte la charge $Q$. a) Densité linéique. b) Champ au centre $O$. c) Cas $\theta = 90^\circ$ et $180^\circ$. d) Deux quarts de cercle formant un demi-cercle, $+\lambda$ à droite et $-\lambda$ à gauche : champ au centre.`,
        img: fig("elec-serie2-ex2"),
        solution: R`a) $\lambda = \frac{Q}{2R\theta}$.
b) Par symétrie, seule la composante sur l'axe de l'arc subsiste, dirigée à l'opposé de l'arc : $E = \frac{\lambda}{4\pi\varepsilon_0 R}\int_{-\theta}^{\theta}\cos\varphi\, d\varphi = \frac{\lambda\sin\theta}{2\pi\varepsilon_0 R}$.
c) Demi-cercle : $E = \frac{\lambda}{2\pi\varepsilon_0 R}$. Anneau : $E = 0$.
d) Les composantes verticales se compensent et les horizontales s'ajoutent : $\vec{E} = -\frac{\lambda}{2\pi\varepsilon_0 R}\vec{u}_x$, du positif vers le négatif.`,
      },
      {
        title: R`Disque chargé et plan percé`,
        q: R`Un disque de rayon $R$ porte $\sigma>0$. $M$ est sur l'axe à la cote $z>0$. a) Champ direct. b) Potentiel. c) Retrouver le champ, puis faire $R \to \infty$. d) Champ d'un plan infini percé d'un trou de rayon $R$.`,
        solution: R`a) $E_z = \frac{\sigma}{2\varepsilon_0}\left(1-\frac{z}{\sqrt{z^2+R^2}}\right)$.
b) $V = \frac{\sigma}{2\varepsilon_0}\left(\sqrt{z^2+R^2}-z\right)$.
c) $E_z = -\frac{dV}{dz}$ redonne a). Pour $R \to \infty$ : $E = \frac{\sigma}{2\varepsilon_0}$.
d) Plan moins disque : $E_z = \frac{\sigma}{2\varepsilon_0}\frac{z}{\sqrt{z^2+R^2}}$.`,
      },
      {
        title: R`Hémisphère chargé`,
        q: R`Champ au centre $O$ d'un hémisphère de rayon $R$ : a) chargé en surface avec $\sigma$ ; b) chargé en volume avec $\rho$. c) En déduire le champ au centre d'une sphère.`,
        solution: R`Le champ est porté par l'axe et dirigé à l'opposé de l'hémisphère (charges positives).
a) $E = \frac{\sigma}{4\pi\varepsilon_0 R^2}\int_0^{2\pi}\int_0^{\pi/2} R^2\sin\theta\cos\theta\, d\theta\, d\varphi = \frac{\sigma}{4\varepsilon_0}$.
b) On empile des coques de densité $\sigma = \rho\, dr$ : $E = \frac{\rho R}{4\varepsilon_0}$.
c) Une sphère est la réunion de deux hémisphères opposés : le champ au centre est nul dans les deux cas.`,
      },
      {
        title: R`Cercle chargé`,
        q: R`Un cercle de rayon $R$ porte la densité $\lambda$. a) Champ en $M$ sur l'axe, à la cote $z$. b) Potentiel. c) Retrouver le champ. d) Champ au centre.`,
        solution: R`a) Toutes les charges sont à la distance $\sqrt{R^2+z^2}$ et les composantes radiales se compensent : $E_z = \frac{\lambda R z}{2\varepsilon_0 (R^2+z^2)^{3/2}}$.
b) $V = \frac{\lambda R}{2\varepsilon_0\sqrt{R^2+z^2}}$.
c) $-\frac{dV}{dz}$ redonne le champ.
d) En $z=0$ le champ est nul : chaque élément est compensé par l'élément opposé.`,
      },
    ],
  },
  {
    id: "electrostatique-td3",
    title: "Électrostatique, série 3 : théorème de Gauss",
    exercises: [
      {
        title: R`Plan et condensateur`,
        q: R`a) Plan infini de densité $\sigma>0$ : direction du champ, puis valeur par Gauss. b) En déduire le champ de deux plans $+\sigma$ et $-\sigma$.`,
        solution: R`a) Par symétrie, $\vec{E}$ est normal au plan et s'en éloigne. Sur un cylindre traversant de base $S$ : $2ES = \frac{\sigma S}{\varepsilon_0}$, donc $E = \frac{\sigma}{2\varepsilon_0}$.
b) Entre les plans les champs s'ajoutent : $E = \frac{\sigma}{\varepsilon_0}$, du plan positif vers le négatif. À l'extérieur ils se compensent : $E=0$.`,
      },
      {
        title: R`Cylindre chargé en surface`,
        q: R`Cylindre de rayon $R$ portant $\sigma$. a) Condition pour appliquer Gauss. b) Champ et potentiel partout. c) Limite $R \to 0$. d) Retrouver ce résultat avec un fil infini.`,
        solution: R`a) Le cylindre doit être infiniment long (en pratique, très long devant $R$).
b) $r<R$ : $E=0$. $r>R$ : $E\, 2\pi r h = \frac{\sigma 2\pi R h}{\varepsilon_0}$, donc $E = \frac{\sigma R}{\varepsilon_0 r}$. Sur la surface, le champ saute de $0$ à $\frac{\sigma}{\varepsilon_0}$.
Le potentiel est continu : $V = V_0$ pour $r \le R$ et $V = V_0 - \frac{\sigma R}{\varepsilon_0}\ln\frac{r}{R}$ pour $r \ge R$.
c) Avec $\lambda = 2\pi R\sigma$ constant : $E = \frac{\lambda}{2\pi\varepsilon_0 r}$.
d) C'est le champ du fil infini obtenu par intégration ou par Gauss.`,
      },
      {
        title: R`Couronne cylindrique`,
        q: R`Couronne infinie de rayons $R_1<R$, densité volumique $\rho>0$. a) Champ partout. b) Est-il continu ? c) Quand $R_1 \to R$ à charge constante : exprimer $\sigma$, retrouver le champ et le potentiel.`,
        img: fig("elec-serie3-ex3"),
        solution: R`a) $r<R_1$ : $E=0$.
$R_1 \le r \le R$ : $E = \frac{\rho(r^2-R_1^2)}{2\varepsilon_0 r}$.
$r>R$ : $E = \frac{\rho(R^2-R_1^2)}{2\varepsilon_0 r}$.
b) Oui, aux deux surfaces : il n'y a pas de charge surfacique.
c) La charge par unité de longueur est conservée : $\sigma = \frac{\rho(R^2-R_1^2)}{2R}$. Alors $E=0$ pour $r<R$ et $E=\frac{\sigma R}{\varepsilon_0 r}$ pour $r>R$.
$V = K$ pour $r\le R$ et $V = K - \frac{\sigma R}{\varepsilon_0}\ln\frac{r}{R}$ au-delà.`,
      },
      {
        title: R`Coque sphérique épaisse`,
        q: R`Charge entre les sphères de rayons $R_1<R_2$ avec $\rho = f(r)$. a) Champ et potentiel. b) Cas $\rho$ constante. c) Cas $R_1=0$.`,
        solution: R`a) Symétrie sphérique : $E(r) = \frac{Q_{int}(r)}{4\pi\varepsilon_0 r^2}$ avec $Q_{int}(r) = \int_{R_1}^{\min(r,R_2)} 4\pi s^2 f(s)\, ds$ pour $r>R_1$, nulle sinon. $V(r) = \int_r^{\infty} E\, ds$.
b) $r<R_1$ : $E=0$ et $V = \frac{\rho(R_2^2-R_1^2)}{2\varepsilon_0}$.
$R_1\le r\le R_2$ : $E = \frac{\rho}{3\varepsilon_0}\left(r-\frac{R_1^3}{r^2}\right)$ et $V = \frac{\rho}{\varepsilon_0}\left(\frac{R_2^2}{2}-\frac{r^2}{6}-\frac{R_1^3}{3r}\right)$.
$r>R_2$ : $E = \frac{\rho(R_2^3-R_1^3)}{3\varepsilon_0 r^2}$ et $V = \frac{\rho(R_2^3-R_1^3)}{3\varepsilon_0 r}$.
c) Boule pleine : à l'intérieur $E=\frac{\rho r}{3\varepsilon_0}$, $V=\frac{\rho}{6\varepsilon_0}(3R_2^2-r^2)$ ; dehors $E=\frac{\rho R_2^3}{3\varepsilon_0 r^2}$, $V=\frac{\rho R_2^3}{3\varepsilon_0 r}$.`,
      },
    ],
  },
  {
    id: "electrocinetique-td",
    title: "Électrocinétique",
    exercises: [
      {
        title: R`Diviseur de courant`,
        q: R`Une source de courant $I_0$ alimente $R_1$ et $R_2$ en parallèle. a) Exprimer $I_2$. b) Comparer au diviseur de tension. c) Que représente la source de courant ?`,
        img: fig("elk-ex1"),
        solution: R`a) $R_1I_1 = R_2I_2$ et $I_0 = I_1+I_2$, donc $I_2 = I_0\frac{R_1}{R_1+R_2}$.
b) Au numérateur figure la résistance de l'autre branche, à l'inverse du diviseur de tension.
c) Un dipôle qui impose son courant. On la réalise avec une source de tension et une grande résistance en série, ou avec un montage à transistor. Elle ne fonctionne que tant que la tension demandée reste dans les limites de l'alimentation.`,
      },
      {
        title: R`Thévenin et Norton`,
        q: R`Deux branches $(E_1,R_1)$ et $(E_2,R_2)$ et une résistance $R_3$ sont en parallèle entre $A$ et $B$. Exprimer $i_2$ par les transformations Thévenin-Norton. $E_1=10$ V, $E_2=5$ V, $R_1=15\,\Omega$, $R_2=10\,\Omega$, $R_3=5\,\Omega$.`,
        img: fig("elk-ex2"),
        solution: R`La branche $(E_1,R_1)$ devient un courant $\frac{E_1}{R_1}$ en parallèle avec $R_1$. Avec $R_3$ on obtient $R_{eq} = \frac{R_1R_3}{R_1+R_3}$, puis on revient à Thévenin : $E_{eq} = \frac{E_1R_3}{R_1+R_3}$.
La maille donne $i_2 = \frac{E_{eq}-E_2}{R_{eq}+R_2} = \frac{E_1R_3-E_2(R_1+R_3)}{R_1R_3+R_2(R_1+R_3)}$.
$E_{eq}=2{,}5$ V, $R_{eq}=3{,}75\,\Omega$, $i_2 \approx -0{,}18$ A : le courant réel va de $B$ vers $A$.`,
      },
      {
        title: R`Théorème de Thévenin`,
        q: R`Reprendre le circuit précédent et exprimer $i_2$ par le théorème de Thévenin.`,
        img: fig("elk-ex2"),
        solution: R`On retire la branche $(E_2,R_2)$. La tension à vide est $E_{th} = E_1\frac{R_3}{R_1+R_3} = 2{,}5$ V. Sources éteintes, $R_{th} = R_1 \parallel R_3 = 3{,}75\,\Omega$.
En rebranchant : $i_2 = \frac{E_{th}-E_2}{R_{th}+R_2} \approx -0{,}18$ A.`,
      },
      {
        title: R`Thévenin en cascade`,
        q: R`Sur le réseau de la figure, déterminer le générateur de Thévenin à gauche de $A_1B_1$, puis à gauche de $A_2B_2$, puis entre $A$ et $B$.`,
        img: fig("elk-ex4"),
        solution: R`À gauche de $A_1B_1$ : la source $2E$ est idéale, la résistance $R$ en parallèle est sans effet. $E_{th1}=2E$, $R_{th1}=0$.
À gauche de $A_2B_2$ : diviseur entre les deux $2R$. $E_{th2}=E$, $R_{th2}=R$.
Jusqu'à $A$ : $R$ en série donne $2R$ ; la source $2E$ orientée vers la gauche donne $-E$ ; la résistance $2R$ en parallèle donne $-\frac{E}{2}$ et $R$ ; la source $E$ vers la gauche donne $E_{th} = -\frac{3E}{2}$ et $R_{th}=R$.`,
      },
      {
        title: R`Superposition`,
        q: R`$E_1=12$ V, $E_2=24$ V, $I=10$ mA, $R = R_2 = 1\,$k$\Omega$. Calculer le courant dans la branche $AB$ par superposition, puis vérifier avec Thévenin.`,
        img: fig("elk-ex5"),
        solution: R`Une source de tension éteinte est un fil, une source de courant éteinte est un circuit ouvert.
$E_1$ seule : $I_1 = \frac{E_1}{3R} = 4$ mA. $E_2$ seule : $I_2 = \frac{E_2}{3R} = 8$ mA. $I$ seule : $I_3 = 0$.
Total : $12$ mA de $A$ vers $B$.
Thévenin : $E_{th} = \frac{E_1+E_2}{2} = 18$ V, $R_{th} = 500\,\Omega$, et $\frac{18}{1500} = 12$ mA.`,
      },
      {
        title: R`Réseau R-2R`,
        q: R`Calculer la résistance vue entre $A$ et $B$, puis les tensions $V_{A_kB}$. À quoi sert ce montage ?`,
        img: fig("elk-ex6"),
        solution: R`En partant de la fin : $R+R = 2R$ en parallèle avec $2R$ donne $R$, et ainsi à chaque étage. Donc $R_{AB} = R + R = 2R$.
Chaque étage est un diviseur par deux : $V_{A_kB} = \frac{V_{AB}}{2^k}$.
Ces poids binaires servent aux convertisseurs numérique-analogique, avec seulement deux valeurs de résistance.`,
      },
      {
        title: R`Pont de Wheatstone`,
        q: R`a) Exprimer $u$. b) Condition d'équilibre et valeur de $R_1$. c) Précision sur $R_1$ si $\vert u \vert<1$ mV. $R_3=100\,\Omega$, $R_4=5$ k$\Omega$, $R_2=1827\,\Omega$, $E=6$ V.`,
        img: fig("elk-ex7"),
        solution: R`a) $u = E\left(\frac{R_2}{R_1+R_2}-\frac{R_4}{R_3+R_4}\right) = E\frac{R_2R_3-R_1R_4}{(R_1+R_2)(R_3+R_4)}$.
b) $u=0$ si $R_1R_4=R_2R_3$ : $R_1 = 36{,}54\,\Omega$.
c) Près de l'équilibre, $\delta R_1 = \frac{\vert u \vert (R_1+R_2)(R_3+R_4)}{E R_4} \approx 0{,}32\,\Omega$, soit environ $0{,}9$ %.`,
      },
    ],
  },
  {
    id: "optique-td",
    title: "Optique géométrique",
    exercises: [
      {
        title: R`Lame à faces parallèles`,
        q: R`Lame de verre $n=1{,}5$, $e=4$ cm, dans l'air, incidence $45^\circ$. Calculer l'angle de réfraction, montrer que le rayon émergent est parallèle à l'incident, établir puis calculer le déplacement latéral $d$.`,
        solution: R`$\sin i_2 = \frac{\sin 45^\circ}{1{,}5}$, donc $i_2 \approx 28{,}1^\circ$.
Sur la seconde face l'incidence vaut $i_2$, donc $\sin i_1' = n\sin i_2 = \sin i_1$ : $i_1' = i_1$.
$d = e\frac{\sin(i_1-i_2)}{\cos i_2} \approx 1{,}32$ cm.`,
      },
      {
        title: R`Prisme et déviation minimale`,
        q: R`Prisme $A=60^\circ$, $n=1{,}52$, dans l'air. Rappeler les formules, puis calculer l'incidence du minimum de déviation et $D_m$.`,
        solution: R`> $\sin i = n\sin r, \quad \sin i' = n\sin r', \quad A = r+r', \quad D = i+i'-A$
Au minimum, le trajet est symétrique : $r=r'=30^\circ$. $\sin i = 1{,}52 \times 0{,}5$, donc $i \approx 49{,}5^\circ$ et $D_m = 2i - A \approx 38{,}9^\circ$.`,
      },
      {
        title: R`Dioptre plan`,
        q: R`Un point est au fond de l'eau ($n=4/3$) à $30$ cm, observé presque à la verticale. Établir la relation de conjugaison et trouver l'image.`,
        solution: R`$n\sin i = \sin r$ et $HA\tan i = HA'\tan r$. Aux petits angles : $\frac{n}{HA} = \frac{1}{HA'}$.
$HA' = 22{,}5$ cm : image virtuelle, remontée de $7{,}5$ cm.`,
      },
      {
        title: R`Dioptre sphérique`,
        q: R`Air vers verre ($n=1{,}5$), $SC = +10$ cm, objet de $1{,}5$ cm à $SA=-30$ cm. Conjugaison, image, foyers, grandissement.`,
        solution: R`> $\frac{n_2}{SA'} - \frac{n_1}{SA} = \frac{n_2-n_1}{SC}$
$\frac{1{,}5}{SA'} = \frac{1}{20}-\frac{1}{30}$, donc $SA' = +90$ cm (réelle).
$SF = -20$ cm, $SF' = +30$ cm. $\gamma = \frac{n_1 SA'}{n_2 SA} = -2$, $A'B' = -3$ cm : renversée et agrandie.`,
      },
      {
        title: R`Miroir concave`,
        q: R`$SC=-40$ cm, objet de $2$ cm. Trouver la distance focale, puis l'image pour $SA=-60$ cm et $SA=-10$ cm.`,
        solution: R`$SF = \frac{SC}{2} = -20$ cm. On utilise $\frac{1}{SA'}+\frac{1}{SA} = \frac{2}{SC}$ et $\gamma = -\frac{SA'}{SA}$.
Pour $-60$ cm : $SA'=-30$ cm, $\gamma=-0{,}5$, image réelle renversée de $1$ cm.
Pour $-10$ cm : $SA'=+20$ cm, $\gamma=+2$, image virtuelle droite de $4$ cm.`,
      },
      {
        title: R`Rétroviseur convexe`,
        q: R`$SC=+2$ m, voiture de $1{,}5$ m à $SA=-10$ m. Position et taille de l'image.`,
        solution: R`$\frac{1}{SA'} = \frac{2}{SC}-\frac{1}{SA} = 1+0{,}1$, donc $SA' \approx +0{,}91$ m (virtuelle).
$\gamma = -\frac{SA'}{SA} = \frac{1}{11}$, image droite d'environ $13{,}6$ cm.`,
      },
      {
        title: R`Lentille convergente`,
        q: R`Vergence $+5\,\delta$, objet de $3$ cm à $OA=-30$ cm. Distance focale, position et taille de l'image.`,
        solution: R`$f' = \frac{1}{5}$ m $= 20$ cm.
$\frac{1}{OA'} = \frac{1}{20}-\frac{1}{30}$, donc $OA' = +60$ cm.
$\gamma = \frac{OA'}{OA} = -2$ : image réelle, renversée, de $6$ cm.`,
      },
      {
        title: R`Silbermann et Bessel`,
        q: R`Objet et écran distants de $D$, lentille de focale $f'$, $x = -OA$. Établir l'équation, la condition $D \ge 4f'$, le cas $D=4f'$, puis la formule de Bessel avec $d$ la distance entre les deux positions.`,
        solution: R`$\frac{1}{D-x}+\frac{1}{x} = \frac{1}{f'}$ donne $x^2 - Dx + Df' = 0$.
$\Delta = D(D-4f') \ge 0$ impose $D \ge 4f'$.
Si $D=4f'$ : $x=2f'$ et $\gamma=-1$.
Si $D>4f'$ : $d = x_2-x_1 = \sqrt{\Delta}$, d'où $f' = \frac{D^2-d^2}{4D}$.`,
      },
      {
        title: R`Doublet`,
        q: R`$f_1'=+10$ cm, $f_2'=-20$ cm, $O_1O_2=5$ cm. Position du foyer image par rapport à $O_2$, vergence et focale équivalentes.`,
        solution: R`$F_1'$ est à $+5$ cm de $O_2$ (objet virtuel). $\frac{1}{O_2F'} = \frac{1}{5}-\frac{1}{20}$, donc $O_2F' \approx 6{,}67$ cm.
Gullstrand : $V = V_1+V_2-eV_1V_2 = 10-5+2{,}5 = 7{,}5\,\delta$. $f' \approx 13{,}3$ cm.`,
      },
      {
        title: R`Microscope`,
        q: R`Objectif $f_1'=5$ mm, oculaire $f_2'=25$ mm, intervalle $\Delta=160$ mm, observation à l'infini. Image intermédiaire, position de l'objet, grandissement de l'objectif, grossissements.`,
        solution: R`L'image intermédiaire est au foyer objet de l'oculaire : $O_1A_1 = f_1'+\Delta = 165$ mm.
$\frac{1}{O_1A} = \frac{1}{165}-\frac{1}{5}$, donc $O_1A \approx -5{,}16$ mm.
$\gamma_1 = -\frac{\Delta}{f_1'} = -32$. $G_{c2} = \frac{250}{25} = 10$. $G = 320$.`,
      },
    ],
  },
];
