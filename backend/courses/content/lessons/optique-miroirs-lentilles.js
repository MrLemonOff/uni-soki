const R = String.raw;

export default {
  animation: "auto",
  body: R`
## Conventions et miroir plan
On oriente l'axe dans le sens de la lumière incidente. Toutes les distances sont **algébriques** : $\overline{SA}$ est positive si $A$ est après $S$.
:def Miroir plan | L'image est symétrique de l'objet par rapport au miroir : virtuelle pour un objet réel, de même taille.
:check L'image dans un miroir plan est réelle. | false | Elle est virtuelle, derrière le miroir.

## Dioptre plan et dioptre sphérique
:thm Dioptre plan | $\frac{n_1}{\overline{HA}} = \frac{n_2}{\overline{HA'}}$.
:thm Dioptre sphérique | Sommet $S$, centre $C$ :
> $\frac{n_2}{\overline{SA'}} - \frac{n_1}{\overline{SA}} = \frac{n_2 - n_1}{\overline{SC}}$
Le grandissement est $\gamma = \frac{n_1 \overline{SA'}}{n_2 \overline{SA}}$.
:ex Objet dans l'air à $30$ cm devant un dioptre air-verre ($1{,}5$) avec $\overline{SC} = +5$ cm.
= $\frac{1{,}5}{\overline{SA'}} - \frac{1}{-30} = \frac{0{,}5}{5} = 0{,}1$.
= $\frac{1{,}5}{\overline{SA'}} = 0{,}1 - \frac{1}{30} = \frac{1}{15}$.
= $\overline{SA'} = 22{,}5$ cm : image réelle.
:check Un dioptre plan est un dioptre sphérique de rayon infini. | true | Le second membre s'annule.

## Miroirs sphériques
:thm Conjugaison | $\frac{1}{\overline{SA'}} + \frac{1}{\overline{SA}} = \frac{2}{\overline{SC}}$ et $\gamma = -\frac{\overline{SA'}}{\overline{SA}}$.
Le foyer $F$ est au milieu de $SC$. Un miroir **concave** ($\overline{SC} < 0$) converge, un miroir **convexe** diverge.
:ex Miroir concave de rayon $40$ cm, objet à $60$ cm.
= $\frac{1}{\overline{SA'}} = \frac{2}{-40} - \frac{1}{-60} = -\frac{1}{30}$.
= $\overline{SA'} = -30$ cm, devant le miroir : image réelle.
= $\gamma = -0{,}5$ : renversée et deux fois plus petite.
:check Un miroir convexe donne d'un objet réel une image droite et réduite. | true | C'est le rétroviseur.

## Lentilles minces
:thm Conjugaison | $\frac{1}{\overline{OA'}} - \frac{1}{\overline{OA}} = \frac{1}{f'}$ et $\gamma = \frac{\overline{OA'}}{\overline{OA}}$.
:def Vergence | $V = \frac{1}{f'}$, en dioptries. Positive : lentille convergente. Négative : divergente.
:thm Constructeur | $\frac{1}{f'} = (n - 1)\left(\frac{1}{\overline{S_1C_1}} - \frac{1}{\overline{S_2C_2}}\right)$.
Trois rayons utiles : celui qui passe par $O$ n'est pas dévié ; parallèle à l'axe, il ressort vers $F'$ ; passant par $F$, il ressort parallèle.
:ex Lentille convergente $f' = 10$ cm, objet à $15$ cm.
= $\frac{1}{\overline{OA'}} = \frac{1}{10} - \frac{1}{15} = \frac{1}{30}$.
= $\overline{OA'} = 30$ cm et $\gamma = -2$ : réelle, renversée, agrandie.
:check Un objet entre $F$ et $O$ d'une lentille convergente donne une image virtuelle agrandie. | true | C'est la loupe.

## Associations et instruments
:thm Lentilles accolées | Les vergences s'ajoutent : $V = V_1 + V_2$.
:thm Gullstrand | Pour deux lentilles minces distantes de $e$ : $V = V_1 + V_2 - e V_1 V_2$.
Pour deux lentilles séparées, on traite l'une après l'autre : l'image de la première est l'objet de la seconde.
:check Deux lentilles accolées de $+5$ et $-2$ dioptries donnent $+3$ dioptries. | true | Somme algébrique.

## Le prisme
:def Formules du prisme | $\sin i = n \sin r$, $\sin i' = n \sin r'$, $A = r + r'$, $D = i + i' - A$.
La déviation est minimale pour $i = i'$, ce qui donne
> $n = \frac{\sin\frac{A + D_m}{2}}{\sin\frac{A}{2}}$
Pour un petit angle et une faible incidence : $D \approx (n - 1)A$.
:ex Prisme $A = 60$ degrés et $D_m = 37{,}2$ degrés. Indice ?
= $n = \frac{\sin 48{,}6}{\sin 30}$.
= $n \approx 1{,}50$.
:tip L'indice dépend de la couleur : c'est ce qui permet au prisme de disperser la lumière blanche.
:check Au minimum de déviation, $r = r' = A/2$. | true | Le trajet est symétrique.
`,
  exercises: [
    { title: R`Lentille divergente`, q: R`$f' = -20$ cm, objet à $30$ cm. Position et grandissement ?`, solution: R`$\frac{1}{\overline{OA'}} = -\frac{1}{20} - \frac{1}{30} = -\frac{1}{12}$. $\overline{OA'} = -12$ cm, $\gamma = 0{,}4$ : virtuelle, droite, réduite.` },
    { title: R`Projection`, q: R`Former sur un écran une image $3$ fois plus grande avec $f' = 15$ cm. Où placer l'objet ?`, solution: R`$\gamma = -3$, donc $\overline{OA'} = -3\overline{OA}$. $-\frac{1}{3\overline{OA}} - \frac{1}{\overline{OA}} = \frac{1}{15}$ donne $\overline{OA} = -20$ cm, et $\overline{OA'} = 60$ cm.` },
    { title: R`Miroir concave`, q: R`Objet placé au centre $C$ d'un miroir concave. Image ?`, solution: R`$\overline{SA} = \overline{SC}$ donne $\overline{SA'} = \overline{SC}$ et $\gamma = -1$ : au centre, renversée, même taille.` },
    { title: R`Accolées`, q: R`Lentilles de focales $20$ cm et $30$ cm accolées : focale équivalente ?`, solution: R`$V = 5 + \frac{10}{3} = \frac{25}{3}$ dioptries, $f' = 12$ cm.` },
    { title: R`Petit prisme`, q: R`$A = 5$ degrés, $n = 1{,}52$. Déviation ?`, solution: R`$D \approx 0{,}52 \times 5 = 2{,}6$ degrés.` },
  ],
  quiz: [
    { q: R`La vergence s'exprime en :`, choices: [R`mètres`, R`dioptries`, R`degrés`, R`hertz`], answer: 1, why: R`m⁻¹.` },
    { q: R`Une lentille convergente a :`, choices: [R`$f' < 0$`, R`$f' = 0$`, R`$f' > 0$`, R`$n < 1$`], answer: 2, why: R`Vergence positive.` },
    { q: R`Le rayon passant par le centre optique :`, choices: [R`n'est pas dévié`, R`passe par $F'$`, R`est réfléchi`, R`ressort parallèle`], answer: 0, why: R`Propriété de $O$.` },
    { q: R`Le foyer d'un miroir sphérique est :`, choices: [R`en $S$`, R`en $C$`, R`à l'infini`, R`au milieu de $SC$`], answer: 3, why: R`$f = R/2$.` },
    { q: R`$\gamma < 0$ signifie une image :`, choices: [R`droite`, R`renversée`, R`virtuelle`, R`plus petite`], answer: 1, why: R`Signe du grandissement.` },
    { q: R`Objet à $2f'$ d'une lentille convergente : image à :`, choices: [R`$f'$`, R`l'infini`, R`$2f'$`, R`$f'/2$`], answer: 2, why: R`Grandissement $-1$.` },
    { q: R`Dans un prisme, $r + r'$ vaut :`, choices: [R`$A$`, R`$D$`, R`$i + i'$`, R`$90$ degrés`], answer: 0, why: R`Géométrie du prisme.` },
    { q: R`Pour un objet à l'infini, l'image est :`, choices: [R`en $O$`, R`en $F$`, R`à l'infini`, R`au foyer image`], answer: 3, why: R`Définition de $F'$.` },
  ],
};
