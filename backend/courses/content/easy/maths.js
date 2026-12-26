const R = String.raw;

export default {
  "suites-numeriques": R`
Une suite, c'est une file de nombres
> Imagine un escalier. Chaque marche a un numéro : marche $0$, marche $1$, marche $2$... Sur chaque marche est écrit un nombre. C'est ça, une suite.
$u_3$ veut dire : « le nombre écrit sur la marche $3$ ». Rien de plus.
Si les nombres montent toujours, la suite est croissante. S'ils descendent toujours, elle est décroissante.
Parfois les nombres s'approchent d'une valeur, comme une voiture qui se gare : $1$, puis $0{,}5$, puis $0{,}33$, puis $0{,}25$... Ils s'approchent de $0$. On dit : la limite est $0$.
Si tu montes toujours mais qu'il y a un plafond, tu finis par te coller sous le plafond. C'est pour cela qu'une suite croissante et majorée converge.
Deux gendarmes te tiennent par les bras et vont au même endroit. Toi aussi, tu y vas ! C'est le théorème des gendarmes.
= Une suite est une file de nombres. Sa limite est l'endroit vers lequel elle va.
? La suite $1, \frac12, \frac13, \frac14, \dots$ s'approche de : ~ $0$ ~ $1$ ~ $10$
`,
  "suites-recurrentes-cauchy": R`
Chaque nombre fabrique le suivant
> Pense à une chaîne de dominos. Chaque domino pousse le suivant. Ici, chaque nombre donne le suivant avec une règle.
Règle : « ajoute $3$ ». On part de $2$ : $2, 5, 8, 11$. C'est une suite arithmétique.
Règle : « multiplie par $2$ ». On part de $3$ : $3, 6, 12, 24$. C'est une suite géométrique.
Règle : « prends la moitié et ajoute $3$ ». Le nombre $6$ redonne $6$. C'est un point fixe : la suite s'y pose, comme un oiseau sur sa branche.
Suite extraite : tu ne regardes qu'une marche sur deux. Si la suite entière va vers $5$, ces marches vont aussi vers $5$.
Cauchy : à la fin de la file, tous les nombres sont collés les uns aux autres. Quand ils se collent, c'est qu'ils arrivent quelque part.
= Une règle fabrique le nombre suivant. Le point fixe est le nombre que la règle ne change pas.
? Règle : « multiplie par $2$ », départ $5$. Le deuxième nombre est : ~ $10$ ~ $7$ ~ $25$
`,
  "limites-continuite": R`
Où va la courbe quand on s'approche ?
> Tu marches vers une porte sans la passer. Tu vois déjà où tu vas arriver. La limite, c'est ce que tu vois juste avant la porte.
$f(x) \to 5$ quand $x \to 2$ veut dire : quand $x$ est tout près de $2$, $f(x)$ est tout près de $5$.
Ce qui se passe exactement en $2$ ne compte pas. On regarde seulement autour.
Une fonction continue, c'est une courbe que tu dessines sans lever le crayon. S'il y a un saut, elle n'est pas continue.
Si tu es dans la cave ($f = -1$) et qu'après tu es au premier étage ($f = 1$) par l'escalier, tu es forcément passé par le rez-de-chaussée ($f = 0$). C'est le théorème des valeurs intermédiaires.
Pas d'ascenseur magique : il faut un escalier, donc une fonction continue.
= Limite : là où on va. Continue : sans lever le crayon.
? Une courbe avec un saut est : ~ non continue ~ continue ~ une droite
`,
  derivabilite: R`
La dérivée, c'est la pente
> Tu montes une côte à vélo. Quand ça monte fort, c'est dur : la pente est grande. À plat, la pente est $0$. En descente, elle est négative. La dérivée, c'est la pente.
$f'(a)$ veut dire : « la pente de la courbe au point $a$ ».
$f' > 0$ : ça monte. $f' < 0$ : ça descend. $f' = 0$ : c'est plat, peut-être un sommet ou un creux.
La tangente est la planche que tu poses sur la courbe en ce point. Elle a la même pente.
Un coin pointu, comme $|x|$ en $0$ : la planche ne sait pas comment se poser. Pas de dérivée.
Si tu pars et tu reviens à la même hauteur, il y a eu un moment plat au sommet. C'est le théorème de Rolle.
= Dérivée = pente. Plus, ça monte. Moins, ça descend. Zéro, c'est plat.
? $f'(3) = -2$. Au point $3$, la courbe : ~ descend ~ monte ~ est plate
`,
  "developpements-limites": R`
Remplacer une courbe compliquée par une simple
> Une photo de très loin : tu vois la Terre ronde. Mais dans ta rue, le sol paraît plat ! De très près, une courbe ressemble à une droite.
Près de $0$, $\sin x$ ressemble à $x$. Teste : $\sin 0{,}1 = 0{,}0998$. Presque pareil !
On peut faire mieux en ajoutant un morceau : $\sin x \approx x - \frac{x^3}{6}$. C'est comme ajouter des détails au dessin.
Plus on ajoute de morceaux, plus le dessin ressemble à la vraie courbe. L'ordre, c'est le nombre de détails.
$o(x^2)$ veut dire : « des miettes, beaucoup plus petites que $x^2$ ». On les met dans un sac et on n'y touche plus.
Ça sert à calculer des limites difficiles : on remplace la fonction par son dessin simple.
= Un DL remplace une fonction par un polynôme, tout près d'un point.
? Près de $0$, $\sin x$ ressemble à : ~ $x$ ~ $1$ ~ $x^2$
`,
  "logique-propositions": R`
Vrai ou faux, rien d'autre
> Une phrase de maths est comme une ampoule : allumée (vraie) ou éteinte (fausse). Jamais à moitié.
« $2 + 2 = 4$ » : vraie. « $5$ est pair » : fausse. « Bonjour ! » : ce n'est pas une proposition, on ne peut pas dire si c'est vrai.
ET : je veux du pain ET du lait. Il faut les deux.
OU : je veux du thé OU du café. Un seul suffit, et les deux, c'est bon aussi.
SI... ALORS : « S'il pleut, je prends mon parapluie ». Je mens seulement s'il pleut et que je ne l'ai pas pris.
Le contraire de « tous les chats sont noirs », c'est « il y a au moins un chat qui n'est pas noir ». Un seul chat suffit !
= ET : les deux. OU : au moins un. SI-ALORS : faux seulement si le début est vrai et la fin fausse.
? Le contraire de « tous sont venus » est : ~ au moins un n'est pas venu ~ personne n'est venu ~ un seul est venu
`,
  "types-raisonnement": R`
Plusieurs chemins pour prouver
> Pour aller au marché, il y a plusieurs routes. Pour prouver une chose, c'est pareil : on choisit la route la plus facile.
Contre-exemple : « Tous les oiseaux volent ». Je montre un pingouin. Fini, la phrase est fausse.
Absurde : « Supposons que le chat a mangé le gâteau. Mais le chat dormait. Impossible ! » Donc ce n'est pas le chat.
Contraposée : au lieu de « s'il pleut, le sol est mouillé », je dis « si le sol est sec, il ne pleut pas ». C'est la même chose.
Par cas : je prouve pour les nombres pairs, puis pour les impairs. J'ai tout couvert.
Récurrence : les dominos ! Je fais tomber le premier. Je montre que chaque domino fait tomber le suivant. Alors tous tombent.
= Récurrence = premier domino + chacun pousse le suivant.
? Pour montrer qu'une phrase « pour tout » est fausse, il faut : ~ un seul contre-exemple ~ cent exemples ~ une récurrence
`,
  "ensembles-relations": R`
Des sacs et des objets
> Un ensemble est un sac. Dedans, il y a des objets. Une pomme est dans le sac ou elle n'y est pas.
$x \in A$ : « l'objet $x$ est dans le sac $A$ ».
$A \cup B$ : je vide les deux sacs dans un grand. $A \cap B$ : je garde seulement ce qui est dans les deux.
$A \subset B$ : tout ce qui est dans le petit sac est aussi dans le grand.
Une relation d'équivalence, c'est ranger par famille : les chaussettes rouges ensemble, les bleues ensemble. Chaque famille s'appelle une classe.
Une relation d'ordre, c'est ranger du plus petit au plus grand, comme des poupées russes.
= Union : tout. Intersection : ce qui est commun. Classe : une famille.
? $\{1, 2\} \cap \{2, 3\}$ est : ~ $\{2\}$ ~ $\{1, 2, 3\}$ ~ $\{1, 3\}$
`,
  applications: R`
Une machine qui transforme
> Pense à un distributeur de boissons. Tu appuies sur un bouton, une boisson sort. Un bouton donne toujours la même boisson : c'est une application.
$f(x) = 2x$ : la machine qui double. Tu mets $3$, il sort $6$.
Injective : deux boutons différents ne donnent jamais la même boisson.
Surjective : toutes les boissons de la vitrine peuvent sortir. Aucune n'est bloquée.
Bijective : les deux à la fois. Un bouton pour chaque boisson, une boisson pour chaque bouton.
Quand c'est bijectif, on peut faire marche arrière : je vois la boisson, je sais quel bouton. C'est $f^{-1}$.
= Injective : pas de doublon. Surjective : rien d'oublié. Bijective : parfait, on peut revenir en arrière.
? La machine $f(x) = 2x$ : je vois $10$ à la sortie. J'avais mis : ~ $5$ ~ $20$ ~ $10$
`,
  "divisibilite-pgcd": R`
Partager des bonbons
> Tu as $17$ bonbons pour $5$ amis. Chacun en reçoit $3$, et il en reste $2$. C'est la division euclidienne : $17 = 5 \times 3 + 2$.
Le reste est toujours plus petit que le nombre d'amis. Sinon, tu peux encore donner !
« $3$ divise $12$ » veut dire : on partage $12$ en $3$ sans aucun reste.
PGCD de $12$ et $18$ : le plus grand nombre qui divise les deux. Ici, c'est $6$.
Pour le trouver vite : divise le grand par le petit, puis le petit par le reste, et ainsi de suite. Le dernier reste non nul est le PGCD. C'est l'algorithme d'Euclide.
PPCM : deux lampes clignotent toutes les $4$ s et toutes les $6$ s. Elles clignotent ensemble toutes les $12$ s.
= PGCD : le plus grand diviseur commun. PPCM : le premier rendez-vous.
? Le reste de $20$ bonbons partagés entre $6$ amis : ~ $2$ ~ $3$ ~ $0$
`,
  "bezout-gauss-diophantiennes": R`
Mesurer avec deux bouteilles
> Tu as une bouteille de $3$ L et une de $5$ L, sans marques. Peux-tu mesurer exactement $1$ L ? Oui : deux fois $3$ L, moins une fois $5$ L.
$2 \times 3 - 1 \times 5 = 1$. Voilà une relation de Bézout !
Avec des bouteilles de $4$ L et $6$ L, tu n'obtiendras jamais $1$ L : tout est pair. Tu peux seulement avoir des multiples du PGCD, qui est $2$.
Donc $ax + by = c$ a une solution seulement si le PGCD de $a$ et $b$ divise $c$.
Gauss : $5$ divise $3 \times n$. Or $5$ n'a rien à voir avec $3$. Alors c'est $n$ qui contient le $5$.
Une fois une solution trouvée, on en a une infinité : on ajoute d'un côté, on enlève de l'autre.
= On regarde d'abord le PGCD. S'il divise $c$, il y a des solutions.
? $4x + 6y = 7$ a des solutions entières ? ~ Non, $7$ est impair ~ Oui, une seule ~ Oui, une infinité
`,
  "premiers-congruences": R`
L'horloge des nombres
> Il est $10$ h. Dans $5$ heures, l'horloge montre $3$ h, pas $15$. On recommence à $0$ après $12$. C'est une congruence : $15 \equiv 3 \pmod{12}$.
« Modulo $n$ » veut dire : on ne garde que le reste de la division par $n$.
Nombre premier : un nombre qu'on ne peut pas partager en paquets égaux, sauf en paquets de $1$. Exemples : $2, 3, 5, 7, 11$.
Les nombres premiers sont les briques. $12 = 2 \times 2 \times 3$ : chaque nombre se construit d'une seule façon.
Pour une grosse puissance, on cherche un tour complet : $2^3 = 8 \equiv 1 \pmod 7$. Donc $2^{30} \equiv 1$ aussi, car on fait $10$ tours.
Fermat donne ce tour tout prêt quand $p$ est premier : $a^{p-1} \equiv 1$.
= Congruence = horloge. On ne garde que le reste.
? $17 \pmod 5$ donne : ~ $2$ ~ $3$ ~ $12$
`,
};
