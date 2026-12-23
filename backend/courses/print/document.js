import fs from "node:fs";
import path from "node:path";
import { esc } from "./markup.js";
import { LABELS } from "./labels.js";
import { buildDocument } from "./render.js";

let THEME = null;
function theme() {
  if (!THEME) THEME = fs.readFileSync(path.join(process.env.SOKI_ROOT || process.cwd(), "public", "print", "theme.css"), "utf8");
  return THEME;
}

export const PRINT_MODES = ["lesson", "exercises", "quiz", "all"];
export const PRINT_CORRECTIONS = ["none", "end", "inline"];
export const PRINT_LANGS = ["fr", "ar"];

const cssString = (s) => String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/[\r\n]+/g, " ");

export function printHtml(data, meta, opts, { base = "", autoPrint = false } = {}) {
  const doc = buildDocument(data, meta, opts);
  const L = LABELS[opts.lang];
  const partLabel = opts.mode === "all" ? "" : L.parts[opts.mode] || L.lesson;
  const footer = cssString(`Soki - ${doc.title}${partLabel ? ` - ${partLabel}` : ""}`);
  const side = L.dir === "rtl" ? ["@bottom-right", "@bottom-left"] : ["@bottom-left", "@bottom-right"];
  const common = 'font-family: "Rubik", sans-serif; vertical-align: top; padding-top: 4mm;';
  const margin = `@page { ${side[0]} { content: "${footer}"; ${common} font-size: 8pt; color: #566360; } ${side[1]} { content: "\\202A" counter(page) " / " counter(pages) "\\202C"; ${common} font-size: 8.5pt; font-weight: 600; color: #006b5d; } }`;
  const css = theme().replaceAll('url("fonts/', `url("${base}/print/fonts/`);
  const script = autoPrint ? `<script>window.addEventListener("load",function(){document.fonts.ready.then(function(){setTimeout(function(){window.print()},400)})})</script>` : "";
  return `<!doctype html>
<html lang="${L.lang}" dir="${L.dir}">
<head>
<meta charset="utf-8" />
<meta name="robots" content="noindex" />
<title>${esc(doc.title)}</title>
<link rel="stylesheet" href="${base}/print/katex/katex.min.css" />
<style>${css}</style>
<style>${margin}</style>
</head>
<body>
${doc.html}
${script}
</body>
</html>`.replaceAll('src="/brand/', `src="${base}/brand/`);
}
