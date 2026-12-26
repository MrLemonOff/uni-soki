import { highlight } from "../../courses/highlight";

const ALGO_WORDS = "ALGORITHME DEBUT DÉBUT FIN VAR CONST SI ALORS SINON POUR DE A À PAS FAIRE TANT QUE REPETER RÉPÉTER JUSQU'A JUSQU'À SELON CAS AUTRE FONCTION PROCEDURE PROCÉDURE RETOURNER LIRE ECRIRE ÉCRIRE RETOUR_LIGNE MOD DIV ET OU NON VRAI FAUX ENTIER REEL RÉEL CARACTERE CARACTÈRE CHAINE CHAÎNE BOOLEEN BOOLÉEN TABLEAU";
const KEY = new Set(ALGO_WORDS.split(" "));
const ALGO = /(\/\/[^\n]*|#[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|("[^"\n]*"?)|(\d+(?:\.\d+)?)|(jusqu['\u2019][aà]|[\p{L}_][\p{L}\p{Nd}_]*)/giu;

function algo(code) {
  const out = [];
  let last = 0;
  for (const m of code.matchAll(ALGO)) {
    const up = m[0].toUpperCase();
    const short = up === "A" || up === "À" || up === "DE" || up === "ET" || up === "OU";
    const kind = m[1] ? "comment" : m[2] ? "string" : m[3] ? "number" : KEY.has(up) && (!short || m[0] === up) ? "keyword" : code[m.index + m[0].length] === "(" ? "fn" : null;
    if (!kind) continue;
    if (m.index > last) out.push(["", code.slice(last, m.index)]);
    out.push([kind, m[0]]);
    last = m.index + m[0].length;
  }
  if (last < code.length) out.push(["", code.slice(last)]);
  return out;
}

export const paint = (code, lang) => (lang === "algo" ? algo(code) : highlight(code, lang === "py" ? "python" : (lang ?? "text")));

const list = (s) => s.split(" ").map((w) => [w, null]);

const WORDS = {
  py: [
    ["for", "for i in range(|):"],
    ["while", "while |:"],
    ["if", "if |:"],
    ["elif", "elif |:"],
    ["else", "else:"],
    ["def", "def |():"],
    ["print", "print(|)"],
    ["input", "input(|)"],
    ["range", "range(|)"],
    ["len", "len(|)"],
    ["append", "append(|)"],
    ["import", "import |"],
    ["try", "try:"],
    ["except", "except |:"],
    ...list("return break continue True False None and or not in int float str list dict sum max min sorted abs round math random class self with open"),
  ],
  c: [
    ["for", "for (int i = 0; i < |; i++) {"],
    ["while", "while (|) {"],
    ["if", "if (|) {"],
    ["else", "else {"],
    ["switch", "switch (|) {"],
    ["printf", 'printf("|\\n");'],
    ["scanf", 'scanf("%d", &|);'],
    ["main", "int main(void) {|"],
    ["include", "include <stdio.h>"],
    ["malloc", "malloc(| * sizeof(int))"],
    ["return", "return |;"],
    ...list("int float double char void long unsigned const struct typedef sizeof break continue case default NULL free strlen strcpy strcmp sqrt pow stdio.h stdlib.h math.h string.h"),
  ],
  algo: [
    ["SI", "SI | ALORS"],
    ["SINON", "SINON"],
    ["POUR", "POUR i DE 1 A | FAIRE"],
    ["TANT", "TANT QUE | FAIRE"],
    ["ECRIRE", "ECRIRE(|)"],
    ["LIRE", "LIRE(|)"],
    ["Fonction", "Fonction |() : ENTIER"],
    ["Procedure", "Procedure |()"],
    ["TABLEAU", "TABLEAU[1..|] DE ENTIER"],
    ["RETOURNER", "RETOURNER |"],
    ["REPETER", "REPETER"],
    ["JUSQUA", "JUSQU'A |"],
    ["FIN SI", null],
    ["FIN POUR", null],
    ["FIN TANT QUE", null],
    ["Fin Fonction", null],
    ["Fin Procedure", null],
    ...list("DEBUT FIN VAR ENTIER REEL CHAINE CARACTERE BOOLEEN VRAI FAUX MOD DIV RETOUR_LIGNE longueur racine"),
  ],
};

export function suggest(lang, code, caret) {
  if (!WORDS[lang]) return null;
  const before = code.slice(0, caret);
  const word = /[\p{L}_][\p{L}\p{Nd}_]*$/u.exec(before)?.[0] ?? "";
  if (word.length < 2 || /[\p{L}\p{Nd}_]/u.test(code[caret] ?? "")) return null;
  const line = before.slice(before.lastIndexOf("\n") + 1);
  if ((line.match(/"/g) ?? []).length % 2 || /(#(?!include|define)|\/\/)/.test(lang === "c" ? line.replace(/^\s*#/, "") : line)) return null;
  const low = word.toLowerCase();
  const seen = new Set();
  const out = [];
  const add = (label, text) => {
    if (seen.has(label) || out.length >= 6) return;
    seen.add(label);
    out.push({ label, text: text ?? label });
  };
  for (const [label, text] of WORDS[lang]) if (label.toLowerCase().startsWith(low) && (label !== word || text)) add(label, text);
  for (const m of code.matchAll(/[\p{L}_][\p{L}\p{Nd}_]{2,}/gu)) if (m[0] !== word && m.index + m[0].length !== caret && m[0].toLowerCase().startsWith(low)) add(m[0], null);
  return out.length ? { word, items: out } : null;
}

export const SYMBOLS = {
  py: ["(", ")", ":", "=", "[", "]", '"', "+", "-", "*", "/", "%", "<", ">", "_", ",", "{", "}", "#"],
  c: ["(", ")", "{", "}", ";", "=", '"', "&", "*", "%", "[", "]", "<", ">", "+", "-", "/", "#", ",", "\\", "'", "|", "!"],
  algo: ["<-", "(", ")", ":", '"', ",", "=", "[", "]", "<", ">", "+", "-", "*", "/", ".."],
};

export const COMMENT = { py: "#", c: "//", algo: "//" };

export const opens = (lang, line) => {
  const s = line.trimEnd();
  if (lang === "py") return /:\s*(#.*)?$/.test(s);
  if (lang === "c") return /\{$/.test(s);
  if (lang === "algo") return /(\balors|\bfaire|\bsinon|d[eé]but|r[eé]p[eé]ter)$/i.test(s);
  return false;
};
