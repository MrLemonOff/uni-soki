const R = String.raw;

export default {
  "elec-coulomb-champ": R`
Les charges s'aiment ou se fuient
> Frotte une règle sur tes cheveux : elle attire de petits papiers. Tu viens de déplacer des charges.
Il y a deux sortes de charges : plus et moins. Plus et plus se repoussent. Plus et moins s'attirent, comme des aimants.
Plus les charges sont grosses, plus la force est grande. Plus elles sont loin, plus elle est petite.
Attention : deux fois plus loin, c'est quatre fois moins fort !
Le champ $\vec{E}$, c'est comme le vent autour d'une charge. Il est là même si personne ne le sent. Quand une autre charge arrive, le vent la pousse.
Autour d'un plus, le vent sort. Autour d'un moins, il rentre.
= Pareils : ils se repoussent. Contraires : ils s'attirent. Deux fois plus loin : quatre fois moins fort.
? Deux charges négatives : ~ se repoussent ~ s'attirent ~ ne font rien
`,
  "elec-potentiel-gauss": R`
Le potentiel, c'est la hauteur
> Une bille descend toute seule du haut vers le bas. Une charge positive va toute seule du potentiel haut vers le potentiel bas.
Le potentiel $V$ est comme une altitude. Le champ $\vec{E}$ est comme la pente : il montre la descente.
Une équipotentielle est une route à plat : on y marche sans effort.
Les potentiels sont de simples nombres. Pour plusieurs charges, on additionne.
Gauss : mets une charge dans un sac. Compte les flèches qui sortent du sac. Leur nombre dépend seulement de ce qu'il y a dedans.
Rien dans le sac ? Tout ce qui entre ressort. Total : zéro.
= Potentiel = hauteur. Champ = pente. Gauss = on compte ce qui est dans le sac.
? Un sac fermé sans charge à l'intérieur. Le flux total est : ~ $0$ ~ très grand ~ négatif
`,
  "elec-conducteurs": R`
Le métal et la boîte à charges
> Dans un métal, les charges bougent comme des enfants dans une cour. Elles se repoussent, alors elles vont toutes contre le mur : à la surface.
À l'intérieur, tout est calme : le champ est nul. C'est pour cela qu'on est protégé dans une voiture pendant l'orage.
Sur une pointe, les charges sont serrées. Le champ y est très fort. C'est le secret du paratonnerre.
Un condensateur, c'est deux plaques face à face : une boîte qui garde des charges.
$C$ dit combien la boîte peut garder. Plaques plus grandes ou plus proches : boîte plus grande.
Deux boîtes côte à côte (parallèle) : on additionne. $Q = CU$, c'est tout.
= Dans un métal : charges au bord, champ nul dedans. Condensateur : une boîte à charges.
? $2\ \mu$F et $3\ \mu$F en parallèle font : ~ $5\ \mu$F ~ $1\ \mu$F ~ $6\ \mu$F
`,
  "optique-principes": R`
Le chemin de la lumière
> Mets une paille dans un verre d'eau : elle a l'air cassée. La lumière a changé de direction en sortant de l'eau.
Dans l'air, la lumière court. Dans l'eau ou le verre, elle ralentit. L'indice $n$ dit combien elle ralentit.
Miroir : la lumière rebondit comme un ballon. L'angle d'arrivée est égal à l'angle de départ.
Entre deux milieux, elle tourne : $n_1 \sin i_1 = n_2 \sin i_2$.
Si elle veut sortir de l'eau en étant trop penchée, elle n'y arrive pas. Elle rebondit : c'est la réflexion totale.
La fibre optique marche comme ça : la lumière rebondit à l'intérieur jusqu'au bout, et t'apporte Internet.
= La lumière rebondit (miroir) ou tourne (eau, verre). Trop penchée : elle reste dedans.
? Un rayon arrive sur un miroir avec $30°$. Il repart avec : ~ $30°$ ~ $60°$ ~ $0°$
`,
  "optique-miroirs-lentilles": R`
Loupes et miroirs
> Avec une loupe au soleil, tu fais un point très brillant. Ce point s'appelle le foyer.
Une lentille convergente (épaisse au milieu) rassemble les rayons. Une divergente (mince au milieu) les écarte.
La distance entre la lentille et le foyer est la distance focale $f'$. Lentille forte : $f'$ petite.
Pour dessiner, deux rayons suffisent : celui du centre va tout droit, celui qui arrive à plat passe par le foyer. L'image est là où ils se croisent.
Objet loin : l'image est à l'envers, on peut la mettre sur un écran. Objet très près : l'image est grande et droite, c'est la loupe.
Si $\gamma$ est négatif, l'image est à l'envers. Si $\gamma = 3$, elle est trois fois plus grande.
= Deux rayons, un croisement, une image.
? Le rayon qui passe par le centre de la lentille : ~ va tout droit ~ revient en arrière ~ passe par le foyer
`,
  "thermo-gaz-travail": R`
Un gaz, c'est des billes qui courent
> Imagine plein de petites balles qui courent dans une boîte et frappent les murs. Leurs coups, c'est la pression. Leur vitesse, c'est la température.
Plus chaud : elles courent plus vite, elles tapent plus fort. La pression monte.
Boîte plus petite : elles frappent plus souvent. La pression monte aussi.
Tout tient en une ligne : $PV = nRT$. Attention, $T$ est en kelvins : on ajoute $273$ aux degrés.
Travail : quand tu pousses sur une pompe à vélo, tu donnes de l'énergie au gaz. $W$ est positif.
Quand le gaz pousse le bouchon, c'est lui qui donne. $W$ est négatif.
= $PV = nRT$. Je pousse le gaz : $W > 0$. Le gaz pousse : $W < 0$.
? On chauffe une boîte fermée. La pression : ~ monte ~ baisse ~ ne change pas
`,
  "thermo-premier-principe": R`
Le porte-monnaie d'énergie
> Un système est comme un porte-monnaie. Il reçoit de l'énergie, il en donne. L'énergie ne disparaît jamais.
Deux façons d'en recevoir : par la chaleur $Q$ ou par le travail $W$.
Ce qu'il a en plus à la fin : $\Delta U = W + Q$. C'est le premier principe !
S'il reçoit $100$ et donne $40$, il garde $60$. Comme l'argent.
Adiabatique : la porte de la chaleur est fermée, $Q = 0$. Isochore : la boîte ne bouge pas, $W = 0$.
Un moteur fait un tour et revient au départ : son porte-monnaie n'a pas changé. Il prend de la chaleur, donne du travail, et jette le reste.
= $\Delta U = W + Q$ : ce qui reste = ce qui entre moins ce qui sort.
? Reçoit $Q = 80$ J et donne $30$ J de travail. $\Delta U$ vaut : ~ $50$ J ~ $110$ J ~ $30$ J
`,
  "archi-ordinateur": R`
L'ordinateur est une cuisine
> Le cuisinier, c'est le processeur. La table de travail, c'est la RAM. Le placard, c'est le disque. La recette, c'est le programme.
Le cuisinier lit une ligne de la recette, comprend, puis fait. Lire, décoder, exécuter. Et il recommence, des milliards de fois par seconde.
La table est rapide mais petite. Quand tu éteins, on la nettoie : la RAM oublie tout.
Le placard est grand mais loin. Il garde tout, même éteint.
La poche du tablier, c'est le cache et les registres : tout petit, tout près, très rapide.
Les bus sont les couloirs où passent les ingrédients. Clavier et souris : les commandes entrent. Écran : les plats sortent.
= Processeur = cuisinier. RAM = table. Disque = placard.
? Quand on éteint l'ordinateur, qui oublie tout ? ~ la RAM ~ le disque ~ le clavier
`,
  "mesure-numeration": R`
Compter avec deux doigts
> Nous comptons avec $10$ doigts. L'ordinateur n'en a que deux : $0$ (éteint) et $1$ (allumé).
Un bit est une petite lampe. Huit lampes font un octet.
De droite à gauche, les lampes valent $1, 2, 4, 8, 16$... Chaque lampe vaut le double de la précédente.
$(101)_2$ : la lampe $4$ est allumée, la $2$ est éteinte, la $1$ est allumée. $4 + 1 = 5$.
Pour écrire $6$ : il faut $4 + 2$, donc $110$.
L'hexadécimal, c'est du binaire écrit court : un signe pour quatre lampes. Après $9$, on continue avec $A, B, C, D, E, F$.
= Chaque place vaut le double de sa voisine de droite. On additionne les lampes allumées.
? $(11)_2$ vaut : ~ $3$ ~ $11$ ~ $2$
`,
  "algebre-boole": R`
Des interrupteurs
> Une lampe et des interrupteurs. $1$ : allumé. $0$ : éteint. Avec ça, on construit tous les ordinateurs.
ET : deux interrupteurs l'un après l'autre. Il faut les deux pour allumer.
OU : deux interrupteurs côte à côte. Un seul suffit.
NON : tout est inversé. $1$ devient $0$, $0$ devient $1$.
XOR : allumé seulement s'ils sont différents. Comme la lampe d'un escalier avec deux boutons.
De Morgan : « pas (thé et café) » veut dire « pas de thé, ou pas de café ». La barre change ET en OU.
= ET : les deux. OU : au moins un. NON : le contraire. XOR : différents.
? $1$ ET $0$ donne : ~ $0$ ~ $1$ ~ $2$
`,
  karnaugh: R`
Un jeu de cases à colorier
> C'est un petit tableau. Tu mets les $1$, puis tu entoures les $1$ qui sont voisins. Plus ton rond est grand, plus la formule est courte.
Les colonnes vont dans un ordre spécial : $00, 01, 11, 10$. Comme ça, deux voisines changent d'une seule chose.
Tes ronds ont $1$, $2$, $4$ ou $8$ cases. Jamais $3$, jamais $5$.
Pour chaque rond, regarde ce qui ne change pas : c'est ce que tu gardes. Ce qui change, tu l'oublies.
Les bords se touchent, comme si le tableau était enroulé autour d'une bouteille.
À la fin, tu relies tous les ronds avec des OU.
= Entoure les $1$ par $2$, $4$ ou $8$. Garde ce qui ne change pas.
? Un groupe peut avoir : ~ $4$ cases ~ $3$ cases ~ $5$ cases
`,
};
