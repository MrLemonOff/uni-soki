const R = String.raw;

export default {
  animation: "auto",
  body: R`
## Information et informatique
:def Information | Un élément de connaissance qu'on peut coder, stocker, traiter et transmettre : texte, nombre, image, son.
:def Informatique | La science du traitement automatique de l'information.
Un traitement suit la chaîne : **données d'entrée**, **traitement** par un programme, **résultats**.
:check Un ordinateur décide seul ce qu'il doit faire. | false | C'est une machine programmable : elle exécute des instructions.

## Matériel et logiciel
:def Matériel | La partie physique (hardware) : processeur, mémoire, carte mère, périphériques.
:def Logiciel | La partie immatérielle (software) : les programmes.
On distingue le **logiciel de base**, le système d'exploitation (Windows, Linux), et les **logiciels d'application** (navigateur, traitement de texte).
:check Un compilateur est un composant matériel. | false | C'est un programme.

## Le modèle de Von Neumann
L'ordinateur classique comporte :
1. une **unité arithmétique et logique** (UAL) qui fait les calculs
2. une **unité de commande** qui lit et interprète les instructions
3. une **mémoire** qui contient à la fois les données et les programmes
4. des **entrées-sorties**
:def Processeur | Le CPU regroupe l'UAL, l'unité de commande et des registres.
:def Von Neumann et Harvard | Von Neumann utilise une même mémoire et un même bus pour les instructions et les données. Harvard les sépare, ce qui permet de les lire en même temps.
:ex Que fait le processeur pour exécuter une instruction ?
= Il la **lit** en mémoire.
= Il la **décode** pour savoir quoi faire.
= Il l'**exécute**, puis range le résultat et passe à la suivante.
:check Dans le modèle de Von Neumann, programmes et données partagent la même mémoire. | true | C'est l'idée du programme enregistré.

## Les mémoires
:table Hiérarchie des mémoires
| Mémoire | Rôle | Caractère |
| Registres | dans le processeur | très rapide, très petite |
| Cache | entre CPU et RAM | rapide, petite |
| RAM | programmes en cours | volatile |
| ROM | démarrage | conservée hors tension |
| SSD, disque | stockage permanent | grande, plus lente |
:end
:warn La RAM perd son contenu à l'extinction : le stockage permanent est sur le disque ou le SSD.
:check La RAM est une mémoire volatile. | true | Elle a besoin d'alimentation.

## La carte mère et les bus
La **carte mère** relie tous les composants : processeur, barrettes de RAM, cartes d'extension, connecteurs.
:def Bus | Un ensemble de lignes qui transportent l'information. Le bus de **données** transporte les valeurs, le bus d'**adresses** désigne la case mémoire, le bus de **commande** précise l'action (lire ou écrire).
:ex Avec un bus d'adresses de $16$ bits, combien de cases peut-on désigner ?
= $2^{16} = 65536$ adresses.
= Si chaque case contient un octet, cela fait $64$ Ko.
:check Le bus d'adresses transporte les valeurs calculées. | false | C'est le rôle du bus de données.

## Périphériques et ports
- périphériques d'**entrée** : clavier, souris, micro, scanner
- périphériques de **sortie** : écran, imprimante, haut-parleurs
- périphériques d'**entrée-sortie** : écran tactile, clé USB, carte réseau
Les ports (USB, HDMI, Ethernet, prise audio) sont les points de connexion extérieurs.
:check Un écran tactile est à la fois une entrée et une sortie. | true | Il affiche et détecte le toucher.
`,
  exercises: [
    { title: R`Classer`, q: R`Classer en matériel ou logiciel : processeur, Linux, RAM, navigateur, SSD, compilateur.`, solution: R`Matériel : processeur, RAM, SSD. Logiciel : Linux (logiciel de base), navigateur et compilateur (applications).` },
    { title: R`Entrée, traitement, sortie`, q: R`Décrire la chaîne pour « calculer la moyenne de quatre notes ».`, solution: R`Entrées : les quatre notes. Traitement : somme puis division par $4$. Sortie : la moyenne.` },
    { title: R`Associer`, q: R`Associer processeur, RAM, SSD, carte mère à : relier les composants, exécuter les instructions, stocker durablement, garder les programmes en cours.`, solution: R`Carte mère : relier. Processeur : exécuter. SSD : stocker durablement. RAM : programmes en cours.` },
    { title: R`Adressage`, q: R`Combien de bits d'adresse faut-il pour désigner $1$ Mo, un octet par adresse ?`, solution: R`$1$ Mo $= 2^{20}$ octets : il faut $20$ bits.` },
    { title: R`Architectures`, q: R`Quel est l'avantage d'Harvard sur Von Neumann, et son coût ?`, solution: R`Instructions et données peuvent être lues simultanément, donc plus vite. En contrepartie, il faut deux mémoires et deux bus : la conception est plus complexe.` },
  ],
  quiz: [
    { q: R`L'UAL sert à :`, choices: [R`stocker les fichiers`, R`calculer et comparer`, R`afficher`, R`alimenter`], answer: 1, why: R`Unité arithmétique et logique.` },
    { q: R`La mémoire la plus rapide est :`, choices: [R`le disque`, R`la RAM`, R`les registres`, R`la clé USB`], answer: 2, why: R`Ils sont dans le processeur.` },
    { q: R`Un système d'exploitation est :`, choices: [R`un logiciel de base`, R`un périphérique`, R`une mémoire`, R`un bus`], answer: 0, why: R`Il gère la machine.` },
    { q: R`Lequel est un périphérique d'entrée ?`, choices: [R`écran`, R`imprimante`, R`haut-parleur`, R`scanner`], answer: 3, why: R`Il envoie de l'information vers la machine.` },
    { q: R`Le contenu de la ROM :`, choices: [R`s'efface à l'arrêt`, R`est conservé hors tension`, R`est un cache`, R`est sur la clé USB`], answer: 1, why: R`Mémoire morte.` },
    { q: R`Le bus de commande indique :`, choices: [R`la valeur`, R`la case`, R`l'action à faire`, R`la tension`], answer: 2, why: R`Lecture ou écriture.` },
    { q: R`L'unité de commande :`, choices: [R`interprète les instructions`, R`imprime`, R`refroidit`, R`stocke les photos`], answer: 0, why: R`Elle pilote l'exécution.` },
    { q: R`$2^{10}$ adresses correspondent à :`, choices: [R`$10$`, R`$100$`, R`$1000$`, R`$1024$`], answer: 3, why: R`Puissance de deux.` },
  ],
};
