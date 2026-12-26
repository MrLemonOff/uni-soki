import { applyOps, transform, validOps } from "./ot.js";

const G = (globalThis.__sokiSpaces ??= new Map());
const MAX_VIEWS = 80;
const MAX_KEYS = 600;
const MAX_VALUE = 60_000;
const MAX_TEXT = 200_000;
const LOG_KEEP = 400;

function viewOf(ch, view, make = false) {
  let space = G.get(ch);
  if (!space) {
    if (!make) return null;
    G.set(ch, (space = new Map()));
  }
  const key = String(view ?? "").slice(0, 300);
  let v = space.get(key);
  if (!v && make) {
    if (space.size >= MAX_VIEWS) space.delete(space.keys().next().value);
    space.set(key, (v = { values: new Map(), docs: new Map(), at: Date.now() }));
  }
  if (v) v.at = Date.now();
  return v ?? null;
}

export function snapshot(ch, view) {
  const v = viewOf(ch, view);
  if (!v) return { values: {}, docs: {} };
  return { values: Object.fromEntries(v.values), docs: Object.fromEntries([...v.docs].map(([k, d]) => [k, { rev: d.base + d.log.length, text: d.text }])) };
}

export function setValue(ch, view, key, value) {
  if (typeof key !== "string" || key.length > 160) return false;
  if (value !== undefined && JSON.stringify(value).length > MAX_VALUE) return false;
  const v = viewOf(ch, view, true);
  if (value === undefined || value === null) v.values.delete(key);
  else {
    if (!v.values.has(key) && v.values.size >= MAX_KEYS) return false;
    v.values.set(key, value);
  }
  return true;
}

export function openDoc(ch, view, name, text) {
  const v = viewOf(ch, view, true);
  const id = String(name).slice(0, 160);
  let doc = v.docs.get(id);
  if (!doc) {
    if (v.docs.size >= 60) return null;
    doc = { text: String(text ?? "").slice(0, MAX_TEXT), base: 0, log: [] };
    v.docs.set(id, doc);
  }
  return { rev: doc.base + doc.log.length, text: doc.text };
}

export function editDoc(ch, view, name, rev, ops) {
  const doc = viewOf(ch, view)?.docs.get(String(name));
  if (!doc || !validOps(ops)) return { error: "reset" };
  const from = Number(rev) - doc.base;
  if (!Number.isInteger(from) || from < 0 || from > doc.log.length) return { error: "reset" };
  let mine = ops;
  for (const other of doc.log.slice(from)) {
    const pair = transform(mine, other);
    if (!pair) return { error: "reset" };
    mine = pair[0];
  }
  const text = applyOps(doc.text, mine);
  if (text === null || text.length > MAX_TEXT) return { error: "reset" };
  doc.text = text;
  doc.log.push(mine);
  if (doc.log.length > LOG_KEEP) {
    const cut = doc.log.length - LOG_KEEP;
    doc.log = doc.log.slice(cut);
    doc.base += cut;
  }
  return { ops: mine, rev: doc.base + doc.log.length };
}

export function clearView(ch, view) {
  G.get(ch)?.delete(String(view));
}

export const dropSpace = (ch) => G.delete(ch);
