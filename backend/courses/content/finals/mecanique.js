import { Q, R } from "./question.js";

const G = "thermo-gaz-travail";
const P = "thermo-premier-principe";

export default [
  {
    id: "thermo-cr-2023",
    session: "retake",
    year: "2023-2024",
    track: "MIP - PC S1",
    minutes: 90,
    wrongShare: 0.5,
    files: { subject: "thermo-cr-2023", correction: "thermo-cr-2023-corrige" },
    parts: [
      {
        title: "Compression d'un gaz parfait",
        intro: R`Du diazote, assimilé à $n$ moles de gaz parfait occupant un volume $V_i$, à la température $T_i = 300$ K et à la pression $p_i = 3$ bar, subit deux transformations réversibles :
i) une compression adiabatique jusqu'à la température $T_1$, la pression $p_1 = p_i(1+x)$ et le volume $V_1$ ;
ii) une transformation isobare jusqu'à l'état final de température $T_f = T_i$ et de volume $V_f$.
On note $\gamma = \frac{C_p}{C_v}$ et $R$ la constante des gaz parfaits.`,
        items: [
          Q(R`Donner les expressions de $V_1$ et $V_f$.`, [R`$V_1 = V_i(1+x)^{-\gamma}$ et $V_f = \frac{V_i}{1+x}$`, R`$V_1 = \frac{V_i}{1+x}$ et $V_f = V_i(1+x)^{-1/\gamma}$`, R`*$V_1 = V_i(1+x)^{-1/\gamma}$ et $V_f = \frac{V_i}{1+x}$`, R`$V_1 = V_i(1+x)^{1/\gamma}$ et $V_f = V_i(1+x)$`], R`Laplace : $p_i V_i^\gamma = p_1 V_1^\gamma$. Pour l'état final, $T_f = T_i$ donc $p_i V_i = p_1 V_f$.`, { lesson: P }),
          Q(R`Donner l'expression de $T_1$.`, [R`$T_1 = T_i(1+x)^{1/\gamma}$`, R`$T_1 = T_i(1+x)^{(1-\gamma)/\gamma}$`, R`$T_1 = T_i(1+x)^{-1/\gamma}$`, R`*$T_1 = T_i(1+x)^{(\gamma-1)/\gamma}$`], R`$\frac{T_1}{T_i} = \frac{p_1 V_1}{p_i V_i} = (1+x)^{1 - 1/\gamma}$. Une compression adiabatique chauffe : l'exposant doit être positif.`, { lesson: P }),
          Q(R`Que peut-on dire de la variation d'entropie $\Delta S$ entre l'état initial et l'état final ? On donne $S(T,V) = \frac{nR}{\gamma-1}\ln T + nR\ln\frac Vn + Cte$.`, [`On ne peut rien dire`, R`*$\Delta S = -nR\ln(1+x)$`, R`$\Delta S = 0$`, R`$\Delta S = nR\ln(1+x)$`], R`Les températures initiale et finale sont égales : il reste $\Delta S = nR\ln\frac{V_f}{V_i}$ avec $\frac{V_f}{V_i} = \frac{1}{1+x}$.`, { out: true }),
          Q(R`Que valent la chaleur $Q_1$ et le travail $W_1$ reçus par le gaz pendant la première transformation ?`, [R`$Q_1 = \frac{nR}{\gamma-1}(T_1-T_i)$ et $W_1 = -\frac{nRT_i}{\gamma-1}\left[1-(1+x)^{1/\gamma}\right]$`, R`$Q_1 = \frac{nR}{\gamma-1}(T_1-T_i)$ et $W_1 = \frac{nRT_i}{\gamma-1}\left[1-(1+x)^{1-1/\gamma}\right]$`, R`$Q_1 = 0$ et $W_1 = \frac{nRT_i}{\gamma-1}\left[1-(1+x)^{1/\gamma}\right]$`, R`*$Q_1 = 0$ et $W_1 = -\frac{nRT_i}{\gamma-1}\left[1-(1+x)^{1-1/\gamma}\right]$`], R`Adiabatique : $Q_1 = 0$ et $W_1 = \Delta U = \frac{nR}{\gamma-1}(T_1 - T_i)$. Une compression donne $W_1 > 0$.`, { lesson: P }),
        ],
      },
      {
        title: "Piston chargé de masses",
        intro: R`Un cylindre vertical de section $S_{cyl}$, aux parois adiabatiques et indéformables, est placé dans une ambiance à la température $T_{amb}$. Un piston adiabatique de masse $\mu$, mobile sans frottement, sépare le compartiment du bas (une masse $m$ de gaz parfait dans l'état (1) : $p_1$, $V_1$, $T_1 = T_{amb}$) du compartiment du haut, parfaitement vide. $M_g$ est la masse molaire du gaz, $g$ l'intensité de la pesanteur.
On ajoute progressivement de petites masses sur le piston : la transformation est réversible. Elle se termine quand la somme des masses ajoutées vaut $M$ ; le gaz est dans l'état (2) : $p_2$, $V_2$, $T_2$.`,
        items: [
          Q(R`Sachant que $p_1 = \frac{\mu g}{S_{cyl}}$ et $p_2 = \frac{(\mu+M)g}{S_{cyl}}$, quel est le travail $W_{12}$ échangé par le gaz ?`, [R`$W_{12} = \frac{p_1V_1}{\gamma-1}\left(\frac{\mu}{M+\mu}\right)^{\frac{1-\gamma}{\gamma}}$`, R`$W_{12} = \frac{mR}{\gamma M_g}(T_2-T_1)$`, R`*$W_{12} = \frac{p_1V_1}{\gamma-1}\left[\left(\frac{\mu}{M+\mu}\right)^{\frac{1-\gamma}{\gamma}}-1\right]$`, R`$W_{12} = p_1V_1\ln\frac{p_2}{p_1}$`], R`$W_{12} = \Delta U = \frac{p_1V_1}{\gamma-1}\left(\frac{T_2}{T_1}-1\right)$ et $\frac{T_2}{T_1} = \left(\frac{p_1}{p_2}\right)^{\frac{1-\gamma}{\gamma}}$. Test : si $M = 0$, le travail doit être nul.`, { lesson: P }),
          Q(R`En pratique les parois ne sont pas parfaitement adiabatiques. Le gaz atteint lentement un nouvel état d'équilibre (3) : $p_3$, $V_3$, $T_3$. Choisir les bonnes réponses.`, [R`$p_3 = p_2$ et $S_3 = S_2$`, R`*$p_3 = p_2$ et $S_3 = S_2 + \frac{mR\gamma}{M_g(\gamma-1)}\ln\frac{T_3}{T_2}$`, R`*$V_3 = V_2\frac{T_3}{T_2}$ et $T_3 = T_{amb}$`, R`$T_3 = T_{amb}$ et $V_3 = V_2$`], R`Les masses ne changent pas, donc la pression reste $p_2$ : refroidissement isobare jusqu'à $T_{amb}$. À pression constante $\Delta S = nC_p\ln\frac{T_3}{T_2}$.`, { lesson: P }),
          Q(R`On note $W_{23}$ et $Q_{23}$ le travail et la chaleur échangés de l'état (2) à l'état (3). Exprimer ces deux grandeurs.`, [R`*$W_{23} = -\frac{mR}{M_g}(T_3-T_2)$ et $Q_{23} = \frac{mR\gamma}{M_g(\gamma-1)}(T_3-T_2)$`, R`$W_{23} = \frac{mR}{M_g}(T_3-T_2)$ et $Q_{23} = \gamma[U_3-U_2]$`, R`$W_{23} = \frac{mR\gamma}{M_g}(T_3-T_2)$ et $Q_{23} = \frac{mR}{M_g}(T_3-T_2)$`, R`$W_{23} = \frac{mR}{\gamma M_g}(T_3-T_2)$ et $Q_{23} = \frac{mR}{M_g(\gamma-1)}(T_3-T_2)$`], R`Isobare : $W = -p_2(V_3-V_2) = -nR(T_3-T_2)$ et $Q = \Delta H = nC_p(T_3-T_2)$ avec $C_p = \frac{\gamma R}{\gamma-1}$.`, { lesson: G }),
        ],
      },
      {
        title: "Moteur à explosion",
        intro: R`Dans un moteur à explosion, le fluide de masse $m = 2{,}9$ g est assimilé à un gaz parfait de masse molaire $M = 29$ g/mol. Il décrit un cycle réversible $ABCD$ : deux isentropiques $AB$ et $CD$, séparées par deux isochores $BC$ et $DA$.
$T_A = 290$ K, $P_A = 1$ bar, $T_C = 1450$ K, $P_C = 40$ bar. Taux de compression $\alpha = \frac{V_A}{V_B} = 8$, $\gamma = 1{,}4$, $R = 8{,}31$ J/(K mol).`,
        items: [
          Q(R`Calculer le nombre de moles $n$ et en déduire le volume $V_A$.`, [R`$n = 1$ mol et $V_A = 2{,}41 \cdot 10^{-3}$ L`, R`*$n = 0{,}1$ mol et $V_A = 2{,}41$ L`, R`$n = 1$ mol et $V_A = 2{,}41$ L`, R`$n = 0{,}1$ mol et $V_A = 2{,}41 \cdot 10^{-3}$ L`], R`$n = \frac{2{,}9}{29} = 0{,}1$ mol. $V_A = \frac{nRT_A}{P_A} = \frac{0{,}1 \times 8{,}31 \times 290}{10^5} = 2{,}41 \cdot 10^{-3}$ m³, soit 2,41 L.`, { lesson: G }),
          Q(R`Calculer les températures $T_B$ et $T_D$.`, [R`$T_B = 466$ K et $T_D = 536$ K`, R`$T_B = 536$ K et $T_D = 466$ K`, R`*$T_B = 664$ K et $T_D = 635$ K`, R`$T_B = 635$ K et $T_D = 664$ K`], R`$TV^{\gamma-1}$ est constant : $T_B = 290 \times 8^{0{,}4} \approx 666$ K et $T_D = \frac{1450}{8^{0{,}4}} \approx 631$ K. La proposition la plus proche est la troisième.`, { lesson: P }),
          Q(R`Calculer les pressions $P_B$ et $P_D$.`, [R`$P_B \approx 18{,}4$ Pa et $P_D \approx 2{,}2$ Pa`, R`$P_B \approx 12$ bar et $P_D \approx 2{,}4$ bar`, R`*$P_B \approx 18{,}4$ bar et $P_D \approx 2{,}2$ bar`, R`$P_B \approx 12$ Pa et $P_D \approx 2{,}4$ Pa`], R`$P_B = P_A \times 8^{1{,}4} \approx 18{,}4$ bar et $P_D = \frac{P_C}{8^{1{,}4}} \approx 2{,}2$ bar.`, { lesson: P }),
          Q(R`Calculer les volumes $V_B$ et $V_D$.`, [R`$V_B \approx 0{,}3 \cdot 10^{-3}$ L et $V_D \approx 2{,}4 \cdot 10^{-3}$ L`, R`$V_B \approx 30 \cdot 10^{-3}$ L et $V_D \approx 240 \cdot 10^{-3}$ L`, R`$V_B \approx 30$ L et $V_D \approx 240$ L`, R`*$V_B \approx 0{,}3$ L et $V_D \approx 2{,}4$ L`], R`$V_B = \frac{V_A}{8} = 0{,}3$ L. $DA$ est isochore, donc $V_D = V_A$.`, { lesson: G }),
          Q(R`Quel est le sens du cycle $ABCD$ dans le diagramme de Clapeyron $(P,V)$ ?`, ["Le sens horaire car c'est un cycle récepteur", "Le sens trigonométrique car c'est un cycle récepteur", "*Le sens horaire car c'est un cycle moteur", "Le sens trigonométrique car c'est un cycle moteur"], R`Un moteur fournit du travail : la détente $CD$ se fait à une pression plus haute que la compression $AB$, donc sens horaire.`, { lesson: P }),
          Q(R`Calculer les travaux échangés pendant $AB$ et $CD$.`, [R`*$W_{AB} \approx 0{,}78$ kJ et $W_{CD} \approx -1{,}69$ kJ`, R`$W_{AB} \approx 7{,}8$ kJ et $W_{CD} \approx -17$ kJ`, R`$W_{AB} \approx -0{,}78$ kJ et $W_{CD} \approx -1{,}69$ kJ`, R`$W_{AB} \approx -7{,}8$ kJ et $W_{CD} \approx -1{,}69$ kJ`], R`$W = nC_v\Delta T$ avec $C_v = \frac{R}{\gamma-1} = 20{,}8$ J/(K mol). Compression : positif. Détente : négatif.`, { lesson: P }),
          Q(R`Calculer les chaleurs échangées pendant $BC$ et $DA$.`, [R`*$Q_{BC} \approx 1{,}63$ kJ et $Q_{DA} \approx -0{,}72$ kJ`, R`$Q_{BC} \approx -1{,}63$ kJ et $Q_{DA} \approx -0{,}36$ kJ`, R`$Q_{BC} \approx 2{,}63$ kJ et $Q_{DA} \approx -0{,}36$ kJ`, R`$Q_{BC} \approx 16$ kJ et $Q_{DA} \approx -0{,}72$ kJ`], R`Isochore : $Q = nC_v\Delta T$. $Q_{BC} = 2{,}08 \times (1450 - 664) \approx 1630$ J et $Q_{DA} = 2{,}08 \times (290 - 635) \approx -720$ J.`, { lesson: P }),
          Q(R`Calculer le rendement $\eta$ de ce moteur. La chaleur vient de la source chaude pendant $BC$.`, [R`$\eta \approx 0{,}15$`, R`$\eta \approx 0{,}59$`, R`$\eta \approx 0{,}94$`, R`*$\eta \approx 0{,}56$`], R`$\eta = \frac{-(W_{AB}+W_{CD})}{Q_{BC}} = \frac{0{,}91}{1{,}63} \approx 0{,}56$. On retrouve $1 - \frac{1}{\alpha^{\gamma-1}}$.`, { lesson: P }),
        ],
      },
    ],
  },
];
