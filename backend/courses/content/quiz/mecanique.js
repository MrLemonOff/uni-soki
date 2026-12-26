const R = String.raw;

export default {
  "thermo-gaz-travail": R`
Un système fermé échange : ~ de l'énergie mais pas de matière ~ de la matière et de l'énergie ~ rien ~ de la matière seulement ~ Une bouteille fermée se refroidit sans perdre de matière.
$1$ bar vaut : ~ $10^5$ Pa ~ $10^3$ Pa ~ $1$ Pa ~ $10^6$ Pa ~ C'est presque la pression atmosphérique.
$1$ L vaut : ~ $10^{-3}$ m³ ~ $10^{-2}$ m³ ~ $10^{-6}$ m³ ~ $1$ m³ ~ Il faut $1000$ L pour $1$ m³.
Si $T$ double à volume constant, la pression : ~ double ~ est divisée par $2$ ~ reste la même ~ quadruple ~ $P = \frac{nRT}{V}$.
Si le volume double à température constante, la pression : ~ est divisée par $2$ ~ double ~ reste la même ~ est divisée par $4$ ~ $PV$ est constant.
Laquelle est extensive ? ~ le volume ~ la température ~ la pression ~ la masse volumique ~ Elle double quand on réunit deux systèmes identiques.
Une transformation isobare se fait à : ~ pression constante ~ volume constant ~ température constante ~ chaleur constante ~ « bar » rappelle la pression.
Dans le diagramme $(P, V)$, le travail est lié à : ~ l'aire sous la courbe ~ la pente de la courbe ~ la longueur de la courbe ~ l'ordonnée finale ~ $W = -\int P\, dV$.
Quand un gaz se détend, le travail qu'il reçoit est : ~ négatif ~ positif ~ nul ~ égal à $nRT$ ~ $dV > 0$ et $W = -\int P\,dV$.
À pression constante $P$, de $V_1$ à $V_2$, $W$ vaut : ~ $-P(V_2 - V_1)$ ~ $P(V_2 - V_1)$ ~ $0$ ~ $-nRT\ln\frac{V_2}{V_1}$ ~ $P$ sort de l'intégrale.
Pour une isotherme réversible d'un gaz parfait, $W$ vaut : ~ $-nRT\ln\frac{V_2}{V_1}$ ~ $-P(V_2 - V_1)$ ~ $0$ ~ $nRT$ ~ On intègre $\frac{nRT}{V}$.
Une température de $0$ K vaut : ~ $-273{,}15$ °C ~ $0$ °C ~ $273{,}15$ °C ~ $-100$ °C ~ C'est le zéro absolu.
`,
  "thermo-premier-principe": R`
Un système reçoit $Q = 100$ J et $W = -40$ J. $\Delta U$ vaut : ~ $60$ J ~ $140$ J ~ $-60$ J ~ $40$ J ~ $\Delta U = W + Q$.
Au cours d'un cycle, $\Delta U$ vaut : ~ $0$ ~ $W$ ~ $Q$ ~ $W - Q$ ~ $U$ est une fonction d'état et on revient au départ.
Pour une transformation adiabatique : ~ $Q = 0$ ~ $W = 0$ ~ $\Delta U = 0$ ~ $\Delta T = 0$ ~ Pas d'échange de chaleur.
Pour une isotherme d'un gaz parfait : ~ $\Delta U = 0$ ~ $Q = 0$ ~ $W = 0$ ~ $\Delta P = 0$ ~ $U$ ne dépend que de $T$.
Pour une isochore : ~ $W = 0$ et $\Delta U = Q$ ~ $Q = 0$ ~ $\Delta U = W$ ~ $\Delta H = Q$ ~ $dV = 0$.
Pour chauffer $2$ kg d'eau ($c = 4180$ J/kg/K) de $10$ °C, il faut : ~ $83{,}6$ kJ ~ $41{,}8$ kJ ~ $8{,}36$ kJ ~ $836$ kJ ~ $Q = mc\Delta T$.
Pendant la fusion de la glace, la température : ~ reste constante ~ augmente ~ diminue ~ oscille ~ La chaleur sert au changement d'état : $Q = mL$.
On mélange $1$ kg d'eau à $20$ °C et $1$ kg d'eau à $60$ °C. La température finale est : ~ $40$ °C ~ $80$ °C ~ $30$ °C ~ $50$ °C ~ Mêmes masses : on fait la moyenne.
Pour un gaz monoatomique, $\gamma$ vaut : ~ $\frac53$ ~ $\frac75$ ~ $1$ ~ $\frac32$ ~ $C_v = \frac32 R$ et $C_p = \frac52 R$.
Pour un gaz parfait, $C_p$ est : ~ plus grand que $C_v$ ~ plus petit que $C_v$ ~ égal à $C_v$ ~ égal à $R$ ~ $C_p - C_v = R > 0$.
Une compression adiabatique réversible d'un gaz : ~ augmente $T$ ~ diminue $T$ ~ ne change pas $T$ ~ ne change pas $P$ ~ $W > 0$ et $Q = 0$, donc $\Delta U > 0$.
Un moteur reçoit $1000$ J et rejette $600$ J. Son rendement est : ~ $40\ \%$ ~ $60\ \%$ ~ $167\ \%$ ~ $16\ \%$ ~ $1 - \frac{600}{1000}$.
`,
};
