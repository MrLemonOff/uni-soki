const KEY = "soki_code";
export const HANDOFF = "soki_code_open";

export const LANGS = { py: "Python", c: "C", algo: "Pseudo-code" };

export const langOf = (name) => {
  const ext = name.split(".").pop().toLowerCase();
  return ext in LANGS ? ext : null;
};

const SAMPLES = [
  {
    name: "bonjour.py",
    code: `nom = input("Ton nom : ")
print("Bonjour", nom)

notes = [12, 15, 9, 17]
total = 0
for note in notes:
    total += note
print("Moyenne :", total / len(notes))
`,
  },
  {
    name: "bonjour.c",
    code: `#include <stdio.h>

void echanger(int *a, int *b) {
    int tmp = *a;
    *a = *b;
    *b = tmp;
}

int main(void) {
    int x = 3, y = 8;
    echanger(&x, &y);
    printf("x = %d, y = %d\\n", x, y);
    return 0;
}
`,
  },
  {
    name: "bonjour.algo",
    code: `Fonction factorielle(n : ENTIER) : ENTIER
DEBUT
    SI n <= 1 ALORS RETOURNER 1
    RETOURNER n * factorielle(n - 1)
Fin Fonction

VAR n : ENTIER
DEBUT
    ECRIRE("Donne un entier :")
    LIRE(n)
    ECRIRE(n, "! = ", factorielle(n))
FIN
`,
  },
];

export const fresh = () => ({ files: SAMPLES.map((f) => ({ ...f })), open: SAMPLES.map((f) => f.name), active: "bonjour.py", done: {}, size: 14 });

export function loadCode() {
  const base = fresh();
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (!s || !Array.isArray(s.files)) return base;
    const files = s.files.filter((f) => typeof f?.name === "string" && typeof f.code === "string");
    if (!files.length) return { ...base, done: s.done ?? {} };
    const has = (n) => files.some((f) => f.name === n);
    const open = (Array.isArray(s.open) ? s.open : []).filter(has);
    const active = has(s.active) ? s.active : (open[0] ?? files[0].name);
    return { files, open: open.includes(active) ? open : [...open, active], active, done: s.done && typeof s.done === "object" ? s.done : {}, size: Number(s.size) >= 11 && Number(s.size) <= 24 ? Number(s.size) : 14 };
  } catch {
    return base;
  }
}

export function saveCode(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export const cleanName = (raw) =>
  raw
    .trim()
    .replace(/[^\p{L}\p{Nd}._ -]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/^\.+/, "")
    .slice(0, 40);

export const freeName = (files, name) => {
  if (!files.some((f) => f.name === name)) return name;
  const at = name.lastIndexOf(".");
  const base = at > 0 ? name.slice(0, at) : name;
  const ext = at > 0 ? name.slice(at) : "";
  for (let i = 2; ; i++) if (!files.some((f) => f.name === `${base}-${i}${ext}`)) return `${base}-${i}${ext}`;
};

const ALGO = /^\s*(fonction|proc[eé]dure|algorithme|si\b.*\balors|pour\b.*\bfaire|tant que|var\b|d[eé]but)/im;

export const runnable = (lang, code) => {
  if (lang === "python" || lang === "py") return "py";
  if (lang === "c") return "c";
  return ["text", "pseudo", "algo", ""].includes(lang ?? "") && ALGO.test(code) ? "algo" : null;
};

export function prepare(lang, code) {
  let text = code.replace(/\t/g, "    ").replace(/\s+$/, "");
  if (lang === "py" && /^>>> /m.test(text))
    text = text
      .split("\n")
      .filter((l) => /^(>>>|\.\.\.)/.test(l))
      .map((l) => l.replace(/^(>>>|\.\.\.) ?/, ""))
      .join("\n");
  if (lang === "c" && !/\bmain\s*\(/.test(text)) {
    const includes = text.match(/^\s*#.*$/gm) ?? [];
    const rest = text.replace(/^\s*#.*\n?/gm, "").trim();
    const isCode = /^(?:[\w*]+[ *]+)+\w+\s*\([^;{]*\)\s*\{/m.test(rest) || /^(typedef|struct|enum)\b/m.test(rest);
    const head = [...new Set(["#include <stdio.h>", ...includes.map((l) => l.trim())])].join("\n");
    text = isCode ? `${head}\n\n${rest}\n\nint main(void) {\n    \n    return 0;\n}` : `${head}\n\nint main(void) {\n${rest.replace(/^(?=.)/gm, "    ")}\n    return 0;\n}`;
  }
  return `${text}\n`;
}

export function handOff(lang, code) {
  try {
    sessionStorage.setItem(HANDOFF, JSON.stringify({ lang, code: prepare(lang, code) }));
    return true;
  } catch {
    return false;
  }
}

export function takeHandOff() {
  try {
    const got = JSON.parse(sessionStorage.getItem(HANDOFF));
    sessionStorage.removeItem(HANDOFF);
    return got && got.lang in LANGS && typeof got.code === "string" ? got : null;
  } catch {
    return null;
  }
}
