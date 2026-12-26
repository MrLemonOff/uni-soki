const R = String.raw;

export default {
  "archi-ordinateur": R`
Le système binaire est utilisé dans l'ordinateur car : ~ un circuit a deux états faciles à distinguer ~ il est plus court à écrire ~ il est plus ancien ~ il évite les erreurs de calcul ~ Courant ou pas de courant.
Windows et Linux sont : ~ des systèmes d'exploitation ~ des processeurs ~ des mémoires ~ des périphériques ~ Du logiciel qui gère le matériel.
L'unité de commande sert à : ~ lire et décoder les instructions ~ faire les additions ~ stocker les fichiers ~ afficher l'image ~ Elle dirige les autres parties.
Un registre se trouve : ~ dans le processeur ~ dans le disque dur ~ dans l'écran ~ dans la RAM ~ C'est la mémoire la plus rapide et la plus petite.
La mémoire cache sert à : ~ rapprocher les données utiles du processeur ~ stocker des photos ~ remplacer le disque ~ démarrer l'ordinateur ~ Elle est plus rapide que la RAM.
Quand on éteint l'ordinateur, on perd le contenu : ~ de la RAM ~ du SSD ~ de la ROM ~ du disque dur ~ La RAM est volatile.
Un écran tactile est un périphérique : ~ d'entrée et de sortie ~ d'entrée seulement ~ de sortie seulement ~ de stockage ~ Il affiche et il reçoit le toucher.
Le bus d'adresses transporte : ~ le numéro de la case mémoire ~ la valeur lue ~ le courant électrique ~ l'ordre de lire ou d'écrire ~ L'ordre passe par le bus de contrôle.
Avec un bus d'adresses de $10$ fils, on désigne : ~ $1024$ cases ~ $10$ cases ~ $100$ cases ~ $20$ cases ~ $2^{10}$.
Du plus rapide au plus lent : ~ registres, cache, RAM, disque ~ RAM, cache, registres, disque ~ disque, RAM, cache, registres ~ cache, registres, disque, RAM ~ Plus c'est loin du processeur, plus c'est lent.
Un traitement de texte est : ~ un logiciel d'application ~ un système d'exploitation ~ du matériel ~ un pilote ~ Il sert directement à l'utilisateur.
Dans l'architecture de Von Neumann, les instructions et les données sont : ~ dans la même mémoire ~ dans deux mémoires séparées ~ dans l'UAL ~ dans l'écran ~ Harvard les sépare.
`,
  "mesure-numeration": R`
Avec $4$ bits, le plus grand entier est : ~ $15$ ~ $16$ ~ $8$ ~ $4$ ~ $2^4 - 1$.
$1$ Ko au sens strict ($1$ kibioctet) vaut : ~ $1024$ octets ~ $1000$ bits ~ $8$ octets ~ $1024$ bits ~ $2^{10}$ octets.
$(1010)_2$ vaut : ~ $10$ ~ $5$ ~ $12$ ~ $20$ ~ $8 + 2$.
$(2F)_{16}$ vaut : ~ $47$ ~ $215$ ~ $32$ ~ $62$ ~ $2 \times 16 + 15$.
$13$ en binaire s'écrit : ~ $1101$ ~ $1011$ ~ $1110$ ~ $1001$ ~ $8 + 4 + 1$.
$(11010110)_2$ en hexadécimal s'écrit : ~ $D6$ ~ $6D$ ~ $C6$ ~ $D5$ ~ $1101 = D$ et $0110 = 6$.
$(110101)_2$ en octal s'écrit : ~ $65$ ~ $56$ ~ $53$ ~ $35$ ~ $110 = 6$ et $101 = 5$.
$0{,}25$ en binaire s'écrit : ~ $0{,}01$ ~ $0{,}1$ ~ $0{,}11$ ~ $0{,}001$ ~ $0{,}25 = \frac14 = 2^{-2}$.
$(100)_2 + (11)_2$ vaut : ~ $(111)_2$ ~ $(1000)_2$ ~ $(110)_2$ ~ $(101)_2$ ~ $4 + 3 = 7$.
Ajouter un $0$ à droite d'un nombre binaire : ~ le multiplie par $2$ ~ le multiplie par $10$ ~ ne change rien ~ le divise par $2$ ~ Chaque poids double.
Une connexion de $80$ Mbit/s télécharge par seconde : ~ $10$ Mo ~ $80$ Mo ~ $640$ Mo ~ $8$ Mo ~ On divise par $8$.
Un chiffre hexadécimal correspond à : ~ $4$ bits ~ $8$ bits ~ $3$ bits ~ $16$ bits ~ $16 = 2^4$.
`,
  "algebre-boole": R`
$A \cdot 1$ vaut : ~ $A$ ~ $1$ ~ $0$ ~ $\overline{A}$ ~ $1$ est neutre pour ET.
$A + A$ vaut : ~ $A$ ~ $2A$ ~ $1$ ~ $0$ ~ Idempotence.
$\overline{\overline{A}}$ vaut : ~ $A$ ~ $\overline{A}$ ~ $0$ ~ $1$ ~ Deux négations s'annulent.
$A + AB$ vaut : ~ $A$ ~ $B$ ~ $AB$ ~ $A + B$ ~ $A(1 + B) = A$ : absorption.
$A \oplus A$ vaut : ~ $0$ ~ $1$ ~ $A$ ~ $\overline{A}$ ~ Les entrées sont égales.
$A \oplus 1$ vaut : ~ $\overline{A}$ ~ $A$ ~ $1$ ~ $0$ ~ XOR avec $1$ inverse.
NAND vaut $0$ quand : ~ toutes les entrées valent $1$ ~ toutes les entrées valent $0$ ~ les entrées sont différentes ~ jamais ~ C'est l'inverse du ET.
Pour faire NON avec une porte NAND : ~ on relie les deux entrées à $A$ ~ on met une entrée à $0$ ~ c'est impossible ~ on relie la sortie à l'entrée ~ $\overline{A \cdot A} = \overline{A}$.
$\overline{A + B + C}$ égale : ~ $\overline{A}\,\overline{B}\,\overline{C}$ ~ $\overline{A} + \overline{B} + \overline{C}$ ~ $\overline{ABC}$ ~ $ABC$ ~ De Morgan.
$AB + A\overline{B}$ vaut : ~ $A$ ~ $B$ ~ $1$ ~ $AB$ ~ $A(B + \overline{B}) = A$.
$\overline{A}B + A\overline{B}$ est : ~ $A \oplus B$ ~ $A + B$ ~ $\overline{A \oplus B}$ ~ $AB$ ~ Définition de XOR.
$(A + B)(A + C)$ égale : ~ $A + BC$ ~ $AB + AC$ ~ $ABC$ ~ $A + B + C$ ~ Distributivité du OU sur le ET.
`,
  karnaugh: R`
Un Karnaugh à $4$ variables a : ~ $16$ cases ~ $8$ cases ~ $4$ cases ~ $12$ cases ~ $2^4$.
Un groupe doit contenir : ~ $1, 2, 4, 8$ ou $16$ cases ~ $3$ ou $6$ cases ~ n'importe quel nombre de cases ~ toujours $4$ cases ~ Toujours une puissance de $2$.
Dans un tableau à $4$ variables, un groupe de $8$ cases donne un terme de : ~ $1$ variable ~ $2$ variables ~ $3$ variables ~ $4$ variables ~ Chaque doublement élimine une variable.
Deux cases voisines diffèrent de : ~ une seule variable ~ deux variables ~ aucune variable ~ toutes les variables ~ C'est le but du code de Gray.
Les bords gauche et droit du tableau sont : ~ voisins ~ sans rapport ~ toujours à $0$ ~ indifférents ~ Le tableau se referme sur lui-même.
Une même case peut être dans : ~ plusieurs groupes ~ un seul groupe ~ aucun groupe si elle vaut $1$ ~ deux groupes au maximum ~ $A + A = A$.
Une case X est prise à $1$ : ~ quand elle agrandit un groupe ~ toujours ~ jamais ~ quand elle est seule ~ Sinon on la prend à $0$.
Si toutes les cases valent $1$, la fonction est : ~ $1$ ~ $0$ ~ $A$ ~ $A + B$ ~ Un seul groupe de toutes les cases.
Pour deux variables, les mintermes de XOR sont : ~ $\overline{A}B$ et $A\overline{B}$ ~ $AB$ et $\overline{A}\,\overline{B}$ ~ $A$ et $B$ ~ $AB$ seulement ~ XOR vaut $1$ si $A \ne B$.
Le minterme de la ligne $A = 1, B = 0, C = 1$ est : ~ $A\overline{B}C$ ~ $\overline{A}B\overline{C}$ ~ $A + \overline{B} + C$ ~ $ABC$ ~ On barre les variables à $0$.
Le maxterme de la ligne $A = 1, B = 0$ est : ~ $\overline{A} + B$ ~ $A + \overline{B}$ ~ $A\overline{B}$ ~ $\overline{A}B$ ~ Il doit valoir $0$ sur cette ligne.
Dans un additionneur complet avec $A = 1, B = 1, C = 1$ : ~ $S = 1$ et $R = 1$ ~ $S = 0$ et $R = 1$ ~ $S = 1$ et $R = 0$ ~ $S = 0$ et $R = 0$ ~ $1 + 1 + 1 = 3 = (11)_2$.
`,
};
