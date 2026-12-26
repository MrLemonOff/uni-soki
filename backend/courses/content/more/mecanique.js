const R = String.raw;

export default {
  "thermo-gaz-travail": R`
# Équation d'état
Quelle est la pression de $2$ mol de gaz parfait dans $50$ L à $27$ °C ?
$P = \frac{nRT}{V} = \frac{2 \times 8{,}314 \times 300}{0{,}05} \approx 9{,}98 \times 10^4$ Pa, presque $1$ bar.
# Pneu au soleil
Un pneu est à $2{,}5$ bar à $15$ °C. Sa température monte à $45$ °C, à volume constant. Nouvelle pression ?
$\frac{P_2}{P_1} = \frac{318}{288}$, donc $P_2 = 2{,}5 \times 1{,}104 \approx 2{,}76$ bar.
# Travail isobare
Un gaz passe de $2$ L à $6$ L sous $1{,}5$ bar constant. Calculer $W$. Le gaz reçoit-il ou fournit-il du travail ?
$W = -1{,}5 \times 10^5 \times 4 \times 10^{-3} = -600$ J : il fournit $600$ J.
# Travail isotherme
Une mole de gaz parfait se détend de $10$ L à $20$ L à $300$ K, de façon réversible. Calculer $W$.
$W = -nRT\ln 2 = -8{,}314 \times 300 \times 0{,}693 \approx -1729$ J.
# Masse d'air
Calculer la masse d'air dans une salle de $200$ m³ à $20$ °C et $10^5$ Pa ($M = 29$ g/mol).
$n = \frac{10^5 \times 200}{8{,}314 \times 293} \approx 8210$ mol, donc $m \approx 238$ kg.
# Aire du cycle
Un gaz décrit le rectangle $(1$ bar, $1$ L$) \to (3$ bar, $1$ L$) \to (3$ bar, $4$ L$) \to (1$ bar, $4$ L$)$ puis revient. Calculer $W$ sur le cycle.
Isochores : $0$. $W = -3 \times 10^5 \times 3 \times 10^{-3} + 10^5 \times 3 \times 10^{-3} = -900 + 300 = -600$ J. C'est moins l'aire du rectangle : cycle moteur.
# Compression brutale
Un gaz à $1$ bar, $10$ L, est comprimé d'un coup par une pression extérieure de $5$ bar jusqu'à $2$ L (même température à la fin). Comparer $W$ avec le cas isotherme réversible.
Brutal : $W = -5 \times 10^5 \times (2 - 10) \times 10^{-3} = 4000$ J. Réversible : $W = P_1V_1\ln 5 = 1000 \times 1{,}609 = 1609$ J. Le cas brutal demande plus de travail.
`,
  "thermo-premier-principe": R`
# Bilan simple
Un gaz reçoit $500$ J de chaleur et fournit $200$ J de travail. Calculer $\Delta U$.
$W = -200$ J, donc $\Delta U = 500 - 200 = 300$ J.
# Chauffer de l'eau
Combien de temps faut-il à une bouilloire de $2000$ W pour porter $1$ kg d'eau de $20$ à $100$ °C ($c = 4180$ J/kg/K) ?
$Q = 4180 \times 80 = 334\,400$ J. $t = \frac{334400}{2000} \approx 167$ s, un peu moins de $3$ min.
# Mélange
On plonge $200$ g de métal à $100$ °C dans $300$ g d'eau à $20$ °C. Équilibre à $25$ °C. Trouver la chaleur massique du métal.
Eau : $0{,}3 \times 4180 \times 5 = 6270$ J. Métal : $0{,}2 \times c \times 75 = 15c$. Donc $c = 418$ J/kg/K, proche du cuivre.
# Gaz chauffé
On chauffe $2$ mol de gaz diatomique ($C_v = \frac52 R$) de $300$ K à $400$ K à pression constante. Calculer $Q$, $\Delta U$ et $W$.
$\Delta U = 2 \times 20{,}8 \times 100 = 4157$ J. $Q = 2 \times \frac72 R \times 100 = 5820$ J. $W = \Delta U - Q = -1663$ J $= -nR\Delta T$.
# Compression adiabatique
De l'air ($\gamma = 1{,}4$) à $300$ K est comprimé de façon adiabatique réversible jusqu'au volume $\frac{V}{16}$. Température finale ?
$T_2 = T_1 \cdot 16^{0{,}4} = 300 \times 3{,}03 \approx 909$ K. C'est ainsi que le moteur diesel s'allume sans bougie.
# Glaçon
On met $50$ g de glace à $0$ °C dans $200$ g d'eau à $30$ °C ($L = 334$ kJ/kg). Température finale ?
Pour fondre : $16\,700$ J. L'eau peut céder $0{,}2 \times 4180 \times 30 = 25\,080$ J : tout fond. Il reste $8380$ J pour $250$ g d'eau à $0$ °C : $T = \frac{8380}{0{,}25 \times 4180} \approx 8$ °C.
# Rendement de Carnot
Une machine fonctionne entre $600$ K et $300$ K et reçoit $2000$ J de la source chaude. Quel travail maximal peut-elle fournir ?
Le rendement maximal est $1 - \frac{300}{600} = 50\ \%$. Donc $1000$ J au plus.
`,
};
