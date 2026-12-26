const pad2 = (e) => `${e < 0 ? "-" : "+"}${String(Math.abs(e)).padStart(2, "0")}`;

const bump = (digits) => String(BigInt(digits) + 1n).padStart(digits.length, "0");

export function fixed(x, p) {
  if (!Number.isFinite(x)) return Number.isNaN(x) ? "nan" : x > 0 ? "inf" : "-inf";
  const neg = x < 0 || Object.is(x, -0);
  const a = Math.abs(x);
  let s;
  if (a >= 1e21) {
    s = BigInt(a).toString() + (p ? `.${"0".repeat(p)}` : "");
  } else if (p > 60) {
    s = a.toFixed(60) + "0".repeat(p - 60);
  } else {
    const long = a.toFixed(Math.min(100, p + 40));
    const cut = long.length - (Math.min(100, p + 40) - p);
    const rest = long.slice(cut);
    let head = long.slice(0, cut).replace(".", "");
    const half = "5".padEnd(rest.length, "0");
    if (rest > half || (rest === half && Number(head[head.length - 1]) % 2)) head = bump(head);
    s = p ? `${head.slice(0, -p)}.${head.slice(-p)}` : head;
  }
  return (neg ? "-" : "") + s;
}

export function expo(x, p) {
  if (!Number.isFinite(x)) return fixed(x, 0);
  const [m, e] = x.toExponential(Math.min(100, p)).split("e");
  return `${Object.is(x, -0) ? "-" : ""}${m}e${pad2(Number(e))}`;
}

export function general(x, p, keep) {
  if (!Number.isFinite(x)) return fixed(x, 0);
  if (x === 0) return Object.is(x, -0) ? "-0" : "0";
  const P = p || 1;
  const e = Number(x.toExponential(P - 1).split("e")[1]);
  if (e < -4 || e >= P) {
    const [m, q] = expo(x, P - 1).split("e");
    return `${keep || !m.includes(".") ? m : m.replace(/\.?0+$/, "")}e${q}`;
  }
  const s = fixed(x, P - 1 - e);
  return keep || !s.includes(".") ? s : s.replace(/\.?0+$/, "");
}

export function shortest(x) {
  if (!Number.isFinite(x)) return fixed(x, 0);
  if (x === 0) return Object.is(x, -0) ? "-0.0" : "0.0";
  const [m, q] = x.toExponential().split("e");
  const e = Number(q);
  if (e < -4 || e >= 16) return `${m}e${pad2(e)}`;
  const s = Math.abs(x) >= 1e21 || Math.abs(x) < 1e-6 ? x.toFixed(20).replace(/0+$/, "") : String(x);
  return s.includes(".") ? s : `${s}.0`;
}
