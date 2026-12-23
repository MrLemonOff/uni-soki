import renderMathInElement from "katex/contrib/auto-render";

export const W = 1280;
export const H = 720;
const IN = 0.7;
const STAG = 0.12;

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, p) => a + (b - a) * p;
export const easeOut = (p) => 1 - Math.pow(1 - clamp(p), 3);
export const easeIO = (p) => {
  const q = clamp(p);
  return q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2;
};
export const easeBack = (p) => {
  const q = clamp(p);
  const c = 1.5;
  return 1 + (c + 1) * Math.pow(q - 1, 3) + c * Math.pow(q - 1, 2);
};
export const at = (b, want, lt, delay = 0, dur = IN, fn = easeOut) => (b > want ? 1 : b < want ? 0 : fn((lt - delay) / dur));

const FX = {
  up: (q) => `translateY(${(1 - q) * 26}px) scale(${0.96 + 0.04 * q})`,
  down: (q) => `translateY(${(q - 1) * 26}px)`,
  left: (q) => `translateX(${(q - 1) * 50}px)`,
  right: (q) => `translateX(${(1 - q) * 50}px)`,
  pop: (q) => `scale(${0.55 + 0.45 * q})`,
  zoom: (q) => `scale(${1.15 - 0.15 * q})`,
  tilt: (q) => `translateY(${(1 - q) * 34}px) rotate(${(1 - q) * -4}deg) scale(${0.94 + 0.06 * q})`,
  rule: (q) => `scaleX(${q})`,
  fade: () => "",
};

function reveal(root, b, lt) {
  root._rv = root._rv || [...root.querySelectorAll("[data-b]")];
  for (const n of root._rv) {
    const fx = n.dataset.fx || "up";
    const k = +n.dataset.b;
    const back = fx === "pop" || fx === "tilt";
    const delay = n.dataset.t != null ? +n.dataset.t : (+n.dataset.k || 0) * STAG;
    const raw = k < b ? 1 : k > b ? 0 : clamp((lt - delay) / IN);
    const q = back ? easeBack(raw) : easeOut(raw);
    n.style.opacity = clamp(raw * 1.6);
    n.style.transform = raw >= 1 ? "" : FX[fx](q);
    n.style.visibility = raw <= 0 ? "hidden" : "";
  }
}

const DEC = [
  ["M0 70 H130 L170 110 H300", "M0 112 H86 L120 146 V230", "M1280 640 H1140 L1100 600 H980", "M1280 600 H1196 L1160 564 V490"],
  ["M0 650 H120 L160 610 H290", "M0 606 H70 L104 572 V500", "M1280 80 H1150 L1110 120 H990", "M1280 124 H1200 L1166 158 V236"],
  ["M1280 70 H1140 L1100 110 H960", "M0 650 H150 L190 610 H330", "M0 690 H240", "M1280 30 H1210 L1180 60 V140"],
];

function endPoint(d) {
  let x = 0;
  let y = 0;
  const re = /([MLHV])\s*(-?\d+)(?:[ ,](-?\d+))?/g;
  let m;
  while ((m = re.exec(d))) {
    if (m[1] === "H") x = +m[2];
    else if (m[1] === "V") y = +m[2];
    else {
      x = +m[2];
      y = +m[3];
    }
  }
  return [x, y];
}

function decor(i) {
  const set = DEC[i % DEC.length];
  const el = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  el.setAttribute("class", "decor");
  el.setAttribute("viewBox", `0 0 ${W} ${H}`);
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = set.map((d) => `<path d="${d}" pathLength="1"/>`).join("") + set.map(() => '<circle r="6"/>').join("");
  const paths = [...el.querySelectorAll("path")];
  const dots = [...el.querySelectorAll("circle")];
  paths.forEach((p, n) => {
    const pt = endPoint(p.getAttribute("d"));
    dots[n].setAttribute("cx", pt[0]);
    dots[n].setAttribute("cy", pt[1]);
  });
  return {
    el,
    tick(lt, gt) {
      paths.forEach((p, n) => {
        p.style.strokeDashoffset = 1 - easeOut((lt - n * 0.12) / 1.1);
      });
      dots.forEach((d, n) => {
        d.style.opacity = clamp((lt - 0.8 - n * 0.12) / 0.4) * (0.55 + 0.45 * Math.sin(gt * 1.6 + n));
      });
    },
  };
}

const ICON = {
  prev: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  next: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12-7.5z" class="fillc"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M7 5v14M17 5v14"/></svg>',
  restart: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v5h5"/></svg>',
  fs: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
};

const live = new Set();
let looping = false;

function loop() {
  const gt = performance.now() / 1000;
  live.forEach((d) => d.frame(gt));
  if (live.size) requestAnimationFrame(loop);
  else looping = false;
}

function kick() {
  if (!looping) {
    looping = true;
    requestAnimationFrame(loop);
  }
}

export function createDeck(host, slides, opt = {}) {
  const labels = opt.labels || {};
  const dir = opt.dir || "ltr";
  const OUT = 0.2;
  const IN_T = 0.3;
  host.classList.add("sdeck");
  host.innerHTML = `<div class="deck-view" tabindex="0" role="region" aria-label="${labels.region || ""}">
      <div class="stage">
        <div class="deck-foot" dir="${dir}">
          <span class="foot-brand"><i class="foot-logo"></i><b>Soki</b></span>
          <span class="foot-part"><i></i><span dir="auto"></span></span>
          <span class="foot-n" dir="ltr"></span>
        </div>
      </div>
      <button type="button" class="deck-start" aria-label="${labels.start || ""}">${ICON.play}</button>
    </div>
    <div class="deck-bar" dir="ltr">
      <button type="button" data-go="prev" aria-label="${labels.prev || ""}" title="${labels.prev || ""}">${ICON.prev}</button>
      <button type="button" data-go="next" aria-label="${labels.next || ""}" title="${labels.next || ""}">${ICON.next}</button>
      <div class="deck-parts"></div>
      <span class="deck-n"></span>
      <button type="button" data-go="restart" aria-label="${labels.restart || ""}" title="${labels.restart || ""}">${ICON.restart}</button>
      <button type="button" data-go="fs" aria-label="${labels.fullscreen || ""}" title="${labels.fullscreen || ""}">${ICON.fs}</button>
    </div>`;
  const view = host.querySelector(".deck-view");
  const stage = host.querySelector(".stage");
  const foot = host.querySelector(".deck-foot");
  const footPart = foot.querySelector(".foot-part");
  const footPartName = footPart.querySelector("span");
  const footPartNum = footPart.querySelector("i");
  const footN = foot.querySelector(".foot-n");
  const startBtn = host.querySelector(".deck-start");
  const partsEl = host.querySelector(".deck-parts");
  const nEl = host.querySelector(".deck-n");

  const S = slides.map((s, i) => {
    const el = document.createElement("div");
    el.className = `slide ${s.cls || ""}`;
    if (s.color) {
      el.style.setProperty("--ink", s.color.ink);
      el.style.setProperty("--deep", s.color.deep);
      el.style.setProperty("--s1", s.color.s1);
      el.style.setProperty("--s2", s.color.s2);
      el.style.setProperty("--s3", s.color.s3);
      el.style.setProperty("--line", s.color.line);
    }
    const dc = s.decor === false ? null : decor(s.decor ?? i);
    if (dc) el.append(dc.el);
    const inner = document.createElement("div");
    inner.className = "inner";
    inner.setAttribute("dir", dir);
    inner.innerHTML = s.html;
    el.append(inner);
    el.$ = (q) => el.querySelector(q);
    el.$$ = (q) => [...el.querySelectorAll(q)];
    el.style.visibility = "hidden";
    stage.insertBefore(el, foot);
    renderMathInElement(el, { delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }], throwOnError: false });
    return { ...s, el, dc, beats: s.beats || 1 };
  });

  const groups = [];
  S.forEach((s, i) => {
    const key = s.tag ? s.tag.n : `g${i}`;
    let g = groups[groups.length - 1];
    if (!g || g.key !== key) {
      g = { key, name: s.tag ? s.tag.name : i === 0 ? labels.intro || "" : labels.end || "", color: s.dot || "#0b5d4d", from: i, to: i };
      groups.push(g);
    }
    g.to = i;
    s.group = groups.length - 1;
  });
  partsEl.innerHTML = groups.map((g, k) => `<button type="button" data-g="${k}" style="--d:${g.color}" dir="auto">${g.name}</button>`).join("");
  const partBtns = [...partsEl.children];

  let si = 0;
  let b = 0;
  let bt = 0;
  let out = null;
  let trT = 0;
  let entering = false;
  let now = performance.now() / 1000;
  let started = false;
  let begun = false;
  let reachedEnd = false;
  let ratio = 0;

  const fit = () => {
    const fs = document.fullscreenElement === view;
    const w = view.clientWidth;
    const h = view.clientHeight;
    const s = fs ? Math.min(w / W, h / H) : w / W;
    stage.style.transform = `translate(${fs ? (w - W * s) / 2 : 0}px,${fs ? (h - H * s) / 2 : 0}px) scale(${s})`;
  };
  const ro = new ResizeObserver(fit);
  ro.observe(view);
  document.addEventListener("fullscreenchange", fit);

  const notifyEnd = () => {
    if (!reachedEnd) {
      reachedEnd = true;
      if (opt.onEnd) opt.onEnd();
    }
  };

  const paintBar = () => {
    const g = S[si].group;
    partBtns.forEach((btn, k) => {
      btn.classList.toggle("on", k === g);
      btn.classList.toggle("past", k < g);
    });
    const btn = partBtns[g];
    if (btn) partsEl.scrollTo({ left: btn.offsetLeft - (partsEl.clientWidth - btn.offsetWidth) / 2, behavior: "smooth" });
    const s = S[si];
    foot.style.setProperty("--fc", s.dot || "#0b5d4d");
    footPart.style.opacity = s.tag ? 1 : 0;
    if (s.tag) {
      footPartName.textContent = s.tag.name;
      footPartNum.textContent = s.tag.n;
    }
    footN.textContent = `${si + 1} / ${S.length}`;
    nEl.textContent = `${si + 1} / ${S.length}`;
  };

  const show = (i, beat, instant) => {
    const to = clamp(i, 0, S.length - 1);
    const change = S[si] && to !== si;
    if (change) {
      if (out && out !== S[si]) {
        out.el.style.visibility = "hidden";
        out.el.style.transform = "";
        out.el.style.filter = "";
      }
      out = S[si];
      trT = now;
      entering = true;
    }
    si = to;
    b = clamp(beat, 0, S[si].beats - 1);
    bt = instant ? now - 30 : now + (change ? 0.55 : 0);
    S.forEach((s, k) => {
      if (k !== si && s !== out) {
        s.el.style.visibility = "hidden";
        s.el.style.transform = "";
        s.el.style.filter = "";
      }
    });
    const cur = S[si].el;
    cur.style.visibility = "";
    cur.style.zIndex = 2;
    if (change) cur.style.opacity = 0;
    else {
      cur.style.opacity = 1;
      cur.style.transform = "";
      cur.style.filter = "";
    }
    if (out) out.el.style.zIndex = 1;
    paintBar();
    if (si === S.length - 1 && b === S[si].beats - 1) notifyEnd();
  };

  const begin = () => {
    if (begun) return;
    begun = true;
    bt = now;
    startBtn.style.display = "none";
  };

  const next = () => {
    begin();
    if (b < S[si].beats - 1) show(si, b + 1);
    else if (si < S.length - 1) show(si + 1, 0);
    else notifyEnd();
  };

  const prev = () => {
    begin();
    if (b > 0) show(si, b - 1, true);
    else if (si > 0) show(si - 1, S[si - 1].beats - 1, true);
  };

  const toggleFs = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (view.requestFullscreen) view.requestFullscreen();
  };

  const self = {
    frame(gt) {
      now = gt;
      if (!started) {
        started = true;
        show(0, 0);
      }
      const s = S[si];
      const lt = begun ? gt - bt : 30;
      reveal(s.el, b, lt);
      if (s.dc) s.dc.tick(si === 0 && b === 0 ? Math.max(0, lt) : 30 + lt, gt);
      if (s.tick) s.tick(s.el, b, Math.max(0, lt), gt);
      if (entering || out) {
        const el = gt - trT;
        if (out) {
          out.el.style.opacity = clamp(1 - el / OUT);
          if (el >= OUT) {
            out.el.style.visibility = "hidden";
            out.el.style.opacity = 1;
            out = null;
          }
        }
        if (entering) {
          const q = clamp((el - OUT) / IN_T);
          s.el.style.opacity = q;
          if (q >= 1) {
            entering = false;
            s.el.style.opacity = 1;
          }
        }
      }
    },
    destroy() {
      ro.disconnect();
      document.removeEventListener("fullscreenchange", fit);
      document.removeEventListener("keydown", onKey);
      live.delete(self);
    },
  };

  startBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    begin();
    view.focus({ preventScroll: true });
  });

  view.addEventListener("click", (e) => {
    if (e.target.closest("a,button,input")) return;
    next();
    view.focus({ preventScroll: true });
  });

  const onKey = (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    if (t && t.closest && t.closest("input,textarea,select,[contenteditable=true],[role=dialog],[role=menu]")) return;
    const inside = host.contains(t) || host.contains(document.activeElement);
    const visible = ratio > 0.3 || document.fullscreenElement === view;
    const rtl = dir === "rtl";
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      if (!inside && !visible) return;
      e.preventDefault();
      if ((e.key === "ArrowRight") !== rtl) next();
      else prev();
      return;
    }
    if (!inside) return;
    if (e.key === "f" || e.key === "F") {
      toggleFs();
      return;
    }
    if (t !== view) return;
    if ([" ", "PageDown", "Enter"].includes(e.key)) {
      e.preventDefault();
      next();
    } else if (["PageUp", "Backspace"].includes(e.key)) {
      e.preventDefault();
      prev();
    }
  };
  document.addEventListener("keydown", onKey);

  host.querySelector(".deck-bar").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-go]");
    const part = e.target.closest("[data-g]");
    if (part) {
      begin();
      show(groups[+part.dataset.g].from, 0);
      return;
    }
    if (!btn) return;
    const g = btn.dataset.go;
    if (g === "next") next();
    else if (g === "prev") prev();
    else if (g === "restart") {
      begin();
      show(0, 0);
    } else if (g === "fs") toggleFs();
  });

  const io = new IntersectionObserver(
    (es) => {
      ratio = es[0].intersectionRatio;
      if (es[0].isIntersecting) {
        live.add(self);
        kick();
      } else {
        live.delete(self);
      }
    },
    { threshold: [0, 0.15, 0.3, 0.5, 0.75, 1] },
  );
  io.observe(host);
  const destroy = self.destroy;
  self.destroy = () => {
    io.disconnect();
    destroy();
  };
  return self;
}

export function axis(o) {
  const x0 = o.x0 ?? 70;
  const x1 = o.x1 ?? 1050;
  const y = o.y ?? 150;
  const X = (v) => x0 + ((v - o.min) / (o.max - o.min)) * (x1 - x0);
  let s = `<line class="ax" x1="${x0 - 30}" y1="${y}" x2="${x1 + 26}" y2="${y}"/><path class="axh" d="M${x1 + 34} ${y} l-14 -8 v16z"/>`;
  (o.ticks || []).forEach((v) => {
    const lab = o.labels && o.labels[v] != null ? o.labels[v] : String(v).replace("-", "−");
    s += `<line class="tk" x1="${X(v)}" y1="${y - 8}" x2="${X(v)}" y2="${y + 8}"/><text class="tl" x="${X(v)}" y="${y + 36}">${lab}</text>`;
  });
  return { svg: s, X, y };
}

export function graph(o) {
  const w = o.w ?? 1000;
  const h = o.h ?? 400;
  const padL = o.padL ?? 50;
  const padR = o.padR ?? 30;
  const padT = o.padT ?? 20;
  const padB = o.padB ?? 40;
  const X = (x) => padL + ((x - o.xmin) / (o.xmax - o.xmin)) * (w - padL - padR);
  const Y = (y) => h - padB - ((y - o.ymin) / (o.ymax - o.ymin)) * (h - padT - padB);
  const x0 = clamp(0, o.xmin, o.xmax);
  const y0 = clamp(0, o.ymin, o.ymax);
  let grid = "";
  (o.gx || []).forEach((v) => {
    grid += `<line class="grid-l" x1="${X(v)}" y1="${padT}" x2="${X(v)}" y2="${h - padB}"/>`;
  });
  (o.gy || []).forEach((v) => {
    grid += `<line class="grid-l" x1="${padL}" y1="${Y(v)}" x2="${w - padR}" y2="${Y(v)}"/>`;
  });
  let axes = `${grid}<line class="ax" x1="${padL - 14}" y1="${Y(y0)}" x2="${w - padR + 10}" y2="${Y(y0)}"/><path class="axh" d="M${w - padR + 18} ${Y(y0)} l-14 -8 v16z"/><line class="ax" x1="${X(x0)}" y1="${h - padB + 14}" x2="${X(x0)}" y2="${padT - 10}"/><path class="axh" d="M${X(x0)} ${padT - 18} l-8 14 h16z"/>`;
  (o.tx || []).forEach((v) => {
    const lab = o.labx && o.labx[v] != null ? o.labx[v] : String(v).replace("-", "−");
    axes += `<line class="tk" x1="${X(v)}" y1="${Y(y0) - 7}" x2="${X(v)}" y2="${Y(y0) + 7}"/><text class="tl" x="${X(v)}" y="${Y(y0) + 32}">${lab}</text>`;
  });
  (o.ty || []).forEach((v) => {
    const lab = o.laby && o.laby[v] != null ? o.laby[v] : String(v).replace("-", "−");
    axes += `<line class="tk" x1="${X(x0) - 7}" y1="${Y(v)}" x2="${X(x0) + 7}" y2="${Y(v)}"/><text class="tl" x="${X(x0) - 20}" y="${Y(v) + 7}" style="text-anchor:end">${lab}</text>`;
  });
  const path = (fn, a, b, n = 120) => {
    let d = "";
    let pen = false;
    for (let i = 0; i <= n; i += 1) {
      const x = a + ((b - a) * i) / n;
      const y = fn(x);
      if (!Number.isFinite(y) || y < o.ymin - 0.06 * (o.ymax - o.ymin) || y > o.ymax + 0.06 * (o.ymax - o.ymin)) {
        pen = false;
        continue;
      }
      d += `${pen ? "L" : "M"}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`;
      pen = true;
    }
    return d;
  };
  return { w, h, X, Y, axes, path };
}

export const svg = (w, h, inner, cls = "") => `<svg class="fig ${cls}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${inner}</svg>`;

export const H2 = (a, bold, sub) =>
  `<div class="hd" data-b="0"><h2>${a} <b>${bold}</b></h2><div class="rule" data-b="0" data-fx="rule"><i></i></div>${sub ? `<p data-b="0" data-k="2">${sub}</p>` : ""}</div>`;

export const draw = (el, p) => {
  if (!el) return;
  el.style.strokeDasharray = "1";
  el.style.strokeDashoffset = String(1 - clamp(p));
};

export const set = (el, k, v) => {
  if (el) el.setAttribute(k, v);
};
