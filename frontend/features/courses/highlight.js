export const CODE_LANGS = ["javascript", "typescript", "python", "html", "css", "sql", "c", "cpp", "java", "php", "bash", "json", "text"];

export const CODE_NAMES = { javascript: "JavaScript", typescript: "TypeScript", python: "Python", html: "HTML", css: "CSS", sql: "SQL", c: "C", cpp: "C++", java: "Java", php: "PHP", bash: "Bash", json: "JSON" };

const ALIAS = { js: "javascript", jsx: "javascript", ts: "typescript", tsx: "typescript", py: "python", sh: "bash", shell: "bash", "c++": "cpp", xml: "html", txt: "text" };

export const codeLang = (name) => {
  const key = String(name ?? "").trim().toLowerCase();
  return ALIAS[key] ?? (key || "text");
};

const words = (list) => new Set(list.split(" "));

const JS = "async await break case catch class const continue default delete do else export extends false finally for from function if import in instanceof let new null of return static super switch this throw true try typeof undefined var void while yield";
const C = "auto break case char const continue default do double else enum extern float for goto if int long register return short signed sizeof static struct switch typedef union unsigned void volatile while include define NULL bool true false";

const KEYWORDS = {
  javascript: words(JS),
  typescript: words(`${JS} interface type enum implements private public protected readonly string number boolean any never unknown`),
  python: words("and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield print len range"),
  sql: words("select from where insert into values update set delete create table drop alter join left right inner outer on group by order having limit as and or not null primary key foreign references distinct count sum avg min max like between in is union view index"),
  c: words(C),
  cpp: words(`${C} class public private protected namespace using new delete template typename virtual this try catch throw std cout cin endl string vector auto`),
  java: words("abstract boolean break byte case catch char class continue default do double else enum extends final finally float for if implements import instanceof int interface long new null package private protected public return short static super switch this throw throws true false try void while String System"),
  php: words("abstract array as break case catch class clone const continue declare default do echo else elseif extends false final finally fn for foreach function global if implements include interface isset namespace new null print private protected public require return static switch throw trait true try use var while"),
  bash: words("case do done elif else esac fi for function if in then until while echo cd ls cat grep sudo export local return exit read"),
  json: words("true false null"),
};

const QUOTED = `"(?:\\\\.|[^"\\\\\\n])*"?|'(?:\\\\.|[^'\\\\\\n])*'?`;
const NUMBER = "\\b\\d+(?:\\.\\d+)?\\b";

const COMMENT = {
  python: "#[^\\n]*",
  bash: "#[^\\n]*",
  php: "\\/\\/[^\\n]*|#[^\\n]*|\\/\\*[\\s\\S]*?(?:\\*\\/|$)",
  sql: "--[^\\n]*|\\/\\*[\\s\\S]*?(?:\\*\\/|$)",
  json: null,
};

function rules(lang) {
  if (lang === "html") return [["comment", "<!--[\\s\\S]*?(?:-->|$)"], ["keyword", "<\\/?[A-Za-z][\\w-]*|\\/?>|<!DOCTYPE"], ["string", QUOTED], ["attr", "\\b[A-Za-z_-][\\w-]*(?==)"]];
  if (lang === "css") return [["comment", "\\/\\*[\\s\\S]*?(?:\\*\\/|$)"], ["string", QUOTED], ["attr", "[A-Za-z-]+(?=\\s*:[^{]*?(?:;|}|$))"], ["number", "#[0-9a-fA-F]{3,8}\\b|\\b\\d+(?:\\.\\d+)?(?:px|em|rem|%|vh|vw|s|ms|deg)?"], ["keyword", "@[\\w-]+|[.#][A-Za-z_-][\\w-]*"]];
  const comment = lang in COMMENT ? COMMENT[lang] : "\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?(?:\\*\\/|$)";
  const strings = lang === "python" ? `"""[\\s\\S]*?(?:"""|$)|'''[\\s\\S]*?(?:'''|$)|${QUOTED}` : lang === "javascript" || lang === "typescript" ? `\`(?:\\\\.|[^\`\\\\])*\`?|${QUOTED}` : QUOTED;
  return [...(comment ? [["comment", comment]] : []), ["string", strings], ["number", NUMBER], ["word", "[A-Za-z_$][\\w$]*"]];
}

export function highlight(code, name) {
  const lang = codeLang(name);
  if (lang === "text" || (!KEYWORDS[lang] && lang !== "html" && lang !== "css") || code.length > 20000) return [["", code]];
  const list = rules(lang);
  const all = new RegExp(list.map(([, source]) => `(${source})`).join("|"), "g");
  const out = [];
  let last = 0;
  for (const m of code.matchAll(all)) {
    let kind = list[m.slice(1).findIndex((x) => x !== undefined)][0];
    if (kind === "word") {
      const word = lang === "sql" ? m[0].toLowerCase() : m[0];
      if (KEYWORDS[lang].has(word)) kind = "keyword";
      else if (code[m.index + m[0].length] === "(") kind = "fn";
      else continue;
    }
    if (m.index > last) out.push(["", code.slice(last, m.index)]);
    out.push([kind, m[0]]);
    last = m.index + m[0].length;
  }
  if (last < code.length) out.push(["", code.slice(last)]);
  return out;
}
