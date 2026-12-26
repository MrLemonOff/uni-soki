"use client";

const MAX_DEPTH = 40;
const STOP = new Set(["svg", "CANVAS", "TEXTAREA", "INPUT", "SELECT", "IFRAME", "VIDEO", "IMG"]);

const rootOf = (el) => el.closest?.("main") ?? document.body;

export function anchorOf(target, x, y) {
  let el = target?.nodeType === 1 ? target : target?.parentElement;
  if (!el) return null;
  const inner = el.closest(".katex, svg");
  if (inner && !STOP.has(el.tagName)) el = inner.tagName === "svg" ? inner : inner;
  const root = rootOf(el);
  const path = [];
  let node = el;
  while (node && node !== root && path.length < MAX_DEPTH) {
    const parent = node.parentElement;
    if (!parent) return null;
    path.unshift(Array.prototype.indexOf.call(parent.children, node));
    node = parent;
  }
  if (node !== root) return null;
  const box = el.getBoundingClientRect();
  return { r: root === document.body ? "b" : "m", p: path, x: round((x - box.left) / Math.max(1, box.width)), y: round((y - box.top) / Math.max(1, box.height)) };
}

const round = (n) => Math.round(n * 1000) / 1000;

export function elementAt(root, path) {
  let node = root === "b" ? document.body : document.querySelector("main") ?? document.body;
  let exact = true;
  for (const i of path ?? []) {
    const next = node.children[i];
    if (!next) {
      exact = false;
      break;
    }
    node = next;
  }
  return { node, exact };
}

export function pointOf(a) {
  if (!a) return null;
  const found = elementAt(a.r, a.p);
  const { exact } = found;
  let { node } = found;
  let box = node.getBoundingClientRect();
  while (!box.width && !box.height) {
    node = node.parentElement;
    if (!node) return null;
    box = node.getBoundingClientRect();
  }
  return { x: box.left + box.width * (exact ? a.x : 0.5), y: box.top + box.height * (exact ? a.y : 0.5) };
}
