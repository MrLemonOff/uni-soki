const PSEUDO = /^\s*(DEBUT|D[ÉE]BUT|ALGORITHME|VAR|FONCTION|PROC[ÉE]DURE|POUR|TANT QUE|SI)\b/im;

export function scriptOf(item) {
  const found = [...String(item.a ?? "").matchAll(/:code (\w+)\n([\s\S]*?)\n?:end/g)];
  for (const [, lang, code] of found) {
    if (lang === "python") return "py";
    if (lang === "c") return "c";
    if (lang === "text" && PSEUDO.test(code)) return "algo";
  }
  return null;
}

export function snippetsOf(body) {
  return [...String(body ?? "").matchAll(/:code (\w+)\n([\s\S]*?)\n:end/g)]
    .map(([, lang, code]) => ({ lang: lang === "python" ? "py" : lang === "c" ? "c" : lang === "text" && PSEUDO.test(code) ? "algo" : null, code: `${code}\n` }))
    .filter((x) => x.lang && x.code.split("\n").length > 3);
}
