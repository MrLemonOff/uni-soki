const R = String.raw;

export default {
  "archi-ordinateur": R`
# Trier les composants
Classer en matériel ou logiciel : clavier, navigateur, RAM, Linux, carte mère, antivirus.
Matériel : clavier, RAM, carte mère. Logiciel : navigateur, Linux, antivirus.
# Entrée ou sortie
Classer : souris, imprimante, micro, écran, webcam, haut-parleur, clé USB.
Entrée : souris, micro, webcam. Sortie : imprimante, écran, haut-parleur. La clé USB fait les deux.
# Ordre de vitesse
Ranger du plus rapide au plus lent : disque dur, registre, RAM, cache, SSD.
Registre, cache, RAM, SSD, disque dur. La capacité va dans l'autre sens.
# Suivre une instruction
Décrire les trois étapes du processeur pour l'instruction « ajouter le contenu de la case $6$ au registre ».
Lire l'instruction en mémoire. La décoder : c'est une addition, avec la case $6$. L'exécuter : la valeur arrive par le bus de données, l'UAL additionne et range le résultat dans le registre.
# Taille d'une mémoire
Un processeur a un bus d'adresses de $16$ fils et des cases d'un octet. Quelle mémoire maximale peut-il désigner ?
$2^{16} = 65\,536$ cases d'un octet, soit $64$ Ko.
# Pourquoi ajouter de la RAM
Un ordinateur devient très lent quand on ouvre beaucoup de programmes. Expliquer avec les mémoires.
Quand la RAM est pleine, le système range une partie des données sur le disque, qui est beaucoup plus lent. Ajouter de la RAM évite ces échanges.
# Calculer un temps
Un processeur à $2$ GHz exécute un programme de $10^9$ instructions, à $4$ cycles chacune. Combien de temps ?
Il faut $4 \times 10^9$ cycles. À $2 \times 10^9$ cycles par seconde : $2$ s.
`,
  "mesure-numeration": R`
# Conversions rapides
Convertir en base $10$ : $(10110)_2$, $(3A)_{16}$ et $(57)_8$.
$16 + 4 + 2 = 22$. $3 \times 16 + 10 = 58$. $5 \times 8 + 7 = 47$.
# Vers le binaire
Écrire $100$ en binaire, puis en hexadécimal.
$100 = 64 + 32 + 4 = (1100100)_2$. En paquets de $4$ : $0110\ 0100 = (64)_{16}$.
# Compter les bits
Combien de bits pour coder les $26$ lettres ? Et les lettres majuscules, minuscules et les $10$ chiffres ?
$2^5 = 32 \ge 26$ : $5$ bits. Ensuite $62$ symboles : $2^6 = 64$, donc $6$ bits.
# Partie décimale
Convertir $6{,}375$ en binaire.
$6 = (110)_2$. $0{,}375 \times 2 = 0{,}75$, puis $1{,}5$, puis $1{,}0$ : $0{,}011$. Donc $(110{,}011)_2$.
# Addition binaire
Calculer $(1011)_2 + (1101)_2$ et vérifier en base $10$.
$(11000)_2 = 24$, et $11 + 13 = 24$.
# Taille d'une vidéo
Une image fait $1000 \times 800$ pixels, $3$ octets par pixel. Quelle taille pour $10$ s à $25$ images par seconde, sans compression ?
Une image : $2{,}4$ Mo. $250$ images : $600$ Mo. C'est pour cela qu'on compresse les vidéos.
# Trouver la base
Dans quelle base a-t-on $(23)_b + (14)_b = (41)_b$ ?
$2b + 3 + b + 4 = 4b + 1$, donc $b = 6$.
`,
  "algebre-boole": R`
# Tables simples
Dresser la table de $S = \overline{A} + B$. Pour quelle ligne vaut-elle $0$ ?
Elle vaut $1$, $1$, $0$, $1$ pour $AB = 00, 01, 10, 11$. Seul $A = 1, B = 0$ donne $0$ : c'est l'implication.
# Simplifier
Simplifier $AB + A\overline{B} + \overline{A}B$.
$A(B + \overline{B}) + \overline{A}B = A + \overline{A}B = A + B$.
# De Morgan en chaîne
Simplifier $\overline{\overline{A} \cdot \overline{B}}$ et $\overline{\overline{A} + B}$.
$A + B$ et $A\overline{B}$.
# Tout en NAND
Écrire $A + B$ avec seulement des portes NAND. Combien en faut-il ?
$A + B = \overline{\overline{A} \cdot \overline{B}}$. On fait $\overline{A}$ avec une NAND, $\overline{B}$ avec une autre, puis une troisième : $3$ portes.
# Va-et-vient
Une lampe d'escalier change d'état à chaque fois qu'on bouge l'un des deux interrupteurs. Donner l'équation.
$L = A \oplus B$ : la lampe est allumée quand les interrupteurs sont différents.
# Alarme
L'alarme $S$ sonne si le système est actif ($M$) et si la porte ($P$) ou la fenêtre ($F$) est ouverte, sauf si le code ($C$) est tapé. Équation ?
$S = M \cdot (P + F) \cdot \overline{C}$.
# Démontrer
Montrer que $(A + B)(\overline{A} + C) = AC + \overline{A}B$.
On développe : $A\overline{A} + AC + \overline{A}B + BC = AC + \overline{A}B + BC$. Or $BC = ABC + \overline{A}BC$ est absorbé par $AC$ et $\overline{A}B$.
`,
  karnaugh: R`
# Lire une table
$S(A, B)$ vaut $1$ pour $01$, $10$ et $11$. Donner la première forme canonique, puis simplifier.
$S = \overline{A}B + A\overline{B} + AB = A + B$.
# Deux formes
$S(A, B)$ vaut $1$ pour $00$ et $11$. Donner les deux formes canoniques.
Première : $\overline{A}\,\overline{B} + AB$. Deuxième : $(A + \overline{B})(\overline{A} + B)$.
# Trois variables
$S(A, B, C)$ vaut $1$ pour $001, 011, 101, 111$. Simplifier avec un Karnaugh.
Les quatre cases ont $C = 1$ : un groupe de $4$, donc $S = C$.
# Groupe par les bords
$S(A, B, C)$ vaut $1$ pour $000, 010, 100, 110$. Simplifier.
Toutes les cases ont $C = 0$. Avec $C$ en colonne ou les bords réunis, on a un groupe de $4$ : $S = \overline{C}$.
# Majorité
$S(A, B, C)$ vaut $1$ si au moins deux entrées valent $1$. Simplifier avec un Karnaugh.
Cases $011, 101, 110, 111$. Trois groupes de $2$ qui se partagent $111$ : $S = AB + AC + BC$.
# Quatre variables
$S(A, B, C, D)$ vaut $1$ pour les nombres $0, 2, 8, 10$ (écrits $ABCD$). Simplifier.
Ce sont les quatre coins du tableau : $B = 0$ et $D = 0$. Donc $S = \overline{B}\,\overline{D}$.
# Cases indifférentes
Les chiffres $0$ à $9$ sont codés $ABCD$. $S = 1$ si le chiffre est $\ge 8$. Les codes $10$ à $15$ n'arrivent jamais. Simplifier.
$S = 1$ pour $1000$ et $1001$, et les cases $1010$ à $1111$ sont indifférentes. On les prend à $1$ : groupe de $8$ cases, $S = A$.
`,
};
