const R = String.raw;

export default {
  animation: "auto",
  body: R`
## Rayons et indice
:def Indice | $n = \frac{c}{v}$ : le rapport entre la vitesse de la lumière dans le vide et dans le milieu. $n \ge 1$.
L'optique géométrique décrit la lumière par des **rayons**. Dans un milieu homogène ils sont rectilignes.
:def Chemin optique | $L = n \times d$ pour un trajet de longueur $d$ dans un milieu d'indice $n$.
:thm Fermat | Le trajet suivi par la lumière entre deux points rend le chemin optique stationnaire (en général minimal).
Conséquences : propagation rectiligne, retour inverse de la lumière, lois de la réflexion et de la réfraction.
:check La lumière va plus vite dans l'eau que dans le vide. | false | Elle y va moins vite : $n > 1$.

## Lois de Snell-Descartes
:thm Réflexion | Le rayon réfléchi est dans le plan d'incidence et $i' = i$ (en valeur).
:thm Réfraction | Le rayon réfracté est dans le plan d'incidence et $n_1 \sin i_1 = n_2 \sin i_2$.
:ex Un rayon passe de l'air dans le verre ($n = 1{,}5$) avec $i_1 = 30$ degrés.
= $\sin i_2 = \frac{\sin 30}{1{,}5} = \frac{1}{3}$.
= $i_2 \approx 19{,}5$ degrés : le rayon se rapproche de la normale.
:check Les angles sont mesurés par rapport à la surface. | false | Par rapport à la normale.

## Réflexion totale et fibre optique
En passant vers un milieu moins réfringent ($n_2 < n_1$), il n'y a plus de rayon réfracté au-delà d'un angle limite :
> $\sin i_l = \frac{n_2}{n_1}$
Une **fibre optique** guide la lumière par réflexions totales entre un cœur d'indice $n_1$ et une gaine d'indice $n_2 < n_1$.
:def Ouverture numérique | $ON = \sin\theta_{max} = \sqrt{n_1^2 - n_2^2}$, pour une entrée depuis l'air.
:ex Angle limite du verre ($1{,}5$) vers l'air.
= $\sin i_l = \frac{1}{1{,}5}$.
= $i_l \approx 41{,}8$ degrés.
:check La réflexion totale est possible de l'air vers l'eau. | false | Il faut aller vers un milieu moins réfringent.

## Images, stigmatisme
:def Objet et image | Un point objet envoie des rayons sur le système ; le point image est là où les rayons émergents (ou leurs prolongements) se coupent. Il est **réel** si les rayons s'y croisent vraiment, **virtuel** si ce sont leurs prolongements.
:def Stigmatisme | Tous les rayons issus de $A$ passent par une même image $A'$.
:def Aplanétisme | Un petit objet perpendiculaire à l'axe donne une image également perpendiculaire.
Le miroir plan est le seul système rigoureusement stigmatique pour tout point.
:check Une image virtuelle peut être recueillie sur un écran. | false | Aucune lumière ne converge en ce point.

## Approximation de Gauss
On ne garde que les rayons **paraxiaux** : proches de l'axe et peu inclinés. Alors $\sin i \approx \tan i \approx i$ et la loi de la réfraction devient
> $n_1 i_1 = n_2 i_2$
Dans ces conditions les miroirs et dioptres sphériques donnent des images nettes (stigmatisme approché).
:tip Un diaphragme qui élimine les rayons éloignés de l'axe améliore la netteté.
:check L'approximation de Gauss vaut pour des rayons très inclinés. | false | Seulement proches de l'axe et peu inclinés.
`,
  exercises: [
    { title: R`Vitesse`, q: R`Vitesse de la lumière dans un verre d'indice $1{,}5$ ?`, solution: R`$v = \frac{c}{n} = 2 \times 10^8$ m/s.` },
    { title: R`Profondeur apparente`, q: R`Un poisson à $1$ m de profondeur est vu à la verticale. Profondeur apparente ($n = 4/3$) ?`, solution: R`En incidence faible, $h' = \frac{h}{n} = 0{,}75$ m.` },
    { title: R`Lame`, q: R`Un rayon traverse une lame à faces parallèles dans l'air. Direction de sortie ?`, solution: R`$\sin i = n \sin r$ à l'entrée, $n \sin r = \sin i'$ à la sortie : $i' = i$. Le rayon sort parallèle à l'incident, décalé.` },
    { title: R`Fibre`, q: R`Cœur $n_1 = 1{,}50$, gaine $n_2 = 1{,}46$. Ouverture numérique et angle d'acceptance.`, solution: R`$ON = \sqrt{2{,}25 - 2{,}1316} \approx 0{,}344$, soit $\theta_{max} \approx 20{,}1$ degrés.` },
    { title: R`Angle limite`, q: R`Angle limite eau vers air ($n = 1{,}33$).`, solution: R`$\sin i_l = \frac{1}{1{,}33}$, soit $i_l \approx 48{,}8$ degrés.` },
  ],
  quiz: [
    { q: R`La loi de la réfraction est :`, choices: [R`$i_1 = i_2$`, R`$n_1 \sin i_1 = n_2 \sin i_2$`, R`$n_1 i_2 = n_2 i_1$`, R`$\sin i_1 = \sin i_2$`], answer: 1, why: R`Snell-Descartes.` },
    { q: R`L'indice du vide est :`, choices: [R`$0$`, R`$1{,}5$`, R`$1$`, R`$3 \times 10^8$`], answer: 2, why: R`$v = c$.` },
    { q: R`La réflexion totale exige :`, choices: [R`$n_2 < n_1$`, R`$n_2 > n_1$`, R`$n_2 = n_1$`, R`un miroir`], answer: 0, why: R`Vers un milieu moins réfringent.` },
    { q: R`Le principe de Fermat porte sur :`, choices: [R`l'énergie`, R`la couleur`, R`la polarisation`, R`le chemin optique`], answer: 3, why: R`Il est stationnaire.` },
    { q: R`Le seul système rigoureusement stigmatique pour tous les points :`, choices: [R`la lentille`, R`le miroir plan`, R`le dioptre plan`, R`le prisme`], answer: 1, why: R`Propriété du miroir plan.` },
    { q: R`Dans un milieu homogène, la lumière va :`, choices: [R`en arc de cercle`, R`en zigzag`, R`en ligne droite`, R`au hasard`], answer: 2, why: R`Propagation rectiligne.` },
    { q: R`Une image est virtuelle quand :`, choices: [R`les prolongements se coupent`, R`les rayons se coupent`, R`elle est à l'infini`, R`elle est renversée`], answer: 0, why: R`Définition.` },
    { q: R`De l'air vers l'eau, le rayon :`, choices: [R`s'écarte de la normale`, R`ne dévie jamais`, R`est toujours réfléchi`, R`se rapproche de la normale`], answer: 3, why: R`$n_2 > n_1$.` },
  ],
};
