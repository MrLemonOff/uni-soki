const BLOCKS = new Set(["P", "LI", "DIV", "TR", "H1", "H2", "H3", "H4", "SECTION", "FIGCAPTION", "PRE", "DT", "DD"]);

function caretAt(x, y) {
  if (document.caretPositionFromPoint) {
    const p = document.caretPositionFromPoint(x, y);
    return p ? { node: p.offsetNode, offset: p.offset } : null;
  }
  const r = document.caretRangeFromPoint?.(x, y);
  return r ? { node: r.startContainer, offset: r.startOffset } : null;
}

const mathOf = (node) => (node.nodeType === 1 ? node : node.parentElement)?.closest?.(".katex");

function snapWord(range) {
  const edge = (node, offset, step) => {
    if (node.nodeType !== 3) return offset;
    const s = node.data;
    let i = offset;
    if (step < 0) while (i > 0 && /[\p{L}\p{N}]/u.test(s[i - 1])) i -= 1;
    else while (i < s.length && /[\p{L}\p{N}]/u.test(s[i])) i += 1;
    return i;
  };
  range.setStart(range.startContainer, edge(range.startContainer, range.startOffset, -1));
  range.setEnd(range.endContainer, edge(range.endContainer, range.endOffset, 1));
  const a = mathOf(range.startContainer);
  const b = mathOf(range.endContainer);
  if (a) range.setStartBefore(a);
  if (b) range.setEndAfter(b);
  return range;
}

export function rangeOf(points) {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const box = { l: Math.min(...xs), r: Math.max(...xs), t: Math.min(...ys), b: Math.max(...ys) };
  const first = points[0];
  const last = points[points.length - 1];
  const loop = box.b - box.t > 24 && box.r - box.l > 24 && Math.hypot(first[0] - last[0], first[1] - last[1]) < Math.max(40, 0.3 * (box.r - box.l));
  let from = loop ? [box.l + 6, box.t + 8] : first;
  let to = loop ? [box.r - 6, box.b - 8] : last;
  if (!loop && box.b - box.t < 26) {
    const y = ys.slice().sort((a, b) => a - b)[ys.length >> 1];
    from = [box.l, y];
    to = [box.r, y];
  }
  const a = caretAt(...from);
  const b = caretAt(...to);
  if (!a || !b) return null;
  const range = document.createRange();
  range.setStart(a.node, a.offset);
  range.setEnd(b.node, b.offset);
  if (range.collapsed) {
    range.setStart(b.node, b.offset);
    range.setEnd(a.node, a.offset);
  }
  snapWord(range);
  const root = range.commonAncestorContainer;
  const el = root.nodeType === 1 ? root : root.parentElement;
  if (el?.closest("textarea, input, nav, [data-ai-window]")) return null;
  return range;
}

export function textOf(range) {
  const box = document.createElement("div");
  box.append(range.cloneContents());
  box.querySelectorAll("button, svg, canvas, style, script, [aria-hidden='true']:not(.katex-html)").forEach((n) => n.remove());
  box.querySelectorAll(".katex").forEach((n) => {
    const tex = n.querySelector("annotation")?.textContent;
    n.replaceWith(document.createTextNode(tex ? `$${tex.trim()}$` : n.textContent));
  });
  let out = "";
  const walk = (node) => {
    for (const child of node.childNodes) {
      if (child.nodeType === 3) out += child.data;
      else if (child.nodeName === "BR") out += "\n";
      else {
        const block = BLOCKS.has(child.nodeName);
        if (block) out += "\n";
        walk(child);
        if (block) out += "\n";
        else if (child.nodeName === "TD" || child.nodeName === "TH") out += " | ";
      }
    }
  };
  walk(box);
  return out
    .replace(/[ \t\u00a0]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{2,}/g, "\n")
    .trim()
    .slice(0, 900);
}

const NAME = "soki-ai-pen";

export function paint(ranges) {
  if (typeof CSS === "undefined" || !CSS.highlights) return;
  if (ranges.length) CSS.highlights.set(NAME, new window.Highlight(...ranges));
  else CSS.highlights.delete(NAME);
}
