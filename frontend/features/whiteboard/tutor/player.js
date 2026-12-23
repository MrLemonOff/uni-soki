import { createLayout, unionElements } from "./layout.js";

const nonce = () => Math.floor(Math.random() * 2 ** 31);

const bump = (el, patch) => ({ ...el, ...patch, version: el.version + 1, versionNonce: nonce(), updated: Date.now() });

export function viewOf(api) {
  const state = api.getAppState();
  const zoom = state.zoom.value;
  return { x: -state.scrollX, y: -state.scrollY, width: state.width / zoom, height: state.height / zoom, zoom };
}

let glide = 0;

export function scrollTo(api, rect, columnWidth, force = false) {
  const state = api.getAppState();
  if (state.newElement || state.selectedElementsAreBeingDragged) return;
  const view = viewOf(api);
  const margin = 60 / view.zoom;
  const inside = rect.x >= view.x && rect.x + rect.width <= view.x + view.width && rect.y >= view.y + margin && rect.y + rect.height <= view.y + view.height - margin;
  if (inside && !force) return;
  const wide = Math.max(columnWidth ?? 0, rect.width);
  const fit = (state.width - 32) / (wide + 30);
  const zoom = force ? Math.max(0.3, Math.min(fit, 1.25)) : Math.max(0.3, Math.min(Math.max(view.zoom, 0.8), fit, 1.4));
  const height = state.height / zoom;
  const scrollX = state.width / 2 / zoom - (rect.x + rect.width / 2);
  const scrollY = rect.height > height * 0.55 ? 90 / zoom - rect.y : height * 0.62 - (rect.y + rect.height);
  const from = { x: state.scrollX, y: state.scrollY, z: view.zoom };
  const began = performance.now();
  cancelAnimationFrame(glide);
  const move = (now) => {
    const t = Math.min(1, Math.max(0, (now - began) / 320));
    const k = 1 - (1 - t) ** 3;
    api.updateScene({ appState: { scrollX: from.x + (scrollX - from.x) * k, scrollY: from.y + (scrollY - from.y) * k, zoom: { value: from.z + (zoom - from.z) * k } } });
    if (t < 1) glide = requestAnimationFrame(move);
  };
  if (document.visibilityState === "hidden") move(began + 320);
  else glide = requestAnimationFrame(move);
}

export function createPlayer({ api, expl, refs, narrow, question, onState }) {
  const layout = createLayout({ expl, narrow, elements: () => api.getSceneElementsIncludingDeleted(), view: () => viewOf(api) });
  scrollTo(api, layout.prepare(question), layout.width, true);
  const steps = [];
  const plans = [];
  let drawn = 0;
  let playing = true;
  let once = false;
  let instant = false;
  let ended = false;
  let stopped = false;
  let finished = false;
  let running = false;
  let generation = 0;
  let waiting = null;
  let sleeping = null;

  const report = () => onState({ expl, playing, drawn, total: steps.length, finished, streaming: !ended });
  const feed = () => {
    waiting?.();
    waiting = null;
  };
  const nudge = () => {
    sleeping?.();
    sleeping = null;
    feed();
  };
  const nap = (ms) => new Promise((resolve) => {
    const done = () => {
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(done, ms);
    sleeping = done;
  });
  const hold = () => new Promise((resolve) => {
    waiting = resolve;
  });

  const write = (elements, captureUpdate = "EVENTUALLY") => api.updateScene({ elements, captureUpdate });
  const all = () => api.getSceneElementsIncludingDeleted();
  const patch = (id, change) => write(all().map((el) => (el.id === id ? bump(el, change) : el)));
  const add = (element) => {
    const current = all();
    const found = current.find((el) => el.id === element.id);
    if (found) write(current.map((el) => (el.id === element.id ? bump(found, { isDeleted: false, text: element.text, originalText: element.originalText }) : el)));
    else write([...current, element]);
  };

  // Lines and arrows are drawn stroke by stroke; boxes and circles grow into place (a hand-drawn feel).
  const cut = (pts, t) => {
    const len = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
    let left = len.reduce((a, b) => a + b, 0) * t;
    const out = [pts[0]];
    for (let i = 0; i < len.length; i += 1) {
      if (left >= len[i]) { out.push(pts[i + 1]); left -= len[i]; continue; }
      const k = len[i] ? left / len[i] : 0;
      out.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]);
      break;
    }
    return out;
  };
  const extent = (pts) => ({ width: Math.max(...pts.map((p) => p[0])) - Math.min(...pts.map((p) => p[0])), height: Math.max(...pts.map((p) => p[1])) - Math.min(...pts.map((p) => p[1])) });
  async function sketch(element, turn) {
    const frames = element.points?.length > 8 ? 14 : 7;
    const first = element.points ? { points: cut(element.points, 1 / frames) } : { opacity: 15 };
    add({ ...element, ...first, ...(element.points ? extent(first.points) : {}) });
    for (let i = 2; i < frames && turn === generation && !instant; i += 1) {
      await nap(34);
      const t = i / frames;
      if (element.points) {
        const points = cut(element.points, t);
        patch(element.id, { points, ...extent(points) });
      } else {
        const w = element.width * (0.4 + 0.6 * t);
        const h = element.height * (0.4 + 0.6 * t);
        patch(element.id, { opacity: Math.round(100 * t), width: w, height: h, x: element.x + (element.width - w) / 2, y: element.y + (element.height - h) / 2 });
      }
    }
    patch(element.id, element.points ? { points: element.points, ...extent(element.points) } : { opacity: element.opacity ?? 100, width: element.width, height: element.height, x: element.x, y: element.y });
  }

  async function reveal(plan, turn) {
    if (plan.files.length) api.addFiles(plan.files);
    const area = plan.elements.length ? unionElements(plan.elements) : null;
    if (area) scrollTo(api, area, layout.width, true);
    const gap = Math.min(130, 900 / Math.max(1, plan.elements.length));
    for (const element of plan.elements) {
      while (!playing && !once && !instant && turn === generation) await hold();
      if (turn !== generation) return false;
      if (!instant && ["line", "arrow", "rectangle", "ellipse", "diamond"].includes(element.type) && element.customData?.sokiTutor && !element.containerId) {
        await sketch(element, turn);
        await nap(50);
        continue;
      }
      if (instant || element.type !== "text" || element.text.length < 8) {
        add(element);
        if (!instant) await nap(gap);
        continue;
      }
      const tokens = element.text.split(/(?<=[ \n])/);
      const pace = Math.max(28, Math.min(70, 1500 / tokens.length));
      add({ ...element, text: tokens[0] });
      for (let i = 2; i <= tokens.length && !instant && turn === generation; i += 1) {
        await nap(pace);
        patch(element.id, { text: tokens.slice(0, i).join("") });
      }
      patch(element.id, { text: element.text });
    }
    return true;
  }

  async function run() {
    if (running) return;
    running = true;
    const turn = generation;
    while (turn === generation) {
      if (drawn < steps.length && (playing || once || instant)) {
        const index = drawn;
        if (!plans[index]) {
          try {
            plans[index] = await layout.plan(steps[index], refs);
          } catch (err) {
            console.warn("[soki-tutor] Could not draw a step:", err?.message ?? err);
            plans[index] = { elements: [], files: [] };
          }
          if (turn !== generation) break;
        }
        const complete = await reveal(plans[index], turn);
        if (!complete) break;
        drawn = index + 1;
        const single = once;
        once = false;
        report();
        if (!instant && !single && drawn < steps.length) await nap(Math.min(7000, 1200 + (steps[index].say?.length ?? 0) * 28));
      } else if (ended && drawn >= steps.length) {
        finished = true;
        write(all().slice(), "IMMEDIATELY");
        report();
        break;
      } else await hold();
    }
    if (turn === generation) running = false;
  }

  const restart = () => {
    finished = false;
    run();
  };

  return {
    expl,
    push(step) {
      if (stopped) return;
      steps.push(step);
      report();
      feed();
      run();
    },
    end() {
      ended = true;
      report();
      feed();
      run();
    },
    pause() {
      playing = false;
      report();
    },
    resume() {
      playing = true;
      report();
      nudge();
    },
    next() {
      playing = false;
      once = true;
      report();
      nudge();
      if (finished) once = false;
    },
    skip() {
      instant = true;
      playing = true;
      report();
      nudge();
    },
    stop() {
      stopped = true;
      ended = true;
      steps.length = Math.min(steps.length, drawn + 1);
      instant = true;
      report();
      nudge();
      run();
    },
    replay() {
      generation += 1;
      running = false;
      nudge();
      const ids = new Set(plans.flatMap((p) => p?.elements.map((el) => el.id) ?? []));
      write(all().map((el) => (ids.has(el.id) && !el.isDeleted ? bump(el, { isDeleted: true }) : el)));
      drawn = 0;
      playing = true;
      once = false;
      instant = false;
      report();
      restart();
    },
    show(id) {
      const elements = all().filter((el) => !el.isDeleted && el.customData?.sokiTutor?.step === id);
      if (elements.length) scrollTo(api, unionElements(elements), layout.width, true);
    },
    dispose() {
      generation += 1;
      nudge();
    },
  };
}

export function removeExplanation(api, expl) {
  const elements = api.getSceneElementsIncludingDeleted();
  if (!elements.some((el) => !el.isDeleted && el.customData?.sokiTutor?.expl === expl)) return false;
  api.updateScene({ elements: elements.map((el) => (el.customData?.sokiTutor?.expl === expl && !el.isDeleted ? bump(el, { isDeleted: true }) : el)), captureUpdate: "IMMEDIATELY" });
  return true;
}

export function showStep(api, step) {
  const elements = api.getSceneElements().filter((el) => el.customData?.sokiTutor?.step === step.id && el.customData.sokiTutor.expl === step.expl);
  if (elements.length) scrollTo(api, unionElements(elements), elements[0].customData.sokiTutor.width, true);
}
