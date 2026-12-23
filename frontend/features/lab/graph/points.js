const STEPS = 480;

const valid = (v) => typeof v === "number" && Number.isFinite(v);

function refine(f, a, b, find) {
  let lo = a;
  let hi = b;
  for (let i = 0; i < 48; i++) {
    const mid = (lo + hi) / 2;
    if (find(f, lo, mid)) hi = mid;
    else lo = mid;
  }
  return (lo + hi) / 2;
}

function minimize(f, a, b, sign) {
  const g = (x) => sign * f(x);
  const phi = (Math.sqrt(5) - 1) / 2;
  let lo = a;
  let hi = b;
  let c = hi - phi * (hi - lo);
  let d = lo + phi * (hi - lo);
  for (let i = 0; i < 60; i++) {
    if (g(c) < g(d)) hi = d;
    else lo = c;
    c = hi - phi * (hi - lo);
    d = lo + phi * (hi - lo);
  }
  return (lo + hi) / 2;
}

export function keyPoints(f, xMin, xMax, yMin, yMax) {
  const span = xMax - xMin;
  const tall = Math.abs(yMax - yMin) * 2;
  const step = span / STEPS;
  const xs = [];
  const ys = [];
  for (let i = 0; i <= STEPS; i++) {
    const x = xMin + i * step;
    let y;
    try {
      y = f(x);
    } catch {
      y = NaN;
    }
    xs.push(x);
    ys.push(valid(y) ? y : NaN);
  }
  const found = [];
  const add = (x, y, kind) => {
    if (!valid(x) || !valid(y)) return;
    if (found.some((p) => Math.abs(p.x - x) < step * 3 && Math.abs(p.y - y) < tall / 200)) return;
    found.push({ x, y, kind });
  };
  for (let i = 0; i < STEPS; i++) {
    const a = ys[i];
    const b = ys[i + 1];
    if (!valid(a) || !valid(b)) continue;
    if (Math.abs(a - b) > tall) continue;
    if (a === 0) add(xs[i], 0, "root");
    else if (a * b < 0) {
      const x = refine(f, xs[i], xs[i + 1], (fn, lo, mid) => fn(lo) * fn(mid) <= 0);
      add(x, 0, "root");
    }
  }
  for (let i = 1; i < STEPS; i++) {
    const a = ys[i - 1];
    const b = ys[i];
    const c = ys[i + 1];
    if (!valid(a) || !valid(b) || !valid(c)) continue;
    if (Math.abs(a - b) > tall || Math.abs(b - c) > tall) continue;
    const peak = b > a && b >= c;
    const dip = b < a && b <= c;
    if (!peak && !dip) continue;
    const x = minimize(f, xs[i - 1], xs[i + 1], peak ? -1 : 1);
    add(x, f(x), peak ? "max" : "min");
  }
  if (xMin <= 0 && xMax >= 0) {
    try {
      add(0, f(0), "axis");
    } catch {}
  }
  return found.slice(0, 14);
}
