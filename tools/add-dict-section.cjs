const fs = require("fs");
const [, , root, section, file] = process.argv;
const all = require(file);
for (const lang of ["en", "fr", "ar"]) {
  const f = `${root}/frontend/i18n/dictionaries/${lang}.js`;
  let s = fs.readFileSync(f, "utf8");
  const re = new RegExp(`\\n  ${section}: \\{[\\s\\S]*?\\n  \\},\\n`);
  const body = JSON.stringify(all[lang], null, 2).replace(/\n/g, "\n  ").replace(/"([a-zA-Z_][a-zA-Z0-9_]*)":/g, "$1:");
  const block = `\n  ${section}: ${body},\n`;
  if (re.test(s)) s = s.replace(re, block);
  else s = s.replace("\n  whiteboard: {", `${block.slice(0, -1)}\n  whiteboard: {`);
  fs.writeFileSync(f, s);
}
