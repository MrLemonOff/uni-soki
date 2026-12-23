import katex from "katex";

const INLINE = /(\$\$[^$]+\$\$|\$[^$]+\$|`[^`]+`|\*\*[^*]+\*\*|\^\{[^}]*\}|_\{[^}]*\})/g;

export function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function tex(src, display) {
  return katex.renderToString(src, { displayMode: display, throwOnError: false, strict: "ignore", output: "html" });
}

function mathFree(s) {
  return s.replace(/\$\$[^$]*\$\$|\$[^$]*\$/g, " ");
}

export function inline(text, wantDisplay = false) {
  const display = wantDisplay && mathFree(String(text)).trim().length === 0;
  return String(text)
    .split(INLINE)
    .map((p) => {
      if (!p) return "";
      if (p.length > 4 && p.startsWith("$$") && p.endsWith("$$")) return `<span class="tex-block">${tex(p.slice(2, -2), true)}</span>`;
      if (p.length > 2 && p.startsWith("$") && p.endsWith("$")) return display ? `<span class="tex-block">${tex(p.slice(1, -1), true)}</span>` : `<span class="tex">${tex(p.slice(1, -1), false)}</span>`;
      if (p.length > 2 && p.startsWith("`") && p.endsWith("`")) return `<code dir="ltr">${esc(p.slice(1, -1))}</code>`;
      if (p.startsWith("**") && p.endsWith("**")) return `<strong>${esc(p.slice(2, -2))}</strong>`;
      if (p.startsWith("^{")) return `<sup>${esc(p.slice(2, -1))}</sup>`;
      if (p.startsWith("_{")) return `<sub>${esc(p.slice(2, -1))}</sub>`;
      return esc(p);
    })
    .join("");
}

function tableRow(row) {
  const s = row.replace(/^\|/, "").replace(/\|$/, "");
  const cells = [];
  let cell = "";
  let math = false;
  for (let i = 0; i < s.length; i += 1) {
    const ch = s[i];
    if (ch === "\\" && i + 1 < s.length) {
      cell += ch + s[i + 1];
      i += 1;
    } else if (ch === "$") {
      math = !math;
      cell += ch;
    } else if (ch === "|" && !math) {
      cells.push(cell.trim());
      cell = "";
    } else cell += ch;
  }
  cells.push(cell.trim());
  return cells;
}

function dedent(lines) {
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  const indents = lines.filter((l) => l.trim()).map((l) => l.match(/^\s*/)[0].length);
  const cut = indents.length ? Math.min(...indents) : 0;
  return lines.map((l) => l.slice(cut)).join("\n");
}

export function parseBody(body) {
  const blocks = [];
  let cur = null;
  const push = (b) => {
    blocks.push(b);
    cur = b;
  };
  const lines = String(body).split("\n");
  for (let n = 0; n < lines.length; n += 1) {
    const line = lines[n].trim();
    if (!line) {
      cur = null;
      continue;
    }
    if (line === ":code" || line.startsWith(":code ")) {
      const code = [];
      n += 1;
      while (n < lines.length && lines[n].trim() !== ":end") {
        code.push(lines[n]);
        n += 1;
      }
      push({ type: "code", code: dedent(code) });
      cur = null;
      continue;
    }
    if (line === ":table" || line.startsWith(":table ")) {
      const rows = [];
      n += 1;
      while (n < lines.length && lines[n].trim() !== ":end") {
        const row = lines[n].trim();
        if (row) rows.push(tableRow(row));
        n += 1;
      }
      push({ type: "table", caption: line.slice(6).trim(), head: rows[0] ?? [], rows: rows.slice(1) });
      cur = null;
      continue;
    }
    if (line.startsWith(":check ")) {
      const [q, ans, ...why] = line.slice(7).split(" | ");
      push({ type: "check", q, answer: ans.trim() === "true", why: why.join(" | ") });
      cur = null;
      continue;
    }
    if (line.startsWith(":try ")) {
      push({ type: "try", id: line.slice(5).trim() });
      cur = null;
      continue;
    }
    if (cur?.type === "ex" && (line.startsWith("= ") || line.startsWith("> "))) cur.steps.push(line.startsWith("= ") ? line.slice(2) : line);
    else if (line.startsWith("## ")) push({ type: "h", text: line.slice(3) });
    else if (line.startsWith("- ")) cur?.type === "list" ? cur.items.push(line.slice(2)) : push({ type: "list", items: [line.slice(2)] });
    else if (line.startsWith("> ")) cur?.type === "formula" ? cur.items.push(line.slice(2)) : push({ type: "formula", items: [line.slice(2)] });
    else if (/^\d+\.\s/.test(line)) {
      const item = line.replace(/^\d+\.\s/, "");
      cur?.type === "steps" ? cur.items.push(item) : push({ type: "steps", items: [item] });
    } else if (line.startsWith(":def ") || line.startsWith(":thm ")) {
      const [title, ...rest] = line.slice(5).split(" | ");
      push({ type: line.startsWith(":def") ? "def" : "thm", title: rest.length ? title : "", text: rest.length ? rest.join(" | ") : title });
    } else if (line.startsWith(":warn ")) cur?.type === "warn" ? cur.items.push(line.slice(6)) : push({ type: "warn", items: [line.slice(6)] });
    else if (line.startsWith(":tip ")) push({ type: "tip", text: line.slice(5) });
    else if (line.startsWith(":ex ")) push({ type: "ex", q: line.slice(4), steps: [] });
    else push({ type: "p", text: line });
  }
  return blocks;
}

export function groupSections(blocks) {
  const sections = [];
  let cur = null;
  for (const b of blocks) {
    if (b.type === "h") {
      cur = { title: b.text, blocks: [] };
      sections.push(cur);
    } else {
      if (!cur) {
        cur = { title: "", blocks: [] };
        sections.push(cur);
      }
      cur.blocks.push(b);
    }
  }
  return sections;
}

function maskMath(s) {
  return s.replace(/\$\$[^$]*\$\$|\$[^$]*\$/g, (m) => " ".repeat(m.length));
}

export function splitQuestion(text) {
  const clean = maskMath(text);
  const marks = [];
  let from = 0;
  for (let k = 1; k < 10; k += 1) {
    const re = new RegExp(`(^|\\s)${k}\\)\\s`);
    const hit = re.exec(clean.slice(from));
    if (!hit) break;
    const start = from + hit.index + hit[1].length;
    marks.push(start);
    from = start + 2;
  }
  if (marks.length < 2) return { lead: text, items: [] };
  const lead = text.slice(0, marks[0]).trim();
  const items = marks.map((m, i) => text.slice(m, marks[i + 1] ?? text.length).trim().replace(/^\d\)\s*/, ""));
  return { lead, items };
}
