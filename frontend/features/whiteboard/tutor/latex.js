import katex from "katex";
import "katex/dist/katex.min.css";
import { repairLatex } from "../../../lib/mathText.js";

const SCALE = 3;
const PAD = 3;
const cache = new Map();

function hashOf(text) {
  let a = 2166136261;
  let b = 5381;
  for (let i = 0; i < text.length; i += 1) {
    const c = text.charCodeAt(i);
    a = Math.imul(a ^ c, 16777619) >>> 0;
    b = (Math.imul(b, 33) + c) >>> 0;
  }
  return `tex-${a.toString(16)}${b.toString(16)}-${text.length}`;
}

function textNodes(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const out = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent.replace(/[\s\u200b]/g, "")) continue;
    out.push(node);
  }
  return out;
}

const fontOf = (style) => `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;

async function loadFonts(nodes) {
  await Promise.all(nodes.map((node) => document.fonts.load(fontOf(getComputedStyle(node.parentElement)), node.textContent).catch(() => null)));
  await document.fonts.ready;
}

function measure(root) {
  const range = document.createRange();
  const glyphs = [];
  const rules = [];
  const paths = [];
  for (const node of textNodes(root)) {
    range.selectNodeContents(node);
    const rect = range.getBoundingClientRect();
    if (!rect.width || !rect.height) continue;
    const style = getComputedStyle(node.parentElement);
    if (style.visibility === "hidden") continue;
    glyphs.push({ text: node.textContent.replace(/\u200b/g, ""), rect, font: fontOf(style), color: style.color });
  }
  for (const el of root.querySelectorAll("*")) {
    if (el instanceof SVGElement) continue;
    const style = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    for (const side of ["Top", "Bottom", "Left", "Right"]) {
      const size = parseFloat(style[`border${side}Width`]);
      if (!size || style[`border${side}Style`] === "none" || style.visibility === "hidden") continue;
      const flat = side === "Top" || side === "Bottom";
      const thick = Math.max(size, 1);
      rules.push({
        x: side === "Right" ? rect.right - thick : rect.left,
        y: side === "Bottom" ? rect.bottom - thick : rect.top,
        w: flat ? rect.width : thick,
        h: flat ? thick : rect.height,
        color: style[`border${side}Color`],
      });
    }
  }
  for (const svg of root.querySelectorAll("svg")) {
    const rect = svg.getBoundingClientRect();
    const clip = svg.parentElement.getBoundingClientRect();
    if (!rect.height) continue;
    const box = svg.viewBox.baseVal;
    const aspect = svg.getAttribute("preserveAspectRatio") ?? "xMidYMid meet";
    for (const path of svg.querySelectorAll("path")) paths.push({ rect, clip, box, aspect, d: path.getAttribute("d"), color: getComputedStyle(svg).color });
  }
  return { glyphs, rules, paths };
}

function boundsOf({ glyphs, rules, paths }) {
  const boxes = [
    ...glyphs.map((g) => [g.rect.left, g.rect.top, g.rect.right, g.rect.bottom]),
    ...rules.map((r) => [r.x, r.y, r.x + r.w, r.y + r.h]),
    ...paths.map((p) => [p.clip.left, p.clip.top, p.clip.right, p.clip.bottom]),
  ];
  if (!boxes.length) return null;
  return {
    x: Math.min(...boxes.map((b) => b[0])) - PAD,
    y: Math.min(...boxes.map((b) => b[1])) - PAD,
    w: Math.max(...boxes.map((b) => b[2])) - Math.min(...boxes.map((b) => b[0])) + PAD * 2,
    h: Math.max(...boxes.map((b) => b[3])) - Math.min(...boxes.map((b) => b[1])) + PAD * 2,
  };
}

function drawPath(ctx, { rect, clip, box, aspect, d, color }) {
  if (!box?.width || !box?.height) return;
  let sx = rect.width / box.width;
  let sy = rect.height / box.height;
  let dx = 0;
  let dy = 0;
  if (aspect !== "none") {
    const scale = aspect.includes("slice") ? Math.max(sx, sy) : Math.min(sx, sy);
    const freeX = rect.width - box.width * scale;
    const freeY = rect.height - box.height * scale;
    dx = aspect.includes("xMin") ? 0 : aspect.includes("xMax") ? freeX : freeX / 2;
    dy = aspect.includes("YMin") ? 0 : aspect.includes("YMax") ? freeY : freeY / 2;
    sx = sy = scale;
  }
  const left = Math.max(rect.left, clip.left);
  const top = Math.max(rect.top, clip.top);
  ctx.save();
  ctx.beginPath();
  ctx.rect(left, top, Math.min(rect.right, clip.right) - left, Math.min(rect.bottom, clip.bottom) - top);
  ctx.clip();
  ctx.translate(rect.left + dx - box.x * sx, rect.top + dy - box.y * sy);
  ctx.scale(sx, sy);
  ctx.fillStyle = color;
  ctx.fill(new Path2D(d));
  ctx.restore();
}

async function paint(latex, size, color) {
  const html = katex.renderToString(`\\displaystyle ${latex}`, { output: "html", throwOnError: true, strict: false, trust: false });
  const host = document.createElement("div");
  host.setAttribute("aria-hidden", "true");
  host.dir = "ltr";
  host.style.cssText = `position:fixed;left:-20000px;top:0;display:inline-block;white-space:nowrap;line-height:1.2;font-size:${size}px;color:${color}`;
  host.innerHTML = html;
  document.body.appendChild(host);
  try {
    await loadFonts(textNodes(host));
    const parts = measure(host);
    const area = boundsOf(parts);
    if (!area) return null;
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(area.w * SCALE);
    canvas.height = Math.ceil(area.h * SCALE);
    const ctx = canvas.getContext("2d");
    ctx.scale(SCALE, SCALE);
    ctx.translate(-area.x, -area.y);
    ctx.textBaseline = "alphabetic";
    for (const g of parts.glyphs) {
      ctx.font = g.font;
      ctx.fillStyle = g.color;
      const m = ctx.measureText(g.text);
      const up = m.fontBoundingBoxAscent;
      const down = m.fontBoundingBoxDescent;
      ctx.fillText(g.text, g.rect.left, g.rect.top + (g.rect.height - up - down) / 2 + up);
    }
    for (const r of parts.rules) {
      ctx.fillStyle = r.color;
      ctx.fillRect(r.x, r.y, r.w, r.h);
    }
    for (const p of parts.paths) drawPath(ctx, p);
    return { png: canvas.toDataURL("image/png"), width: area.w, height: area.h };
  } finally {
    host.remove();
  }
}

function flattened(latex) {
  const words = repairLatex(latex)
    .replace(/\\(?:text|mathrm|mathbf|operatorname|textbf)\s*\{([^{}]*)\}/g, "$1")
    .replace(/\\(?:d|t)?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, "($1)/($2)")
    .replace(/\\sqrt\s*\{([^{}]*)\}/g, "sqrt($1)")
    .replace(/\\[A-Za-z]+/g, " ")
    .replace(/[{}\\^_]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return words ? `\\text{${words.replace(/[%&#$~]/g, " ")}}` : "";
}

export async function latexImage(latex, { size = 26, color = "#1e1e1e" } = {}) {
  const key = `${size}|${color}|${latex}`;
  if (cache.has(key)) return cache.get(key);
  let image = null;
  for (const form of [repairLatex(latex), latex, flattened(latex)]) {
    if (image || !form) continue;
    try {
      image = await paint(form, size, color);
    } catch {
      image = null;
    }
  }
  if (!image) return null;
  const w = Math.round(image.width);
  const h = Math.round(image.height);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><image href="${image.png}" width="${w}" height="${h}"/></svg>`;
  const result = { width: w, height: h, file: { id: hashOf(key), dataURL: `data:image/svg+xml;base64,${btoa(svg)}`, mimeType: "image/svg+xml", created: Date.now() } };
  cache.set(key, result);
  return result;
}
