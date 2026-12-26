const push = (ops, op) => {
  if (!op) return ops;
  const last = ops[ops.length - 1];
  if (typeof op === "string" && typeof last === "string") ops[ops.length - 1] = last + op;
  else if (typeof op === "number" && typeof last === "number" && Math.sign(op) === Math.sign(last)) ops[ops.length - 1] = last + op;
  else if (typeof op === "string" && typeof last === "number" && last < 0) {
    const before = ops[ops.length - 2];
    if (typeof before === "string") ops[ops.length - 2] = before + op;
    else ops.splice(ops.length - 1, 0, op);
  } else ops.push(op);
  return ops;
};

const isRetain = (o) => typeof o === "number" && o > 0;
const isDelete = (o) => typeof o === "number" && o < 0;
const isInsert = (o) => typeof o === "string";

export const baseLength = (ops) => ops.reduce((n, o) => n + (typeof o === "number" ? Math.abs(o) : 0), 0);

export const validOps = (ops) => Array.isArray(ops) && ops.length < 5000 && ops.every((o) => (typeof o === "string" ? o.length > 0 && o.length <= 200_000 : Number.isInteger(o) && o !== 0));

export function diffOps(before, after) {
  if (before === after) return null;
  const max = Math.min(before.length, after.length);
  let a = 0;
  while (a < max && before[a] === after[a]) a += 1;
  let b = 0;
  while (b < max - a && before[before.length - 1 - b] === after[after.length - 1 - b]) b += 1;
  const ops = [];
  push(ops, a);
  push(ops, after.slice(a, after.length - b));
  push(ops, -(before.length - a - b));
  push(ops, b);
  return ops;
}

export function applyOps(text, ops) {
  if (baseLength(ops) !== text.length) return null;
  let i = 0;
  let out = "";
  for (const o of ops) {
    if (isRetain(o)) {
      out += text.slice(i, i + o);
      i += o;
    } else if (isInsert(o)) out += o;
    else i -= o;
  }
  return out;
}

export function compose(first, second) {
  const out = [];
  const a = [...first];
  const b = [...second];
  let x = a.shift();
  let y = b.shift();
  while (x !== undefined || y !== undefined) {
    if (isDelete(x)) {
      push(out, x);
      x = a.shift();
      continue;
    }
    if (isInsert(y)) {
      push(out, y);
      y = b.shift();
      continue;
    }
    if (x === undefined || y === undefined) return null;
    const lx = isInsert(x) ? x.length : x;
    const ly = Math.abs(y);
    const n = Math.min(lx, ly);
    if (isRetain(y)) push(out, isInsert(x) ? x.slice(0, n) : n);
    else if (isRetain(x)) push(out, -n);
    x = lx === n ? a.shift() : isInsert(x) ? x.slice(n) : x - n;
    y = ly === n ? b.shift() : y > 0 ? y - n : y + n;
  }
  return out;
}

export function transform(first, second) {
  const outA = [];
  const outB = [];
  const a = [...first];
  const b = [...second];
  let x = a.shift();
  let y = b.shift();
  while (x !== undefined || y !== undefined) {
    if (isInsert(x)) {
      push(outA, x);
      push(outB, x.length);
      x = a.shift();
      continue;
    }
    if (isInsert(y)) {
      push(outA, y.length);
      push(outB, y);
      y = b.shift();
      continue;
    }
    if (x === undefined || y === undefined) return null;
    const n = Math.min(Math.abs(x), Math.abs(y));
    if (isRetain(x) && isRetain(y)) {
      push(outA, n);
      push(outB, n);
    } else if (isDelete(x) && isRetain(y)) push(outA, -n);
    else if (isRetain(x) && isDelete(y)) push(outB, -n);
    x = Math.abs(x) === n ? a.shift() : x > 0 ? x - n : x + n;
    y = Math.abs(y) === n ? b.shift() : y > 0 ? y - n : y + n;
  }
  return [outA, outB];
}

export function moveIndex(index, ops) {
  let i = 0;
  let at = index;
  for (const o of ops) {
    if (i > at) break;
    if (isRetain(o)) i += o;
    else if (isInsert(o)) {
      at += o.length;
      i += o.length;
    } else at = Math.max(i, at + o);
  }
  return at;
}
