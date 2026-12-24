const R = String.raw;

export default {
  animation: "auto",
  body: R`
## Les trois lois de Newton
:thm Principe d'inertie | Dans un référentiel **galiléen**, un point isolé est au repos ou en mouvement rectiligne uniforme.
:thm Principe fondamental | $\sum \vec{F} = \frac{d\vec{p}}{dt}$ avec $\vec{p} = m\vec{v}$. À masse constante : $\sum \vec{F} = m\vec{a}$.
:thm Actions réciproques | $\vec{F}_{A \to B} = -\vec{F}_{B \to A}$.
:check Un corps en mouvement rectiligne uniforme subit une force résultante nulle. | true | Son accélération est nulle.

## Les forces usuelles
- poids : $\vec{P} = m\vec{g}$
- réaction d'un support : composante normale $\vec{N}$ et frottement $\vec{f}$
- tension d'un fil : dirigée le long du fil
- rappel d'un ressort : $F = -k(l - l_0)$
- frottement fluide : $\vec{f} = -\lambda\vec{v}$
:thm Frottement solide | En glissement : $f = \mu_d N$, opposé à la vitesse. Sans glissement : $f \le \mu_s N$.
:warn La réaction normale ne vaut pas toujours $mg$ : sur un plan incliné elle vaut $mg\cos\alpha$.
:check La force de frottement statique vaut toujours $\mu_s N$. | false | C'est seulement sa valeur maximale.

## La méthode
1. définir le système et le référentiel
2. faire l'inventaire des forces sur un schéma
3. écrire $\sum \vec{F} = m\vec{a}$
4. projeter sur des axes bien choisis
5. intégrer avec les conditions initiales
:ex Solide glissant sur un plan incliné d'angle $\alpha$, coefficient $\mu$.
= Normale : $N = mg\cos\alpha$.
= Selon la pente : $ma = mg\sin\alpha - \mu N$.
= $a = g(\sin\alpha - \mu\cos\alpha)$.
:check Sans frottement, l'accélération sur un plan incliné dépend de la masse. | false | Elle vaut $g\sin\alpha$.

## Mouvement d'un projectile
Avec le seul poids, $x = v_0\cos\alpha\, t$ et $y = -\frac{1}{2}gt^2 + v_0\sin\alpha\, t$.
:ex Trouver la portée sur un sol horizontal.
= $y = 0$ pour $t = \frac{2v_0\sin\alpha}{g}$.
= $x = \frac{v_0^2\sin 2\alpha}{g}$.
= Elle est maximale pour $\alpha = 45$ degrés.
:check La vitesse horizontale d'un projectile sans frottement est constante. | true | Aucune force horizontale.

## L'oscillateur
:def Oscillateur harmonique | $\ddot x + \omega_0^2 x = 0$, solution $x = A\cos(\omega_0 t + \varphi)$.
Masse et ressort : $\omega_0 = \sqrt{\frac{k}{m}}$. Pendule simple aux petits angles : $\omega_0 = \sqrt{\frac{g}{l}}$. La période vaut $T = \frac{2\pi}{\omega_0}$.
:ex $m = 0{,}5$ kg et $k = 50$ N/m. Période ?
= $\omega_0 = \sqrt{100} = 10$ rad/s.
= $T \approx 0{,}63$ s.
:check La période d'un pendule simple dépend de la masse. | false | Seulement de $l$ et $g$.

## Référentiels non galiléens et moments
Dans un référentiel $R'$ non galiléen on ajoute deux forces d'inertie :
> $m\vec{a}\,' = \sum \vec{F} - m\vec{a}_e - m\vec{a}_c$
:def Moment cinétique | $\vec{L}_O = \overrightarrow{OM} \wedge m\vec{v}$.
:thm Théorème du moment cinétique | $\frac{d\vec{L}_O}{dt} = \sum \overrightarrow{OM} \wedge \vec{F}$ (point $O$ fixe).
Pour une force **centrale**, le moment est nul : $\vec{L}_O$ se conserve et le mouvement est plan.
:check La force centrifuge existe dans un référentiel galiléen. | false | C'est une force d'inertie d'un référentiel en rotation.
`,
  exercises: [
    { title: R`Ascenseur`, q: R`Une personne de $60$ kg dans un ascenseur qui accélère vers le haut à $2$ m/s² ($g = 10$). Force du plancher ?`, solution: R`$N - mg = ma$ donc $N = 60 \times 12 = 720$ N.` },
    { title: R`Atwood`, q: R`Deux masses $m_1 = 3$ kg et $m_2 = 2$ kg reliées par un fil sur une poulie idéale. Accélération et tension ?`, solution: R`$a = \frac{(m_1 - m_2)g}{m_1 + m_2} = 2$ m/s² et $T = m_2(g + a) = 24$ N.` },
    { title: R`Angle limite`, q: R`À partir de quel angle un solide se met-il à glisser si $\mu_s = 0{,}5$ ?`, solution: R`Il glisse quand $mg\sin\alpha > \mu_s mg\cos\alpha$, soit $\tan\alpha > 0{,}5$, $\alpha \approx 26{,}6$ degrés.` },
    { title: R`Chute avec frottement`, q: R`$m\dot v = mg - \lambda v$ avec $v(0) = 0$. Résoudre.`, solution: R`$v(t) = \frac{mg}{\lambda}\left(1 - e^{-\lambda t/m}\right)$. La vitesse limite est $\frac{mg}{\lambda}$.` },
    { title: R`Virage`, q: R`Vitesse maximale dans un virage plat de rayon $50$ m avec $\mu_s = 0{,}8$ ($g = 10$).`, solution: R`Le frottement fournit $m\frac{v^2}{R} \le \mu_s mg$, donc $v \le \sqrt{0{,}8 \times 10 \times 50} = 20$ m/s.` },
  ],
  quiz: [
    { q: R`Le principe fondamental s'écrit :`, choices: [R`$F = mv$`, R`$\sum\vec{F} = m\vec{a}$`, R`$F = m/a$`, R`$F = ma^2$`], answer: 1, why: R`Deuxième loi.` },
    { q: R`L'unité de la force est :`, choices: [R`joule`, R`watt`, R`newton`, R`pascal`], answer: 2, why: R`kg m/s².` },
    { q: R`Sur un plan horizontal sans autre force verticale, $N$ =`, choices: [R`$mg$`, R`$0$`, R`$mg/2$`, R`$\mu mg$`], answer: 0, why: R`Équilibre vertical.` },
    { q: R`La portée est maximale pour :`, choices: [R`$30$ degrés`, R`$60$ degrés`, R`$90$ degrés`, R`$45$ degrés`], answer: 3, why: R`$\sin 2\alpha = 1$.` },
    { q: R`Pour un ressort, $\omega_0$ vaut :`, choices: [R`$k/m$`, R`$\sqrt{k/m}$`, R`$\sqrt{m/k}$`, R`$mk$`], answer: 1, why: R`Oscillateur harmonique.` },
    { q: R`Une force centrale conserve :`, choices: [R`la vitesse`, R`la position`, R`le moment cinétique`, R`l'accélération`], answer: 2, why: R`Son moment est nul.` },
    { q: R`Le frottement solide de glissement est :`, choices: [R`opposé à la vitesse`, R`perpendiculaire`, R`nul`, R`dans le sens du mouvement`], answer: 0, why: R`Loi de Coulomb.` },
    { q: R`L'action et la réaction s'exercent :`, choices: [R`sur le même corps`, R`sur aucun corps`, R`à des instants différents`, R`sur deux corps différents`], answer: 3, why: R`Elles ne s'annulent donc pas.` },
  ],
};
