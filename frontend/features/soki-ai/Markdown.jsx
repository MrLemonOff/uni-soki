"use client";

import { Fragment, memo, useMemo } from "react";
import Link from "next/link";
import katex from "katex";
import "katex/dist/katex.min.css";
import { plainMath, repairLatex } from "../../lib/mathText";
import Icon from "../../components/Icon";
import { CodeBlock } from "../courses/parts";
import lesson from "../courses/Courses.module.css";
import styles from "./SokiAi.module.css";
import win from "./AiWindow.module.css";

const ICONS = new Set(["lightbulb", "info", "warning", "star", "bookmark", "checkCircle", "check", "error", "target", "calculate", "science", "school", "flame", "bolt", "schedule", "help", "book", "trophy", "flag", "pin", "edit", "functions", "quote", "checklist", "timer", "heart", "thumbUp", "explore", "chart", "table", "globe", "eco", "waterDrop", "gavel", "landmark", "calendar", "comment"]);
const CALLOUTS = { tip: "lightbulb", note: "info", warning: "warning", example: "edit", key: "star", method: "target", remember: "bookmark", result: "checkCircle" };
const CALLOUT_OPEN = /^\s*:::\s*([a-z]+)\s*(.*?)\s*$/;
const CALLOUT_CLOSE = /^\s*:::\s*$/;
const LEAD_ICON = /^:([A-Za-z]+):\s*([\s\S]*)$/;

const FENCE = /^\s*(`{3,}|~{3,})\s*([\w+#.-]*)\s*$/;
const HEADING = /^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/;
const BULLET = /^(\s*)[-*+•]\s+(.*)$/;
const ORDERED = /^(\s*)(\d{1,3})[.)]\s+(.*)$/;
const QUOTE = /^\s*>\s?(.*)$/;
const RULE = /^\s*([-*_])(\s*\1){2,}\s*$/;
const TABLE_SEP = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/;

const LATEX = [
  [/\\left|\\right|\\displaystyle|\\,|\\;|\\!/g, ""],
  [/\\(?:d|t)?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, "($1)/($2)"],
  [/\\sqrt\s*\{([^{}]*)\}/g, "√($1)"],
  [/\\mathbb\s*\{([RNZQC])\}/g, (_, l) => ({ R: "ℝ", N: "ℕ", Z: "ℤ", Q: "ℚ", C: "ℂ" })[l]],
  [/\\(?:text|mathrm|mathbf|operatorname)\s*\{([^{}]*)\}/g, "$1"],
  [/\\times/g, "×"],
  [/\\cdot/g, "·"],
  [/\\div/g, "÷"],
  [/\\pm/g, "±"],
  [/\\leq?/g, "≤"],
  [/\\geq?/g, "≥"],
  [/\\neq?/g, "≠"],
  [/\\approx/g, "≈"],
  [/\\infty/g, "∞"],
  [/\\(?:to|rightarrow)/g, "→"],
  [/\\Rightarrow|\\implies/g, "⇒"],
  [/\\Leftrightarrow|\\iff/g, "⇔"],
  [/\\in\b/g, "∈"],
  [/\\notin/g, "∉"],
  [/\\cup/g, "∪"],
  [/\\cap/g, "∩"],
  [/\\sum/g, "∑"],
  [/\\int/g, "∫"],
  [/\\lim/g, "lim"],
  [/\\degree|\\circ/g, "°"],
  [/\\(alpha|beta|gamma|delta|epsilon|theta|lambda|mu|pi|rho|sigma|tau|phi|omega|Delta|Omega|Sigma|Phi)\b/g, (_, g) => GREEK[g]],
];

const GREEK = { alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ε", theta: "θ", lambda: "λ", mu: "μ", pi: "π", rho: "ρ", sigma: "σ", tau: "τ", phi: "φ", omega: "ω", Delta: "Δ", Omega: "Ω", Sigma: "Σ", Phi: "Φ" };

function softenMath(raw) {
  const text = raw.includes("^") ? raw.replace(/([\p{L}\p{N})\]])\^(−?-?[\p{L}\p{N}]+)/gu, "$1^{$2}") : raw;
  if (!text.includes("\\") && !text.includes("$")) return text;
  let out = text.replace(/\\\(|\\\)|\\\[|\\\]/g, "").replace(/\$\$?([^$]+?)\$\$?/g, (m, inner) => (/[\\^_]/.test(inner) ? inner : m));
  if (!out.includes("\\")) return out;
  for (const [re, to] of LATEX) out = out.replace(re, to);
  return out;
}

const CARD = /^\s*\[\[(open|lesson):courses:([a-z0-9-]+):([a-z0-9-]+)(?:\|([^\]]*))?\]\]\s*$/;

export function parseMarkdown(src, streaming = false) {
  const lines = String(src ?? "").replace(/\r\n?/g, "\n").replace(streaming ? /\[\[(?:open|lesson)?[^\]\n]*\]?\]?/g : /(?!)/, "").split("\n");
  const blocks = [];
  let para = null;
  let list = null;
  let quote = null;
  const close = () => {
    para = null;
    list = null;
    quote = null;
  };
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const card = CARD.exec(line);
    if (card) {
      close();
      blocks.push({ type: "card", href: `/courses/${card[2]}/${card[3]}`, title: card[4] || card[3].replace(/-/g, " ") });
      continue;
    }
    const callout = CALLOUT_OPEN.exec(line);
    if (callout && CALLOUTS[callout[1]]) {
      close();
      const inner = [];
      let j = i + 1;
      let closed = false;
      while (j < lines.length) {
        if (CALLOUT_CLOSE.test(lines[j])) {
          closed = true;
          break;
        }
        inner.push(lines[j]);
        j += 1;
      }
      blocks.push({ type: "callout", kind: callout[1], title: callout[2], blocks: parseMarkdown(inner.join("\n"), streaming && !closed) });
      i = j;
      continue;
    }
    const fence = FENCE.exec(line);
    if (fence) {
      close();
      const code = [];
      let j = i + 1;
      let closed = false;
      while (j < lines.length) {
        if (lines[j].trim().startsWith(fence[1]) && lines[j].trim().replace(/[`~]/g, "") === "") {
          closed = true;
          break;
        }
        code.push(lines[j]);
        j += 1;
      }
      blocks.push({ type: "code", lang: fence[2] || "text", code: code.join("\n"), open: !closed });
      i = j;
      continue;
    }
    if (!line.trim()) {
      close();
      continue;
    }
    const heading = HEADING.exec(line);
    if (heading) {
      close();
      blocks.push({ type: "h", level: heading[1].length <= 3 ? 3 : 4, text: heading[2] });
      continue;
    }
    if (RULE.test(line)) {
      close();
      blocks.push({ type: "hr" });
      continue;
    }
    if (line.includes("|") && i + 1 < lines.length && TABLE_SEP.test(lines[i + 1]) && lines[i + 1].includes("-")) {
      close();
      const cells = (l) => l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
      const head = cells(line);
      const align = cells(lines[i + 1]).map((c) => (c.startsWith(":") && c.endsWith(":") ? "center" : c.endsWith(":") ? "end" : null));
      const rows = [];
      let j = i + 2;
      while (j < lines.length && lines[j].includes("|") && lines[j].trim()) {
        rows.push(cells(lines[j]));
        j += 1;
      }
      blocks.push({ type: "table", head, align, rows });
      i = j - 1;
      continue;
    }
    const q = QUOTE.exec(line);
    if (q) {
      para = null;
      list = null;
      if (!quote) {
        quote = { type: "formula", items: [] };
        blocks.push(quote);
      }
      if (q[1].trim()) quote.items.push(q[1]);
      continue;
    }
    const bullet = BULLET.exec(line);
    const ordered = bullet ? null : ORDERED.exec(line);
    if (bullet || ordered) {
      para = null;
      quote = null;
      const indent = (bullet ?? ordered)[1].replace(/\t/g, "  ").length;
      const kind = bullet ? "ul" : "ol";
      const text = bullet ? bullet[2] : ordered[3];
      if (list && indent >= 2 && list.items.length) {
        const parent = list.items[list.items.length - 1];
        const sub = parent.sub && parent.sub.kind === kind ? parent.sub : (parent.sub = { kind, start: ordered ? Number(ordered[2]) : 1, items: [] });
        sub.items.push({ text });
        continue;
      }
      if (!list || list.kind !== kind) {
        list = { type: "list", kind, start: ordered ? Number(ordered[2]) : 1, items: [] };
        blocks.push(list);
      }
      list.items.push({ text });
      continue;
    }
    if (list && /^\s{2,}\S/.test(line) && list.items.length) {
      const last = list.items[list.items.length - 1];
      last.text += `\n${line.trim()}`;
      continue;
    }
    quote = null;
    list = null;
    if (!para) {
      para = { type: "p", text: line.trim() };
      blocks.push(para);
    } else para.text += `\n${line.trim()}`;
  }
  if (streaming && blocks.length) balanceTail(blocks[blocks.length - 1]);
  return blocks;
}

function balance(text) {
  let t = text;
  if (((t.match(/\*\*/g) ?? []).length) % 2 === 1) t += "**";
  if (((t.replace(/\*\*/g, "").match(/`/g) ?? []).length) % 2 === 1) t += "`";
  return t;
}

function balanceTail(block) {
  if (block.type === "p" || block.type === "h") block.text = balance(block.text);
  else if (block.type === "list") {
    const item = block.items[block.items.length - 1];
    const target = item.sub ? item.sub.items[item.sub.items.length - 1] : item;
    target.text = balance(target.text);
  }
}

const INLINE = /((?<![\w:]):[A-Za-z]+:(?![\w:])|`[^`\n]+`|\*\*(?!\s)[\s\S]+?\*\*|\^\{[^}\n]*\}|_\{[^}\n]*\}|\[[^\]\n]+\]\(https?:\/\/[^\s)]+\)|(?<![\w*])\*(?![\s*])[^*\n]+?\*(?![\w*])|(?<![\w_])_(?![\s_{])[^_\n]+?_(?![\w_]))/g;

const MATH_SPAN = /\$\$([^$]+)\$\$|\$(?!\s)([^$\n]+?)(?<!\s)\$|\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]/g;

function Maths({ src, display }) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(repairLatex(src), { displayMode: display, throwOnError: true, strict: "ignore", output: "htmlAndMathml" });
    } catch {
      return null;
    }
  }, [src, display]);
  if (!html) return <span dir="ltr">{plainMath(src)}</span>;
  return <span dir="ltr" className={display ? styles.mdMathBlock : undefined} dangerouslySetInnerHTML={{ __html: html }} />;
}

export function Inline({ text, plain = false }) {
  const raw = String(text);
  if (!/\$|\\[([]/.test(raw)) return <InlineBody text={raw} plain={plain} />;
  const nodes = [];
  let last = 0;
  let k = 0;
  for (const m of raw.matchAll(MATH_SPAN)) {
    if (m.index > last) nodes.push(<InlineBody key={`t${k++}`} text={raw.slice(last, m.index)} plain={plain} />);
    nodes.push(<Maths key={`m${k++}`} src={m[1] ?? m[2] ?? m[3] ?? m[4]} display={m[1] !== undefined || m[4] !== undefined} />);
    last = m.index + m[0].length;
  }
  if (!nodes.length) return <InlineBody text={raw} plain={plain} />;
  if (last < raw.length) nodes.push(<InlineBody key={`t${k++}`} text={raw.slice(last)} plain={plain} />);
  return nodes;
}

function InlineBody({ text, plain = false }) {
  const source = plain ? String(text) : softenMath(String(text));
  const parts = source.split(INLINE);
  return parts.map((p, i) => {
    if (!p) return null;
    if (i % 2 === 1) {
      if (p.startsWith(":")) {
        const name = p.slice(1, -1);
        if (ICONS.has(name)) return <Icon key={i} name={name} size={18} className={styles.mdIcon} />;
      }
      if (p.startsWith("`"))
        return (
          <code key={i} className={lesson.inlineCode} dir="ltr">
            {p.slice(1, -1)}
          </code>
        );
      if (p.startsWith("**"))
        return (
          <strong key={i}>
            <Inline text={p.slice(2, -2)} plain />
          </strong>
        );
      if (p.startsWith("^{")) return <sup key={i}>{p.slice(2, -1)}</sup>;
      if (p.startsWith("_{")) return <sub key={i}>{p.slice(2, -1)}</sub>;
      if (p.startsWith("[")) {
        const m = /^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/.exec(p);
        if (m)
          return (
            <a key={i} href={m[2]} target="_blank" rel="noopener noreferrer nofollow" className={styles.mdLink}>
              {m[1]}
            </a>
          );
      }
      if (p.startsWith("*") || p.startsWith("_"))
        return (
          <em key={i}>
            <Inline text={p.slice(1, -1)} plain />
          </em>
        );
    }
    return (
      <Fragment key={i}>
        {p.split("\n").map((seg, j) => (
          <Fragment key={j}>
            {j > 0 && <br />}
            {seg}
          </Fragment>
        ))}
      </Fragment>
    );
  });
}

function leadIcon(text) {
  const m = LEAD_ICON.exec(text);
  return m && ICONS.has(m[1]) ? { name: m[1], rest: m[2] } : null;
}

function ListItem({ item, depth }) {
  const lead = leadIcon(item.text);
  return (
    <li data-icon={lead ? "" : undefined}>
      {lead && (
        <span className={styles.mdItemIcon}>
          <Icon name={lead.name} size={16} />
        </span>
      )}
      <span className={lead ? styles.mdItemText : undefined}>
        <Inline text={lead ? lead.rest : item.text} />
      </span>
      {item.sub && <ListBlock list={item.sub} depth={depth + 1} />}
    </li>
  );
}

function ListBlock({ list, depth = 0 }) {
  const Tag = list.kind === "ol" ? "ol" : "ul";
  return (
    <Tag className={styles.mdList} data-kind={list.kind} data-depth={depth || undefined} start={list.kind === "ol" && list.start !== 1 ? list.start : undefined}>
      {list.items.map((item, j) => (
        <ListItem key={j} item={item} depth={depth} />
      ))}
    </Tag>
  );
}

function Heading({ block }) {
  const lead = leadIcon(block.text);
  const Tag = block.level === 3 ? "h3" : "h4";
  return (
    <Tag className={block.level === 3 ? styles.mdH3 : styles.mdH4} data-icon={lead ? "" : undefined}>
      {lead && (
        <span className={styles.mdHeadIcon}>
          <Icon name={lead.name} size={block.level === 3 ? 18 : 16} />
        </span>
      )}
      <span>
        <Inline text={lead ? lead.rest : block.text} />
      </span>
    </Tag>
  );
}

function Blocks({ blocks, labels, calloutTitles }) {
  return blocks.map((b, i) => {
    switch (b.type) {
      case "h":
        return <Heading key={i} block={b} />;
      case "card":
        return (
          <Link key={i} href={b.href} className={win.card} dir="auto">
            <span className={win.cardIcon}>
              <Icon name="book" size={20} />
            </span>
            <span className={win.cardText}>{b.title}</span>
            <Icon name="chevronRight" flipRtl size={20} />
          </Link>
        );
      case "hr":
        return <hr key={i} className={styles.mdRule} />;
      case "code":
        return <CodeBlock key={i} code={b.code} lang={b.lang} labels={labels} />;
      case "callout":
        return (
          <aside key={i} className={styles.callout} data-kind={b.kind}>
            <span className={styles.calloutIcon}>
              <Icon name={CALLOUTS[b.kind]} size={20} />
            </span>
            <div className={styles.calloutBody}>
              {(b.title || calloutTitles?.[b.kind]) && (
                <p className={styles.calloutTitle}>
                  <Inline text={b.title || calloutTitles[b.kind]} />
                </p>
              )}
              <Blocks blocks={b.blocks} labels={labels} calloutTitles={calloutTitles} />
            </div>
          </aside>
        );
      case "formula":
        return b.items.length ? (
          <div key={i} className={`${lesson.formula} ${styles.mdFormula}`} dir="ltr">
            {b.items.map((x, j) => (
              <span key={j}>
                <Inline text={x} />
              </span>
            ))}
          </div>
        ) : null;
      case "list":
        return <ListBlock key={i} list={b} />;
      case "table":
        return (
          <div key={i} className={styles.mdTableWrap}>
            <table className={styles.mdTable}>
              <thead>
                <tr>
                  {b.head.map((c, j) => (
                    <th key={j} style={b.align[j] ? { textAlign: b.align[j] } : undefined}>
                      <Inline text={c} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {b.rows.map((row, r) => (
                  <tr key={r}>
                    {b.head.map((_, j) => (
                      <td key={j} style={b.align[j] ? { textAlign: b.align[j] } : undefined}>
                        <Inline text={row[j] ?? ""} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      default:
        return (
          <p key={i} className={styles.mdP}>
            <Inline text={b.text} />
          </p>
        );
    }
  });
}

function Markdown({ text, streaming = false, labels, calloutTitles }) {
  const blocks = parseMarkdown(text, streaming);
  return (
    <div className={styles.md}>
      <Blocks blocks={blocks} labels={labels} calloutTitles={calloutTitles} />
    </div>
  );
}

export default memo(Markdown);
