import { convertToExcalidrawElements } from "@excalidraw/excalidraw";
import { buildBlock, isRtl, markNote, markShape, noteLabel, path } from "./draw.js";

const GAP_COLUMN = 110;
const GAP_STEP = 30;
const MARGIN = 14;
const TALLEST = 1100;

export function boundsOf(el) {
  if (el.points?.length) {
    const xs = el.points.map((p) => p[0]);
    const ys = el.points.map((p) => p[1]);
    return { x: el.x + Math.min(...xs), y: el.y + Math.min(...ys), width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) };
  }
  return { x: el.x, y: el.y, width: el.width, height: el.height };
}

export function unionOf(rects) {
  if (!rects.length) return null;
  const x = Math.min(...rects.map((r) => r.x));
  const y = Math.min(...rects.map((r) => r.y));
  return { x, y, width: Math.max(...rects.map((r) => r.x + r.width)) - x, height: Math.max(...rects.map((r) => r.y + r.height)) - y };
}

export const unionElements = (elements) => unionOf(elements.map(boundsOf));

const overlaps = (a, b, gap = MARGIN) => a.x < b.x + b.width + gap && a.x + a.width + gap > b.x && a.y < b.y + b.height + gap && a.y + a.height + gap > b.y;

const liveRects = (elements) => elements.filter((el) => !el.isDeleted).map(boundsOf);

export function createLayout({ expl, narrow, elements, view }) {
  const column = narrow ? 380 : 540;
  const scale = narrow ? 0.92 : 1;
  let col = null;
  let rtl = false;
  let last = null;

  function start(text) {
    rtl = isRtl(text);
    const live = elements().filter((el) => !el.isDeleted);
    const mine = live.filter((el) => el.customData?.sokiTutor);
    if (mine.length) {
      const latest = mine.reduce((a, b) => (b.customData.sokiTutor.at >= a.customData.sokiTutor.at ? b : a));
      const { col: x, top, width } = latest.customData.sokiTutor;
      if (width === column) {
        const under = mine.filter((el) => el.customData.sokiTutor.col === x).map(boundsOf);
        col = { x, top, y: Math.max(...under.map((r) => r.y + r.height)) + 56 };
        return;
      }
    }
    const all = unionOf(live.map(boundsOf));
    if (!all) {
      const seen = view();
      const x = rtl ? seen.x + seen.width - column - 30 : seen.x + (narrow ? 16 : 40);
      col = { x, top: seen.y + 96 / seen.zoom, y: seen.y + 96 / seen.zoom };
      return;
    }
    const x = rtl ? all.x - GAP_COLUMN - column : all.x + all.width + GAP_COLUMN;
    col = { x, top: all.y, y: all.y };
  }

  const nextColumn = () => {
    col.x += (rtl ? -1 : 1) * (column + GAP_COLUMN);
    col.y = col.top;
  };

  function place(size) {
    const taken = liveRects(elements());
    const width = Math.max(column, size.width);
    for (let i = 0; i < 300; i += 1) {
      if (col.y > col.top && col.y + size.height > col.top + TALLEST) nextColumn();
      const area = { x: rtl ? col.x + column - width : col.x, y: col.y, width, height: size.height };
      const hit = taken.find((rect) => overlaps(area, rect));
      if (!hit) break;
      col.y = hit.y + hit.height + GAP_STEP;
    }
    const spot = { x: rtl ? col.x + column - Math.max(column, size.width) : col.x, y: col.y };
    col.y += size.height + GAP_STEP;
    return spot;
  }

  function freeNear(target, size) {
    const taken = liveRects(elements());
    const spots = [
      { x: target.x + target.width + 50, y: target.y },
      { x: target.x, y: target.y + target.height + 40 },
      { x: target.x, y: target.y - size.height - 40 },
      { x: target.x - size.width - 50, y: target.y },
    ];
    if (rtl) spots.unshift(spots.pop());
    const free = spots.find((spot) => !taken.some((rect) => overlaps({ ...spot, ...size }, rect, 8)));
    if (free) return free;
    const spot = { x: target.x + target.width + 50, y: target.y };
    for (let i = 0; i < 200; i += 1) {
      const hit = taken.find((rect) => overlaps({ ...spot, ...size }, rect, 8));
      if (!hit) break;
      spot.y = hit.y + hit.height + 16;
    }
    return spot;
  }

  const stamp = (step, skeletons) => {
    const info = { expl, step: step.id, col: col.x, top: col.top, width: column, at: Date.now() };
    return convertToExcalidrawElements(skeletons.map((s) => ({ ...s, groupIds: [`soki-${expl}-${step.id}`], customData: { sokiTutor: info } })));
  };

  const shifted = (built, dx, dy) => built.map((el) => ({ ...el, x: el.x + dx, y: el.y + dy }));

  const stepRect = (id) => unionElements(elements().filter((el) => !el.isDeleted && el.customData?.sokiTutor?.step === id));

  function mark(step, refs) {
    let target = step.target === "selection" || step.target === "picture" ? refs.picture : refs.items.get(step.target) ?? stepRect(step.target);
    target ??= refs.picture ?? (last ? unionElements(last) : null);
    if (!target) return null;
    if (step.area) {
      const [x, y, w, h] = step.area;
      target = { x: target.x + (target.width * x) / 100, y: target.y + (target.height * y) / 100, width: Math.max(20, (target.width * w) / 100), height: Math.max(20, (target.height * h) / 100) };
    }
    const shape = stamp(step, markShape(step.shape, target));
    if (!step.note) return shape;
    const note = markNote(step.note, { scale });
    const ring = unionElements(shape);
    const spot = freeNear(ring, { width: note.width, height: note.height });
    const text = { ...note.el, textAlign: isRtl(step.note) ? "right" : "left", x: isRtl(step.note) ? spot.x + note.width : spot.x, y: spot.y };
    const extra = [text];
    const from = { x: spot.x + note.width / 2, y: spot.y + note.height / 2 };
    const to = { x: ring.x + ring.width / 2, y: ring.y + ring.height / 2 };
    const start = from.x < ring.x ? [spot.x + note.width + 6, from.y] : from.x > ring.x + ring.width ? [spot.x - 6, from.y] : [from.x, from.y < to.y ? spot.y + note.height + 4 : spot.y - 4];
    const end = [Math.max(ring.x, Math.min(ring.x + ring.width, start[0])), Math.max(ring.y, Math.min(ring.y + ring.height, start[1]))];
    if (Math.hypot(end[0] - start[0], end[1] - start[1]) > 16) extra.push(path("arrow", [start, end], { strokeColor: "#e03131" }));
    return [...shape, ...stamp(step, extra)];
  }

  function arrow(step) {
    const a = stepRect(step.from);
    const b = stepRect(step.to);
    if (!a || !b) return null;
    const sameColumn = a.x < b.x + b.width && b.x < a.x + a.width;
    let points;
    let labelAt;
    if (sameColumn) {
      const out = rtl ? Math.max(a.x + a.width, b.x + b.width) + 36 : Math.min(a.x, b.x) - 36;
      const edge = (r) => (rtl ? r.x + r.width + 8 : r.x - 8);
      points = [[edge(a), a.y + a.height / 2], [out, a.y + a.height / 2], [out, b.y + b.height / 2], [edge(b), b.y + b.height / 2]];
      labelAt = [out + (rtl ? 8 : -8), (a.y + a.height / 2 + b.y + b.height / 2) / 2, rtl ? "left" : "right"];
    } else {
      const forward = b.x > a.x;
      points = [[forward ? a.x + a.width + 8 : a.x - 8, a.y + a.height / 2], [forward ? b.x - 8 : b.x + b.width + 8, b.y + b.height / 2]];
      labelAt = [(points[0][0] + points[1][0]) / 2, (points[0][1] + points[1][1]) / 2 - 14, "center"];
    }
    const skeletons = [path("arrow", points, { strokeColor: "#6741d9" })];
    if (step.label) {
      const note = noteLabel(step.label, { scale });
      skeletons.push({ ...note.el, textAlign: labelAt[2], x: labelAt[0], y: labelAt[1] - note.height / 2 });
    }
    return stamp(step, skeletons);
  }

  return {
    prepare(text) {
      if (!col) start(text);
      return { x: rtl ? col.x + column - 40 : col.x, y: col.y, width: 40, height: 320 };
    },
    async plan(step, refs) {
      if (!col) start(step.text || step.title || step.say);
      if (step.type === "mark") return { elements: mark(step, refs) ?? [], files: [] };
      if (step.type === "arrow") return { elements: arrow(step) ?? [], files: [] };
      const block = await buildBlock(step, { column, rtl, scale });
      if (!block?.elements.length) return { elements: [], files: [] };
      const built = stamp(step, block.elements);
      const size = unionElements(built);
      const spot = place(size);
      const insetX = rtl ? Math.max(column, size.width) - (size.x + size.width) : -Math.min(0, size.x);
      const dx = rtl ? spot.x + insetX : spot.x + insetX;
      const info = { col: col.x, top: col.top };
      const placed = shifted(built, dx, spot.y - size.y).map((el) => ({ ...el, customData: { sokiTutor: { ...el.customData.sokiTutor, ...info } } }));
      last = placed;
      return { elements: placed, files: block.files };
    },
    width: column,
  };
}
