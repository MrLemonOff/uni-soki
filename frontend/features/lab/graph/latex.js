const NAMES = {
  sin: "sin",
  cos: "cos",
  tan: "tan",
  arcsin: "asin",
  arccos: "acos",
  arctan: "atan",
  sinh: "sinh",
  cosh: "cosh",
  tanh: "tanh",
  ln: "ln",
  log: "log",
  exp: "exp",
  min: "min",
  max: "max",
  sign: "sign",
  floor: "floor",
  ceil: "ceil",
  round: "round",
  pi: "pi",
  tau: "tau",
};

const SYMBOLS = {
  cdot: "*",
  times: "*",
  div: "/",
  le: "<=",
  leq: "<=",
  ge: ">=",
  geq: ">=",
  ",": " ",
  ";": " ",
  ":": " ",
  "!": "",
  " ": " ",
  left: "",
  right: "",
  lbrace: "(",
  rbrace: ")",
  lparen: "(",
  rparen: ")",
  infty: "9999999",
};

function readGroup(s, i) {
  while (s[i] === " ") i++;
  if (s[i] === "{") {
    let depth = 0;
    for (let j = i; j < s.length; j++) {
      if (s[j] === "{") depth++;
      else if (s[j] === "}" && --depth === 0) return [s.slice(i + 1, j), j + 1];
    }
    return [s.slice(i + 1), s.length];
  }
  if (s[i] === "\\") {
    const m = /^\\([A-Za-z]+|.)/.exec(s.slice(i));
    return [m[0], i + m[0].length];
  }
  return [s[i] ?? "", i + 1];
}

function convert(s) {
  let out = "";
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === "\\") {
      const m = /^\\([A-Za-z]+|.)/.exec(s.slice(i));
      const name = m[1];
      i += m[0].length;
      if (name === "frac" || name === "dfrac" || name === "tfrac") {
        const [a, j] = readGroup(s, i);
        const [b, k] = readGroup(s, j);
        out += `((${convert(a)})/(${convert(b)}))`;
        i = k;
      } else if (name === "sqrt") {
        let n = null;
        if (s[i] === "[") {
          const end = s.indexOf("]", i);
          n = s.slice(i + 1, end);
          i = end + 1;
        }
        const [a, j] = readGroup(s, i);
        out += n ? `((${convert(a)})^(1/(${convert(n)})))` : ` sqrt(${convert(a)})`;
        i = j;
      } else if (name === "operatorname" || name === "mathrm" || name === "text") {
        const [a, j] = readGroup(s, i);
        out += a.replace(/[^A-Za-z0-9_]/g, "");
        i = j;
      } else if (name === "placeholder") {
        const [, j] = readGroup(s, i);
        i = j;
      } else if (name in SYMBOLS) {
        out += SYMBOLS[name];
      } else if (name in NAMES) {
        out += ` ${NAMES[name]} `;
      } else if (/^[A-Za-z]+$/.test(name)) {
        out += name;
      }
    } else if (c === "^") {
      const [a, j] = readGroup(s, i + 1);
      out += a.length > 1 && !a.startsWith("\\") ? `^(${convert(a)})` : `^${convert(a)}`;
      i = j;
    } else if (c === "_") {
      const [a, j] = readGroup(s, i + 1);
      out += `_${convert(a).replace(/[^A-Za-z0-9]/g, "")}`;
      i = j;
    } else if (c === "{") {
      const [a, j] = readGroup(s, i);
      out += `(${convert(a)})`;
      i = j;
    } else if (c === "}") {
      i++;
    } else {
      out += c;
      i++;
    }
  }
  return out;
}

export function latexToText(latex) {
  return convert(String(latex ?? ""))
    .replace(/\s+/g, " ")
    .trim();
}
