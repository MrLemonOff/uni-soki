import { compile } from "../../../lib/graphMath.js";
import { latexImage } from "./latex.js";

export const COLORS = { ink: "#1e1e1e", blue: "#1971c2", green: "#2f9e44", red: "#e03131", orange: "#e8590c", violet: "#6741d9", gray: "#6b7280" };
const TONES = {
  key: { stroke: "#1971c2", fill: "#d0ebff" },
  warning: { stroke: "#e03131", fill: "#ffe3e3" },
  example: { stroke: "#2f9e44", fill: "#ebfbee" },
  result: { stroke: "#e8590c", fill: "#fff3bf" },
  question: { stroke: "#6741d9", fill: "#f3f0ff" },
};
const HAND = 5;
const SANS = 2;
const FAMILY = { [HAND]: "Excalifont, Xiaolai, sans-serif", [SANS]: "Helvetica, Arial, sans-serif" };
const HEIGHT = { [HAND]: 1.25, [SANS]: 1.15 };

export const isRtl = (text) => /[֐-ࣿיִ-﷿ﹰ-ﻼ]/.test(String(text ?? ""));
const familyOf = (text) => (isRtl(text) ? SANS : HAND);

let pen;
function widthOf(text, size) {
  pen ??= document.createElement("canvas").getContext("2d");
  pen.font = `${size}px ${FAMILY[familyOf(text)]}`;
  return pen.measureText(text).width;
}

export function wrap(text, max, size) {
  const lines = [];
  for (const paragraph of String(text).split("\n")) {
    let line = "";
    for (const word of paragraph.split(" ")) {
      const next = line ? `${line} ${word}` : word;
      if (widthOf(next, size) <= max) {
        line = next;
        continue;
      }
      if (line) lines.push(line);
      line = word;
      while (widthOf(line, size) > max && line.length > 4) {
        let cut = line.length - 1;
        while (cut > 3 && widthOf(line.slice(0, cut), size) > max) cut -= 1;
        lines.push(line.slice(0, cut));
        line = line.slice(cut);
      }
    }
    lines.push(line);
  }
  return lines;
}

function words(text, { x = 0, y = 0, size = 20, max = 520, color = COLORS.ink, align = "left" } = {}) {
  const lines = wrap(text, max, size);
  const family = familyOf(text);
  const width = Math.max(...lines.map((line) => widthOf(line, size)), 1);
  const height = lines.length * size * HEIGHT[family];
  const anchor = align === "center" ? x + width / 2 : align === "right" ? x + width : x;
  return { width, height, el: { type: "text", x: anchor, y, text: lines.join("\n"), fontSize: size, fontFamily: family, textAlign: align, strokeColor: color } };
}

function label(text, cx, cy, { size = 16, color = COLORS.ink, max = 180 } = {}) {
  const block = words(text, { size, color, max, align: "center" });
  return { ...block.el, x: cx, y: cy - block.height / 2 };
}

const span = (points) => {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  return { width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) };
};

export function path(type, points, extra = {}) {
  const [x, y] = points[0];
  const local = points.map((p) => [p[0] - x, p[1] - y]);
  return { type, x, y, points: local, ...span(local), strokeColor: COLORS.ink, strokeWidth: 2, ...(type === "arrow" ? { endArrowhead: "arrow", startArrowhead: null } : {}), ...extra };
}

export const box = (x, y, width, height, extra = {}) => ({ type: "rectangle", x, y, width, height, strokeColor: COLORS.ink, backgroundColor: "transparent", fillStyle: "solid", strokeWidth: 2, roundness: { type: 3 }, ...extra });

const oval = (cx, cy, rx, ry, extra = {}) => ({ type: "ellipse", x: cx - rx, y: cy - ry, width: rx * 2, height: ry * 2, strokeColor: COLORS.ink, strokeWidth: 2, ...extra });

const picture = (image, x, y, scale = 1) => ({ type: "image", x, y, width: image.width * scale, height: image.height * scale, fileId: image.file.id, status: "saved" });

async function maths(latex, max, size, color) {
  const image = await latexImage(latex, { size, color });
  if (!image) return null;
  const scale = Math.min(1, max / image.width);
  return { image, scale, width: image.width * scale, height: image.height * scale };
}

function border(rect, toward) {
  const cx = rect.x + rect.width / 2;
  const cy = rect.y + rect.height / 2;
  const dx = toward.x - cx;
  const dy = toward.y - cy;
  if (!dx && !dy) return [cx, cy];
  const k = Math.min(dx ? (rect.width / 2 + 6) / Math.abs(dx) : Infinity, dy ? (rect.height / 2 + 6) / Math.abs(dy) : Infinity);
  return [cx + dx * k, cy + dy * k];
}

const center = (rect) => ({ x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 });

async function card(step, ctx, tone) {
  const { column, rtl, scale } = ctx;
  const align = rtl ? "right" : "left";
  const inner = column - 36;
  const parts = [];
  if (step.title) parts.push({ kind: "text", block: words(step.title, { size: 20 * scale, max: inner, color: tone.stroke }) });
  if (step.text) parts.push({ kind: "text", block: words(step.text, { size: 19 * scale, max: inner }) });
  if (step.latex) {
    const m = await maths(step.latex, inner, 24 * scale, COLORS.ink);
    if (m) parts.push({ kind: "math", block: m });
    else parts.push({ kind: "text", block: words(step.latex, { size: 18 * scale, max: inner }) });
  }
  const width = Math.min(column, Math.max(...parts.map((p) => p.block.width), 120) + 36);
  const left = rtl ? column - width : 0;
  const elements = [];
  const files = [];
  let y = 14;
  for (const part of parts) {
    const { block } = part;
    if (part.kind === "math") {
      elements.push(picture(block.image, left + (width - block.width) / 2, y, block.scale));
      files.push(block.image.file);
    } else elements.push({ ...block.el, textAlign: align, x: rtl ? left + width - 18 : left + 18, y });
    y += block.height + 8;
  }
  return { elements: [box(left, 0, width, y + 6, { strokeColor: tone.stroke, backgroundColor: tone.fill }), ...elements], files };
}

const BUILD = {
  async heading(step, { column, rtl, scale }) {
    const color = step.color === "ink" ? COLORS.blue : COLORS[step.color];
    const block = words(step.text, { size: 30 * scale, max: column, color, align: rtl ? "right" : "left", x: 0 });
    const x = rtl ? column : 0;
    const line = rtl ? [[column - block.width, block.height + 4], [column, block.height + 4]] : [[0, block.height + 4], [block.width, block.height + 4]];
    return { elements: [{ ...block.el, x }, path("line", line, { strokeColor: color })] };
  },

  async text(step, { column, rtl, scale }) {
    const block = words(step.text, { size: 21 * scale, max: column - 12, color: COLORS[step.color] });
    const element = { ...block.el, textAlign: rtl ? "right" : "left", x: rtl ? column : 0 };
    if (!step.highlight) return { elements: [element] };
    const left = rtl ? column - block.width - 8 : -8;
    return { elements: [box(left, -6, block.width + 16, block.height + 12, { strokeColor: "transparent", backgroundColor: "#ffec99" }), element] };
  },

  async list(step, { column, rtl, scale }) {
    const align = rtl ? "right" : "left";
    const x = rtl ? column : 0;
    const elements = [];
    let y = 0;
    if (step.title) {
      const title = words(step.title, { size: 21 * scale, max: column, color: COLORS.blue });
      elements.push({ ...title.el, textAlign: align, x, y });
      y += title.height + 8;
    }
    step.items.forEach((item, i) => {
      const block = words(`${step.ordered ? `${i + 1}.` : "•"} ${item}`, { size: 20 * scale, max: column - 20, color: COLORS[step.color] });
      elements.push({ ...block.el, textAlign: align, x, y });
      y += block.height + 8;
    });
    return { elements };
  },

  async formula(step, { column, rtl, scale }) {
    const elements = [];
    const files = [];
    let y = 0;
    if (step.label) {
      const caption = words(step.label, { size: 17 * scale, max: column, color: COLORS.gray });
      elements.push({ ...caption.el, textAlign: rtl ? "right" : "left", x: rtl ? column : 0 });
      y += caption.height + 6;
    }
    const color = COLORS[step.color];
    const m = await maths(step.latex, column - 40, 26 * scale, color);
    if (!m) {
      const fallback = words(step.latex, { size: 20 * scale, max: column, color });
      elements.push({ ...fallback.el, textAlign: rtl ? "right" : "left", x: rtl ? column : 0, y });
      return { elements };
    }
    const x = rtl ? column - m.width - 20 : 20;
    if (step.highlight) {
      elements.push(box(x - 14, y, m.width + 28, m.height + 16, { strokeColor: COLORS.orange, backgroundColor: "#fff3bf" }));
      y += 8;
    }
    elements.push(picture(m.image, x, y, m.scale));
    files.push(m.image.file);
    return { elements, files };
  },

  async box(step, ctx) {
    return card(step, ctx, TONES[step.tone]);
  },

  async question(step, ctx) {
    return card({ text: step.text }, ctx, TONES.question);
  },

  async flow(step, { column, rtl, scale }) {
    const size = 18 * scale;
    const nodes = step.nodes.map((node) => {
      const block = words(node.label, { size, max: Math.min(260, column - 60), align: "center" });
      return { id: node.id, block, width: Math.max(96, block.width + 30), height: block.height + 22 };
    });
    const count = nodes.length;
    const edges = step.edges.length ? step.edges : nodes.slice(1).map((node, i) => ({ from: nodes[i].id, to: node.id, label: "" }));
    if (step.direction === "cycle" && !step.edges.length) edges.push({ from: nodes[count - 1].id, to: nodes[0].id, label: "" });
    const rowWidth = nodes.reduce((sum, n) => sum + n.width, 0) + 70 * (count - 1);
    const shape = step.direction === "row" && rowWidth > column * 1.2 ? "column" : step.direction;

    if (shape === "row") {
      let x = 0;
      for (const n of rtl ? [...nodes].reverse() : nodes) {
        n.x = x;
        n.y = -n.height / 2;
        x += n.width + 70;
      }
    } else if (shape === "cycle") {
      const widest = Math.max(...nodes.map((n) => n.width));
      const radius = Math.max(110, (count * (widest + 30)) / (2 * Math.PI));
      nodes.forEach((n, i) => {
        const angle = -Math.PI / 2 + ((rtl ? -i : i) * 2 * Math.PI) / count;
        n.x = radius * Math.cos(angle) - n.width / 2;
        n.y = radius * 0.8 * Math.sin(angle) - n.height / 2;
      });
    } else {
      let y = 0;
      for (const n of nodes) {
        n.x = column / 2 - n.width / 2;
        n.y = y;
        y += n.height + 48;
      }
    }

    const elements = [];
    for (const n of nodes) elements.push(box(n.x, n.y, n.width, n.height, { backgroundColor: "#f1f3f5" }), { ...n.block.el, x: n.x + n.width / 2, y: n.y + 11 });

    const byId = new Map(nodes.map((n, i) => [n.id, { ...n, index: i }]));
    for (const edge of edges) {
      const a = byId.get(edge.from);
      const b = byId.get(edge.to);
      if (!a || !b) continue;
      const skip = shape !== "cycle" && Math.abs(a.index - b.index) > 1;
      let points;
      let at;
      if (skip && shape === "column") {
        const out = Math.min(a.x, b.x) - 40;
        points = [[a.x - 4, a.y + a.height / 2], [out, a.y + a.height / 2], [out, b.y + b.height / 2], [b.x - 4, b.y + b.height / 2]];
        at = [out - 8, (a.y + b.y) / 2 + a.height / 2, "right"];
      } else if (skip) {
        const out = Math.max(a.height, b.height) / 2 + 30;
        points = [[a.x + a.width / 2, a.height / 2 + 4], [a.x + a.width / 2, out], [b.x + b.width / 2, out], [b.x + b.width / 2, b.height / 2 + 4]];
        at = [(a.x + b.x + a.width / 2 + b.width / 2) / 2, out + 14, "center"];
      } else {
        points = [border(a, center(b)), border(b, center(a))];
        const mx = (points[0][0] + points[1][0]) / 2;
        const my = (points[0][1] + points[1][1]) / 2;
        at = shape === "column" ? [mx + 12, my, "left"] : [mx, my - 16, "center"];
      }
      elements.push(path("arrow", points));
      if (edge.label) {
        const block = words(edge.label, { size: 15 * scale, max: shape === "row" ? 90 : 150, color: COLORS.violet, align: at[2] });
        elements.push({ ...block.el, x: at[0], y: at[1] - block.height / 2 });
      }
    }
    if (step.title) {
      const top = Math.min(...nodes.map((n) => n.y));
      const block = words(step.title, { size: 19 * scale, max: column, color: COLORS.gray });
      elements.push({ ...block.el, textAlign: rtl ? "right" : "left", x: rtl ? column : 0, y: top - block.height - 14 });
    }
    return { elements };
  },

  async diagram(step, { column, rtl, scale }) {
    const width = Math.min(column, 460);
    const height = width * step.ratio;
    const left = rtl ? column - width : 0;
    const X = (v) => left + (v / 100) * width;
    const Y = (v) => (v / 100) * height;
    const elements = [];
    const size = 16 * scale;
    for (const s of step.shapes) {
      const color = COLORS[s.color];
      const stroke = { strokeColor: color, strokeStyle: s.dashed ? "dashed" : "solid", roughness: 1 };
      const name = (cx, cy) => s.label && elements.push(label(s.label, cx, cy, { size, color }));
      if (s.kind === "line" || s.kind === "arrow") {
        const a = [X(s.x), Y(s.y)];
        const b = [X(s.x2), Y(s.y2)];
        elements.push(path(s.kind, [a, b], stroke));
        const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        let nx = -(b[1] - a[1]) / length;
        let ny = (b[0] - a[0]) / length;
        if (ny > 0 || (!ny && nx < 0)) {
          nx = -nx;
          ny = -ny;
        }
        const push = 13 + Math.abs(nx) * (s.label ? widthOf(s.label, size) / 2 : 0);
        name((a[0] + b[0]) / 2 + nx * push, (a[1] + b[1]) / 2 + ny * push);
      } else if (s.kind === "rect") {
        elements.push(box(X(s.x), Y(s.y), (s.w / 100) * width, (s.h / 100) * height, { ...stroke, roundness: null }));
        name(X(s.x + s.w / 2), Y(s.y + s.h / 2));
      } else if (s.kind === "circle") {
        const r = (s.r / 100) * width;
        elements.push(oval(X(s.x), Y(s.y), r, r, stroke));
        name(X(s.x), Y(s.y));
      } else if (s.kind === "arc") {
        const r = (s.r / 100) * width;
        const points = Array.from({ length: 21 }, (_, i) => {
          const angle = ((s.start + ((s.end - s.start) * i) / 20) * Math.PI) / 180;
          return [X(s.x) + r * Math.cos(angle), Y(s.y) - r * Math.sin(angle)];
        });
        elements.push(path("line", points, { ...stroke, roughness: 0 }));
        const mid = (((s.start + s.end) / 2) * Math.PI) / 180;
        name(X(s.x) + (r + 14) * Math.cos(mid), Y(s.y) - (r + 14) * Math.sin(mid));
      } else if (s.kind === "polyline" || s.kind === "polygon") {
        const points = [];
        for (let i = 0; i < s.points.length; i += 2) points.push([X(s.points[i]), Y(s.points[i + 1])]);
        if (s.kind === "polygon") points.push(points[0]);
        elements.push(path("line", points, stroke));
        const mx = points.reduce((n, p) => n + p[0], 0) / points.length;
        const my = points.reduce((n, p) => n + p[1], 0) / points.length;
        name(mx, s.kind === "polygon" ? my : Math.min(...points.map((p) => p[1])) - 12);
      } else if (s.kind === "dot") {
        elements.push(oval(X(s.x), Y(s.y), 5, 5, { strokeColor: color, backgroundColor: color, fillStyle: "solid" }));
        name(X(s.x) + 10 + (s.label ? widthOf(s.label, size) / 2 : 0), Y(s.y) - 10);
      } else name(X(s.x), Y(s.y));
    }
    if (step.title) {
      const block = words(step.title, { size: 19 * scale, max: column, color: COLORS.gray });
      elements.push({ ...block.el, textAlign: rtl ? "right" : "left", x: rtl ? column : 0, y: -block.height - 14 });
    }
    if (step.caption) elements.push(label(step.caption, left + width / 2, height + 26, { size: 15 * scale, color: COLORS.gray, max: width }));
    return { elements };
  },

  async graph(step, { column, rtl, scale }) {
    const width = Math.min(column, 440);
    const height = width * 0.7;
    const left = rtl ? column - width : 0;
    const { xMin, xMax } = step;
    const curves = step.functions.map((f) => {
      const { fn } = compile(f.expr);
      return { ...f, at: (x) => fn(x, 0, 0, {}, {}) };
    });
    const samples = 200;
    const xs = Array.from({ length: samples + 1 }, (_, i) => xMin + ((xMax - xMin) * i) / samples);
    let { yMin, yMax } = step;
    if (yMin === null) {
      const values = curves.flatMap((c) => xs.map(c.at)).concat(step.points.map((p) => p.y), step.hlines).filter(Number.isFinite).sort((a, b) => a - b);
      yMin = Math.min(0, values[Math.floor(values.length * 0.04)] ?? -5);
      yMax = Math.max(0, values[Math.floor(values.length * 0.96)] ?? 5);
      const room = (yMax - yMin || 2) * 0.12;
      yMin -= room;
      yMax += room;
    }
    const X = (v) => left + ((v - xMin) / (xMax - xMin)) * width;
    const Y = (v) => height - ((v - yMin) / (yMax - yMin)) * height;
    const size = 13 * scale;
    const elements = [];
    const axisY = Y(Math.min(yMax, Math.max(yMin, 0)));
    const axisX = X(Math.min(xMax, Math.max(xMin, 0)));
    elements.push(path("arrow", [[left - 8, axisY], [left + width + 18, axisY]], { roughness: 0 }), path("arrow", [[axisX, height + 8], [axisX, -18]], { roughness: 0 }));
    elements.push(label(step.xLabel || "x", left + width + 20 + widthOf(step.xLabel || "x", size) / 2, axisY - 8, { size: 15 * scale }), label(step.yLabel || "y", axisX + 14 + widthOf(step.yLabel || "y", size) / 2, -16, { size: 15 * scale }));
    const ticks = (lo, hi) => {
      const raw = (hi - lo) / 6;
      const power = 10 ** Math.floor(Math.log10(raw));
      const unit = [1, 2, 5, 10].map((m) => m * power).find((m) => m >= raw);
      const out = [];
      for (let v = Math.ceil(lo / unit) * unit; v <= hi + unit / 1000; v += unit) out.push(Math.round(v / unit) * unit);
      return out;
    };
    const show = (v) => String(Math.round(v * 1000) / 1000);
    for (const v of ticks(xMin, xMax)) {
      if (Math.abs(v) < 1e-9) continue;
      elements.push(path("line", [[X(v), axisY - 4], [X(v), axisY + 4]], { strokeWidth: 1, roughness: 0 }), label(show(v), X(v), axisY + 14, { size, color: COLORS.gray }));
    }
    for (const v of ticks(yMin, yMax)) {
      if (Math.abs(v) < 1e-9) continue;
      elements.push(path("line", [[axisX - 4, Y(v)], [axisX + 4, Y(v)]], { strokeWidth: 1, roughness: 0 }), label(show(v), axisX - 8 - widthOf(show(v), size) / 2, Y(v), { size, color: COLORS.gray }));
    }
    const dashed = { strokeColor: COLORS.gray, strokeStyle: "dashed", strokeWidth: 1, roughness: 0 };
    for (const v of step.vlines) if (v >= xMin && v <= xMax) elements.push(path("line", [[X(v), 0], [X(v), height]], dashed));
    for (const v of step.hlines) if (v >= yMin && v <= yMax) elements.push(path("line", [[left, Y(v)], [left + width, Y(v)]], dashed));

    const trace = (fn, extra) => {
      let run = [];
      let last = null;
      const flush = () => {
        if (run.length > 1) elements.push(path("line", run, extra));
        if (run.length) last = run[run.length - 1];
        run = [];
      };
      let previous = null;
      for (const x of xs) {
        const y = fn(x);
        const jump = previous !== null && Math.abs(y - previous) > (yMax - yMin) * 0.6;
        previous = Number.isFinite(y) ? y : null;
        if (!Number.isFinite(y) || y < yMin || y > yMax || jump) {
          flush();
          if (!jump) continue;
          if (y < yMin || y > yMax) continue;
        }
        run.push([X(x), Y(y)]);
      }
      flush();
      return last;
    };

    const palette = ["blue", "red", "green", "violet"];
    curves.forEach((curve, i) => {
      const color = COLORS[curve.color ?? palette[i % palette.length]];
      const end = trace(curve.at, { strokeColor: color, roughness: 0 });
      if (end && curve.label) elements.push(label(curve.label, Math.min(left + width + 4, end[0] + 14), Math.max(0, end[1] - 14), { size: 15 * scale, color }));
    });
    const t = step.tangentAt;
    if (t !== null && curves[0]) {
      const f = curves[0].at;
      const h = (xMax - xMin) / 10000;
      const slope = (f(t + h) - f(t - h)) / (2 * h);
      const y0 = f(t);
      if (Number.isFinite(slope) && Number.isFinite(y0)) {
        trace((x) => y0 + slope * (x - t), { strokeColor: COLORS.orange, strokeStyle: "dashed", roughness: 0 });
        if (y0 >= yMin && y0 <= yMax) elements.push(oval(X(t), Y(y0), 4, 4, { strokeColor: COLORS.orange, backgroundColor: COLORS.orange, fillStyle: "solid" }));
      }
    }
    for (const p of step.points) {
      if (p.x < xMin || p.x > xMax || p.y < yMin || p.y > yMax) continue;
      elements.push(oval(X(p.x), Y(p.y), 4, 4, { strokeColor: COLORS.red, backgroundColor: COLORS.red, fillStyle: "solid" }));
      if (p.label) elements.push(label(p.label, X(p.x) + 12 + widthOf(p.label, size) / 2, Y(p.y) - 12, { size }));
    }
    if (step.title) {
      const block = words(step.title, { size: 19 * scale, max: column, color: COLORS.gray });
      elements.push({ ...block.el, textAlign: rtl ? "right" : "left", x: rtl ? column : 0, y: -block.height - 30 });
    }
    return { elements };
  },
};

export async function buildBlock(step, ctx) {
  const builder = BUILD[step.type];
  if (!builder) return null;
  const block = await builder(step, ctx);
  return { elements: block.elements.filter(Boolean), files: block.files ?? [] };
}

export function markShape(shape, rect) {
  const color = shape === "check" ? COLORS.green : COLORS.red;
  const style = { strokeColor: color, strokeWidth: 3 };
  if (shape === "box") return [box(rect.x - 8, rect.y - 8, rect.width + 16, rect.height + 16, style)];
  if (shape === "underline") return [path("line", [[rect.x, rect.y + rect.height + 6], [rect.x + rect.width, rect.y + rect.height + 6]], style)];
  if (shape === "cross") {
    const side = Math.min(rect.width, rect.height, 80);
    const c = center(rect);
    return [path("line", [[c.x - side / 2, c.y - side / 2], [c.x + side / 2, c.y + side / 2]], style), path("line", [[c.x - side / 2, c.y + side / 2], [c.x + side / 2, c.y - side / 2]], style)];
  }
  if (shape === "check") {
    const x = rect.x + rect.width + 8;
    const y = rect.y + Math.min(rect.height / 2, 30);
    return [path("line", [[x, y], [x + 10, y + 12], [x + 30, y - 16]], style)];
  }
  return [oval(rect.x + rect.width / 2, rect.y + rect.height / 2, rect.width * 0.6 + 10, rect.height * 0.68 + 10, style)];
}

export const markNote = (text, ctx) => words(text, { size: 18 * ctx.scale, max: 220, color: COLORS.red });

export const noteLabel = (text, ctx) => words(text, { size: 15 * ctx.scale, max: 140, color: COLORS.violet });
