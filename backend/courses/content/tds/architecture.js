const R = String.raw;

export default [
  {
    id: "architecture-td1",
    title: "TD 1 : Architecture et mesure de l'information",
    exercises: [
      {
        title: R`Information, donnée, traitement`,
        q: R`Définir information, donnée, informatique et traitement. Compléter la chaîne « données d'entrée, ..., résultats » pour : la moyenne de 4 notes, la recherche d'un étudiant par son CNE, un capteur de température. Pourquoi l'ordinateur est-il programmable et non « intelligent » ?`,
        solution: R`- donnée : élément brut enregistré
- information : donnée interprétée, qui a un sens
- traitement : suite d'opérations sur les données
- informatique : science du traitement automatique de l'information
Chaîne : données d'entrée, traitement, résultats.
:table Exemples
| Entrée | Traitement | Sortie |
| 4 notes | somme puis division par 4 | moyenne |
| CNE | comparaison dans la base | fiche de l'étudiant |
| signal du capteur | conversion et mesure | température affichée |
:end
Il exécute exactement les instructions d'un programme, sans comprendre ce qu'il fait.`,
      },
      {
        title: R`Matériel et logiciel`,
        q: R`Classer : processeur, Windows, RAM, clavier, navigateur, SSD, imprimante, compilateur, carte mère, Linux, souris, Word. Différence entre logiciel système et logiciel d'application ?`,
        solution: R`- matériel : processeur, RAM, clavier, SSD, imprimante, carte mère, souris
- logiciel : Windows, navigateur, compilateur, Linux, Word
Le logiciel système gère la machine (Windows, Linux). Le logiciel d'application sert une tâche de l'utilisateur (Word, navigateur).`,
      },
      {
        title: R`Les composants`,
        q: R`Associer processeur, RAM, SSD, carte mère et carte graphique à leur fonction. Différence entre RAM et SSD ? Que devient la RAM à l'extinction ? Pourquoi est-elle nécessaire ?`,
        solution: R`Processeur : exécute les instructions. RAM : stockage temporaire des données en cours. SSD : stockage permanent. Carte mère : interconnecte les composants. Carte graphique : produit l'affichage.
La RAM est volatile et rapide, le SSD est permanent et plus lent. Le contenu de la RAM est perdu à l'extinction. Elle est nécessaire car le processeur serait trop ralenti en travaillant directement sur le disque.`,
      },
      {
        title: R`Processeur et cycle d'instruction`,
        q: R`Rôle de l'UAL, de l'unité de contrôle et des registres. Qui effectue $15+7$ ? Qui organise l'exécution ? Pourquoi les registres sont-ils rapides ? Compléter : chercher, ..., exécuter.`,
        solution: R`L'UAL fait les calculs et la logique : c'est elle qui effectue $15+7$. L'unité de contrôle organise l'exécution. Les registres gardent les valeurs en cours d'utilisation.
Ils sont rapides car ils sont très petits et situés dans le processeur.
Cycle : chercher l'instruction, la décoder, l'exécuter.`,
      },
      {
        title: R`Périphériques`,
        q: R`Classer : clavier, écran, souris, imprimante, microphone, webcam, clé USB, disque externe, scanner, écran tactile. Pourquoi l'écran tactile n'est-il pas seulement une sortie ?`,
        solution: R`- entrée : clavier, souris, microphone, webcam, scanner
- sortie : écran, imprimante
- entrée et sortie : écran tactile
- stockage : clé USB, disque externe
L'écran tactile affiche et détecte aussi les contacts du doigt.`,
      },
      {
        title: R`Ports`,
        q: R`Donner l'usage de USB, HDMI, RJ45, jack et DisplayPort. Quel port pour un vidéoprojecteur, un réseau Ethernet, une clé USB, un casque ?`,
        solution: R`USB : périphériques et stockage. HDMI : vidéo et son. RJ45 : réseau filaire. Jack : audio analogique. DisplayPort : écrans haute résolution.
Vidéoprojecteur : HDMI. Réseau : RJ45. Clé : USB. Casque : jack.`,
      },
      {
        title: R`Architecture de Von Neumann`,
        q: R`Citer ses éléments. Où sont les instructions et les données ? Citer les trois bus. Qu'est-ce que le goulot d'étranglement ?`,
        solution: R`Unité de commande, UAL, mémoire, entrées-sorties, reliés par des bus. Instructions et données sont dans la même mémoire.
- bus de données : transporte les valeurs
- bus d'adresses : indique l'emplacement visé
- bus de contrôle : transporte les ordres (lecture, écriture)
Goulot : instructions et données partagent le même chemin, le processeur attend la mémoire.`,
      },
      {
        title: R`Von Neumann ou Harvard`,
        q: R`Comparer les deux architectures. Laquelle permet d'accéder en même temps à une instruction et à une donnée ?`,
        solution: R`:table Comparaison
| Caractéristique | Von Neumann | Harvard |
| Mémoire données et instructions | unique | séparées |
| Bus séparés | non | oui |
| Accès simultané | non | oui |
:end
Harvard : ses deux mémoires ont chacune leurs bus, l'instruction et la donnée sont lues en parallèle.`,
      },
      {
        title: R`Unités et combinaisons`,
        q: R`Compléter : 1 octet, 1 Ko, 1 Mo, 1 Go, 1 To. Combien de combinaisons avec 1, 2, 4, 8 puis $n$ bits ? Combien de bits pour les valeurs de $0$ à $100$ ?`,
        solution: R`1 octet = 8 bits ; 1 Ko = 1024 octets ; 1 Mo = 1024 Ko ; 1 Go = 1024 Mo ; 1 To = 1024 Go.
Combinaisons : $2$, $4$, $16$, $256$, puis $2^n$. Un entier non signé sur $n$ bits va de $0$ à $2^n-1$.
Pour $101$ valeurs : $2^6 = 64 < 101 \le 128 = 2^7$, il faut $7$ bits.`,
      },
      {
        title: R`Conversions d'unités`,
        q: R`Convertir : 40 bits et 64 bits en octets ; 2 Ko en octets ; 4 Mo en Ko ; 2048 octets en Ko ; 3072 Ko en Mo. Puis : 500 mesures de 32 bits, quelle quantité ?`,
        solution: R`5 octets ; 8 octets ; 2048 octets ; 4096 Ko ; 2 Ko ; 3 Mo.
$500 \times 32 = 16000$ bits $= 2000$ octets $\approx 1{,}95$ Ko.`,
      },
      {
        title: R`Décimal et binaire`,
        q: R`Convertir en binaire : $5, 8, 13, 20, 25, 37, 76, 150$. Convertir en décimal : $101, 1101, 10110, 101101, 1100100, 10010110, 11111111$.`,
        solution: R`Vers le binaire : $101$, $1000$, $1101$, $10100$, $11001$, $100101$, $1001100$, $10010110$.
Vers le décimal : $5$, $13$, $22$, $45$, $100$, $150$, $255$.`,
      },
      {
        title: R`Vrai ou faux`,
        q: R`Vérifier : $25_{10} = 11010_2$ ; $10110_2 = 24_{10}$ ; $8_{10} = 1000_2$.`,
        solution: R`Faux : $11010_2 = 26$, et $25 = 11001_2$.
Faux : $10110_2 = 22$.
Vrai.`,
      },
      {
        title: R`Synthèse`,
        q: R`Un capteur mesure de $0$ à $200$. Combien de bits ? Convertir $150$ et vérifier. Quantité pour $1000$ mesures de 8 bits ? Peut-on coder $300$ sur 8 bits ?`,
        solution: R`$201$ valeurs : $2^8 = 256$, donc $8$ bits.
$150 = 10010110_2$, et $128+16+4+2 = 150$.
$8000$ bits $= 1000$ octets $\approx 0{,}98$ Ko.
Non : le maximum sur 8 bits est $2^8-1 = 255$.`,
      },
    ],
  },
];
