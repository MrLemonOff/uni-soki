export const W = 360;
export const H = 270;
export const G = 9.8;

const FIXED = {
  orange: "#f08c1e",
  blue: "#3b82d9",
  red: "#e0483d",
  green: "#2f9e67",
  violet: "#8a5cf5",
  pink: "#e8489b",
  copper: "#c26a3d",
  metal: "#97a1ac",
  white: "#ffffff",
  black: "#101216",
};

const VARS = {
  ink: "--md-sys-color-on-surface",
  soft: "--md-sys-color-on-surface-variant",
  line: "--md-sys-color-outline-variant",
  main: "--md-sys-color-primary",
  paper: "--md-sys-color-surface-container-low",
  box: "--md-sys-color-surface-container-highest",
};

export function readTheme(element) {
  const style = getComputedStyle(element);
  const colors = { ...FIXED };
  for (const [key, name] of Object.entries(VARS)) colors[key] = style.getPropertyValue(name).trim() || "#888888";
  return { colors, font: style.fontFamily || "sans-serif" };
}

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const rad = (deg) => (deg * Math.PI) / 180;
export const deg = (r) => (r * 180) / Math.PI;

const SUPER = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };

function parts(v, digits) {
  if (!Number.isFinite(v)) return ["0", null];
  const a = Math.abs(v);
  if (a < 1e-15) return ["0", null];
  if (a >= 1e5 || a < 1e-3) {
    let e = Math.floor(Math.log10(a));
    let m = +(v / 10 ** e).toPrecision(digits);
    if (Math.abs(m) >= 10) {
      m /= 10;
      e += 1;
    }
    return [String(m), e];
  }
  return [String(+v.toPrecision(Math.max(digits, Math.floor(Math.log10(a)) + 1))), null];
}

export function num(v, digits = 3) {
  const [m, e] = parts(v, digits);
  return e === null ? m : `${m}×10${[...String(e)].map((c) => SUPER[c]).join("")}`;
}

export function tx(v, digits = 3) {
  const [m, e] = parts(v, digits);
  return e === null ? m : `${m}\\times10^{${e}}`;
}

const LATIN = /[−+]?[A-Za-z0-9\u0370-\u03FF](?:[^\u0600-\u06FF]*[^\u0600-\u06FF\s:])?/g;

export function brush(ctx, theme, rtl) {
  const ordered = (value) => (rtl ? String(value).replace(LATIN, "\u2066$&\u2069") : String(value));
  const col = (c) => theme.colors[c] || c;
  const stroke = (c, width, dash) => {
    ctx.strokeStyle = col(c);
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.setLineDash(dash || []);
    ctx.stroke();
    ctx.setLineDash([]);
  };
  const fill = (c, alpha = 1) => {
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.fillStyle = col(c);
    ctx.fill();
    ctx.globalAlpha = 1;
  };
  const trace = (points) => {
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  };
  const setFont = (size, bold) => {
    ctx.font = `${bold ? 700 : 500} ${size}px ${theme.font}`;
  };

  const s = {
    ctx,
    line(x1, y1, x2, y2, c = "ink", width = 2, dash) {
      trace([[x1, y1], [x2, y2]]);
      stroke(c, width, dash);
    },
    path(points, c = "ink", width = 2, dash) {
      trace(points);
      stroke(c, width, dash);
    },
    curve(f, from, to, c = "main", width = 3, dash, n = 120) {
      const points = [];
      for (let i = 0; i <= n; i++) points.push(f(from + ((to - from) * i) / n));
      s.path(points, c, width, dash);
    },
    area(points, c, alpha = 1) {
      trace(points);
      ctx.closePath();
      fill(c, alpha);
    },
    rect(x, y, w, h, c, alpha = 1, r = 4) {
      if (w <= 0 || h <= 0) return;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
      fill(c, alpha);
    },
    frame(x, y, w, h, c = "soft", width = 2, r = 4) {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      stroke(c, width);
    },
    dot(x, y, r, c, alpha = 1) {
      ctx.beginPath();
      ctx.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
      fill(c, alpha);
    },
    ring(x, y, r, c = "soft", width = 2, dash, from = 0, to = Math.PI * 2) {
      ctx.beginPath();
      ctx.arc(x, y, Math.max(0, r), from, to);
      stroke(c, width, dash);
    },
    arrow(x1, y1, x2, y2, c = "ink", width = 2.5) {
      const length = Math.hypot(x2 - x1, y2 - y1);
      if (length < 5) return;
      const a = Math.atan2(y2 - y1, x2 - x1);
      const head = Math.min(10, length * 0.6);
      s.line(x1, y1, x2 - head * 0.7 * Math.cos(a), y2 - head * 0.7 * Math.sin(a), c, width);
      s.area([[x2, y2], [x2 - head * Math.cos(a - 0.45), y2 - head * Math.sin(a - 0.45)], [x2 - head * Math.cos(a + 0.45), y2 - head * Math.sin(a + 0.45)]], c);
    },
    span(x1, y1, x2, y2, c = "ink") {
      s.arrow((x1 + x2) / 2, (y1 + y2) / 2, x2, y2, c, 1.8);
      s.arrow((x1 + x2) / 2, (y1 + y2) / 2, x1, y1, c, 1.8);
    },
    text(value, x, y, { c = "ink", size = 12, bold = false, align = "center" } = {}) {
      setFont(size, bold);
      const str = ordered(value);
      const width = ctx.measureText(str).width;
      const left = align === "center" ? x - width / 2 : align === "right" ? x - width : x;
      ctx.direction = rtl ? "rtl" : "ltr";
      ctx.textAlign = "left";
      ctx.fillStyle = col(c);
      ctx.fillText(str, clamp(left, 3, Math.max(3, W - 3 - width)), y);
    },
    tag(value, x, y, c = "ink", size = 11.5) {
      setFont(size, true);
      const str = ordered(value);
      const width = ctx.measureText(str).width + 12;
      const left = clamp(x - width / 2, 3, Math.max(3, W - 3 - width));
      s.rect(left, y - size, width, size + 8, "box", 0.92, 8);
      ctx.direction = rtl ? "rtl" : "ltr";
      ctx.textAlign = "left";
      ctx.fillStyle = col(c);
      ctx.fillText(str, left + 6, y + 2);
    },
    graph({ x, y, w, h, xMax, yMin = 0, yMax, xLabel, yLabel, now, curves = [] }) {
      const px = (v) => x + (v / xMax) * w;
      const py = (v) => y + h - ((v - yMin) / (yMax - yMin)) * h;
      s.arrow(x, y + h, x, y - 8, "soft", 1.5);
      s.arrow(x, py(0), x + w + 8, py(0), "soft", 1.5);
      if (yLabel) s.text(yLabel, x + 6, y - 10, { c: "soft", size: 11, align: "left", bold: true });
      if (xLabel) s.text(xLabel, x + w + 8, py(0) + (yMin < 0 ? 14 : -10), { c: "soft", size: 11, align: "right", bold: true });
      for (const { f, c = "main" } of curves) {
        const at = (v) => [px(v), py(clamp(f(v), yMin, yMax))];
        s.curve(at, 0, xMax, "line", 2, [4, 4]);
        if (now !== undefined) {
          const end = clamp(now, 0, xMax);
          s.curve(at, 0, end, c, 3);
          s.dot(...at(end), 5, c);
        }
      }
      return { px, py };
    },
    plot({ x, y, w, h, xMin, xMax, yMin, yMax, xLabel, yLabel, grid = true }) {
      const px = (v) => x + ((v - xMin) / (xMax - xMin)) * w;
      const py = (v) => y + h - ((v - yMin) / (yMax - yMin)) * h;
      if (grid) {
        for (let v = Math.ceil(xMin); v <= xMax; v += 1) s.line(px(v), y, px(v), y + h, "line", 0.7);
        for (let v = Math.ceil(yMin); v <= yMax; v += 1) s.line(x, py(v), x + w, py(v), "line", 0.7);
      }
      const ox = clamp(0, xMin, xMax);
      const oy = clamp(0, yMin, yMax);
      s.arrow(x, py(oy), x + w + 8, py(oy), "soft", 1.5);
      s.arrow(px(ox), y + h, px(ox), y - 8, "soft", 1.5);
      if (xLabel) s.text(xLabel, x + w + 6, py(oy) + 14, { c: "soft", size: 11, bold: true, align: "right" });
      if (yLabel) s.text(yLabel, px(ox) + 8, y - 4, { c: "soft", size: 11, bold: true, align: "left" });
      const fn = (f, c = "main", width = 3, dash, from = xMin, to = xMax) => {
        let part = [];
        const flush = () => {
          if (part.length > 1) s.path(part, c, width, dash);
          part = [];
        };
        for (let i = 0; i <= 160; i += 1) {
          const v = from + ((to - from) * i) / 160;
          const r = f(v);
          if (Number.isFinite(r) && r >= yMin && r <= yMax) part.push([px(v), py(r)]);
          else flush();
        }
        flush();
      };
      return { px, py, fn };
    },
    bar(x, y, w, h, share, c, label) {
      s.frame(x, y, w, h, "line", 1.5);
      const part = clamp(share, 0, 1) * h;
      s.rect(x, y + h - part, w, part, c);
      if (label) s.text(label, x + w / 2, y + h + 14, { c, size: 11, bold: true });
    },
    beaker(x, y, w, h, c, alpha = 0.3, level = 0.75) {
      s.rect(x + 2, y + h * (1 - level), w - 4, h * level - 2, c, alpha, 10);
      s.path([[x, y], [x, y + h - 10], [x + 4, y + h - 3], [x + 12, y + h], [x + w - 12, y + h], [x + w - 4, y + h - 3], [x + w, y + h - 10], [x + w, y]], "soft", 2.5);
    },
  };
  return s;
}

export const ease = (k) => {
  const x = clamp(k, 0, 1);
  return x * x * (3 - 2 * x);
};

export const mix = (a, b, k) => {
  const at = (hex, i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2].map((i) => Math.round(at(a, i) + (at(b, i) - at(a, i)) * clamp(k, 0, 1)).toString(16).padStart(2, "0")).join("")}`;
};

export const heat = (k) => (k < 0.5 ? mix("#3b82d9", "#f08c1e", k * 2) : mix("#f08c1e", "#e0483d", k * 2 - 1));

export const bounce = (v) => {
  const m = ((v % 2) + 2) % 2;
  return m < 1 ? m : 2 - m;
};

export const rnd = (i) => {
  const v = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};
