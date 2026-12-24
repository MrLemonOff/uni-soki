const R = String.raw;

export default {
  animation: "auto",
  body: R`
## La quantité de mouvement
:def Quantité de mouvement | $\vec{p} = m\vec{v}$, en kg m/s. Pour un système : $\vec{P} = \sum m_i\vec{v}_i = M\vec{v}_G$.
:thm Théorème | $\frac{d\vec{P}}{dt} = \sum \vec{F}_{ext}$. Les forces intérieures s'annulent deux à deux.
:check Les forces intérieures peuvent modifier la quantité de mouvement totale. | false | Elles sont opposées deux à deux.

## Conservation et impulsion
Si le système est isolé ou pseudo-isolé ($\sum\vec{F}_{ext} = \vec{0}$), $\vec{P}$ est constante.
:def Impulsion | $\vec{I} = \int \vec{F}\,dt = \Delta\vec{p}$.
:ex Un fusil de $4$ kg tire une balle de $10$ g à $800$ m/s. Vitesse de recul ?
= Au départ $\vec{P} = \vec{0}$.
= $4V = 0{,}01 \times 800$.
= $V = 2$ m/s, en sens opposé à la balle.
:check La conservation de la quantité de mouvement est une égalité vectorielle. | true | Elle vaut sur chaque axe.

## Les chocs
Un choc est bref : pendant sa durée, les forces extérieures sont négligeables et $\vec{P}$ se conserve.
- choc **élastique** : l'énergie cinétique se conserve aussi
- choc **inélastique** : une partie devient chaleur ou déformation
- choc **parfaitement inélastique** : les corps restent collés
:warn L'énergie cinétique n'est pas conservée dans un choc inélastique, la quantité de mouvement si.
:check Dans tout choc, l'énergie cinétique se conserve. | false | Seulement dans un choc élastique.

## Choc parfaitement inélastique
> $m_1\vec{v}_1 + m_2\vec{v}_2 = (m_1 + m_2)\vec{V}$
:ex Un wagon de $2$ t à $3$ m/s accroche un wagon de $1$ t immobile.
= $V = \frac{2000 \times 3}{3000} = 2$ m/s.
= $E_c$ avant : $9000$ J ; après : $6000$ J.
= $3000$ J sont dissipés.
:check Après un choc mou, les deux corps ont la même vitesse. | true | Ils sont liés.

## Choc élastique à une dimension
Avec la cible au repos :
> $v_1' = \frac{m_1 - m_2}{m_1 + m_2}v_1 \qquad v_2' = \frac{2m_1}{m_1 + m_2}v_1$
:ex Cas de masses égales.
= $v_1' = 0$ et $v_2' = v_1$.
= Les billes échangent leurs vitesses.
:tip Une cible très lourde renvoie le projectile avec presque la même vitesse en sens inverse.
:check Une bille légère qui frappe une bille très lourde rebondit. | true | $v_1' \approx -v_1$.
`,
  exercises: [
    { title: R`Recul`, q: R`Deux patineurs de $50$ kg et $75$ kg au repos se repoussent. Le premier part à $3$ m/s. Vitesse du second ?`, solution: R`$50 \times 3 = 75 v$, donc $v = 2$ m/s, en sens opposé.` },
    { title: R`Pendule balistique`, q: R`Une balle $m$ se loge dans un bloc $M$ suspendu qui monte de $h$. Vitesse de la balle ?`, solution: R`Après le choc : $V = \sqrt{2gh}$. Pendant le choc : $mv = (m+M)V$, donc $v = \frac{m+M}{m}\sqrt{2gh}$.` },
    { title: R`Choc élastique`, q: R`$m_1 = 1$ kg à $6$ m/s frappe $m_2 = 2$ kg au repos. Vitesses après ?`, solution: R`$v_1' = -2$ m/s et $v_2' = 4$ m/s. On vérifie : $E_c$ vaut $18$ J avant et après.` },
    { title: R`Force moyenne`, q: R`Une balle de $150$ g arrive à $20$ m/s et repart à $30$ m/s en sens inverse ; contact de $5$ ms. Force moyenne ?`, solution: R`$\Delta p = 0{,}15 \times 50 = 7{,}5$ kg m/s, $F = \frac{7{,}5}{0{,}005} = 1500$ N.` },
    { title: R`Choc plan`, q: R`Deux masses égales collent : l'une va à $4$ m/s selon $x$, l'autre à $3$ m/s selon $y$. Vitesse finale ?`, solution: R`$\vec{V} = (2;\ 1{,}5)$ m/s, de norme $2{,}5$ m/s.` },
  ],
  quiz: [
    { q: R`$\vec{p}$ s'exprime en :`, choices: [R`N`, R`kg m/s`, R`J`, R`kg`], answer: 1, why: R`Masse fois vitesse.` },
    { q: R`$\vec{P}$ se conserve si :`, choices: [R`les chocs sont mous`, R`la masse est nulle`, R`la somme des forces extérieures est nulle`, R`$E_c$ est constante`], answer: 2, why: R`Système pseudo-isolé.` },
    { q: R`Un choc élastique conserve :`, choices: [R`$\vec{P}$ et $E_c$`, R`$E_c$ seulement`, R`ni l'une ni l'autre`, R`les vitesses`], answer: 0, why: R`Définition.` },
    { q: R`Masses égales, choc élastique, cible au repos :`, choices: [R`elles collent`, R`rien ne bouge`, R`la première accélère`, R`échange des vitesses`], answer: 3, why: R`$v_1' = 0$.` },
    { q: R`L'impulsion est égale à :`, choices: [R`$\Delta E_c$`, R`$\Delta \vec{p}$`, R`$m\vec{a}$`, R`$\vec{F}\cdot\vec{v}$`], answer: 1, why: R`Théorème de l'impulsion.` },
    { q: R`Dans un choc mou, $E_c$ :`, choices: [R`augmente`, R`reste constante`, R`diminue`, R`s'annule toujours`], answer: 2, why: R`Dissipation.` },
    { q: R`Le principe du moteur fusée repose sur :`, choices: [R`la conservation de $\vec{P}$`, R`la poussée d'Archimède`, R`le frottement de l'air`, R`le champ magnétique`], answer: 0, why: R`Les gaz éjectés poussent la fusée.` },
    { q: R`$2$ kg à $5$ m/s colle à $3$ kg immobile : $V$ =`, choices: [R`$5$`, R`$3$`, R`$10$`, R`$2$`], answer: 3, why: R`$10/5$.` },
  ],
};
