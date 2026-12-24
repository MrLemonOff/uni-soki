const R = String.raw;

export default {
  animation: "auto",
  body: R`
## Le bit et l'octet
:def Bit | La plus petite unité d'information : $0$ ou $1$.
:def Octet | Un groupe de $8$ bits.
:table Multiples utilisés en cours
| Unité | Valeur |
| 1 Ko | $1024$ octets |
| 1 Mo | $1024$ Ko |
| 1 Go | $1024$ Mo |
| 1 To | $1024$ Go |
:end
:warn Ne confonds pas b (bit) et o ou B (octet) : un débit de $100$ Mbit/s fait environ $12{,}5$ Mo/s.
:ex Combien de bits contient un fichier de $3$ Ko ?
= $3 \times 1024 = 3072$ octets.
= $3072 \times 8 = 24576$ bits.
:check Un octet permet de coder $256$ valeurs différentes. | true | $2^8 = 256$.

## Capacité de codage
:thm Capacité | Avec $n$ bits, on code $2^n$ valeurs, par exemple les entiers de $0$ à $2^n - 1$.
Pour coder $N$ objets différents, il faut le plus petit $n$ tel que $2^n \ge N$.
:ex Combien de bits faut-il pour coder les $26$ lettres ?
= $2^4 = 16 < 26 \le 32 = 2^5$.
= Il faut $5$ bits.
:check Avec $10$ bits, le plus grand entier codé est $1024$. | false | C'est $1023$.

## Systèmes de numération
:def Base | Un système de base $B$ utilise $B$ symboles. Chaque position a un poids qui est une puissance de $B$.
:table Bases usuelles
| Système | Base | Symboles |
| binaire | 2 | 0, 1 |
| octal | 8 | 0 à 7 |
| décimal | 10 | 0 à 9 |
| hexadécimal | 16 | 0 à 9, A à F |
:end
> $(a_n \dots a_1 a_0)_B = a_n B^n + \dots + a_1 B + a_0$
:ex Convertir $(10110)_2$ et $(2F)_{16}$ en décimal.
= $(10110)_2 = 16 + 4 + 2 = 22$.
= $(2F)_{16} = 2 \times 16 + 15 = 47$.
:check $(10)_8$ vaut dix en décimal. | false | Il vaut $8$.

## Du décimal vers une autre base
Pour la partie entière, on divise successivement par $B$ et on lit les restes de bas en haut.
:ex Convertir $58$ en binaire.
= $58 \to 29 \ (0)$, $29 \to 14 \ (1)$, $14 \to 7 \ (0)$.
= $7 \to 3 \ (1)$, $3 \to 1 \ (1)$, $1 \to 0 \ (1)$.
= $58 = (111010)_2$.
:tip Vérifie en recalculant : $32 + 16 + 8 + 2 = 58$.
:check Les restes se lisent du premier au dernier. | false | Du dernier au premier.

## Nombres à virgule
Pour la partie fractionnaire, on **multiplie** par la base et on relève les parties entières, dans l'ordre.
:ex Convertir $13{,}625$ en binaire.
= $13 = (1101)_2$.
= $0{,}625 \times 2 = 1{,}25 \to 1$, $0{,}25 \times 2 = 0{,}5 \to 0$, $0{,}5 \times 2 = 1 \to 1$.
= $13{,}625 = (1101{,}101)_2$.
:warn Certains décimaux, comme $0{,}1$, ont une écriture binaire infinie.
:check $(0{,}11)_2$ vaut $0{,}75$. | true | $\frac{1}{2} + \frac{1}{4}$.

## Passer par paquets : octal et hexadécimal
Comme $8 = 2^3$ et $16 = 2^4$, on convertit par groupes de $3$ ou $4$ bits à partir de la virgule.
:ex Convertir $(11010111)_2$ en hexadécimal et en octal.
= Par $4$ : $1101 \ 0111 = (D7)_{16}$.
= Par $3$ : $11 \ 010 \ 111 = (327)_8$.
:check Un chiffre hexadécimal correspond à exactement $4$ bits. | true | $2^4 = 16$.
`,
  exercises: [
    { title: R`Unités`, q: R`Convertir $5$ Mo en Ko puis en octets.`, solution: R`$5 \times 1024 = 5120$ Ko, soit $5\,242\,880$ octets.` },
    { title: R`Vers le décimal`, q: R`Donner la valeur de $(110101)_2$, $(175)_8$ et $(A3)_{16}$.`, solution: R`$53$, $125$ et $163$.` },
    { title: R`Vers le binaire`, q: R`Convertir $100$ et $255$ en binaire.`, solution: R`$100 = (1100100)_2$ et $255 = (11111111)_2$.` },
    { title: R`Virgule`, q: R`Convertir $6{,}375$ en binaire et $(101{,}01)_2$ en décimal.`, solution: R`$6{,}375 = (110{,}011)_2$ et $(101{,}01)_2 = 5{,}25$.` },
    { title: R`Image`, q: R`Une image de $800 \times 600$ pixels code chaque pixel sur $3$ octets. Quelle est sa taille ?`, solution: R`$800 \times 600 \times 3 = 1\,440\,000$ octets, soit environ $1{,}37$ Mo.` },
  ],
  quiz: [
    { q: R`Un octet vaut :`, choices: [R`$4$ bits`, R`$8$ bits`, R`$16$ bits`, R`$10$ bits`], answer: 1, why: R`Définition.` },
    { q: R`$(1111)_2$ vaut :`, choices: [R`$4$`, R`$16$`, R`$15$`, R`$8$`], answer: 2, why: R`$8+4+2+1$.` },
    { q: R`$(B)_{16}$ vaut :`, choices: [R`$11$`, R`$12$`, R`$10$`, R`$13$`], answer: 0, why: R`A = 10, B = 11.` },
    { q: R`Pour coder $100$ valeurs, il faut au moins :`, choices: [R`$5$ bits`, R`$6$ bits`, R`$8$ bits`, R`$7$ bits`], answer: 3, why: R`$64 < 100 \le 128$.` },
    { q: R`$20$ en binaire s'écrit :`, choices: [R`$10010$`, R`$10100$`, R`$11000$`, R`$10101$`], answer: 1, why: R`$16 + 4$.` },
    { q: R`$(0{,}101)_2$ vaut :`, choices: [R`$0{,}101$`, R`$0{,}5$`, R`$0{,}625$`, R`$0{,}75$`], answer: 2, why: R`$\frac{1}{2} + \frac{1}{8}$.` },
    { q: R`$(77)_8$ vaut :`, choices: [R`$63$`, R`$77$`, R`$64$`, R`$56$`], answer: 0, why: R`$7 \times 8 + 7$.` },
    { q: R`$1$ Ko du cours vaut :`, choices: [R`$1000$ bits`, R`$1000$ octets`, R`$8$ octets`, R`$1024$ octets`], answer: 3, why: R`Puissance de deux.` },
  ],
};
