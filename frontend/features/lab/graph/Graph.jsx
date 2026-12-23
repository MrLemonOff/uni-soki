"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useI18n } from "../../../i18n/I18nProvider";
import Icon from "../../../components/Icon";
import { Keyboard, loadMathLive } from "./keyboard/MathKeyboard";
import { formatNumber, parseRow } from "../../../lib/graphMath";
import { latexToText } from "./latex";
import { keyPoints } from "./points";
import { GRAPH_TABS } from "./keys";
import Row from "./Row";
import styles from "./Graph.module.css";

const KEY = "soki_studio_graph";
const KB_KEY = "soki_studio_graph_kb";
const SAVED_KEY = "soki_studio_graph_saved";
const COLORS = ["#c74440", "#2d70b3", "#388c46", "#6042a6", "#fa7e19", "#d6409f", "#00838f", "#555555"];
const LETTERS = ["a", "b", "c", "d", "k", "m", "n", "p", "q", "r", "s", "u", "v", "w"];
const DEFAULT_ROWS = ["y = a sin(b x)", "y = x^2 - 2", "(1, 2)", "x^2 + y^2 = 9"];
const EXAMPLES = {
  parabola: ["y = x^2", "y = 2x^2 - 3x + 1", "y > x - 4"],
  waves: ["y = a sin(b x + c)", "y = cos(x)", "y = tan(x)"],
  circle: ["x^2 + y^2 = 16", "(x - 2)^2 + y^2 = 4", "(0, 0)"],
  functions: ["f(x) = x^3 - 3x", "y = f(x)", "y = abs(f(x))", "x = 2"],
};
const TEMPLATES = { fn: "", point: "(1, 2)", circle: "x^2 + y^2 = 4", ineq: "y > x" };

let rowId = 1;
const makeRows = (texts) => texts.map((text) => ({ id: rowId++, text, latex: null }));

function loadRows() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (Array.isArray(raw) && raw.length)
      return raw.map((r) => ({ id: rowId++, text: String(r.text ?? ""), latex: typeof r.latex === "string" ? r.latex : null, hidden: !!r.hidden, ci: r.ci, points: !!r.points, auto: !!r.auto }));
  } catch {}
  return makeRows(DEFAULT_ROWS);
}

function useParsed(rows) {
  return useMemo(() => {
    const userFns = {};
    const draft = rows.map((r) => parseRow(r.text, userFns));
    rows.forEach((r, i) => {
      if (draft[i].kind === "def") userFns[draft[i].name] = true;
    });
    const parsed = rows.map((r) => parseRow(r.text, userFns));
    const V = {};
    const F = {};
    parsed.forEach((p) => {
      if (p.kind === "def") F[p.name] = (v) => p.c.fn(v, 0, 0, V, F);
    });
    parsed.forEach((p) => {
      if (p.kind === "var") {
        try {
          V[p.name] = p.c.fn(0, 0, 0, V, F);
        } catch {
          V[p.name] = NaN;
        }
      }
    });
    const missing = new Set();
    const used = new Set();
    const collect = (c) =>
      c &&
      c.free &&
      c.free.forEach((n) => {
        used.add(n);
        if (!(n in V)) missing.add(n);
      });
    parsed.forEach((p) => {
      collect(p.c);
      collect(p.L);
      collect(p.R);
      collect(p.cx);
      collect(p.cy);
    });
    return { parsed, V, F, missing: [...missing], used };
  }, [rows]);
}

const short = (v) => {
  const r = Math.round(v * 1000) / 1000;
  return String(Object.is(r, -0) ? 0 : r);
};

export default function Graph() {
  const { t } = useI18n();
  const [rows, setRows] = useState(() => makeRows(DEFAULT_ROWS));
  const [ready, setReady] = useState(false);
  const [mlReady, setMlReady] = useState(false);
  const [kbId, setKbId] = useState(null);
  const [kbOpen, setKbOpen] = useState(true);
  const [menu, setMenu] = useState(false);
  const [saved, setSaved] = useState([]);
  const [savedOpen, setSavedOpen] = useState(false);
  const [saveName, setSaveName] = useState("");
  const savedRef = useRef(null);
  const [ranges, setRanges] = useState({});
  const [playing, setPlaying] = useState(null);
  const [panelOpen, setPanelOpen] = useState(true);
  const [boardTick, setBoardTick] = useState(0);
  const [viewTick, setViewTick] = useState(0);
  const [fieldTick, setFieldTick] = useState(0);
  const hostRef = useRef(null);
  const boardRef = useRef(null);
  const jxgRef = useRef(null);
  const objsRef = useRef([]);
  const mlRef = useRef(null);
  const fields = useRef({});
  const wantFocus = useRef(null);
  const menuRef = useRef(null);
  const needPoints = useRef(false);
  const { parsed, V, F, missing, used } = useParsed(rows);
  needPoints.current = rows.some((r) => r.points);

  useEffect(() => {
    setRows(loadRows());
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    try {
      const saved = localStorage.getItem(KB_KEY);
      setKbOpen(saved === null ? !coarse : saved === "1");
    } catch {}
    try {
      const list = JSON.parse(localStorage.getItem(SAVED_KEY));
      if (Array.isArray(list)) setSaved(list);
    } catch {}
    setReady(true);
    loadMathLive().then((m) => {
      mlRef.current = m;
      setMlReady(true);
    });
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(rows.map((r) => ({ text: r.text, latex: r.latex, hidden: r.hidden, ci: r.ci, points: r.points, auto: r.auto }))));
    } catch {}
  }, [rows, ready]);

  useEffect(() => {
    if (!mlReady || !rows.some((r) => r.latex == null)) return;
    setRows((list) =>
      list.map((r) => {
        if (r.latex != null) return r;
        let latex = r.text;
        try {
          latex = mlRef.current.convertAsciiMathToLatex(r.text);
        } catch {}
        return { ...r, latex };
      }),
    );
  }, [mlReady, rows]);

  useEffect(() => {
    if (!kbId || !rows.some((r) => r.id === kbId)) setKbId(rows[0]?.id ?? null);
  }, [rows, kbId]);

  useEffect(() => {
    if (!missing.length) return;
    setRows((list) => {
      const have = new Set(list.map((r) => /^\s*([a-zA-Z])\s*=/.exec(r.text)?.[1]));
      const extra = missing.filter((n) => /^[a-zA-Z]$/.test(n) && !have.has(n));
      return extra.length ? [...list, ...extra.map((n) => ({ id: rowId++, text: `${n} = 1`, latex: `${n}=1`, auto: true }))] : list;
    });
  }, [missing.join(",")]);

  useEffect(() => {
    const drop = rows.filter((r, i) => r.auto && parsed[i].kind === "var" && !used.has(parsed[i].name)).map((r) => r.id);
    if (drop.length) setRows((list) => list.filter((r) => !drop.includes(r.id)));
  }, [rows, parsed, used]);

  useEffect(() => {
    if (!ready) return;
    let disposed = false;
    let observer;
    let timer;
    import("jsxgraph").then((mod) => {
      if (disposed || !hostRef.current) return;
      const JXG = mod.default || mod.JXG || mod;
      jxgRef.current = JXG;
      JXG.Options.grid.strokeColor = "#d2d2d2";
      JXG.Options.grid.strokeOpacity = 1;
      JXG.Options.grid.strokeWidth = 1;
      JXG.Options.grid.highlight = false;
      const el = hostRef.current;
      const w = el.clientWidth || 800;
      const h = el.clientHeight || 600;
      const board = JXG.JSXGraph.initBoard(el, {
        boundingbox: [-w / 80, h / 80, w / 80, -h / 80],
        axis: true,
        grid: true,
        showCopyright: false,
        showNavigation: false,
        keepAspectRatio: true,
        resize: { enabled: false },
        pan: { enabled: true, needTwoFingers: false },
        zoom: { wheel: true, factorX: 1.15, factorY: 1.15, needShift: false },
        defaultAxes: {
          x: { strokeColor: "#555555", strokeWidth: 1.4, ticks: { strokeColor: "#9a9a9a", majorHeight: 8, minorHeight: 4, label: { fontSize: 12, strokeColor: "#555555", offset: [0, -12] } } },
          y: { strokeColor: "#555555", strokeWidth: 1.4, ticks: { strokeColor: "#9a9a9a", majorHeight: 8, minorHeight: 4, label: { fontSize: 12, strokeColor: "#555555", offset: [-12, 0] } } },
        },
      });
      boardRef.current = board;
      board.on("boundingbox", () => {
        if (!needPoints.current) return;
        clearTimeout(timer);
        timer = setTimeout(() => setViewTick((n) => n + 1), 140);
      });
      observer = new ResizeObserver(() => {
        if (!boardRef.current || !hostRef.current) return;
        const b = boardRef.current;
        const width = hostRef.current.clientWidth;
        const height = hostRef.current.clientHeight;
        if (!width || !height) return;
        const [x1, y1, x2, y2] = b.getBoundingBox();
        const cx = (x1 + x2) / 2;
        const cy = (y1 + y2) / 2;
        const hw = width / b.unitX / 2;
        const hh = height / b.unitY / 2;
        b.resizeContainer(width, height, true, true);
        b.setBoundingBox([cx - hw, cy + hh, cx + hw, cy - hh], false);
        b.update();
      });
      observer.observe(el);
      setBoardTick((n) => n + 1);
    });
    return () => {
      disposed = true;
      clearTimeout(timer);
      observer?.disconnect();
      if (boardRef.current && jxgRef.current) jxgRef.current.JSXGraph.freeBoard(boardRef.current);
      boardRef.current = null;
    };
  }, [ready]);

  useEffect(() => {
    const board = boardRef.current;
    const JXG = jxgRef.current;
    if (!board || !JXG) return;
    board.suspendUpdate();
    objsRef.current.forEach((o) => {
      try {
        board.removeObject(o);
      } catch {}
    });
    objsRef.current = [];
    const add = (o) => objsRef.current.push(o);
    const safe = (fn) => (...a) => {
      try {
        const v = fn(...a);
        return typeof v === "number" ? v : NaN;
      } catch {
        return NaN;
      }
    };
    rows.forEach((row, i) => {
      const p = parsed[i];
      if (row.hidden) return;
      const color = COLORS[(row.ci ?? i) % COLORS.length];
      const common = { strokeColor: color, strokeWidth: 3, highlight: false, fixed: true, withLabel: false };
      try {
        if (p.kind === "fn") {
          const f = safe((x) => p.c.fn(x, 0, 0, V, F));
          add(board.create("functiongraph", [f], common));
          if (row.points) {
            const [x1, y1, x2, y2] = board.getBoundingBox();
            keyPoints(f, x1, x2, y2, y1).forEach((q) => {
              add(
                board.create("point", [q.x, q.y], {
                  name: `(${short(q.x)}, ${short(q.y)})`,
                  size: 4,
                  face: "o",
                  fillColor: "#ffffff",
                  strokeColor: color,
                  strokeWidth: 2,
                  fixed: true,
                  highlight: false,
                  showInfobox: false,
                  label: { offset: [8, 8], fontSize: 12, strokeColor: "#333333" },
                }),
              );
            });
          }
        } else if (p.kind === "vline") {
          const xv = safe(() => p.c.fn(0, 0, 0, V, F))();
          if (isFinite(xv)) add(board.create("line", [[xv, 0], [xv, 1]], { ...common, straightFirst: true, straightLast: true }));
        } else if (p.kind === "point") {
          const px = safe(() => p.cx.fn(0, 0, 0, V, F))();
          const py = safe(() => p.cy.fn(0, 0, 0, V, F))();
          if (isFinite(px) && isFinite(py)) add(board.create("point", [px, py], { name: `(${formatNumber(px)}, ${formatNumber(py)})`, size: 5, face: "o", fillColor: color, strokeColor: color, fixed: true, highlight: false, showInfobox: false, label: { offset: [10, 10], fontSize: 13, strokeColor: "#333333" } }));
        } else if (p.kind === "implicit") {
          add(board.create("implicitcurve", [safe((x, y) => p.L.fn(x, y, 0, V, F) - p.R.fn(x, y, 0, V, F))], { ...common, strokeWidth: 2.6 }));
        } else if (p.kind === "ineq") {
          const base = board.create("functiongraph", [safe((x) => p.c.fn(x, 0, 0, V, F))], { ...common, strokeWidth: 2.4, dash: p.op === "<" || p.op === ">" ? 2 : 0 });
          add(base);
          add(board.create("inequality", [base], { inverse: p.op === ">" || p.op === ">=", fillColor: color, fillOpacity: 0.22, highlight: false, fixed: true }));
        }
      } catch {}
    });
    board.unsuspendUpdate();
    board.update();
  }, [parsed, V, F, rows, boardTick, viewTick]);

  const update = useCallback((id, patch) => setRows((l) => l.map((r) => (r.id === id ? { ...r, ...patch } : r))), []);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setRows((list) =>
        list.map((r) => {
          const m = /^\s*([a-zA-Z])\s*=\s*(-?[\d.]+)\s*$/.exec(r.text);
          if (!m || m[1] !== playing) return r;
          const rg = ranges[playing] || { min: -10, max: 10 };
          let v = Number(m[2]) + (rg.max - rg.min) / 120;
          if (v > rg.max) v = rg.min;
          return { ...r, text: `${playing} = ${formatNumber(v)}`, latex: `${playing}=${formatNumber(v)}`, auto: false };
        }),
      );
    }, 40);
    return () => clearInterval(id);
  }, [playing, ranges]);

  useEffect(() => {
    if (!menu) return;
    const close = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenu(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [menu]);

  useEffect(() => {
    if (!savedOpen) return;
    const close = (e) => {
      if (savedRef.current && !savedRef.current.contains(e.target)) setSavedOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [savedOpen]);

  const register = useCallback((id, mf) => {
    if (mf) {
      fields.current[id] = mf;
      if (wantFocus.current === id) {
        wantFocus.current = null;
        requestAnimationFrame(() => mf.focus());
      }
    } else delete fields.current[id];
    setFieldTick((n) => n + 1);
  }, []);

  const addAfter = useCallback((afterId, text = "") => {
    const id = rowId++;
    wantFocus.current = id;
    setRows((l) => {
      const at = afterId == null ? l.length : l.findIndex((r) => r.id === afterId) + 1;
      const row = { id, text, latex: text ? null : "" };
      return [...l.slice(0, at), row, ...l.slice(at)];
    });
    return id;
  }, []);

  const remove = useCallback((id) => {
    setRows((l) => {
      const next = l.filter((r) => r.id !== id);
      return next.length ? next : [{ id: rowId++, text: "", latex: "" }];
    });
  }, []);

  const move = useCallback(
    (id, step) => {
      const at = rows.findIndex((r) => r.id === id);
      const next = rows[at + step];
      const mf = next && fields.current[next.id];
      if (!mf) return false;
      mf.focus();
      return true;
    },
    [rows],
  );

  const nextLetter = () => {
    const taken = new Set([...used, ...Object.keys(V)]);
    return LETTERS.find((c) => !taken.has(c)) ?? "k";
  };

  const addSlider = (insert) => {
    const name = nextLetter();
    const id = rowId++;
    setRows((l) => [...l, { id, text: `${name} = 1`, latex: `${name}=1` }]);
    const at = rows.findIndex((r) => r.id === kbId);
    const mf = insert && at >= 0 && parsed[at].kind !== "var" && parsed[at].kind !== "def" && fields.current[kbId];
    if (mf) mf.insert(name, { focus: true, format: "latex" });
    setMenu(false);
    setPanelOpen(true);
  };

  const addTemplate = (kind) => {
    setMenu(false);
    setPanelOpen(true);
    addAfter(null, TEMPLATES[kind]);
  };

  const loadExample = (key) => {
    setMenu(false);
    setPanelOpen(true);
    setRows(makeRows(EXAMPLES[key]));
  };

  const clearAll = () => {
    setRows([{ id: rowId++, text: "", latex: "" }]);
    setPlaying(null);
  };

  const toggleKb = () => {
    if (!panelOpen) {
      setPanelOpen(true);
      setKbOpen(true);
      return;
    }
    setKbOpen((v) => {
      try {
        localStorage.setItem(KB_KEY, v ? "0" : "1");
      } catch {}
      return !v;
    });
  };

  const writeSaved = (list) => {
    setSaved(list);
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(list));
    } catch {}
  };

  const saveGraph = () => {
    const keep = rows.filter((r) => r.text.trim());
    if (!keep.length) return;
    const name = saveName.trim() || t("studio.graph.untitled", { n: saved.length + 1 });
    const item = {
      id: Date.now(),
      name: name.slice(0, 40),
      rows: keep.map((r) => ({ text: r.text, latex: r.latex, hidden: !!r.hidden, ci: r.ci, points: !!r.points })),
      ranges,
    };
    writeSaved([item, ...saved].slice(0, 30));
    setSaveName("");
  };

  const openGraph = (item) => {
    setPlaying(null);
    setRanges(item.ranges || {});
    setRows(item.rows.map((r) => ({ id: rowId++, text: r.text, latex: r.latex ?? null, hidden: r.hidden, ci: r.ci, points: r.points })));
    setSavedOpen(false);
    setPanelOpen(true);
  };

  const deleteGraph = (id) => writeSaved(saved.filter((g) => g.id !== id));

  const save = () => {
    const board = boardRef.current;
    const host = hostRef.current;
    if (!board || !host) return;
    try {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = host.clientWidth * 2;
        canvas.height = host.clientHeight * 2;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => {
          if (!blob) return;
          const a = document.createElement("a");
          a.href = URL.createObjectURL(blob);
          a.download = "soki-graph.png";
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        });
      };
      img.src = board.renderer.dumpToDataURI(false);
    } catch {}
  };

  const enterRef = useRef(null);
  enterRef.current = () => addAfter(kbId);
  const target = useMemo(() => {
    const mf = kbId && fields.current[kbId];
    return mf ? { mf, onEnter: () => enterRef.current() } : null;
  }, [kbId, fieldTick]);

  const onFocus = (id, mf) => {
    setKbId(id);
    if (window.matchMedia("(pointer: coarse)").matches) setKbOpen(true);
    setTimeout(() => {
      const item = mf.closest("li");
      const list = item?.parentElement;
      if (!list) return;
      const a = item.getBoundingClientRect();
      const b = list.getBoundingClientRect();
      if (a.top < b.top) list.scrollTop -= b.top - a.top;
      else if (a.bottom > b.bottom) list.scrollTop += Math.min(a.bottom - b.bottom, a.top - b.top);
    }, 80);
  };

  const closeKb = () => {
    fields.current[kbId]?.blur();
    toggleKb();
  };

  const blank = rows.length === 1 && rows[0].text.trim() === "";
  const menuItems = [
    { id: "fn", icon: "functions", run: () => addTemplate("fn") },
    { id: "slider", icon: "tune", run: () => addSlider(false) },
    { id: "point", icon: "circle", run: () => addTemplate("point") },
    { id: "circle", icon: "target", run: () => addTemplate("circle") },
    { id: "ineq", icon: "sort", run: () => addTemplate("ineq") },
  ];

  return (
    <div className={styles.desmos} dir="ltr">
      <link rel="stylesheet" href="/studio/jsxgraph.css" precedence="default" />
      <aside className={styles.panel} data-open={panelOpen || undefined} data-kb={(kbOpen && !!target) || undefined}>
        <div className={styles.panelBar}>
          <div className={styles.addWrap} ref={menuRef}>
            <button type="button" className={styles.add} onClick={() => setMenu((v) => !v)} aria-expanded={menu} title={t("studio.graph.add")}>
              <Icon name="add" size={20} />
              <span>{t("studio.graph.addLabel")}</span>
            </button>
            {menu && (
              <div className={styles.menu} role="menu">
                {menuItems.map((m) => (
                  <button key={m.id} type="button" role="menuitem" onClick={m.run}>
                    <Icon name={m.icon} size={20} />
                    <span>{t(`studio.graph.new.${m.id}`)}</span>
                  </button>
                ))}
                <div className={styles.menuHead}>{t("studio.graph.examples")}</div>
                {Object.keys(EXAMPLES).map((k) => (
                  <button key={k} type="button" role="menuitem" onClick={() => loadExample(k)}>
                    <Icon name="lightbulb" size={20} />
                    <span>{t(`studio.graph.ex.${k}`)}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <span className={styles.grow} />
          <button type="button" className={styles.barBtn} data-on={kbOpen || undefined} onClick={toggleKb} title={t("studio.graph.keyboard")} aria-pressed={kbOpen}>
            <Icon name="keyboard" size={20} />
          </button>
          <div className={styles.addWrap} ref={savedRef}>
            <button type="button" className={styles.barBtn} data-on={savedOpen || undefined} onClick={() => setSavedOpen((v) => !v)} title={t("studio.graph.saved")} aria-expanded={savedOpen}>
              <Icon name="bookmark" size={20} />
            </button>
            {savedOpen && (
              <div className={styles.saved}>
                <form
                  className={styles.saveForm}
                  onSubmit={(e) => {
                    e.preventDefault();
                    saveGraph();
                  }}
                >
                  <input value={saveName} onChange={(e) => setSaveName(e.target.value)} maxLength={40} placeholder={t("studio.graph.saveName")} aria-label={t("studio.graph.saveName")} />
                  <button type="submit">{t("studio.graph.saveGraph")}</button>
                </form>
                {saved.length === 0 ? (
                  <p className={styles.savedEmpty}>{t("studio.graph.savedEmpty")}</p>
                ) : (
                  <ul>
                    {saved.map((g) => (
                      <li key={g.id}>
                        <button type="button" className={styles.savedOpen} onClick={() => openGraph(g)}>
                          <b>{g.name}</b>
                          <span>{g.rows.length}</span>
                        </button>
                        <button type="button" className={styles.savedDel} onClick={() => deleteGraph(g.id)} title={t("studio.graph.remove")} aria-label={t("studio.graph.remove")}>
                          <Icon name="close" size={18} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
          <button type="button" className={styles.barBtn} onClick={save} title={t("studio.graph.save")}>
            <Icon name="download" size={20} />
          </button>
          <button type="button" className={styles.barBtn} onClick={clearAll} title={t("studio.graph.clear")}>
            <Icon name="delete" size={20} />
          </button>
          <button type="button" className={`${styles.barBtn} ${styles.fold}`} onClick={() => setPanelOpen((v) => !v)} title={t("studio.graph.togglePanel")} aria-label={t("studio.graph.togglePanel")} aria-expanded={panelOpen}>
            <Icon name={panelOpen ? "expand" : "expandLess"} size={24} />
          </button>
        </div>
        <ol className={styles.rows}>
          {mlReady && rows.map((row, i) => {
            const p = parsed[i];
            const name = p.kind === "var" ? p.name : null;
            return (
              <Row
                key={row.id}
                row={row}
                index={i}
                p={p}
                value={name ? V[name] : undefined}
                color={COLORS[(row.ci ?? i) % COLORS.length]}
                active={kbId === row.id}
                range={ranges[name] || { min: -10, max: 10 }}
                playing={playing === name}
                register={register}
                t={t}
                on={{
                  input: (latex) => update(row.id, { latex, text: latexToText(latex), auto: false }),
                  enter: () => addAfter(row.id),
                  remove: () => remove(row.id),
                  move: (step) => move(row.id, step),
                  focus: (mf) => onFocus(row.id, mf),
                  hide: () => update(row.id, { hidden: !row.hidden }),
                  points: () => update(row.id, { points: !row.points }),
                  color: () => update(row.id, { ci: ((row.ci ?? i) + 1) % COLORS.length }),
                  range: (rg) => setRanges((r) => ({ ...r, [name]: rg })),
                  slider: (v) => update(row.id, { text: `${name} = ${formatNumber(v)}`, latex: `${name}=${formatNumber(v)}`, auto: false }),
                  play: () => setPlaying((x) => (x === name ? null : name)),
                }}
              />
            );
          })}
          {mlReady && blank && (
            <li className={styles.hint}>
              <b>{t("studio.graph.empty.title")}</b>
              <span>{t("studio.graph.empty.text")}</span>
              <div className={styles.chips}>
                {Object.keys(EXAMPLES).map((k) => (
                  <button key={k} type="button" onClick={() => loadExample(k)}>
                    {t(`studio.graph.ex.${k}`)}
                  </button>
                ))}
              </div>
            </li>
          )}
        </ol>
        {kbOpen && target && (
          <Keyboard
            key={kbId}
            target={target}
            collapsed={false}
            setCollapsed={() => {}}
            onClose={closeKb}
            t={t}
            tabs={GRAPH_TABS}
            inline
            suggest={false}
            textMode={false}
            extra={[{ id: "slider", icon: "tune", title: t("studio.graph.addSlider"), onClick: () => addSlider(true) }]}
          />
        )}
      </aside>
      <div className={styles.view}>
        <button type="button" className={styles.toggle} onClick={() => setPanelOpen((v) => !v)} title={t("studio.graph.togglePanel")}>
          <Icon name="functions" size={20} />
        </button>
        <div className={styles.tools}>
          <button type="button" onClick={() => boardRef.current?.zoomIn()} title={t("studio.graph.zoomIn")}>
            <Icon name="add" size={20} />
          </button>
          <button type="button" onClick={() => boardRef.current?.zoomOut()} title={t("studio.graph.zoomOut")}>
            <span className={styles.minus} />
          </button>
        </div>
        <div ref={hostRef} className={`jxgbox ${styles.board}`} />
      </div>
    </div>
  );
}
