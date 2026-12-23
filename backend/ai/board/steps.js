import { compile } from "../../../frontend/lib/graphMath.js";

export const MAX_STEPS = 30;

const TYPES = ["heading", "text", "formula", "list", "box", "arrow", "flow", "diagram", "graph", "mark", "question"];
const ALIASES = { title: "heading", paragraph: "text", note: "text", equation: "formula", math: "formula", bullets: "list", callout: "box", result: "box", chart: "graph", plot: "graph", function: "graph", schema: "flow", chain: "flow", cycle: "flow", figure: "diagram", drawing: "diagram", annotate: "mark", annotation: "mark", circle: "mark", quiz: "question", check: "question" };
const COLORS = ["ink", "blue", "green", "red", "orange", "violet"];
const TONES = ["key", "warning", "example", "result"];
const SHAPES = ["line", "arrow", "rect", "circle", "polyline", "polygon", "dot", "text", "arc"];
const MARKS = ["circle", "box", "underline", "cross", "check"];

const str = { type: "string" };
const num = { type: "number" };
const oneOf = (values) => ({ type: "string", enum: values });

export const BOARD_TOOL = {
  name: "write_on_board",
  description: "Draw the explanation on the student's whiteboard. Send every step of the answer, in teaching order, in one call. The app lays the steps out and draws them one by one.",
  schema: {
    type: "object",
    properties: {
      steps: {
        type: "array",
        items: {
          type: "object",
          properties: {
            type: oneOf(TYPES),
            say: { type: "string", description: "One or two short sentences shown in the chat while this step is drawn." },
            id: { type: "string", description: "Short name, only if something points to this step later." },
            color: oneOf(COLORS),
            highlight: { type: "boolean" },
            text: str,
            title: str,
            tone: oneOf(TONES),
            latex: { type: "string", description: "KaTeX maths without dollar signs." },
            label: str,
            items: { type: "array", items: str },
            ordered: { type: "boolean" },
            from: str,
            to: str,
            direction: oneOf(["column", "row", "cycle"]),
            nodes: { type: "array", items: { type: "object", properties: { id: str, label: str }, required: ["id", "label"] } },
            edges: { type: "array", items: { type: "object", properties: { from: str, to: str, label: str }, required: ["from", "to"] } },
            ratio: { type: "number", description: "Diagram height divided by width, 0.3 to 1.2." },
            shapes: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  kind: oneOf(SHAPES),
                  x: num,
                  y: num,
                  x2: num,
                  y2: num,
                  w: num,
                  h: num,
                  r: num,
                  start: num,
                  end: num,
                  points: { type: "array", items: num, description: "x1, y1, x2, y2, ... for polyline and polygon." },
                  label: str,
                  dashed: { type: "boolean" },
                  color: oneOf(COLORS),
                },
                required: ["kind"],
              },
            },
            caption: str,
            functions: { type: "array", items: { type: "object", properties: { expr: { type: "string", description: "Expression in x, for example x^2 - 3x or 5(1 - exp(-x))." }, label: str, color: oneOf(COLORS) }, required: ["expr"] } },
            xMin: num,
            xMax: num,
            yMin: num,
            yMax: num,
            xLabel: str,
            yLabel: str,
            points: { type: "array", items: { type: "object", properties: { x: num, y: num, label: str }, required: ["x", "y"] } },
            vlines: { type: "array", items: num },
            hlines: { type: "array", items: num },
            tangentAt: num,
            target: { type: "string", description: "For mark: 'selection', a board ref such as b2, or the id of an earlier step." },
            area: { type: "array", items: num, description: "For mark: x, y, width, height in percent of the target." },
            shape: oneOf(MARKS),
            note: str,
          },
          required: ["type", "say"],
        },
      },
    },
    required: ["steps"],
  },
};

const CONTROL = /[\u0000-\u0008\u000b-\u001f\u007f\u2028\u2029]/g;

function line(value, max) {
  if (typeof value !== "string" && typeof value !== "number") return "";
  return String(value).replace(CONTROL, " ").replace(/\s+/g, " ").trim().slice(0, max);
}

const COMMANDS = { times: "×", cdot: "·", to: "→", rightarrow: "→", Rightarrow: "⇒", leq: "≤", geq: "≥", neq: "≠", approx: "≈", infty: "∞", pi: "π", Delta: "Δ", lambda: "λ", omega: "ω", theta: "θ", alpha: "α", beta: "β", tau: "τ", mu: "μ", in: "∈", mathbb: "", pm: "±" };

function plain(value, max) {
  return line(value, max * 2)
    .replace(/\$+/g, "")
    .replace(/\*\*|__|`/g, "")
    .replace(/^#{1,6}\s*/, "")
    .replace(/\\([A-Za-z]+)/g, (m, name) => COMMANDS[name] ?? name)
    .trim()
    .slice(0, max);
}

const BROKEN = { "\f": "\\f", "\t": "\\t", "\b": "\\b", "\r": "\\r", "\n": "\\n" };

function latexOf(value) {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\f\t\b\r\n](?=[A-Za-z])/g, (c) => BROKEN[c])
    .replace(/\\{2,}(?=[A-Za-z])/g, "\\")
    .replace(CONTROL, " ")
    .trim()
    .replace(/^(\$\$?|\\\[|\\\()/, "")
    .replace(/(\$\$?|\\\]|\\\))$/, "")
    .trim()
    .slice(0, 600);
}

const finite = (v) => {
  const n = typeof v === "string" && v.trim() ? Number(v) : v;
  return Number.isFinite(n) ? n : null;
};
const clamp = (v, lo, hi, fallback) => {
  const n = finite(v);
  return n === null ? fallback : Math.max(lo, Math.min(hi, n));
};
const pick = (value, list, fallback) => (list.includes(value) ? value : fallback);
const list = (value) => (Array.isArray(value) ? value : []);
const ref = (value) => line(value, 40);

function drawable(expr) {
  const source = line(expr, 120).replace(/^\s*(y|[a-z]\(x\))\s*=/i, "").replace(/\*\*/g, "^").trim();
  if (!source) return null;
  try {
    const { free, usesY, fn } = compile(source);
    if (free.length || usesY) return null;
    fn(1, 0, 0, {}, {});
    return source;
  } catch {
    return null;
  }
}

function shapeOf(raw) {
  if (!raw || typeof raw !== "object") return null;
  const kind = pick(String(raw.kind ?? raw.type ?? ""), SHAPES, null);
  if (!kind) return null;
  const at = (v) => clamp(v, -5, 105, null);
  const out = { kind, label: plain(raw.label ?? raw.text, 40), color: pick(raw.color, COLORS, "ink"), dashed: raw.dashed === true };
  if (kind === "polyline" || kind === "polygon") {
    const flat = list(raw.points).flat().map(at).slice(0, 120);
    if (flat.length < 4 || flat.some((v) => v === null)) return null;
    out.points = flat.slice(0, flat.length - (flat.length % 2));
    return out;
  }
  out.x = at(raw.x ?? raw.x1);
  out.y = at(raw.y ?? raw.y1);
  if (out.x === null || out.y === null) return null;
  if (kind === "line" || kind === "arrow") {
    out.x2 = at(raw.x2);
    out.y2 = at(raw.y2);
    if (out.x2 === null || out.y2 === null) return null;
  } else if (kind === "rect") {
    out.w = clamp(raw.w ?? raw.width, 1, 110, 20);
    out.h = clamp(raw.h ?? raw.height, 1, 110, 12);
  } else if (kind === "circle" || kind === "arc") {
    out.r = clamp(raw.r ?? raw.radius, 0.5, 60, 8);
    if (kind === "arc") {
      out.start = clamp(raw.start, -360, 360, 0);
      out.end = clamp(raw.end, -360, 360, 90);
    }
  } else if (kind === "text" && !out.label) return null;
  return out;
}

const BUILD = {
  heading: (raw) => {
    const text = plain(raw.text ?? raw.title, 70);
    return text && { text };
  },
  text: (raw) => {
    const text = plain(raw.text ?? raw.title ?? raw.content, 220);
    return text && { text };
  },
  question: (raw) => {
    const text = plain(raw.text ?? raw.title ?? raw.question, 220);
    return text && { text };
  },
  formula: (raw) => {
    const latex = latexOf(raw.latex ?? raw.formula ?? raw.text);
    return latex && { latex, label: plain(raw.label ?? raw.title, 60) };
  },
  list: (raw) => {
    const source = typeof raw.items === "string" ? raw.items.split("\n") : list(raw.items);
    const items = source.map((item) => plain(typeof item === "object" ? item?.text : item, 120)).filter(Boolean).slice(0, 8);
    return items.length && { items, ordered: raw.ordered === true, title: plain(raw.title, 60) };
  },
  box: (raw) => {
    const out = { title: plain(raw.title ?? raw.label, 60), text: plain(raw.text, 220), latex: latexOf(raw.latex), tone: pick(raw.tone, TONES, "key") };
    return (out.title || out.text || out.latex) && out;
  },
  arrow: (raw) => {
    const from = ref(raw.from);
    const to = ref(raw.to);
    return from && to && from !== to && { from, to, label: plain(raw.label, 40) };
  },
  flow: (raw) => {
    const nodes = list(raw.nodes)
      .map((node, i) => ({ id: ref(node?.id) || `n${i + 1}`, label: plain(node?.label ?? node?.text ?? node, 60) }))
      .filter((node) => node.label)
      .slice(0, 9);
    if (nodes.length < 2) return null;
    const known = new Set(nodes.map((node) => node.id));
    const edges = list(raw.edges)
      .map((edge) => ({ from: ref(edge?.from), to: ref(edge?.to), label: plain(edge?.label, 30) }))
      .filter((edge) => edge.from !== edge.to && known.has(edge.from) && known.has(edge.to))
      .slice(0, 12);
    return { nodes, edges, direction: pick(raw.direction, ["column", "row", "cycle"], raw.type === "cycle" ? "cycle" : "column"), title: plain(raw.title, 60) };
  },
  diagram: (raw) => {
    const shapes = list(raw.shapes).map(shapeOf).filter(Boolean).slice(0, 60);
    return shapes.length && { shapes, ratio: clamp(raw.ratio, 0.3, 1.2, 0.6), title: plain(raw.title, 60), caption: plain(raw.caption, 90) };
  },
  graph: (raw) => {
    const given = list(raw.functions).length ? raw.functions : raw.expr ? [{ expr: raw.expr }] : [];
    const functions = list(given)
      .map((f) => ({ expr: drawable(typeof f === "string" ? f : f?.expr), label: plain(f?.label, 30), color: pick(f?.color, COLORS, null) }))
      .filter((f) => f.expr)
      .slice(0, 4);
    const points = list(raw.points)
      .map((p) => ({ x: finite(p?.x), y: finite(p?.y), label: plain(p?.label, 24) }))
      .filter((p) => p.x !== null && p.y !== null)
      .slice(0, 10);
    if (!functions.length && points.length < 2) return null;
    let xMin = clamp(raw.xMin, -1e6, 1e6, -5);
    let xMax = clamp(raw.xMax, -1e6, 1e6, 5);
    if (!(xMax > xMin)) [xMin, xMax] = [-5, 5];
    let yMin = finite(raw.yMin);
    let yMax = finite(raw.yMax);
    if (yMin === null || yMax === null || !(yMax > yMin)) yMin = yMax = null;
    const numbers = (value) => list(value).map(finite).filter((v) => v !== null).slice(0, 6);
    return { functions, points, xMin, xMax, yMin, yMax, vlines: numbers(raw.vlines), hlines: numbers(raw.hlines), tangentAt: finite(raw.tangentAt), xLabel: plain(raw.xLabel, 16), yLabel: plain(raw.yLabel, 16), title: plain(raw.title, 60) };
  },
  mark: (raw) => {
    const area = list(raw.area).map(finite);
    return {
      target: ref(raw.target) || "selection",
      area: area.length === 4 && area.every((v) => v !== null) ? [clamp(area[0], 0, 100, 0), clamp(area[1], 0, 100, 0), clamp(area[2], 1, 100, 100), clamp(area[3], 1, 100, 100)] : null,
      shape: pick(raw.shape, MARKS, "circle"),
      note: plain(raw.note ?? raw.text, 120),
    };
  },
};

export function createNormalizer(turn) {
  const names = new Map();
  let count = 0;
  const resolve = (value) => names.get(value) ?? value;

  return (raw) => {
    if (count >= MAX_STEPS || !raw || typeof raw !== "object") return null;
    const given = String(raw.type ?? "").toLowerCase();
    let type = TYPES.includes(given) ? given : ALIASES[given];
    if (!type) type = raw.latex ? "formula" : raw.text ? "text" : null;
    if (!type) return null;
    const source = given === "result" ? { ...raw, tone: "result" } : raw;
    const body = BUILD[type](source);
    if (!body) return null;
    if (type === "arrow") {
      body.from = resolve(body.from);
      body.to = resolve(body.to);
    }
    if (type === "mark") body.target = resolve(body.target);
    count += 1;
    const id = `t${turn}.${count}`;
    const name = ref(raw.id);
    if (name) names.set(name, id);
    const say = plain(raw.say, 700) || body.text || body.title || body.note || body.label || "";
    return { id, type, say, color: pick(raw.color, COLORS, "ink"), highlight: raw.highlight === true, ...body };
  };
}

function parseLoose(text) {
  const attempts = [text, text.replace(/[\u0000-\u001f]/g, " "), text.replace(/[\u0000-\u001f]/g, " ").replace(/\\(?![\\"/bfnrtu])/g, "\\\\").replace(/,\s*([}\]])/g, "$1")];
  for (const candidate of attempts) {
    try {
      return JSON.parse(candidate);
    } catch {}
  }
  return null;
}

export function createExtractor() {
  const calls = new Map();

  const open = (id) => {
    if (!calls.has(id)) calls.set(id, { buffer: "", pos: 0, stack: [], inString: false, escaped: false, start: -1, depth: 0, found: 0 });
    return calls.get(id);
  };

  return {
    push(id, chunk) {
      const c = open(id);
      if (c.buffer.length > 200_000) return [];
      c.buffer += chunk;
      const out = [];
      for (; c.pos < c.buffer.length; c.pos += 1) {
        const ch = c.buffer[c.pos];
        if (c.inString) {
          if (c.escaped) c.escaped = false;
          else if (ch === "\\") c.escaped = true;
          else if (ch === '"') c.inString = false;
        } else if (ch === '"') c.inString = true;
        else if (ch === "{" || ch === "[") {
          if (ch === "{" && c.start === -1 && c.stack[c.stack.length - 1] === "[") {
            c.start = c.pos;
            c.depth = c.stack.length;
          }
          c.stack.push(ch);
        } else if (ch === "}" || ch === "]") {
          c.stack.pop();
          if (ch === "}" && c.start !== -1 && c.stack.length === c.depth) {
            const value = parseLoose(c.buffer.slice(c.start, c.pos + 1));
            if (value) out.push(value);
            c.found += 1;
            c.start = -1;
          }
        }
      }
      return out;
    },
    end(id) {
      const c = calls.get(id);
      calls.delete(id);
      if (!c || c.found) return [];
      const value = parseLoose(c.buffer);
      if (!value) return [];
      const steps = typeof value.steps === "string" ? parseLoose(value.steps) : value.steps;
      if (Array.isArray(steps)) return steps;
      return value.type ? [value] : [];
    },
  };
}
