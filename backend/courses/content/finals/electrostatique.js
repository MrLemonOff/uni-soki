import { Q, R } from "./question.js";

const P = "optique-principes";
const M = "optique-miroirs-lentilles";

const D2 = R`Deux dioptres sphériques $D_1$ et $D_2$ sont associés comme sur la figure. L'indice du milieu entre les deux dioptres est $n$. Les milieux d'entrée et de sortie sont l'air, d'indice 1.`;

export default [
  {
    id: "optique-cf-2024",
    title: "Optique",
    session: "final",
    year: "2023-2024",
    track: "MIP & PC S2",
    minutes: 90,
    wrong: 0.25,
    files: { correction: "optique-cf-2024-corrige" },
    parts: [
      {
        title: "Dioptres plans",
        items: [
          Q(R`L'indice de l'eau est $\frac43$. La profondeur apparente d'une piscine de profondeur réelle 3 m est :`, ["2,66 m", "*2,25 m", "2 m", "1,5 m"], R`$h' = \frac{h}{n} = 3 \times \frac34 = 2{,}25$ m : vu de l'air, le fond paraît plus proche.`, { pts: 0.5, lesson: M }),
          Q(R`La relation de conjugaison d'un dioptre plan séparant deux milieux transparents d'indices $n_1$ et $n_2$ est :`, [R`$\frac{n_2}{\overline{HA_1}} + \frac{n_1}{\overline{HA_2}} = 0$`, R`$\frac{n_1}{\overline{HA_1}} + \frac{n_2}{\overline{HA_2}} = 0$`, R`$\frac{n_2}{\overline{HA_1}} = \frac{n_1}{\overline{HA_2}}$`, R`*$\frac{n_2}{\overline{HA_2}} = \frac{n_1}{\overline{HA_1}}$`], R`C'est le dioptre sphérique avec un rayon infini. Objet et image sont du même côté.`, { pts: 0.5, lesson: M }),
        ],
      },
      {
        title: "Dioptres sphériques et systèmes centrés",
        intro: D2,
        img: "/finals/optique-cf-2024-dioptres.webp",
        items: [
          Q(R`Sans faire de calcul, le système est équivalent à :`, ["une lentille biconvexe divergente", "une lentille biconcave convergente", "une lentille biconcave divergente", "*une lentille biconvexe convergente"], R`$C_1$ est à droite de $S_1$ et $C_2$ à gauche de $S_2$ : les deux faces sont bombées vers l'extérieur, avec $n > 1$.`, { pts: 0.5, lesson: M }),
          Q(R`À partir de la figure, déterminer la distance focale objet $f_1$ du dioptre $D_1$, l'indice $n$ et la distance focale image $f_1'$.`, [R`$f_1 = 7$ cm, $n = 1{,}43$ et $f_1' = -10$ cm`, R`$f_1 = -12$ cm, $n = 1{,}33$ et $f_1' = 9{,}02$ cm`, R`*$f_1 = -7$ cm, $n = 1{,}43$ et $f_1' = 10$ cm`, R`$f_1 = 12$ cm, $n = 1{,}33$ et $f_1' = -9{,}02$ cm`], R`On lit $\overline{S_1F_1} = -7$ cm et $\overline{S_1C_1} = 3$ cm. $f_1 = -\frac{\overline{S_1C_1}}{n-1}$ donne $n = 1 + \frac37 = 1{,}43$, puis $f_1' = -n f_1 = 10$ cm.`, { lesson: M }),
          Q(R`Déterminer les distances focales objet et image du dioptre $D_2$.`, [R`*$f_2 = -13{,}3$ cm et $f_2' = 9{,}3$ cm`, R`$f_2 = -12{,}12$ cm et $f_2' = 9{,}11$ cm`, R`$f_2 = -12{,}12$ cm et $f_2' = 18{,}18$ cm`, R`$f_2 = -12{,}12$ cm et $f_2' = 16{,}12$ cm`], R`$\overline{S_2C_2} = -4$ cm. $f_2' = \frac{\overline{S_2C_2}}{1-n} = \frac{-4}{-0{,}43} = 9{,}3$ cm et $f_2 = -n f_2' = -13{,}3$ cm.`, { lesson: M }),
          Q(R`Calculer l'intervalle optique $\Delta = \overline{F_1'F_2}$.`, [R`$\Delta = 2{,}3$ cm`, R`*$\Delta = -18{,}3$ cm`, R`$\Delta = 28{,}3$ cm`, R`$\Delta = 8{,}3$ cm`], R`$\Delta = -f_1' + \overline{S_1S_2} + f_2 = -10 + 5 - 13{,}3$.`, { pts: 0.5, lesson: M }),
          Q(R`En déduire la distance focale image du système $\overline{H'F'}$ et sa nature.`, [R`$\overline{H'F'} = +5{,}17$ cm, convergent`, R`*$\overline{H'F'} = +5{,}08$ cm, convergent`, R`$\overline{H'F'} = -5{,}17$ cm, divergent`, R`$\overline{H'F'} = -5{,}08$ cm, divergent`], R`$\overline{H'F'} = -\frac{f_1' f_2'}{\Delta} = \frac{10 \times 9{,}3}{18{,}3} = 5{,}08$ cm, positif donc convergent.`, { lesson: M }),
        ],
      },
      {
        title: "Réfraction et réflexion",
        items: [
          Q(R`Un prisme en forme de triangle équilatéral a pour indice $n = 1{,}5$. Le rayon $R_1$ arrive sur la face $AB$ avec l'incidence $i = 27$ degrés. Calculer l'angle limite sur la face $AC$ et suivre le rayon. On en déduit que :`, ["il y a réflexion totale sur la face d'entrée AB", "*il y a réflexion totale sur la face de sortie AC", "*un rayon ressort par la base BC", "il y a réflexion totale sur la base BC"], R`$\sin r = \frac{\sin 27}{1{,}5}$ donc $r = 17{,}6$ degrés et $r' = 60 - r = 42{,}4$ degrés, plus que l'angle limite $41{,}8$ : réflexion totale sur $AC$. Sur $BC$ l'incidence vaut $17{,}6$ degrés : le rayon sort.`, { pts: 1.5, img: "/finals/optique-cf-2024-prisme.webp", lesson: P }),
          Q(R`Un cylindre de verre d'indice $n = \sqrt2$ est placé dans l'air. Un rayon tombe sur sa base avec l'incidence $\theta_1 = 45$ degrés. Quelles sont les réponses correctes ?`, [R`*$\delta_1 = 30$ degrés`, "Il n'y a pas de réflexion totale sur la face cylindrique", R`$\delta_2 = 30$ degrés`, R`$\delta_1 = 60$ degrés`, R`$\theta_2 = 30$ degrés`, R`*$\theta_2 = 45$ degrés`, R`*$\delta_2 = 60$ degrés`, "*Il y a réflexion totale sur la face cylindrique"], R`$\sin\delta_1 = \frac{\sin 45}{\sqrt2} = \frac12$. Alors $\delta_2 = 90 - 30 = 60$ degrés, plus que l'angle limite $45$. Par symétrie le rayon ressort avec $\theta_2 = 45$ degrés.`, { pts: 2, img: "/finals/optique-cf-2024-fibre.webp", lesson: P }),
        ],
      },
      {
        title: "Lentilles minces sphériques",
        items: [
          Q(R`Un objet réel est placé à 4 cm d'une lentille convergente de distance focale image 6 cm. L'image est telle que :`, [R`$\overline{OA'} = -2{,}4$ cm, virtuelle, renversée, $\gamma = -2$`, R`*$\overline{OA'} = -12$ cm, virtuelle, droite, $\gamma = 3$`, R`$\overline{OA'} = 2{,}4$ cm, virtuelle, droite, $\gamma = 2$`, R`$\overline{OA'} = 12$ cm, virtuelle, renversée, $\gamma = -3$`], R`$\frac{1}{\overline{OA'}} = \frac16 - \frac14 = -\frac{1}{12}$ et $\gamma = \frac{-12}{-4} = 3$. L'objet est entre $F$ et $O$ : c'est la loupe.`, { lesson: M }),
          Q(R`Un objet virtuel est placé à 15 cm d'une lentille divergente de distance focale image $-10$ cm. L'image est telle que :`, [R`$\overline{OA'} = -6$ cm, virtuelle, renversée, $\gamma = -0{,}4$`, R`$\overline{OA'} = 6$ cm, virtuelle, droite, $\gamma = 0{,}4$`, R`$\overline{OA'} = 30$ cm, virtuelle, droite, $\gamma = 2$`, R`*$\overline{OA'} = -30$ cm, virtuelle, renversée, $\gamma = -2$`], R`Objet virtuel : $\overline{OA} = +15$ cm. $\frac{1}{\overline{OA'}} = -\frac{1}{10} + \frac{1}{15} = -\frac{1}{30}$.`, { lesson: M }),
          Q(R`Un objet réel est placé à 15 cm d'une lentille de distance focale image $-10$ cm. L'image est telle que :`, [R`*$\overline{OA'} = -6$ cm, réelle, droite, $\gamma = 0{,}4$`, R`$\overline{OA'} = -30$ cm, virtuelle, renversée, $\gamma = -2$`, R`$\overline{OA'} = 30$ cm, virtuelle, droite, $\gamma = 2$`, R`$\overline{OA'} = 6$ cm, réelle, renversée, $\gamma = -0{,}4$`], R`$\frac{1}{\overline{OA'}} = -\frac{1}{10} - \frac{1}{15} = -\frac16$ et $\gamma = \frac{-6}{-15} = 0{,}4$.`, { lesson: M, note: R`Le sujet écrit « réelle », mais $\overline{OA'} < 0$ : l'image est virtuelle. Position et grandissement sont justes, c'est bien la réponse attendue.` }),
          Q(R`Une lentille mince forme l'image d'un objet virtuel situé à 15 cm. L'image est virtuelle, à 30 cm de la lentille. La vergence est :`, [R`$V = 0{,}15\ \delta$`, R`$V$ infinie`, R`$V = +10\ \delta$`, R`*$V = -10\ \delta$`, R`$V = 0{,}5\ \delta$`], R`$V = \frac{1}{\overline{OA'}} - \frac{1}{\overline{OA}} = \frac{1}{-0{,}30} - \frac{1}{0{,}15} = -10\ \delta$.`, { lesson: M }),
          Q(R`Deux lentilles minces accolées de vergences $-3$ et $+5$ dioptries forment une lentille mince de distance focale image :`, [R`$f' = +5$ m`, R`$f' = -0{,}5$ m`, R`*$f' = +0{,}5$ m`, R`$f' = -5$ m`], R`Accolées, les vergences s'ajoutent : $V = 2\ \delta$ et $f' = \frac12$ m.`, { lesson: M }),
          Q(R`Deux lentilles minces de vergences $-3$ et $+5$ dioptries sont séparées de 5 cm dans l'air. La vergence du doublet est :`, [R`$V = +8{,}75\ \delta$`, R`$V = +1{,}25\ \delta$`, R`$V = +7{,}25\ \delta$`, R`*$V = +2{,}75\ \delta$`], R`Formule de Gullstrand : $V = V_1 + V_2 - eV_1V_2 = 2 + 0{,}05 \times 15 = 2{,}75\ \delta$.`, { lesson: M }),
        ],
      },
      {
        title: "Miroirs sphériques",
        items: [
          Q(R`Un objet est situé dans le plan focal objet d'un miroir concave de centre $C$. Où se trouve son image ?`, ["*À l'infini", "Exactement en C", "Exactement dans le plan focal image", "Derrière le miroir"], R`Les rayons issus d'un point du plan focal objet ressortent parallèles.`, { pts: 0.5, lesson: M }),
          Q(R`Le rayon de courbure d'un miroir concave est 2 m. Sa distance focale $\overline{SF'}$ est :`, [R`*$-1$ m`, R`$-2$ m`, R`$+2$ m`, R`$+1$ m`], R`$\overline{SF'} = \frac{\overline{SC}}{2}$, et $\overline{SC} < 0$ pour un miroir concave.`, { pts: 0.5, lesson: M }),
          Q(R`Un objet réel est placé à $\overline{SA} = \frac{3\,\overline{SC}}{4}$ devant un miroir concave. Son image est :`, [R`réelle, droite, $\gamma = 0{,}4$`, R`*réelle, renversée, $\gamma = -2$`, R`réelle, droite, $\gamma = 2$`, R`réelle, renversée, $\gamma = -0{,}4$`], R`$\frac{1}{\overline{SA'}} = \frac{2}{\overline{SC}} - \frac{4}{3\overline{SC}} = \frac{2}{3\overline{SC}}$, donc $\overline{SA'} = \frac32\overline{SC}$ et $\gamma = -\frac{\overline{SA'}}{\overline{SA}} = -2$.`, { lesson: M }),
          Q(R`Un objet réel est placé à la distance $\frac34 R$ devant un miroir convexe de rayon $R$. Son image est :`, [R`virtuelle, renversée, $\gamma = -2$`, R`virtuelle, droite, $\gamma = 2$`, R`*virtuelle, droite, $\gamma = 0{,}4$`, R`virtuelle, renversée, $\gamma = -0{,}4$`], R`$\overline{SA} = -\frac34 R$ : $\frac{1}{\overline{SA'}} = \frac2R + \frac{4}{3R} = \frac{10}{3R}$, donc $\overline{SA'} = 0{,}3R$ et $\gamma = \frac{0{,}3}{0{,}75} = 0{,}4$.`, { lesson: M, note: R`Le sujet écrit $\overline{SA} = \frac{3\overline{SC}}{4}$ : pour un objet réel devant un miroir convexe, c'est une distance, le signe est négatif.` }),
          Q(R`Vous vous regardez dans un miroir concave de rayon de courbure 5 m, tenu à la main. Votre image est :`, ["*virtuelle, droite et plus grande que l'objet", "réelle, renversée et plus grande que l'objet", "réelle, renversée et plus petite que l'objet", "virtuelle, droite et plus petite que l'objet"], R`À bout de bras vous êtes entre le foyer (2,5 m) et le sommet : le miroir grossit.`, { lesson: M }),
        ],
      },
    ],
  },
  {
    id: "optique-cf-2023",
    title: "Optique",
    session: "final",
    year: "2022-2023",
    track: "SMPC S2",
    minutes: 90,
    wrong: 0.25,
    files: { correction: "optique-cf-2023-corrige" },
    parts: [
      {
        title: "Dioptres sphériques",
        intro: R`On considère un dioptre sphérique divergent de centre $C$, de sommet $S$ et de rayon $R = 3$ cm. Il sépare deux milieux d'indices $n_1 = 1{,}5$ (entrée) et $n_2 = 1$ (sortie).`,
        items: [
          Q(R`Déterminer la position $\overline{SA'}$ de l'image $A'B'$ d'un objet $AB$ en fonction de $n_1$, $n_2$, $\gamma$ et $\overline{SC}$.`, [R`$\overline{SA'} = \frac{(\gamma+1)n_1}{n_1-n_2}\overline{SC}$`, R`$\overline{SA'} = \frac{(\gamma-1)n_1}{n_1-n_2}\overline{SC}$`, R`*$\overline{SA'} = \frac{(\gamma-1)n_2}{n_1-n_2}\overline{SC}$`, R`$\overline{SA'} = \frac{(\gamma+1)n_2}{n_1-n_2}\overline{SC}$`], R`$\gamma = \frac{n_1\overline{SA'}}{n_2\overline{SA}}$ donne $\frac{n_1}{\overline{SA}} = \frac{\gamma n_2}{\overline{SA'}}$. On remplace dans $\frac{n_2}{\overline{SA'}} - \frac{n_1}{\overline{SA}} = \frac{n_2-n_1}{\overline{SC}}$.`, { pts: 1.5, lesson: M }),
          Q(R`Trouver $\overline{SA}$ pour que l'image soit **droite** et **deux fois plus petite** que l'objet. Préciser la nature de l'image.`, [R`*$\overline{SA} = -9$ cm, image virtuelle`, R`$\overline{SA} = +3$ cm, image réelle`, R`$\overline{SA} = +9$ cm, image réelle`, R`$\overline{SA} = -3$ cm, image virtuelle`], R`Divergent avec $n_1 > n_2$ : $\overline{SC} = +3$ cm. $\overline{SA'} = \frac{-0{,}5 \times 1}{0{,}5} \times 3 = -3$ cm et $\overline{SA} = \frac{n_1\overline{SA'}}{n_2\gamma} = -9$ cm.`, { pts: 1.5, lesson: M }),
          Q(R`Ce dioptre donne d'un objet $AB$ de hauteur 3 cm une image droite de hauteur 9 cm. Déterminer $\overline{SA'}$ et la nature de l'image.`, [R`$\overline{SA'} = -15$ cm, virtuelle`, R`$\overline{SA'} = +15$ cm, réelle`, R`$\overline{SA'} = -12$ cm, virtuelle`, R`*$\overline{SA'} = +12$ cm, réelle`], R`$\gamma = 3$ : $\overline{SA'} = \frac{2 \times 1}{0{,}5} \times 3 = 12$ cm. Positif : l'image est réelle.`, { lesson: M }),
        ],
      },
      {
        title: "Lentilles minces sphériques",
        intro: R`Une lentille a pour distance focale image $f' = 2$ cm. Un objet réel droit $AB$, de hauteur $h = 1{,}5$ mm, est placé à 3 cm du centre optique $O$.`,
        items: [
          Q(R`Construire l'image $A'B'$ au brouillon. Quelle est sa nature ?`, ["Virtuelle renversée", "Virtuelle droite", "Réelle droite", "*Réelle renversée"], R`L'objet est entre $2f'$ et $f'$ d'une lentille convergente : image réelle, renversée et agrandie.`, { lesson: M }),
          Q(R`Déterminer la position de l'image par rapport à $O$.`, [R`$\overline{OA'} = -6$ cm`, R`*$\overline{OA'} = +6$ cm`, R`$\overline{OA'} = -7{,}5$ cm`, R`$\overline{OA'} = +7{,}5$ cm`], R`$\frac{1}{\overline{OA'}} = \frac12 - \frac13 = \frac16$.`, { lesson: M }),
          Q(R`Déterminer le grandissement $\gamma$ et les caractéristiques de l'image.`, [R`$\gamma = +0{,}5$, droite et plus petite`, R`*$\gamma = -2$, renversée et plus grande`, R`$\gamma = +2$, droite et plus grande`, R`$\gamma = -0{,}5$, renversée et plus petite`], R`$\gamma = \frac{\overline{OA'}}{\overline{OA}} = \frac{6}{-3} = -2$.`, { lesson: M }),
          Q(R`En déduire la taille $\overline{A'B'}$ de l'image.`, [R`$+3$ mm`, R`$+0{,}75$ mm`, R`$-0{,}75$ mm`, R`*$-3$ mm`], R`$\overline{A'B'} = \gamma\,\overline{AB} = -2 \times 1{,}5$ mm.`, { lesson: M }),
        ],
      },
      {
        title: "Miroirs sphériques",
        items: [
          Q(R`Rappeler les relations du grandissement linéaire d'un miroir sphérique.`, [R`*$\gamma = -\frac{\overline{SA'}}{\overline{SA}} = \frac{\overline{CA'}}{\overline{CA}} = -\frac{\overline{SF}}{\overline{FA}} = -\frac{\overline{FA'}}{\overline{SF}}$`, R`$\gamma = -\frac{\overline{SA'}}{\overline{SA}} = -\frac{\overline{CA'}}{\overline{CA}} = \frac{\overline{SF}}{\overline{FA}} = -\frac{\overline{FA'}}{\overline{SF}}$`, R`$\gamma = \frac{\overline{SA'}}{\overline{SA}} = \frac{\overline{CA'}}{\overline{CA}} = -\frac{\overline{SF}}{\overline{FA}} = -\frac{\overline{FA'}}{\overline{SF}}$`, R`$\gamma = -\frac{\overline{SA'}}{\overline{SA}} = \frac{\overline{CA'}}{\overline{CA}} = \frac{\overline{SF}}{\overline{FA}} = \frac{\overline{FA'}}{\overline{SF}}$`], R`Un signe moins avec l'origine au sommet, un signe plus avec l'origine au centre, un signe moins avec l'origine au foyer.`, { pts: 1.5, lesson: M }),
          Q(R`On considère un miroir sphérique concave de rayon $R = 0{,}9$ m. Donner la valeur algébrique du rayon et la distance focale.`, [R`$\overline{SC} = 0{,}9$ m et $f = f' = 0{,}45$ m`, R`$\overline{SC} = 0{,}9$ m et $f = f' = -0{,}45$ m`, R`*$\overline{SC} = -0{,}9$ m et $f = f' = -0{,}45$ m`, R`$\overline{SC} = -0{,}9$ m et $f = f' = 0{,}45$ m`], R`Concave : le centre est devant le miroir, donc $\overline{SC} < 0$, et $f = \frac{\overline{SC}}{2}$.`, { lesson: M }),
          Q(R`Pour ce miroir, où est l'objet dont l'image est droite et deux fois plus petite ? Où est l'image ?`, [R`$\gamma = 2$, $\overline{SA} = +0{,}45$ m et $\overline{SA'} = 0{,}9$ m`, R`$\gamma = 0{,}5$, $\overline{SA} = -0{,}6$ m et $\overline{SA'} = -0{,}30$ m`, R`*$\gamma = 0{,}5$, $\overline{SA} = +0{,}45$ m et $\overline{SA'} = -0{,}225$ m`, R`$\gamma = 2$, $\overline{SA} = -0{,}45$ m et $\overline{SA'} = 0{,}9$ m`], R`$\overline{SA'} = -\frac{\overline{SA}}{2}$ dans $\frac{1}{\overline{SA}} + \frac{1}{\overline{SA'}} = \frac{2}{\overline{SC}}$ donne $-\frac{1}{\overline{SA}} = -2{,}22$.`, { pts: 1.5, lesson: M }),
          Q(R`Quelle est la nature de l'objet et celle de l'image de la question précédente ?`, ["Objet réel et image virtuelle", "*Objet virtuel et image réelle", "Objet réel et image réelle", "Objet virtuel et image virtuelle"], R`$\overline{SA} > 0$ : l'objet est derrière le miroir, virtuel. $\overline{SA'} < 0$ : l'image est devant, réelle.`, { lesson: M }),
          Q(R`Quelle construction géométrique correspond à cette situation ?`, ["Schéma 4", "Schéma 1", "*Schéma 3", "Schéma 2"], R`Il faut un miroir concave ($C$ et $F$ à gauche), un objet derrière le miroir et une image plus petite devant.`, { img: "/finals/optique-cf-2023-miroirs.webp", lesson: M }),
          Q(R`Un objet se trouve à 6 cm derrière un miroir sphérique, qui en donne une image droite et réduite quatre fois. Déterminer la position de l'image, le rayon du miroir et leurs natures.`, [R`$\overline{SA'} = +1{,}5$ cm, $\overline{SC} = -4$ cm, objet réel, image virtuelle, miroir convexe`, R`$\overline{SA'} = +1{,}5$ cm, $\overline{SC} = 4$ cm, objet virtuel, image réelle, miroir convexe`, R`$\overline{SA'} = -1{,}5$ cm, $\overline{SC} = 4$ cm, objet virtuel, image réelle, miroir concave`, R`*$\overline{SA'} = -1{,}5$ cm, $\overline{SC} = -4$ cm, objet virtuel, image réelle, miroir concave`], R`$\gamma = \frac14 = -\frac{\overline{SA'}}{6}$ donc $\overline{SA'} = -1{,}5$ cm, puis $\frac{2}{\overline{SC}} = \frac16 - \frac{1}{1{,}5} = -\frac12$.`, { pts: 1.5, lesson: M }),
        ],
      },
      {
        title: "Systèmes centrés",
        intro: D2,
        img: "/finals/optique-cf-2023-dioptres.webp",
        items: [
          Q(R`À partir de la figure, déterminer la distance focale objet $f_2$ du dioptre $D_2$, l'indice $n$ et la distance focale image $f_2'$.`, [R`*$f_2 = -12$ cm, $n = 1{,}33$ et $f_2' = 9{,}02$ cm`, R`$f_2 = -7$ cm, $n = 1{,}75$ et $f_2' = 4$ cm`, R`$f_2 = 12$ cm, $n = 1{,}33$ et $f_2' = -9{,}02$ cm`, R`$f_2 = 7$ cm, $n = 1{,}75$ et $f_2' = -4$ cm`], R`On lit $\overline{S_2F_2} = -12$ cm et $\overline{S_2C_2} = -3$ cm. $f_2 = \frac{n \times 3}{1-n} = -12$ donne $n = \frac43$, puis $f_2' = -\frac{f_2}{n}$.`, { lesson: M }),
          Q(R`Déterminer les distances focales objet et image du dioptre $D_1$.`, [R`*$f_1 = -12{,}12$ cm et $f_1' = 16{,}12$ cm`, R`$f_1 = -12{,}12$ cm et $f_1' = 8{,}08$ cm`, R`$f_1 = -12{,}12$ cm et $f_1' = 9{,}11$ cm`, R`$f_1 = -12{,}12$ cm et $f_1' = 18{,}18$ cm`], R`$\overline{S_1C_1} = 4$ cm : $f_1 = -\frac{4}{0{,}33} = -12{,}12$ cm et $f_1' = -n f_1$.`, { lesson: M }),
          Q(R`Calculer l'intervalle optique $\Delta = \overline{F_1'F_2}$.`, [R`$5{,}11$ cm`, R`$11$ cm`, R`*$-23{,}12$ cm`, R`$32{,}8$ cm`], R`$\Delta = -16{,}12 + 5 - 12$, avec $\overline{S_1S_2} = 5$ cm.`, { pts: 0.5, lesson: M }),
          Q(R`Calculer la position du foyer principal objet $F$ du système par rapport à $D_1$.`, [R`$\overline{S_1F} = -7{,}88$ cm`, R`$\overline{S_1F} = -7{,}34$ cm`, R`*$\overline{S_1F} = -3{,}67$ cm`, R`$\overline{S_1F} = -20{,}57$ cm`], R`$\overline{F_1F} = \frac{f_1 f_1'}{\Delta} = \frac{-195{,}4}{-23{,}12} = 8{,}45$ cm, donc $\overline{S_1F} = -12{,}12 + 8{,}45$.`, { lesson: M }),
          Q(R`Déterminer la position du plan principal objet par rapport à $D_1$.`, [R`$\overline{S_1H} = -9{,}96$ cm`, R`$\overline{S_1H} = -14{,}28$ cm`, R`*$\overline{S_1H} = 2{,}62$ cm`, R`$\overline{S_1H} = -1{,}59$ cm`], R`$\overline{HF} = \frac{f_1 f_2}{\Delta} = -6{,}29$ cm et $\overline{S_1H} = \overline{S_1F} - \overline{HF} = -3{,}67 + 6{,}29$.`, { lesson: M }),
          Q(R`Déterminer la distance focale image du système $\overline{H'F'}$ et sa nature.`, [R`$+13{,}22$ cm, convergent`, R`*$+6{,}22$ cm, convergent`, R`$-13{,}22$ cm, divergent`, R`$-6{,}22$ cm, divergent`], R`$\overline{H'F'} = -\frac{f_1' f_2'}{\Delta} \approx 6{,}3$ cm selon les arrondis : positif, donc convergent.`, { lesson: M }),
          Q(R`On place un objet de hauteur 3 cm tel que $\overline{S_1A} = -2{,}5$ cm. Calculer $\overline{H'A'}$ avec la relation de conjugaison du système centré.`, [R`$-17{,}79$ cm`, R`$+17{,}79$ cm`, R`$+27{,}35$ cm`, R`*$-27{,}35$ cm`], R`$\overline{HA} = -2{,}62 - 2{,}5 = -5{,}12$ cm. $\frac{1}{\overline{H'A'}} = \frac{1}{f'} + \frac{1}{\overline{HA}}$ : l'objet est juste avant le foyer, l'image est virtuelle et loin.`, { lesson: M }),
          Q(R`Calculer le grandissement linéaire $\gamma$ de ce système.`, [R`$+1{,}28$`, R`$+1{,}17$`, R`$+0{,}35$`, R`*$+5{,}38$`], R`$\gamma = \frac{\overline{H'A'}}{\overline{HA}} = \frac{-27{,}35}{-5{,}12} \approx 5{,}3$ : la proposition la plus proche est la dernière.`, { lesson: M }),
        ],
      },
      {
        title: "Dioptres plans",
        items: [
          Q(R`La relation de conjugaison d'un dioptre plan séparant deux milieux d'indices $n_1$ et $n_2$ est :`, [R`*$\frac{\overline{HA_2}}{n_2} = \frac{\overline{HA_1}}{n_1}$`, R`$\frac{n_1}{\overline{HA_1}} + \frac{n_2}{\overline{HA_2}} = 0$`, R`$\frac{n_2}{\overline{HA_1}} + \frac{n_1}{\overline{HA_2}} = 0$`, R`$\frac{\overline{HA_1}}{n_2} = \frac{\overline{HA_2}}{n_1}$`], R`Chaque distance va avec l'indice de son propre milieu.`, { pts: 0.5, lesson: M }),
          Q(R`Un pêcheur dont les yeux sont à $d_1 = 1{,}20$ m au-dessus de l'eau voit, sur la même verticale, un poisson situé à $d_2 = 1{,}40$ m sous la surface ($n = \frac43$). À quelle distance $h$ voit-il le poisson ?`, [R`$h = d_2 + nd_1 = 3{,}00$ m`, R`$h = d_2 + \frac{d_1}{n} = 2{,}30$ m`, R`$h = d_1 + nd_2 = 3{,}07$ m`, R`*$h = d_1 + \frac{d_2}{n} = 2{,}25$ m`], R`Vu de l'air, le poisson paraît à la profondeur $\frac{d_2}{n} = 1{,}05$ m.`, { img: "/finals/optique-cf-2023-pecheur.webp", lesson: M }),
          Q(R`À quelle distance $h'$ de l'œil du poisson se trouve l'image du pêcheur ?`, [R`$h' = nd_2 + d_1 = 3{,}07$ m`, R`*$h' = nd_1 + d_2 = 3{,}00$ m`, R`$h' = d_2 + \frac{d_1}{n} = 2{,}30$ m`, R`$h' = d_1 + \frac{d_2}{n} = 2{,}25$ m`], R`Dans l'autre sens, le poisson voit le pêcheur plus loin : $nd_1 = 1{,}60$ m au-dessus de l'eau.`, { lesson: M }),
          Q(R`À quelle profondeur $d'$ doit se trouver le poisson pour que son image soit décalée de $x = 25$ cm ?`, [R`$d' = \frac{(n-1)x}{n} = 0{,}06$ m`, R`$d' = \frac{nx}{n+1} = 0{,}14$ m`, R`$d' = \frac{(n+1)x}{n} = 0{,}44$ m`, R`*$d' = \frac{nx}{n-1} = 1$ m`], R`Le décalage est $x = d' - \frac{d'}{n} = d'\frac{n-1}{n}$.`, { lesson: M }),
        ],
      },
    ],
  },
  {
    id: "optique-cr-2023",
    title: "Optique",
    session: "retake",
    year: "2022-2023",
    track: "SMPC S2",
    minutes: 90,
    wrong: 0.25,
    files: { correction: "optique-cr-2023-corrige" },
    parts: [
      {
        title: "Défauts de l'œil",
        intro: "Pour un œil normal, l'intervalle de vision distincte va de 25 cm à l'infini.",
        items: [
          Q("Un œil myope est un œil dont le cristallin :", ["n'est pas assez convergent, et l'image d'un point à l'infini se forme derrière la rétine", "*est trop convergent, et l'image d'un point à l'infini se forme devant la rétine", "n'est pas assez convergent, et l'image d'un point à l'infini se forme devant la rétine", "est trop convergent, et l'image d'un point à l'infini se forme derrière la rétine"], "Trop convergent : les rayons se croisent trop tôt, avant la rétine. Le myope voit mal de loin.", { lesson: M }),
          Q("Un œil hypermétrope est un œil dont le cristallin :", ["est trop convergent, et l'image d'un point à l'infini se forme devant la rétine", "est trop convergent, et l'image d'un point à l'infini se forme derrière la rétine", "n'est pas assez convergent, et l'image d'un point à l'infini se forme devant la rétine", "*n'est pas assez convergent, et l'image d'un point à l'infini se forme derrière la rétine"], "C'est le défaut inverse de la myopie.", { lesson: M }),
          Q("Une personne a un punctum remotum (PR) réel, à 90 cm, et un punctum proximum (PP) à 12 cm. Quel est le défaut, et quel verre faut-il pour voir nettement les objets lointains sans accommoder ?", ["Œil myope, lentille convergente", "*Œil myope, lentille divergente", "Œil hypermétrope, lentille convergente", "Œil hypermétrope, lentille divergente"], "Le PR n'est pas à l'infini : l'œil est myope. Un verre divergent ramène l'infini au PR.", { lesson: M }),
          Q("Une personne a un punctum remotum (PR) virtuel et un punctum proximum (PP) à 45 cm. Quel est le défaut, et quel verre faut-il ?", ["*Œil hypermétrope, lentille convergente", "Œil myope, lentille convergente", "Œil myope, lentille divergente", "Œil hypermétrope, lentille divergente"], "PR virtuel et PP plus loin que 25 cm : hypermétropie, corrigée par un verre convergent.", { lesson: M }),
        ],
      },
      {
        title: "Dioptres sphériques",
        intro: R`On considère un dioptre sphérique de centre $C$, de sommet $S$ et de rayon $\overline{SC} = -5$ cm. Il sépare deux milieux d'indices $n$ (entrée) et $n'$ (sortie).`,
        items: [
          Q(R`Donner la relation entre les distances focales et les indices.`, [R`$n'f' = -nf$`, R`*$nf' = -n'f$`, R`$n'f' = nf$`, R`$nf' = n'f$`], R`$\frac{f'}{f} = -\frac{n'}{n}$ : chaque distance focale est proportionnelle à l'indice de son milieu.`, { pts: 0.5, lesson: M }),
          Q(R`La distance focale image est $\overline{SF'} = -10$ cm. Trouver la relation entre $n$ et $n'$ et la nature du dioptre.`, [R`$n' = 1{,}5n$, divergent car le centre est dans le milieu le moins réfringent`, R`$n = 2n'$, convergent car le centre est dans le milieu le plus réfringent`, R`$n = 1{,}5n'$, convergent car le centre est dans le milieu le plus réfringent`, R`*$n' = 2n$, divergent car le centre est dans le milieu le moins réfringent`], R`$\overline{SF'} = \frac{n'\,\overline{SC}}{n'-n}$ : $-10(n'-n) = -5n'$ donne $n' = 2n$. $f' < 0$ : divergent.`, { lesson: M }),
          Q(R`Un objet réel placé à 2 cm du sommet a une image droite avec $\gamma = 0{,}75$. Déterminer $\overline{SA'}$ et la nature de l'image.`, [R`*$\overline{SA'} = -3$ cm, virtuelle`, R`$\overline{SA'} = +0{,}75$ cm, réelle`, R`$\overline{SA'} = +3$ cm, réelle`, R`$\overline{SA'} = -0{,}75$ cm, réelle`], R`$\gamma = \frac{n\,\overline{SA'}}{n'\,\overline{SA}}$ donc $\overline{SA'} = 0{,}75 \times 2 \times (-2) = -3$ cm.`, { lesson: M }),
        ],
      },
      {
        title: "Miroirs plans et sphériques",
        items: [
          Q("Vous vous regardez dans un miroir plan. Votre image est :", ["*virtuelle, derrière le miroir, droite et de même taille", "réelle, derrière le miroir, renversée et de même taille", "réelle, sur la surface du miroir, droite et de même taille", "virtuelle, sur la surface du miroir, droite et agrandie"], "Le miroir plan donne le symétrique de l'objet par rapport à sa surface.", { pts: 0.5, lesson: M }),
          Q("Vous vous regardez dans un miroir convexe de rayon 5 m, tenu à la main. Votre image est :", ["virtuelle, droite et plus grande que l'objet", "réelle, renversée et plus petite que l'objet", "*virtuelle, droite et plus petite que l'objet", "réelle, renversée et plus grande que l'objet"], "Un miroir convexe donne toujours, d'un objet réel, une image virtuelle, droite et réduite (rétroviseur).", { lesson: M }),
          Q("Vous vous regardez dans un miroir concave de rayon 5 m, tenu à la main. Votre image est :", ["*virtuelle, droite et plus grande que l'objet", "virtuelle, droite et plus petite que l'objet", "réelle, renversée et plus grande que l'objet", "réelle, renversée et plus petite que l'objet"], "Vous êtes entre le foyer (2,5 m) et le miroir : il grossit, comme un miroir de maquillage.", { lesson: M }),
          Q(R`Un miroir sphérique $M$, de sommet $S$ et de centre $C$, a pour rayon $\overline{SC} = 4$ cm. Est-il convergent ou divergent ?`, [R`Concave et divergent car $\overline{SC} > 0$`, R`*Convexe et divergent car $\overline{SC} > 0$`, R`Concave et convergent car $\overline{SC} > 0$`, R`Convexe et convergent car $\overline{SC} > 0$`], R`$\overline{SC} > 0$ : le centre est derrière le miroir.`, { pts: 0.5, lesson: M }),
          Q(R`Pour ce miroir $M$, trouver la position de l'objet dont l'image est droite et 3 fois plus grande. Préciser les natures.`, [R`*$\overline{SA} = \frac43$ cm, objet virtuel et image réelle`, R`$\overline{SA} = \frac34$ cm, objet réel et image virtuelle`, R`$\overline{SA} = \frac43$ cm, objet virtuel et image virtuelle`, R`$\overline{SA} = \frac34$ cm, objet réel et image réelle`], R`$\overline{SA'} = -3\,\overline{SA}$ : $\frac{1}{\overline{SA}} - \frac{1}{3\overline{SA}} = \frac24$ donne $\overline{SA} = \frac43$ cm et $\overline{SA'} = -4$ cm.`, { lesson: M }),
        ],
      },
      {
        title: "Le prisme",
        items: [
          Q(R`Un rayon pénètre dans un prisme équilatéral d'indice $n = 1{,}6$. Le rayon $R_1$ fait un angle de 50 degrés avec la **face** d'entrée. Calculer l'angle limite sur $AC$, l'incidence $r'$ sur la face de sortie et la déviation $D$.`, [R`$I_{lim} = 39{,}96$, $r' = 30$ et $D = 60$ degrés`, R`$I_{lim} = 38{,}68$, $r' = 31{,}40$ et $D = 27{,}86$ degrés`, R`*$I_{lim} = 38{,}68$, $r' = 36{,}31$ et $D = 51{,}34$ degrés`, R`$I_{lim} = 41{,}81$, $r' = 31{,}87$ et $D = 37{,}38$ degrés`], R`Piège : $i = 90 - 50 = 40$ degrés. $\sin r = \frac{\sin 40}{1{,}6}$, $r = 23{,}69$, $r' = 60 - r = 36{,}31$. Puis $\sin i' = 1{,}6\sin r'$, $i' = 71{,}34$ et $D = i + i' - 60$.`, { pts: 2, img: "/finals/optique-cr-2023-prisme.webp", lesson: M }),
        ],
      },
      {
        title: "Lentilles minces sphériques",
        intro: R`Une lentille a pour distance focale image $f' = 3$ cm. Un objet réel droit $AB$, de hauteur $h = 1{,}5$ mm, est placé à 2 cm du centre optique $O$.`,
        items: [
          Q(R`Construire l'image $A'B'$ au brouillon. Quelle est sa nature ?`, ["*Virtuelle droite", "Virtuelle renversée", "Réelle renversée", "Réelle droite"], R`L'objet est entre le foyer et la lentille : effet loupe.`, { lesson: M }),
          Q(R`Déterminer la position de l'image par rapport à $O$.`, [R`*$\overline{OA'} = -6$ cm`, R`$\overline{OA'} = +1{,}2$ cm`, R`$\overline{OA'} = -1{,}2$ cm`, R`$\overline{OA'} = +6$ cm`], R`$\frac{1}{\overline{OA'}} = \frac13 - \frac12 = -\frac16$.`, { lesson: M }),
          Q(R`Déterminer le grandissement $\gamma$ et les caractéristiques de l'image.`, [R`$\gamma = -2$, renversée et plus grande`, R`$\gamma = +2$, droite et plus grande`, R`$\gamma = -3$, renversée et plus grande`, R`*$\gamma = +3$, droite et plus grande`], R`$\gamma = \frac{-6}{-2} = 3$.`, { lesson: M }),
          Q(R`En déduire la taille $\overline{A'B'}$ de l'image.`, [R`*$+4{,}5$ mm`, R`$+0{,}9$ mm`, R`$-4{,}5$ mm`, R`$-0{,}9$ mm`], R`$3 \times 1{,}5$ mm.`, { lesson: M }),
        ],
      },
      {
        title: "Système centré",
        intro: R`Un système centré est défini par ses points $F$, $F'$, $H$ et $H'$. Il sépare un milieu d'indice $n$ et un milieu de sortie d'indice $n'$. On donne $\overline{H'F'} = -6$ cm, $\overline{HF} = 3$ cm, $\overline{HA} = -4{,}5$ cm, $\overline{HH'} = 4{,}5$ cm et $\overline{AB} = 3$ cm.`,
        img: "/finals/optique-cr-2023-systeme.webp",
        items: [
          Q(R`Rappeler les expressions du grandissement d'un système centré de distances focales $f$ et $f'$.`, [R`$\gamma = -\frac{f'}{\overline{FA}} = -\frac{\overline{F'A'}}{f}$`, R`$\gamma = \frac{f}{\overline{FA}} = \frac{\overline{F'A'}}{f'}$`, R`$\gamma = -\frac{f}{\overline{AF}} = -\frac{\overline{A'F'}}{f'}$`, R`*$\gamma = -\frac{f}{\overline{FA}} = -\frac{\overline{F'A'}}{f'}$`], R`Relations de Newton : origine aux foyers, chaque distance focale avec son foyer, et un signe moins.`, { lesson: M }),
          Q(R`Calculer $\gamma$ et en déduire la forme de l'image.`, [R`$\gamma = 2{,}5$, droite et plus grande`, R`*$\gamma = 0{,}4$, droite et plus petite`, R`$\gamma = -0{,}4$, renversée et plus petite`, R`$\gamma = -2{,}5$, renversée et plus grande`], R`$\overline{FA} = \overline{HA} - \overline{HF} = -7{,}5$ cm, donc $\gamma = -\frac{3}{-7{,}5} = 0{,}4$.`, { lesson: M }),
          Q(R`En déduire la nature du système et la relation entre $n'$ et $n$.`, [R`Convergent et $n' = 2n$`, R`Divergent et $n = 2n'$`, R`*Divergent et $n' = 2n$`, R`Convergent et $n = 2n'$`], R`$f' = -6$ cm est négatif : divergent. $\frac{n'}{n} = -\frac{f'}{f} = 2$.`, { lesson: M }),
          Q(R`Construire géométriquement l'image $A'B'$ et trouver la bonne proposition.`, ["Proposition 3", "Proposition 1", "*Proposition 2", "Proposition 4"], R`L'image doit être droite, de hauteur 1,2 cm, avec $\overline{H'A'} = \frac{n'}{n}\gamma\,\overline{HA} = -3{,}6$ cm : entre $H$ et $F$.`, { img: "/finals/optique-cr-2023-propositions.webp", lesson: M }),
        ],
      },
      {
        title: "Association de lentilles minces",
        intro: R`Deux lentilles minces convergentes de même axe sont distantes de $e = 4$ cm. $L_1$ a pour distance focale $f_1' = 8$ cm et $L_2$ a pour distance focale $f_2' = 14$ cm.`,
        items: [
          Q(R`Un objet réel est placé à 6 cm de $L_1$. Déterminer l'image intermédiaire $A_1B_1$, sa nature et le grandissement $\gamma_1$.`, [R`$\overline{O_1A_1} = 24$ cm, $\gamma_1 = -4$, réelle`, R`*$\overline{O_1A_1} = -24$ cm, $\gamma_1 = 4$, virtuelle`, R`$\overline{O_1A_1} = 3{,}43$ cm, $\gamma_1 = 0{,}57$, virtuelle`, R`$\overline{O_1A_1} = -6$ cm, $\gamma_1 = -\frac43$, réelle`], R`$\frac{1}{\overline{O_1A_1}} = \frac18 - \frac16 = -\frac{1}{24}$ et $\gamma_1 = \frac{-24}{-6}$.`, { lesson: M }),
          Q(R`Déterminer la position définitive de l'image $A'B'$, sa nature et le grandissement $\gamma_2$ de $L_2$.`, [R`$\overline{O_2A'} = -16$ cm, $\gamma_2 = 2{,}14$, virtuelle`, R`$\overline{O_2A'} = 8{,}24$ cm, $\gamma_2 = 0{,}4$, réelle`, R`*$\overline{O_2A'} = 28$ cm, $\gamma_2 = -1$, réelle`, R`$\overline{O_2A'} = -0{,}6$ cm, $\gamma_2 = 1$, virtuelle`], R`$\overline{O_2A_1} = -24 - 4 = -28$ cm, soit deux fois $f_2'$ : l'image est à $+28$ cm avec $\gamma_2 = -1$.`, { lesson: M }),
          Q(R`Déterminer la vergence $V$ du système équivalent à $L_1$ et $L_2$ et sa distance focale image.`, [R`$V = -20{,}83\ \delta$ et $f' = -4{,}8$ cm`, R`$V = 16{,}66\ \delta$ et $f' = -6$ cm`, R`*$V = 16{,}07\ \delta$ et $f' = 6{,}22$ cm`, R`$V = 23{,}2\ \delta$ et $f' = 4{,}3$ cm`], R`$V = V_1 + V_2 - eV_1V_2 = 12{,}5 + 7{,}14 - 0{,}04 \times 12{,}5 \times 7{,}14 = 16{,}07\ \delta$.`, { lesson: M }),
          Q(R`Un objet réel est à 7,5 cm d'une lentille convergente qui en donne une image renversée et quatre fois plus grande. Trouver la position de l'image et la distance focale.`, [R`$\overline{OA'} = -30$ cm et $f' = 10$ cm`, R`$\overline{OA'} = -30$ cm et $f' = -6$ cm`, R`*$\overline{OA'} = 30$ cm et $f' = 6$ cm`, R`$\overline{OA'} = 30$ cm et $f' = -10$ cm`], R`$\overline{OA'} = \gamma\,\overline{OA} = -4 \times (-7{,}5) = 30$ cm et $\frac{1}{f'} = \frac{1}{30} + \frac{1}{7{,}5} = \frac16$.`, { lesson: M }),
        ],
      },
    ],
  },
];
