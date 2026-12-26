const R = String.raw;

const f = (x) => {
  const v = Math.round(x * 1000) / 1000;
  return Number.isInteger(v) ? String(v) : String(v).replace(".", "{,}");
};
const m = (x) => `$${typeof x === "number" ? f(x) : x}$`;
const u = (unit) => (x) => `$${f(x)}$ ${unit}`;
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const mod = (a, n) => ((a % n) + n) % n;
const pow = (a, k, n) => {
  let r = 1;
  for (let i = 0; i < k; i += 1) r = (r * a) % n;
  return r;
};
const sgn = (n) => (n < 0 ? `- ${-n}` : `+ ${n}`);
const phi = (n) => Array.from({ length: n }, (_, i) => i + 1).filter((i) => gcd(i, n) === 1).length;
const num = (q, right, wrong, why, show = m) => ({ q, right: show(right), wrong: wrong.map(show), why });
const near = (x, step = 1) => [x + step, x - step, x + 2 * step, x - 2 * step];
const frac = (a, b) => {
  const g = gcd(a, b) * (b < 0 ? -1 : 1);
  return b / g === 1 ? String(a / g) : R`${a / g < 0 ? "-" : ""}\frac{${Math.abs(a / g)}}{${b / g}}`;
};
const bits = (n, k = 0) => n.toString(2).padStart(k, "0");
const vf = (b) => (b ? "vraie" : "fausse");

const GATES = {
  "ET": [R`A \cdot B`, (a, b) => a & b],
  "OU": [R`A + B`, (a, b) => a | b],
  "NAND": [R`\overline{A \cdot B}`, (a, b) => 1 - (a & b)],
  "NOR": [R`\overline{A + B}`, (a, b) => 1 - (a | b)],
  "XOR": [R`A \oplus B`, (a, b) => a ^ b],
};

const MAKERS = {
  "suites-numeriques": [
    (r) => {
      const [a, b, c, d] = [r(2, 9), r(1, 9), r(2, 9), r(1, 9)];
      return num(R`$\lim \frac{${a}n^2 + ${b}}{${c}n^2 + ${d}n}$ vaut :`, frac(a, c), [frac(b, d), "0", R`+\infty`, frac(c, a)], R`Même degré : quotient des coefficients de $n^2$.`);
    },
    (r) => {
      const [a, b, c] = [r(2, 9), r(1, 9), r(1, 9)];
      return num(R`$\lim \frac{${a}n + ${b}}{n^2 + ${c}}$ vaut :`, "0", [String(a), R`+\infty`, frac(b, c)], "Le plus grand degré est au dénominateur.");
    },
    (r) => {
      const [a, k] = [r(2, 9), r(2, 6)];
      return num(R`$u_n = ${a} + \frac{${k}}{n}$. À partir de quel rang a-t-on $|u_n - ${a}| \le 0{,}01$ ?`, k * 100, [k * 10, 100, k * 1000, a * 100], R`$\frac{${k}}{n} \le 0{,}01$ donne $n \ge ${k * 100}$.`);
    },
    (r) => {
      const [a, b] = [r(2, 9), r(2, 9)];
      return num(R`$\lim \left(${a} + \frac{(-1)^n}{n}\right)\left(${b} - \frac{1}{n^2}\right)$ vaut :`, a * b, [a + b, a, b, 0], "Limite d'un produit : produit des limites.");
    },
    (r) => {
      const [p, q] = [r(2, 5), r(6, 9)];
      return num(R`$\lim \frac{${p}^n + 1}{${q}^n}$ vaut :`, "0", [frac(p, q), "1", R`+\infty`], R`$\left(\frac{${p}}{${q}}\right)^n \to 0$ car $\frac{${p}}{${q}} < 1$.`);
    },
  ],
  "suites-recurrentes-cauchy": [
    (r) => {
      const [k, l] = [r(2, 5), r(2, 9)];
      return num(R`Le point fixe de $u_{n+1} = \frac{1}{${k}}u_n + ${l * (k - 1)}$ est :`, l * k, [l * (k - 1), l, k, l * k + 1], R`$\ell\left(1 - \frac{1}{${k}}\right) = ${l * (k - 1)}$.`);
    },
    (r) => {
      const [u0, q, n] = [r(1, 5), r(2, 3), r(3, 5)];
      return num(R`Suite géométrique : $u_0 = ${u0}$, $q = ${q}$. $u_{${n}}$ vaut :`, u0 * q ** n, [u0 * q ** (n - 1), u0 * q ** (n + 1), u0 + q * n, u0 * q * n], R`$u_n = u_0 q^n$.`);
    },
    (r) => {
      const [u0, d, n] = [r(1, 9), r(2, 7), r(6, 20)];
      return num(R`Suite arithmétique : $u_0 = ${u0}$, $r = ${d}$. $u_{${n}}$ vaut :`, u0 + n * d, [u0 + (n - 1) * d, u0 + (n + 1) * d, u0 * d, n * d], R`$u_n = u_0 + nr$.`);
    },
    (r) => {
      const n = r(4, 8);
      return num(R`$1 + 2 + 2^2 + \dots + 2^{${n}}$ vaut :`, 2 ** (n + 1) - 1, [2 ** n - 1, 2 ** (n + 1), 2 ** n, 2 ** (n + 1) + 1], R`$\frac{1 - 2^{${n + 1}}}{1 - 2}$.`);
    },
    (r) => {
      const [a, b] = [r(2, 4), r(5, 9)];
      return num(R`Pour $u_n = \frac{${a}^n}{n!}$, $\lim \frac{u_{n+1}}{u_n}$ vaut :`, "0", [String(a), "1", R`+\infty`, frac(a, b)], R`$\frac{u_{n+1}}{u_n} = \frac{${a}}{n+1}$, donc $u_n \to 0$.`);
    },
  ],
  "limites-continuite": [
    (r) => {
      const a = r(2, 9);
      return num(R`$\lim_{x \to ${a}} \frac{x^2 - ${a * a}}{x - ${a}}$ vaut :`, 2 * a, [a, 0, a * a, 2 * a + 1], R`On simplifie : $x + ${a} \to ${2 * a}$.`);
    },
    (r) => {
      const [a, b] = [r(2, 9), r(2, 9)];
      return num(R`$\lim_{x \to 0} \frac{\sin ${a}x}{${b}x}$ vaut :`, frac(a, b), [frac(b, a), "1", "0", String(a * b)], R`$\frac{\sin u}{u} \to 1$ quand $u \to 0$.`);
    },
    (r) => {
      const [a, b, c] = [r(2, 6), r(1, 5), r(2, 9)];
      return num(R`Pour que $f(x) = ${a}x ${sgn(b)}$ si $x \le 1$ et $f(x) = kx + ${c}$ si $x > 1$ soit continue en $1$, $k$ vaut :`, a + b - c, [a + b, a + b + c, a, c - a - b], R`$k + ${c} = ${a + b}$.`);
    },
    (r) => {
      const [a, b, c] = [r(2, 9), r(2, 9), r(2, 9)];
      return num(R`$\lim_{x \to +\infty} \frac{${a}x^3 - ${b}x}{${c}x^3 + 1}$ vaut :`, frac(a, c), ["0", R`+\infty`, `-${b}`, frac(c, a)], "Même degré : quotient des coefficients dominants.");
    },
    (r) => {
      const [n, a] = [r(2, 4), r(1, 3)];
      const v = (x) => x ** 3 - n * x - a;
      const root = [0, 1, 2, 3].find((x) => v(x) * v(x + 1) < 0);
      if (root === undefined) return null;
      return num(R`$x^3 - ${n}x - ${a} = 0$ a une solution positive dans :`, `]${root}, ${root + 1}[`, [0, 1, 2, 3, 4].filter((x) => x !== root && v(x) * v(x + 1) > 0).map((x) => `]${x}, ${x + 1}[`), "On cherche où la fonction continue change de signe.");
    },
  ],
  derivabilite: [
    (r) => {
      const [a, b, c, x] = [r(2, 6), r(2, 9), r(1, 9), r(1, 4)];
      return num(R`$f(x) = ${a}x^2 + ${b}x + ${c}$. $f'(${x})$ vaut :`, 2 * a * x + b, [a * x * x + b * x + c, 2 * a * x, a * x + b, 2 * a * x + b + c], R`$f'(x) = ${2 * a}x + ${b}$.`);
    },
    (r) => {
      const a = r(2, 9);
      return num(R`La dérivée de $e^{${a}x}$ est :`, `${a}e^{${a}x}`, [`e^{${a}x}`, `${a}xe^{${a}x}`, R`\frac{1}{${a}}e^{${a}x}`], R`$(e^u)' = u'e^u$.`);
    },
    (r) => {
      const [a, b] = [r(1, 4), r(5, 9)];
      return num(R`Pour $f(x) = x^2$ sur $[${a}, ${b}]$, le $c$ des accroissements finis est :`, (a + b) / 2, [a + b, b - a, (b - a) / 2, a], R`$2c = \frac{${b * b} - ${a * a}}{${b} - ${a}} = ${a + b}$.`);
    },
    (r) => {
      const a = r(1, 5);
      return num(R`$f(x) = x^3 - ${3 * a * a}x$ a un minimum local en :`, a, [-a, 0, 3 * a, a * a], R`$f'(x) = 3(x^2 - ${a * a})$ passe de $-$ à $+$ en $${a}$.`);
    },
    (r) => {
      const [a, n] = [r(2, 5), r(3, 5)];
      return num(R`La dérivée de $(${a}x + 1)^{${n}}$ est :`, `${a * n}(${a}x + 1)^{${n - 1}}`, [`${n}(${a}x + 1)^{${n - 1}}`, `${a * n}(${a}x + 1)^{${n}}`, `${a}(${a}x + 1)^{${n - 1}}`], R`$(u^n)' = n u' u^{n-1}$.`);
    },
  ],
  "developpements-limites": [
    (r) => {
      const a = r(2, 6);
      return num(R`Le coefficient de $x^2$ dans le DL de $e^{${a}x}$ en $0$ est :`, frac(a * a, 2), [String(a * a), String(a), frac(a, 2), "1"], R`$\frac{(${a}x)^2}{2}$.`);
    },
    (r) => {
      const [a, b] = [r(2, 7), r(2, 7)];
      return num(R`$\lim_{x \to 0} \frac{e^{${a}x} - 1}{\sin ${b}x}$ vaut :`, frac(a, b), [frac(b, a), "1", "0", String(a * b)], R`$e^{${a}x} - 1 \sim ${a}x$ et $\sin ${b}x \sim ${b}x$.`);
    },
    (r) => {
      const a = r(2, 9);
      return num(R`Le coefficient de $x$ dans le DL de $(1 + x)^{${a}} \ln(1 + x)$ est :`, 1, [a, a + 1, 0, -1], R`$(1 + ${a}x)(x) = x + o(x)$.`);
    },
    (r) => {
      const a = r(2, 6);
      return num(R`Le coefficient de $x^2$ dans le DL de $\ln(1 + ${a}x)$ est :`, frac(-a * a, 2), [frac(a * a, 2), String(-a * a), String(a), frac(-a, 2)], R`$u - \frac{u^2}{2}$ avec $u = ${a}x$.`);
    },
    (r) => {
      const a = r(2, 6);
      return num(R`En $0$, $1 - \cos ${a}x$ est équivalent à :`, R`\frac{${a * a}x^2}{2}`, [`${a}x`, R`\frac{${a}x^2}{2}`, `${a * a}x^2`], R`$1 - \cos u \sim \frac{u^2}{2}$.`);
    },
  ],
  "logique-propositions": [
    (r) => {
      const [p, q, s] = [r(0, 1), r(0, 1), r(0, 1)];
      const forms = [
        [R`(P \Rightarrow Q) \wedge R`, (!p || q) && s],
        [R`P \vee (Q \wedge R)`, p || (q && s)],
        [R`\overline{P} \Rightarrow (Q \vee R)`, p || q || s],
        [R`(P \Leftrightarrow Q) \vee R`, p === q || s],
        [R`\overline{P \wedge Q} \wedge R`, !(p && q) && s],
      ];
      const [tex, v] = forms[r(0, 4)];
      return { q: R`$P$ est ${vf(p)}, $Q$ est ${vf(q)}, $R$ est ${vf(s)}. Alors $${tex}$ est :`, right: v ? "Vraie" : "Fausse", wrong: [v ? "Fausse" : "Vraie", "Ni vraie ni fausse", "On ne peut pas savoir"], why: "On calcule d'abord ce qui est entre parenthèses." };
    },
    (r) => {
      const a = r(2, 30);
      const [s, t] = [["<", R`\ge`], [">", R`\le`], [R`\le`, ">"], [R`\ge`, "<"]][r(0, 3)];
      return num(R`La négation de « $\forall x,\ f(x) ${s} ${a}$ » est :`, R`\exists x,\ f(x) ${t} ${a}`, [R`\forall x,\ f(x) ${t} ${a}`, R`\exists x,\ f(x) ${s} ${a}`, R`\forall x,\ f(x) \ne ${a}`], R`$\forall$ devient $\exists$ et on nie l'inégalité.`);
    },
    (r) => {
      const [a, b] = [r(2, 9), r(2, 5)];
      return num(R`La contraposée de « $x > ${a} \Rightarrow x^2 > ${a * b}$ » est :`, R`x^2 \le ${a * b} \Rightarrow x \le ${a}`, [R`x^2 > ${a * b} \Rightarrow x > ${a}`, R`x \le ${a} \Rightarrow x^2 \le ${a * b}`, R`x > ${a} \wedge x^2 \le ${a * b}`], R`$\overline{Q} \Rightarrow \overline{P}$.`);
    },
    (r) => {
      const n = r(2, 7);
      return num(R`Une table de vérité avec $${n}$ propositions a combien de lignes ?`, 2 ** n, [2 * n, n * n, 2 ** (n - 1), 2 ** (n + 1)], R`$2^{${n}}$.`);
    },
  ],
  "ensembles-relations": [
    (r) => {
      const [a, b, c] = [r(6, 15), r(6, 15), r(1, 5)];
      return num(R`$|A| = ${a}$, $|B| = ${b}$, $|A \cap B| = ${c}$. $|A \cup B|$ vaut :`, a + b - c, [a + b, a + b + c, a + b - 2 * c, a], R`$|A| + |B| - |A \cap B|$.`);
    },
    (r) => {
      const [a, b, c] = [r(6, 15), r(6, 15), r(1, 5)];
      return num(R`$|A| = ${a}$, $|B| = ${b}$, $|A \cap B| = ${c}$. $|A \,\Delta\, B|$ vaut :`, a + b - 2 * c, [a + b - c, a + b, c, a - c], "On enlève deux fois les éléments communs.");
    },
    (r) => {
      const n = r(3, 8);
      return num(R`Un ensemble à $${n}$ éléments a combien de parties ?`, 2 ** n, [n * n, 2 * n, 2 ** n - 1, 2 ** (n + 1)], R`$|\mathcal{P}(E)| = 2^{${n}}$.`);
    },
    (r) => {
      const [a, b] = [r(3, 9), r(3, 9)];
      return num(R`$|E| = ${a}$ et $|F| = ${b}$. $|E \times F|$ vaut :`, a * b, [a + b, a ** 2, b ** 2, a * b + 1], "Tous les couples possibles.");
    },
    (r) => {
      const [n, a] = [r(3, 9), r(20, 90)];
      return num(R`Pour la relation « même reste modulo $${n}$ », $${a}$ est dans la classe de :`, a % n, [(a + 1) % n, (a + 2) % n, n + ((a + 1) % n)], R`$${a} = ${n} \times ${Math.floor(a / n)} + ${a % n}$.`);
    },
  ],
  applications: [
    (r) => {
      const [a, b, c, x] = [r(2, 5), r(1, 9), r(2, 5), r(1, 5)];
      return num(R`$f(x) = ${a}x + ${b}$ et $g(x) = ${c}x$. $(g \circ f)(${x})$ vaut :`, c * (a * x + b), [a * c * x + b, a * x + b, c * x, a * x + b + c * x], R`$f(${x}) = ${a * x + b}$, puis on multiplie par $${c}$.`);
    },
    (r) => {
      const [a, b] = [r(2, 7), r(1, 9)];
      return num(R`La réciproque de $f(x) = ${a}x + ${b}$ est :`, R`\frac{x - ${b}}{${a}}`, [R`\frac{x + ${b}}{${a}}`, R`\frac{x}{${a}} - ${b}`, `${a}x - ${b}`], R`On résout $y = ${a}x + ${b}$.`);
    },
    (r) => {
      const a = r(2, 9);
      return num(R`Pour $f(x) = x^2$ sur $\mathbb{R}$, $f^{-1}([0, ${a * a}])$ est :`, `[-${a}, ${a}]`, [`[0, ${a}]`, `[0, ${a ** 4}]`, `[-${a * a}, ${a * a}]`], R`$x^2 \le ${a * a}$ équivaut à $|x| \le ${a}$.`);
    },
    (r) => {
      const [p, n] = [r(2, 3), r(3, 6)];
      return num(R`Combien d'applications d'un ensemble à $${p}$ éléments vers un ensemble à $${n}$ éléments ?`, n ** p, [p ** n, n * p, n + p, n ** p - 1], R`$${n}$ choix pour chacun des $${p}$ éléments.`);
    },
    (r) => {
      const n = r(4, 7);
      return num(R`Combien d'injections d'un ensemble à $2$ éléments vers un ensemble à $${n}$ éléments ?`, n * (n - 1), [n * n, 2 * n, 2 ** n, n - 1], R`$${n}$ choix, puis $${n - 1}$ choix.`);
    },
  ],
  "divisibilite-pgcd": [
    (r) => {
      const [g, a, b] = [r(3, 15), r(2, 9), r(2, 9)];
      if (gcd(a, b) !== 1 || a === b) return null;
      return num(R`$${g * a} \wedge ${g * b}$ vaut :`, g, [g * 2, 1, a, g * a * b], R`$${g * a} = ${g} \times ${a}$ et $${g * b} = ${g} \times ${b}$, avec $${a} \wedge ${b} = 1$.`);
    },
    (r) => {
      const [g, a, b] = [r(2, 9), r(2, 9), r(2, 9)];
      if (gcd(a, b) !== 1 || a === b) return null;
      return num(R`Le PPCM de $${g * a}$ et $${g * b}$ est :`, g * a * b, [g * g * a * b, a * b, g, g * (a + b)], R`$\frac{${g * a} \times ${g * b}}{${g}}$.`);
    },
    (r) => {
      const [b, a] = [r(4, 9), r(20, 90)];
      return num(R`Le reste de $-${a}$ dans la division par $${b}$ est :`, mod(-a, b), [-(a % b), a % b, mod(-a, b) + 1, mod(-a, b) - 1, mod(-a, b) + 2], R`Le reste est entre $0$ et $${b - 1}$.`);
    },
    (r) => {
      const [b, x, y, z] = [r(3, 8), r(1, 2), r(0, 2), r(0, 2)];
      const v = x * b * b + y * b + z;
      return num(R`$(${x}${y}${z})_{${b}}$ vaut en base $10$ :`, v, [v + b, v - 1, (x + y + z) * b, x * 100 + y * 10 + z], R`$${x} \times ${b}^2 + ${y} \times ${b} + ${z}$.`);
    },
    (r) => {
      const [p, q] = [r(1, 4), r(1, 4)];
      return num(R`Le nombre de diviseurs positifs de $2^{${p}} \times 3^{${q}}$ est :`, (p + 1) * (q + 1), [p * q, p + q, p + q + 2, (p + 1) * (q + 1) + 1], R`$(${p} + 1)(${q} + 1)$.`);
    },
  ],
  "bezout-gauss-diophantiennes": [
    (r) => {
      const [g, a, b, k] = [r(2, 6), r(2, 7), r(2, 7), r(2, 9)];
      if (gcd(a, b) !== 1 || a === b) return null;
      const good = g * k;
      return num(R`Pour quelle valeur de $c$ l'équation $${g * a}x + ${g * b}y = c$ a-t-elle des solutions entières ?`, good, [good + 1, good - 1, good + g + 1, good - g - 1].filter((v) => v % g), R`$${g * a} \wedge ${g * b} = ${g}$ doit diviser $c$.`);
    },
    (r) => {
      const [a, b, x, y] = [r(3, 9), r(3, 9), r(2, 7), r(2, 7)];
      if (gcd(a, b) !== 1) return null;
      const c = a * x + b * y;
      const pair = (i, j) => `(${i}, ${j})`;
      return num(R`Laquelle est une solution de $${a}x + ${b}y = ${c}$ ?`, pair(x, y), [[x + 1, y], [x, y + 1], [x + 1, y + 1], [x - 1, y + 2], [y, x]].filter(([i, j]) => a * i + b * j !== c).map(([i, j]) => pair(i, j)), R`$${a} \times ${x} + ${b} \times ${y} = ${c}$.`);
    },
    (r) => {
      const [a, b] = [r(2, 9), r(2, 9)];
      if (gcd(a, b) !== 1 || a === b) return null;
      return num(R`Si $${a} \mid n$ et $${b} \mid n$, alors sûrement :`, R`${a * b} \mid n`, [R`${a + b} \mid n`, R`${a * a * b} \mid n`, R`n = ${a * b}`], R`$${a} \wedge ${b} = 1$ : corollaire de Gauss.`);
    },
    (r) => {
      const [a, b] = [r(2, 9), r(3, 9)];
      if (gcd(a, b) !== 1 || a === b) return null;
      const c = r(20, 45);
      let n = 0;
      for (let x = 0; a * x <= c; x += 1) if ((c - a * x) % b === 0) n += 1;
      return num(R`Combien de couples d'entiers naturels vérifient $${a}x + ${b}y = ${c}$ ?`, n, [n + 1, n + 2, Math.max(0, n - 1), n + 3], R`On teste $x = 0, 1, 2, \dots$ tant que $${a}x \le ${c}$.`);
    },
  ],
  "premiers-congruences": [
    (r) => {
      const [a, n, k] = [r(2, 9), r(5, 11), r(5, 12)];
      const v = pow(a, k, n);
      return num(R`Le reste de $${a}^{${k}}$ dans la division par $${n}$ est :`, v, [(v + 1) % n, (v + 2) % n, (v + 3) % n], "On réduit à chaque étape.");
    },
    (r) => {
      const n = [8, 9, 12, 14, 15, 16, 18, 20, 21, 24][r(0, 9)];
      return num(R`$\varphi(${n})$ vaut :`, phi(n), [n - 1, phi(n) + 2, phi(n) - 1, n], R`On compte les entiers de $1$ à $${n}$ premiers avec $${n}$.`);
    },
    (r) => {
      const [n, a] = [[7, 9, 11, 13][r(0, 3)], r(2, 6)];
      if (gcd(a, n) !== 1) return null;
      const inv = Array.from({ length: n }, (_, i) => i).find((i) => (a * i) % n === 1);
      return num(R`L'inverse de $${a}$ modulo $${n}$ est :`, inv, [mod(inv + 1, n), mod(inv + 2, n), n - inv], R`$${a} \times ${inv} = ${a * inv} \equiv 1 \pmod{${n}}$.`);
    },
    (r) => {
      const [a, n, b] = [r(2, 8), r(6, 12), r(1, 5)];
      const c = Array.from({ length: n }, (_, i) => i).filter((x) => mod(a * x - b, n) === 0).length;
      return num(R`Le nombre de solutions modulo $${n}$ de $${a}x \equiv ${b} \pmod{${n}}$ est :`, c, [0, 1, 2, 3, 4].filter((x) => x !== c), R`$d = ${a} \wedge ${n} = ${gcd(a, n)}$ : $d$ solutions si $d \mid ${b}$, sinon aucune.`);
    },
    (r) => {
      const [a, b] = [r(0, 2), r(0, 4)];
      const x = Array.from({ length: 15 }, (_, i) => i).find((i) => i % 3 === a && i % 5 === b);
      return num(R`$x \equiv ${a} \pmod 3$ et $x \equiv ${b} \pmod 5$ donnent, modulo $15$ :`, x, [mod(x + 3, 15), mod(x + 5, 15), mod(x + 1, 15)], R`$${x}$ vérifie les deux, et la solution est unique modulo $15$.`);
    },
  ],
  "elec-coulomb-champ": [
    (r) => {
      const [q, d] = [r(1, 9), [1, 2, 3][r(0, 2)]];
      const v = (9 * q) / (d * d);
      return num(R`Le champ créé par $q = ${q}$ nC à $${d}$ m vaut ($k = 9 \times 10^9$) :`, v, [9 * q, (9 * q) / d, v * 2, v / 2], R`$E = \frac{kq}{r^2}$.`, u("V/m"));
    },
    (r) => {
      const k = r(2, 5);
      return num(R`La distance entre deux charges est multipliée par $${k}$. La force est divisée par :`, k * k, [k, 2 * k, k ** 3, 1], R`Loi en $\frac{1}{r^2}$.`);
    },
    (r) => {
      const [q, e] = [r(2, 9), r(2, 9)];
      return num(R`Une charge de $${q}\ \mu$C dans un champ de $${e} \times 10^3$ V/m subit une force de :`, q * e, [q + e, q * e * 10, q / e, q * e + q], R`$F = qE$.`, u("mN"));
    },
    (r) => {
      const n = r(2, 9);
      return num(R`Un corps qui perd $${n}$ électrons porte la charge :`, 1.6 * n, [-1.6 * n, n, 1.6 / n], R`$q = +${n}e$.`, (x) => R`$${f(x)} \times 10^{-19}$ C`);
    },
    (r) => {
      const [a, b] = [r(2, 9), r(2, 9)];
      return num(R`En un point, deux champs perpendiculaires valent $${3 * a}$ V/m et $${4 * a}$ V/m. Le champ total vaut :`, 5 * a, [7 * a, a, 12 * a, 5 * a + b], "Pythagore : on additionne des vecteurs.", u("V/m"));
    },
  ],
  "elec-potentiel-gauss": [
    (r) => {
      const [q, d] = [r(2, 9), r(1, 3)];
      return num(R`Le potentiel créé par $q = ${q}$ nC à $${d}$ m vaut :`, (9 * q) / d, [(9 * q) / (d * d) + 1, 9 * q * d + 2, (9 * q) / d / 2, 9 * q + d], R`$V = \frac{kq}{r}$.`, u("V"));
    },
    (r) => {
      const [q, a, b] = [r(1, 6), r(20, 60), r(1, 15)];
      return num(R`Une charge de $${q}\ \mu$C passe de $${a}$ V à $${b}$ V. Le travail de la force électrique est :`, q * (a - b), [q * (b - a), q * (a + b), a - b, q * a], R`$W = q(V_A - V_B)$.`, u(R`$\mu$J`));
    },
    (r) => {
      const [a, b] = [r(2, 9), r(1, 8)];
      return num(R`Une surface fermée contient $+${a}q$ et $-${b}q$. Le flux sortant est :`, a - b, [a + b, a, -b, b - a], "On compte la charge intérieure avec son signe.", (x) => (x === 0 ? "$0$" : R`$${f(x)}\,\frac{q}{\varepsilon_0}$`));
    },
    (r) => {
      const [U, d] = [r(2, 9) * 10, [2, 5, 10][r(0, 2)]];
      return num(R`Entre deux plaques distantes de $${d}$ cm la tension est $${U}$ V. Le champ uniforme vaut :`, (U * 100) / d, [U / d, U * d, (U * 10) / d, U * 100], R`$E = \frac{U}{d}$ avec $d$ en mètres.`, u("V/m"));
    },
  ],
  "elec-conducteurs": [
    (r) => {
      const [a, b] = [r(2, 9), r(2, 9)];
      return num(R`$${a}\ \mu$F et $${b}\ \mu$F en parallèle donnent :`, a + b, [(a * b) / (a + b), a * b, Math.abs(a - b), a + b + 1], "En parallèle on additionne.", u(R`$\mu$F`));
    },
    (r) => {
      const [k, c] = [r(2, 4), r(2, 6)];
      const [a, b] = [c * k, c * (k === 1 ? 1 : k) * (k - 1)];
      return num(R`$${a}\ \mu$F et $${b}\ \mu$F en série donnent :`, (a * b) / (a + b), [a + b, a * b, (a + b) / 2, Math.min(a, b)], R`$\frac{C_1 C_2}{C_1 + C_2}$.`, u(R`$\mu$F`));
    },
    (r) => {
      const [c, v] = [r(2, 9), r(2, 9) * 10];
      return num(R`Un condensateur de $${c}\ \mu$F sous $${v}$ V porte la charge :`, c * v, [v / c, c + v, (c * v) / 2, c * v * 10], R`$Q = CU$.`, u(R`$\mu$C`));
    },
    (r) => {
      const [c, v] = [r(1, 6) * 2, r(2, 9) * 10];
      return num(R`L'énergie d'un condensateur de $${c}\ \mu$F sous $${v}$ V est :`, (c * v * v) / 2, [c * v * v, (c * v) / 2, c * v, (c * v * v) / 4], R`$W = \frac12 CU^2$.`, u(R`$\mu$J`));
    },
  ],
  "optique-principes": [
    (r) => {
      const [n, t] = [[1.2, 250000], [1.25, 240000], [1.5, 200000], [2, 150000], [2.4, 125000]][r(0, 4)];
      return num(R`Dans un milieu d'indice $${f(n)}$, la lumière va à :`, t, [300000 * n, 300000, t / 2, t + 25000], R`$v = \frac{c}{n}$.`, u("km/s"));
    },
    (r) => {
      const [n, d] = [[1.2, 1.5, 1.6, 2][r(0, 3)], r(2, 9)];
      return num(R`Le chemin optique de $${d}$ m dans un milieu d'indice $${f(n)}$ est :`, n * d, [d / n, d, n + d, n * d + 1], R`$L = n \times d$.`, u("m"));
    },
    (r) => {
      const i = r(2, 16) * 5;
      return num(R`Un rayon frappe un miroir avec $i = ${i}°$. L'angle entre le rayon incident et le rayon réfléchi est :`, 2 * i, [i, 90 - i, 180 - i, 180 - 2 * i], R`$i + i' = 2i$.`, (x) => `$${f(x)}°$`);
    },
    (r) => {
      const [n1, n2] = [[1.5, 1.3], [1.6, 1.2], [2, 1.2], [1.8, 1.4], [2, 1]][r(0, 4)];
      const l = (Math.asin(n2 / n1) * 180) / Math.PI;
      const v = Math.round(l);
      return num(R`L'angle limite de $n_1 = ${f(n1)}$ vers $n_2 = ${f(n2)}$ est environ :`, v, [90 - v === v ? v + 7 : 90 - v, v + 12, v - 14], R`$\sin i_l = \frac{n_2}{n_1}$.`, (x) => `$${f(x)}°$`);
    },
    (r) => {
      const h = r(1, 9) * 4;
      return num(R`Un caillou est à $${h}$ cm sous l'eau ($n = \frac43$). Vu de dessus, il semble à :`, (h * 3) / 4, [(h * 4) / 3, h, h / 2, (h * 3) / 4 + 2], R`On divise par $n$.`, u("cm"));
    },
  ],
  "optique-miroirs-lentilles": [
    (r) => {
      const v = [2, 4, 5, 8, 10, 20, 25][r(0, 6)];
      return num(R`Une lentille de vergence $${v}$ dioptries a une distance focale de :`, 100 / v, [v * 10 + 3, 1000 / v, v, 50 / v], R`$f' = \frac{1}{V}$ en mètres.`, u("cm"));
    },
    (r) => {
      const [a, b] = [r(2, 9), r(-6, 6)];
      if (b === 0) return null;
      return num(R`Deux lentilles accolées de $${a}$ et $${b}$ dioptries ont pour vergence :`, a + b, [a - b, a * b, (a + b) / 2], "Les vergences s'ajoutent.", u("dioptries"));
    },
    (r) => {
      const [fo, p] = [[10, 15], [10, 20], [10, 30], [20, 30], [20, 60], [15, 60], [12, 36], [6, 9]][r(0, 7)];
      return num(R`Lentille convergente $f' = ${fo}$ cm, objet à $${p}$ cm. L'image est à :`, (fo * p) / (p - fo), [(fo * p) / (p + fo), p - fo, p + fo, fo], R`$\frac{1}{OA'} = \frac{1}{f'} - \frac{1}{${p}}$.`, u("cm"));
    },
    (r) => {
      const R0 = r(2, 12) * 10;
      return num(R`Un miroir sphérique de rayon $${R0}$ cm a une distance focale de :`, R0 / 2, [R0, 2 * R0, R0 / 4, R0 / 2 + 5], R`$f = \frac{R}{2}$.`, u("cm"));
    },
    (r) => {
      const [g, h] = [-r(2, 5), r(1, 6)];
      return num(R`$\gamma = ${g}$ et l'objet mesure $${h}$ cm. L'image mesure :`, -g * h, [h, h / -g, h - g + 1, 2 * h * -g], "Et elle est renversée, car le grandissement est négatif.", u("cm"));
    },
  ],
  "thermo-gaz-travail": [
    (r) => {
      const c = r(-3, 20) * 5;
      return num(R`$${c}$ °C vaut environ :`, c + 273, [273 - c === c + 273 ? 300 : 273 - c, c + 100, c + 373], R`$T(\mathrm{K}) = T(°\mathrm{C}) + 273$.`, u("K"));
    },
    (r) => {
      const [p, a, b] = [r(1, 5), r(1, 5), r(6, 12)];
      return num(R`Un gaz se détend de $${a}$ L à $${b}$ L sous $${p}$ bar constant. $W$ vaut :`, -p * (b - a) * 100, [p * (b - a) * 100, -p * (b - a), -p * b * 100], R`$W = -P\Delta V$, avec $1$ bar $\times\ 1$ L $= 100$ J.`, u("J"));
    },
    (r) => {
      const [p, v, k] = [r(1, 5), r(4, 12), r(2, 4)];
      return num(R`À $T$ constante, un gaz passe de $${v * k}$ L sous $${p}$ bar à $${v}$ L. La pression devient :`, p * k, [p, p / k, p + k, p * v], R`$P_1V_1 = P_2V_2$.`, u("bar"));
    },
    (r) => {
      const k = r(2, 4);
      return num(R`À volume constant, un gaz passe de $300$ K à $${300 * k}$ K. Sa pression est multipliée par :`, k, [1, 2 * k, k * k, 1 / k], R`$\frac{P}{T}$ est constant.`);
    },
    (r) => {
      const n = r(1, 5);
      return num(R`Le volume de $${n}$ mol de gaz parfait à $0$ °C sous $1$ atm est environ :`, 22.4 * n, [24 * n + 5, 22.4, 11.2 * n + 1, 22.4 / n + 2], R`$22{,}4$ L par mole.`, u("L"));
    },
  ],
  "thermo-premier-principe": [
    (r) => {
      const [q, w] = [r(2, 9) * 50, r(-9, 9) * 20];
      if (!w) return null;
      return num(R`$Q = ${q}$ J et $W = ${w}$ J. $\Delta U$ vaut :`, q + w, [q - w, w - q, -q - w], R`$\Delta U = W + Q$.`, u("J"));
    },
    (r) => {
      const [a, b] = [r(4, 12) * 100, r(1, 3) * 100];
      return num(R`Un moteur reçoit $${a}$ J de chaleur et fournit $${b}$ J de travail. Son rendement est :`, Math.round((b / a) * 1000) / 10, [Math.round((1 - b / a) * 1000) / 10, Math.round((a / b) * 100), Math.round((b / (a + b)) * 1000) / 10], R`$\eta = \frac{|W|}{Q_c}$.`, (x) => R`$${f(x)}\ \%$`);
    },
    (r) => {
      const [m1, t1, m2, t2] = [r(1, 3), r(1, 3) * 10, r(1, 3), r(5, 9) * 10];
      const t = (m1 * t1 + m2 * t2) / (m1 + m2);
      return num(R`On mélange $${m1}$ kg d'eau à $${t1}$ °C et $${m2}$ kg d'eau à $${t2}$ °C, sans perte. La température finale est :`, t, [t1 + t2, t + 5, t - 5, t2 - t1], "Chaleur cédée = chaleur reçue.", u("°C"));
    },
    (r) => {
      const [n, d] = [r(1, 5), r(2, 9) * 10];
      return num(R`$${n}$ mol de gaz monoatomique ($C_v = 12{,}5$ J/mol/K) gagnent $${d}$ K. $\Delta U$ vaut :`, 12.5 * n * d, [20.8 * n * d, 12.5 * d + 1, 8.3 * n * d, 12.5 * n + d], R`$\Delta U = nC_v\Delta T$.`, u("J"));
    },
  ],
  "archi-ordinateur": [
    (r) => {
      const n = r(4, 16);
      return num(R`Un bus d'adresses de $${n}$ fils permet de désigner combien de cases ?`, 2 ** n, [2 * n, n * n + 1, 2 ** (n - 1), 2 ** (n + 1)], R`$2^{${n}}$.`);
    },
    (r) => {
      const [k, w] = [r(3, 8), [1, 2, 4][r(0, 2)]];
      return num(R`Une mémoire a $${2 ** k}$ cases de $${8 * w}$ bits. Sa capacité est :`, 2 ** k * w * 8, [2 ** k * w, 2 ** k * w * 4, 2 ** k * w * 16], R`Nombre de cases $\times$ taille d'une case.`, u("bits"));
    },
    (r) => {
      const [g, c] = [r(1, 5), [2, 4, 5][r(0, 2)]];
      return num(R`Un processeur à $${g}$ GHz fait une instruction en $${c}$ cycles. Il fait par seconde :`, (g * 1000) / c, [g * 1000, g * c * 1000, g / c], "Cycles par seconde divisés par cycles par instruction.", u("millions d'instructions"));
    },
    (r) => {
      const n = r(5, 12);
      return num(R`Pour adresser $${2 ** n}$ cases mémoire, il faut combien de fils d'adresses ?`, n, [n + 1, n - 1, 2 * n, 2 ** (n - 1)], R`$2^{${n}} = ${2 ** n}$.`);
    },
  ],
  "mesure-numeration": [
    (r) => {
      const n = r(9, 63);
      return num(R`$${n}$ en binaire s'écrit :`, bits(n), [bits(n + 1), bits(n - 1), bits(n ^ 6)], "Divisions successives par 2, restes lus de bas en haut.");
    },
    (r) => {
      const n = r(17, 127);
      return num(R`$(${bits(n)})_2$ vaut en base $10$ :`, n, [n + 2, n - 1, n * 2, n + 4], "On additionne les poids des 1.");
    },
    (r) => {
      const n = r(17, 250);
      return num(R`$(${n.toString(16).toUpperCase()})_{16}$ vaut en base $10$ :`, n, [n + 16, n - 6, n + 10, n - 16], R`Premier chiffre $\times\ 16$ plus le deuxième.`);
    },
    (r) => {
      const n = r(33, 254);
      const x = (k) => R`\text{${k.toString(16).toUpperCase()}}`;
      return num(R`$(${bits(n, 8)})_2$ en hexadécimal s'écrit :`, x(n), [x(n ^ 1), x(n ^ 16), x((n + 34) % 256)], "On coupe en paquets de 4 bits.");
    },
    (r) => {
      const n = r(20, 900);
      const k = Math.ceil(Math.log2(n + 1));
      return num(R`Pour coder les entiers de $0$ à $${n}$, il faut au moins :`, k, [k + 1, k - 1, k + 2], R`$2^{${k - 1}} = ${2 ** (k - 1)}$ valeurs ne suffisent pas, $2^{${k}} = ${2 ** k}$ suffisent.`, u("bits"));
    },
  ],
  "algebre-boole": [
    (r) => {
      const [name, a, b] = [Object.keys(GATES)[r(0, 4)], r(0, 1), r(0, 1)];
      const [, fn] = GATES[name];
      const v = fn(a, b);
      return { q: R`Porte ${name} avec $A = ${a}$ et $B = ${b}$. La sortie vaut :`, right: m(v), wrong: [m(1 - v), "$A + B$", "elle est indéterminée"], why: R`$${GATES[name][0]}$ avec ces valeurs.` };
    },
    (r) => {
      const [a, b, c] = [r(0, 1), r(0, 1), r(0, 1)];
      const forms = [
        [R`A \cdot B + C`, (a & b) | c],
        [R`(A + B) \cdot \overline{C}`, (a | b) & (1 - c)],
        [R`\overline{A} \cdot B + C`, ((1 - a) & b) | c],
        [R`A \oplus B \oplus C`, a ^ b ^ c],
        [R`\overline{A \cdot B \cdot C}`, 1 - (a & b & c)],
      ];
      const [tex, v] = forms[r(0, 4)];
      return { q: R`Pour $A = ${a}$, $B = ${b}$, $C = ${c}$, $${tex}$ vaut :`, right: m(v), wrong: [m(1 - v), "$2$", "elle est indéterminée"], why: "On remplace, puis on fait NON, ET, OU dans cet ordre." };
    },
    (r) => {
      const n = r(2, 6);
      return num(R`Une table de vérité à $${n}$ variables a combien de lignes ?`, 2 ** n, [2 * n + 1, n * n + 1, 2 ** n - 1, 2 ** (n + 1)], R`$2^{${n}}$.`);
    },
    (r) => {
      const [n, name] = [r(2, 5), ["ET", "OU", "NAND", "NOR"][r(0, 3)]];
      const v = { ET: 1, OU: 2 ** n - 1, NAND: 2 ** n - 1, NOR: 1 }[name];
      return num(R`Une porte ${name} à $${n}$ entrées donne $1$ sur combien de lignes de sa table ?`, v, [2 ** n - v, 2 ** n, n, 2 ** (n - 1)], R`La table a $${2 ** n}$ lignes.`);
    },
  ],
  karnaugh: [
    (r) => {
      const [n, k] = [r(3, 4), r(0, 3)];
      if (k >= n) return null;
      return num(R`À $${n}$ variables, un groupe de taille $${2 ** k}$ donne un terme de combien de variables ?`, n - k, [n, k, n - k + 1, n + 1], R`$${n} - ${k}$ : chaque doublement élimine une variable.`);
    },
    (r) => {
      const v = r(0, 7);
      const t = (x) => ["A", "B", "C"].map((c, i) => ((x >> (2 - i)) & 1 ? c : R`\overline{${c}}`)).join("");
      return num(R`Le minterme de la ligne $ABC = ${bits(v, 3)}$ est :`, t(v), [t(7 - v), t(v ^ 1), t(v ^ 4)], "On barre les variables qui valent 0.");
    },
    (r) => {
      const [a, b, c] = [r(0, 1), r(0, 1), r(0, 1)];
      const s = a + b + c;
      const p = (x, y) => `S = ${x},\\ R = ${y}`;
      return num(R`Additionneur complet avec $A = ${a}$, $B = ${b}$, $C = ${c}$ :`, p(s & 1, s >> 1), [p(1 - (s & 1), s >> 1), p(s & 1, 1 - (s >> 1)), p(1 - (s & 1), 1 - (s >> 1))], R`La somme vaut $${s}$, soit $(${bits(s, 2)})_2$.`);
    },
    (r) => {
      const [a, b] = [r(0, 3), r(0, 3)];
      const g = ["00", "01", "11", "10"];
      const near4 = [g[(a + 1) % 4], g[(a + 3) % 4]];
      const far = g[(a + 2) % 4];
      return { q: R`Dans un Karnaugh, la colonne $${g[a]}$ n'est PAS voisine de la colonne :`, right: m(far), wrong: [...near4.map(m), b % 2 ? "aucune : toutes sont voisines" : "toutes les autres"], why: "Deux colonnes voisines diffèrent d'un seul bit." };
    },
  ],
  "algo-fonctions": [
    (r) => {
      const n = r(3, 6);
      const fa = (x) => (x ? x * fa(x - 1) : 1);
      return num(R`f(0) = 1 et f(n) = n * f(n-1). f(${n}) vaut :`, fa(n), [fa(n - 1), n * n, fa(n) + n, (n * (n + 1)) / 2], "C'est la factorielle.");
    },
    (r) => {
      const n = r(3, 9);
      return num(R`f(0) = 0 et f(n) = n + f(n-1). f(${n}) vaut :`, (n * (n + 1)) / 2, [n, n * n, (n * (n - 1)) / 2, n * (n + 1)], R`$1 + 2 + \dots + ${n}$.`);
    },
    (r) => {
      const [a, n] = [r(2, 4), r(2, 5)];
      return num(R`p(x, 0) = 1 et p(x, n) = x * p(x, n-1). p(${a}, ${n}) vaut :`, a ** n, [a * n, a ** (n - 1), a ** (n + 1), n ** a + 1], R`$${a}^{${n}}$.`);
    },
    (r) => {
      const n = r(12, 989);
      const s = String(n).split("").reduce((x, y) => x + Number(y), 0);
      return num(R`s(n) = n si n < 10, sinon n MOD 10 + s(n DIV 10). s(${n}) vaut :`, s, [s + 1, n % 10, s - 1, String(n).length], "C'est la somme des chiffres.");
    },
    (r) => {
      const [x, k] = [r(2, 9), r(2, 6)];
      return num(R`Une procédure reçoit x PAR RÉFÉRENCE et fait x <- x + ${k}. Avec x = ${x}, après l'appel x vaut :`, x + k, [x, k, x * k, x - k], "Par référence, la variable d'origine change.");
    },
  ],
  "algo-complexite": [
    (r) => {
      const [a, b] = [r(3, 9), r(3, 9)];
      return num(R`POUR i DE 1 A ${a}, POUR j DE 1 A ${b} : le corps s'exécute combien de fois ?`, a * b, [a + b, a * b - 1, a ** 2 + 1, b], R`$${a} \times ${b}$.`);
    },
    (r) => {
      const n = r(4, 12);
      return num(R`POUR i DE 1 A ${n}, POUR j DE 1 A i : le corps s'exécute combien de fois ?`, (n * (n + 1)) / 2, [n * n, (n * (n - 1)) / 2, 2 * n, n], R`$1 + 2 + \dots + ${n}$.`);
    },
    (r) => {
      const k = r(4, 10);
      return num(R`i <- 1 ; TANT QUE i < ${2 ** k} FAIRE i <- 2 * i. Combien de tours ?`, k, [k + 1, k - 1, 2 ** k, 2 ** (k - 1)], R`$2^{${k}} = ${2 ** k}$ : croissance logarithmique.`);
    },
    (r) => {
      const [k, t] = [r(2, 5), r(1, 6)];
      return num(R`Un algorithme en $O(n^2)$ met $${t}$ s. Avec $${k}$ fois plus de données, il met environ :`, t * k * k, [t * k, t + k, t * 2 * k + 1, t], R`Le temps est multiplié par $${k}^2$.`, u("s"));
    },
    (r) => {
      const [a, b, c] = [r(2, 9), r(2, 90), r(2, 900)];
      const forms = [
        [`${a}n^2 + ${b}n + ${c}`, "O(n^2)"],
        [`${b}n + ${c}`, "O(n)"],
        [R`${a}n\log n + ${b}n`, R`O(n\log n)`],
        [R`${c} + ${a}\log n`, R`O(\log n)`],
        [`2^n + ${b}n^3`, "O(2^n)"],
      ];
      const [q, right] = forms[r(0, 4)];
      return num(R`$${q}$ est en :`, right, ["O(n^2)", "O(n)", R`O(\log n)`, "O(2^n)", "O(n^3)"].filter((x) => x !== right), "On garde le terme qui grandit le plus vite.");
    },
  ],
  "c-introduction": [
    (r) => {
      const [a, b] = [r(11, 60), r(3, 9)];
      return num(R`En C, ${a} / ${b} vaut :`, Math.floor(a / b), [a % b === Math.floor(a / b) ? a : a % b, Math.floor(a / b) + 1, a / b + 0.001], "Division entière entre deux int.");
    },
    (r) => {
      const [a, b] = [r(11, 60), r(3, 9)];
      return num(R`En C, ${a} % ${b} vaut :`, a % b, [Math.floor(a / b) + b, (a % b) + 1, (a % b) + 2, a % b ? 0 : 5], R`$${a} = ${b} \times ${Math.floor(a / b)} + ${a % b}$.`);
    },
    (r) => {
      const [a, b, c] = [r(2, 9), r(2, 9), r(2, 9)];
      return num(R`int x = ${a} + ${b} * ${c}; x vaut :`, a + b * c, [(a + b) * c, a * b + c, a + b + c], "La multiplication est prioritaire.");
    },
    (r) => {
      const [a, k] = [r(2, 9), r(2, 9)];
      return num(R`int a = ${a}; a += ${k}; a++; a vaut :`, a + k + 1, [a + k, a + 1, a * k, a + k + 2], "+= ajoute, puis ++ ajoute 1.");
    },
    (r) => {
      const k = r(1, 24);
      const c = (i) => String.fromCharCode(65 + i);
      return { q: R`Le code ASCII de 'A' est 65. printf("%c", ${65 + k}) affiche :`, right: c(k), wrong: [c(k + 1), c(k - 1), String(65 + k)], why: "%c affiche le caractère qui a ce code." };
    },
  ],
  "c-controle": [
    (r) => {
      const n = r(3, 9);
      return num(R`int s = 0; for (int i = 1; i <= ${n}; i++) s += i; s vaut :`, (n * (n + 1)) / 2, [n, (n * (n - 1)) / 2, n * n, n + 1], R`$1 + \dots + ${n}$.`);
    },
    (r) => {
      const [n, k] = [r(8, 20), r(2, 4)];
      const c = Math.ceil(n / k);
      return num(R`for (int i = 0; i < ${n}; i += ${k}) fait combien de tours ?`, c, [c + 1, c - 1, n, n - k], R`i prend les valeurs $0, ${k}, ${2 * k}, \dots$`);
    },
    (r) => {
      const [x, k] = [r(20, 90), r(2, 3)];
      let [v, c] = [x, 0];
      while (v > 0) {
        v = Math.floor(v / k);
        c += 1;
      }
      return num(R`int x = ${x}, c = 0; while (x > 0) { x = x / ${k}; c++; } c vaut :`, c, [c + 1, c - 1, c + 2, x], "On divise jusqu'à obtenir 0.");
    },
    (r) => {
      const x = r(1, 3);
      const out = { 1: "ABC", 2: "BC", 3: "C" }[x];
      return { q: R`switch (${x}) { case 1: A(); case 2: B(); case 3: C(); } exécute :`, right: out.split("").join(", puis "), wrong: ["ABC", "BC", "C", "A", "B"].filter((o) => o !== out).map((o) => o.split("").join(", puis ")), why: "Sans break, on continue dans les cas suivants." };
    },
    (r) => {
      const [t, i] = [Array.from({ length: 5 }, () => r(1, 9)), r(1, 3)];
      return num(R`int t[5] = {${t.join(", ")}}; t[${i}] + t[${i + 1}] vaut :`, t[i] + t[i + 1], [t[i - 1] + t[i], t[i] + t[i + 1] + 1, t[i], 2 * i + 1], "Les indices commencent à 0.");
    },
  ],
  "c-fonctions": [
    (r) => {
      const [x, k] = [r(2, 9), r(2, 9)];
      return num(R`void f(int a) { a = a + ${k}; } Avec int x = ${x}; f(x); x vaut :`, x, [x + k, k, 0, x * k], "Passage par valeur : seule la copie change.");
    },
    (r) => {
      const [x, k] = [r(2, 9), r(2, 9)];
      return num(R`void f(int *a) { *a = *a + ${k}; } Avec int x = ${x}; f(&x); x vaut :`, x + k, [x, k, x * k, x + 2 * k], "Passage par adresse : x change.");
    },
    (r) => {
      const [n, k] = [r(2, 6), r(2, 4)];
      return num(R`int f(int n) { if (n == 0) return 1; return ${k} * f(n - 1); } f(${n}) vaut :`, k ** n, [k * n, k ** (n - 1), k ** (n + 1), n], R`$${k}^{${n}}$.`);
    },
    (r) => {
      const n = r(2, 6);
      return num(R`int f(void) { static int n = 0; n += 2; return n; } Le ${n}e appel retourne :`, 2 * n, [2, 2 * n + 2, n, 2 * n - 2], "static garde la valeur entre les appels.");
    },
    (r) => {
      const [a, b, g] = [r(2, 7), r(2, 7), r(2, 9)];
      if (gcd(a, b) !== 1 || a === b) return null;
      return num(R`int f(int a, int b) { return b == 0 ? a : f(b, a % b); } f(${a * g}, ${b * g}) vaut :`, g, [1, a * g, b * g, a * b * g], "C'est l'algorithme d'Euclide : le PGCD.");
    },
  ],
  "python-bases": [
    (r) => {
      const w = ["marrakech", "programme", "ordinateur", "algorithme", "electron"][r(0, 4)];
      const [a, b] = [r(0, 3), r(4, 7)];
      const s = (i, j) => `"${w.slice(i, j)}"`;
      return { q: `"${w}"[${a}:${b}] vaut :`, right: s(a, b), wrong: [s(a, b + 1), s(a + 1, b), s(a + 1, b + 1)], why: "Le premier indice est compris, le dernier non." };
    },
    (r) => {
      const [a, b] = [r(11, 60), r(3, 9)];
      return num(`${a} // ${b} vaut :`, Math.floor(a / b), [(a % b) + b, Math.floor(a / b) + 1, Math.floor(a / b) - 1], "Division entière.");
    },
    (r) => {
      const [n, k] = [r(4, 7), r(2, 4)];
      const l = (g) => `[${Array.from({ length: n }, (_, i) => i).map(g).join(", ")}]`;
      return { q: `[${k} * x for x in range(${n})] donne :`, right: l((x) => k * x), wrong: [l((x) => k * (x + 1)), l((x) => x + k), l((x) => x)], why: R`x va de $0$ à $${n - 1}$.` };
    },
    (r) => {
      const L = Array.from({ length: 5 }, () => r(1, 9));
      const v = Math.max(...L) - Math.min(...L);
      return num(`L = [${L.join(", ")}]. max(L) - min(L) vaut :`, v, [v + 1, Math.max(...L), v + 2, L[0] + 9], "Le plus grand moins le plus petit.");
    },
    (r) => {
      const [a, b, s] = [r(1, 5), r(12, 20), r(2, 4)];
      const c = Math.ceil((b - a) / s);
      return num(`len(range(${a}, ${b}, ${s})) vaut :`, c, [c + 1, c - 1, b - a, c + 2], R`$${a}, ${a + s}, ${a + 2 * s}, \dots$ sans atteindre $${b}$.`);
    },
  ],
};

export const canMake = (id) => Boolean(MAKERS[id]);

export function makeQuestions(id, count, next) {
  const makers = MAKERS[id];
  const r = (a, b) => a + Math.floor(next() * (b - a + 1));
  const seen = new Set();
  const out = [];
  for (let i = 0, tries = 0; out.length < count && tries < 900; tries += 1) {
    const made = makers[i % makers.length](r);
    const wrong = made ? [...new Set(made.wrong)].filter((w) => w !== made.right) : [];
    if (!made || seen.has(made.q) || wrong.length < 3) {
      if (tries % 25 === 24) i += 1;
      continue;
    }
    seen.add(made.q);
    out.push({ q: made.q, right: made.right, wrong: wrong.slice(0, 3), why: made.why });
    i += 1;
  }
  return out;
}
