import { convertToExcalidrawElements, exportToBlob } from "@excalidraw/excalidraw";
import { unionElements, unionOf, boundsOf } from "./layout.js";

const MAX_ITEMS = 50;
const MAX_PICTURE = 1_600_000;
const NEAR = 26;

let fonts;
export function loadBoardFonts() {
  fonts ??= exportToBlob({ elements: convertToExcalidrawElements([{ type: "text", x: 0, y: 0, text: "Soki éàç → ² ≤ π Δ λ", fontFamily: 5, fontSize: 20 }]), files: {} }).catch(() => null);
  return fonts;
}

const asDataUrl = (blob) =>
  new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(blob);
  });

async function snapshot(elements, files) {
  for (const size of [1200, 800, 500]) {
    try {
      const blob = await exportToBlob({ elements, files, appState: { exportBackground: true, viewBackgroundColor: "#ffffff", exportWithDarkMode: false }, maxWidthOrHeight: size, exportPadding: 10, mimeType: "image/png" });
      if (blob.size <= MAX_PICTURE) return await asDataUrl(blob);
    } catch {
      return null;
    }
  }
  return null;
}

function clusters(elements, NEAR = 26) {
  const groups = [];
  for (const el of elements) {
    const rect = boundsOf(el);
    const near = groups.filter((g) => rect.x < g.rect.x + g.rect.width + NEAR && rect.x + rect.width + NEAR > g.rect.x && rect.y < g.rect.y + g.rect.height + NEAR / 3 && rect.y + rect.height + NEAR / 3 > g.rect.y);
    const merged = { rect: unionOf([rect, ...near.map((g) => g.rect)]), elements: [el, ...near.flatMap((g) => g.elements)] };
    for (const g of near) groups.splice(groups.indexOf(g), 1);
    groups.push(merged);
  }
  return groups;
}

const kindOf = (el) => (el.type === "text" ? "text" : el.type === "image" ? "image" : el.type === "arrow" || el.type === "line" ? "arrow" : "shape");

export function selectionCount(api) {
  const selected = api.getAppState().selectedElementIds ?? {};
  const groups = new Set();
  for (const el of api.getSceneElements()) if (selected[el.id]) groups.add(el.groupIds?.[0] ?? el.containerId ?? el.id);
  return groups.size;
}

export async function readBoard(api) {
  const elements = api.getSceneElements();
  const selected = api.getAppState().selectedElementIds ?? {};
  const picked = elements.filter((el) => selected[el.id] || (el.containerId && selected[el.containerId]));
  const chosen = picked.length ? picked : elements.filter((el) => !el.customData?.sokiTutor);
  const refs = { items: new Map(), picture: chosen.length ? unionElements(chosen) : null };
  if (!chosen.length) return { board: { items: [] }, picture: null, refs };

  const found = [];
  const steps = new Map();
  for (const el of chosen) {
    const step = el.customData?.sokiTutor?.step;
    if (!step) continue;
    if (!steps.has(step)) steps.set(step, []);
    steps.get(step).push(el);
  }
  for (const [ref, list] of steps) found.push({ ref, kind: "tutor", text: list.map((el) => el.originalText ?? "").join(" "), rect: unionElements(list) });

  const own = chosen.filter((el) => !el.customData?.sokiTutor);
  const plain = own.filter((el) => el.type !== "freedraw").map((el) => ({ kind: kindOf(el), text: el.originalText ?? "", rect: boundsOf(el) }));
  const drawings = clusters(own.filter((el) => el.type === "freedraw")).map((g) => ({ kind: "drawing", text: "", rect: g.rect }));
  [...plain, ...drawings]
    .sort((a, b) => a.rect.y - b.rect.y || a.rect.x - b.rect.x)
    .forEach((item, i) => found.push({ ...item, ref: `b${i + 1}` }));

  const needsPicture = picked.length > 0 || own.some((el) => el.type !== "text");
  const frame = refs.picture;
  const items = found.slice(0, MAX_ITEMS).map((item) => {
    refs.items.set(item.ref, item.rect);
    const at = needsPicture ? [((item.rect.x - frame.x) / (frame.width || 1)) * 100, ((item.rect.y - frame.y) / (frame.height || 1)) * 100, (item.rect.width / (frame.width || 1)) * 100, (item.rect.height / (frame.height || 1)) * 100] : null;
    return { ref: item.ref, kind: item.kind, text: item.text.slice(0, 200), selected: picked.length > 0, at };
  });
  return { board: { items }, picture: needsPicture ? await snapshot(chosen, api.getFiles()) : null, refs };
}

// When the student asks without selecting and the board holds several drawings, we outline each one
// in a colour with a number, and the panel asks which one they mean.
export const PICK_COLORS = ["#e03131", "#2f9e44", "#1971c2", "#e8590c", "#9c36b5", "#0c8599"];

export function pickCandidates(api) {
  if (Object.keys(api.getAppState().selectedElementIds ?? {}).length) return null;
  const own = api.getSceneElements().filter((el) => !el.customData?.sokiTutor && !el.customData?.sokiPick);
  // wide gap: one handwritten line (many strokes) counts as one drawing
  const groups = clusters(own, 110).sort((a, b) => a.rect.y - b.rect.y || a.rect.x - b.rect.x);
  if (groups.length < 2) return null;
  return groups.slice(0, PICK_COLORS.length).map((g, i) => ({ n: i + 1, color: PICK_COLORS[i], ids: g.elements.map((el) => el.id), rect: g.rect }));
}

export function markPicks(api, options) {
  const skeletons = options.flatMap((o) => [
    { type: "rectangle", x: o.rect.x - 10, y: o.rect.y - 10, width: o.rect.width + 20, height: o.rect.height + 20, strokeColor: o.color, strokeWidth: 3, strokeStyle: "dashed", backgroundColor: "transparent", roundness: { type: 3 }, locked: true, customData: { sokiPick: true } },
    { type: "text", x: o.rect.x - 10, y: o.rect.y - 42, text: String(o.n), fontSize: 28, fontFamily: 5, strokeColor: o.color, locked: true, customData: { sokiPick: true } },
  ]);
  api.updateScene({ elements: [...api.getSceneElementsIncludingDeleted(), ...convertToExcalidrawElements(skeletons)] });
}

export function clearPicks(api) {
  const all = api.getSceneElementsIncludingDeleted();
  if (!all.some((el) => el.customData?.sokiPick && !el.isDeleted)) return;
  api.updateScene({ elements: all.map((el) => (el.customData?.sokiPick && !el.isDeleted ? { ...el, isDeleted: true, version: el.version + 1, versionNonce: Math.floor(Math.random() * 2 ** 31), updated: Date.now() } : el)) });
}

export function selectIds(api, ids) {
  api.updateScene({ appState: { selectedElementIds: Object.fromEntries(ids.map((id) => [id, true])) } });
}
