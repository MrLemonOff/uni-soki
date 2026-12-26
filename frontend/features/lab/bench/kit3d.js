const FIXED = { orange: "#f08c1e", blue: "#3b82d9", red: "#e0483d", green: "#2f9e67", violet: "#8a5cf5", pink: "#e8489b", copper: "#c26a3d", metal: "#b9bec6", dark: "#2a2f3a", white: "#f6f5f0", wood: "#b98a55", yellow: "#f2c414", glass: "#a9d4ef", board: "#0f7a6b" };
const METALLIC = { r: 0.3, m: 0.7 };

let loading = null;

const script = (src) =>
  new Promise((done, fail) => {
    const el = document.createElement("script");
    el.src = src;
    el.onload = done;
    el.onerror = () => {
      el.remove();
      fail(new Error("load"));
    };
    document.head.appendChild(el);
  });

export function loadThree() {
  if (window.THREE?.OrbitControls) return Promise.resolve(window.THREE);
  loading ??= script("/lab3d/three.min.js")
    .then(() => script("/lab3d/OrbitControls.js"))
    .then(() => {
      window.THREE.ColorManagement.legacyMode = false;
      return window.THREE;
    })
    .catch((e) => {
      loading = null;
      throw e;
    });
  return loading;
}

export function createEngine(T, canvas, labels) {
  const R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  R.outputEncoding = T.sRGBEncoding;
  R.shadowMap.enabled = true;
  R.shadowMap.type = T.PCFSoftShadowMap;
  R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(30, 4 / 3, 0.5, 400);
  const ctl = new T.OrbitControls(cam, canvas);
  ctl.enablePan = false;
  ctl.enableZoom = true;
  ctl.maxPolarAngle = 1.56;
  scene.add(new T.HemisphereLight(0xffffff, 0xcfc8d8, 0.84));
  const sun = new T.DirectionalLight(0xfff6e4, 0.9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.04;
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 70 });
  sun.position.set(-9, 22, 12);
  scene.add(sun, sun.target);
  const floor = new T.Mesh(new T.PlaneGeometry(200, 200), new T.ShadowMaterial({ opacity: 0.17 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const mats = new Map();
  const V = (p) => new T.Vector3(p[0], p[1], p[2]);
  const UP = new T.Vector3(0, 1, 0);
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let root = null;
  let tags = [];
  let step = null;
  let view = null;
  let free = false;

  ctl.addEventListener("start", () => {
    free = true;
  });

  const hex = (c) => FIXED[c] || c;
  const mat = (c, o = {}) => {
    const key = c + JSON.stringify(o);
    if (!mats.has(key)) mats.set(key, new T.MeshStandardMaterial({ color: hex(c), roughness: o.r ?? 0.55, metalness: o.m ?? 0, transparent: o.o != null, opacity: o.o ?? 1, depthWrite: !(o.o < 0.7), emissive: o.e ? hex(c) : 0x000000, emissiveIntensity: o.e ?? 0, side: o.two ? T.DoubleSide : T.FrontSide }));
    return mats.get(key);
  };
  const own = (c, o) => {
    const m = mat(c, o).clone();
    m.userData.own = true;
    return m;
  };
  const put = (geo, m, x = 0, y = 0, z = 0, parent = root) => {
    const k = new T.Mesh(geo, m);
    k.position.set(x, y, z);
    k.castShadow = !m.transparent;
    k.receiveShadow = true;
    parent.add(k);
    return k;
  };

  let halo = null;
  const haloMap = () => {
    if (halo) return halo;
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const q = c.getContext("2d");
    const g = q.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,.95)");
    g.addColorStop(0.3, "rgba(255,255,255,.4)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    q.fillStyle = g;
    q.fillRect(0, 0, 128, 128);
    halo = new T.CanvasTexture(c);
    return halo;
  };

  const kit = {
    T,
    METALLIC,
    mat,
    own,
    paint(mesh, c) {
      mesh.material.color.set(hex(c));
      if (mesh.material.emissiveIntensity) mesh.material.emissive.set(hex(c));
    },
    group(x = 0, y = 0, z = 0, parent = root) {
      const g = new T.Group();
      g.position.set(x, y, z);
      parent.add(g);
      return g;
    },
    box: (w, h, d, c, x, y, z, o, parent) => put(new T.BoxGeometry(w, h, d), o?.own ? own(c, o) : mat(c, o), x, y, z, parent),
    ball: (r, c, x, y, z, o, parent) => put(new T.SphereGeometry(r, 26, 18), o?.own ? own(c, o) : mat(c, o), x, y, z, parent),
    cyl: (r, h, c, x, y, z, o, parent) => put(new T.CylinderGeometry(o?.top ?? r, r, h, 40, 1, !!o?.open), o?.own ? own(c, o) : mat(c, o), x, y, z, parent),
    ring: (r, w, c, x, y, z, o, parent) => put(new T.TorusGeometry(r, w, 10, 56), mat(c, o), x, y, z, parent),
    slab(w, h, d, c, x = 0, y = 0, z = 0, o, parent) {
      const r = Math.min(0.35, w / 3, d / 3);
      const a = w / 2;
      const b = d / 2;
      const s = new T.Shape();
      s.moveTo(-a + r, -b);
      s.lineTo(a - r, -b);
      s.quadraticCurveTo(a, -b, a, -b + r);
      s.lineTo(a, b - r);
      s.quadraticCurveTo(a, b, a - r, b);
      s.lineTo(-a + r, b);
      s.quadraticCurveTo(-a, b, -a, b - r);
      s.lineTo(-a, -b + r);
      s.quadraticCurveTo(-a, -b, -a + r, -b);
      const e = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 6 });
      e.rotateX(-Math.PI / 2);
      e.translate(0, -h / 2, 0);
      return put(e, o?.own ? own(c, o) : mat(c, o), x, y, z, parent);
    },
    tube(points, r, c, o, parent) {
      const curve = new T.CatmullRomCurve3(points.map(V), false, "centripetal");
      return put(new T.TubeGeometry(curve, Math.min(200, points.length * 4), r, 8), mat(c, o), 0, 0, 0, parent);
    },
    rod(r, c, o, parent) {
      const m = put(new T.CylinderGeometry(r, r, 1, 14), o?.own ? own(c, o) : mat(c, o), 0, 0, 0, parent);
      m.userData.set = (a, b) => {
        const from = V(a);
        const to = V(b);
        const len = from.distanceTo(to);
        m.visible = len > 0.001;
        if (!m.visible) return;
        m.position.copy(from).lerp(to, 0.5);
        m.scale.set(1, len, 1);
        m.quaternion.setFromUnitVectors(UP, to.sub(from).normalize());
      };
      return m;
    },
    link(a, b, r, c, o, parent) {
      const m = kit.rod(r, c, o, parent);
      m.userData.set(a, b);
      return m;
    },
    arrow(c, r = 0.07, o, parent) {
      const g = kit.group(0, 0, 0, parent);
      const body = put(new T.CylinderGeometry(r, r, 1, 12), mat(c, o), 0, 0.5, 0, g);
      const head = put(new T.ConeGeometry(r * 3, r * 7, 18), mat(c, o), 0, 1, 0, g);
      return {
        g,
        set(a, b) {
          const from = V(a);
          const dir = V(b).sub(from);
          const len = dir.length();
          g.visible = len > 0.05;
          if (!g.visible) return;
          const tip = Math.min(r * 7, len * 0.6);
          g.position.copy(from);
          g.quaternion.setFromUnitVectors(UP, dir.normalize());
          body.scale.y = len - tip;
          body.position.y = (len - tip) / 2;
          head.scale.setScalar(tip / (r * 7));
          head.position.y = len - tip / 2;
        },
      };
    },
    glow(c, size, x, y, z, parent = root) {
      const s = new T.Sprite(new T.SpriteMaterial({ map: haloMap(), color: hex(c), transparent: true, depthWrite: false }));
      s.material.userData.own = true;
      s.scale.set(size, size, 1);
      s.position.set(x, y, z);
      parent.add(s);
      return s;
    },
    sheet(nu, nv, at, colorAt, o = {}) {
      const pos = [];
      const col = [];
      const idx = [];
      const c = new T.Color();
      for (let i = 0; i <= nu; i += 1)
        for (let j = 0; j <= nv; j += 1) {
          const p = at(i / nu, j / nv);
          pos.push(...p);
          c.set(hex(colorAt(i / nu, j / nv, p)));
          col.push(c.r, c.g, c.b);
        }
      for (let i = 0; i < nu; i += 1)
        for (let j = 0; j < nv; j += 1) {
          const a = i * (nv + 1) + j;
          const b = a + nv + 1;
          idx.push(a, a + 1, b, b, a + 1, b + 1);
        }
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: T.DoubleSide, transparent: o.o != null, opacity: o.o ?? 1, depthWrite: !(o.o < 0.7) });
      m.userData.own = true;
      return put(g, m, 0, 0, 0, o.parent ?? root);
    },
    tag(text, p, c, { normal, parent } = {}) {
      const el = document.createElement("span");
      el.textContent = text;
      if (c) el.style.setProperty("--tag", hex(c));
      labels.appendChild(el);
      const tag = {
        el,
        p: V(p),
        n: normal ? V(normal) : null,
        parent,
        on: true,
        at(x, y, z) {
          tag.p.set(x, y, z);
        },
        say(s) {
          if (el.textContent !== s) el.textContent = s;
        },
      };
      tags.push(tag);
      return tag;
    },
  };

  const clear = () => {
    if (!root) return;
    scene.remove(root);
    root.traverse((m) => {
      m.geometry?.dispose();
      if (m.material?.userData.own) m.material.dispose();
    });
    labels.textContent = "";
    tags = [];
  };

  const aim = (sway = 0) => {
    const [x, y, z] = view.at;
    const d = (view.r / Math.tan((cam.fov * Math.PI) / 360) / Math.min(1, cam.aspect * 0.9)) * 1.02;
    const az = ((view.az + sway) * Math.PI) / 180;
    const el = (view.el * Math.PI) / 180;
    cam.position.set(x + d * Math.sin(az) * Math.cos(el), y + d * Math.sin(el), z + d * Math.cos(az) * Math.cos(el));
    ctl.target.set(x, y, z);
    ctl.minDistance = d * 0.3;
    ctl.maxDistance = d * 2.2;
    cam.lookAt(x, y, z);
  };

  const tmp = new T.Vector3();
  const nor = new T.Vector3();
  const place = (w, h) => {
    for (const t of tags) {
      tmp.copy(t.p);
      if (t.parent) t.parent.localToWorld(tmp);
      let hidden = !t.on;
      if (!hidden && t.n) {
        nor.copy(t.n);
        if (t.parent) nor.transformDirection(t.parent.matrixWorld);
        hidden = nor.dot(cam.position.clone().sub(tmp)) < 0.6;
      }
      tmp.project(cam);
      if (hidden || tmp.z > 1) {
        t.el.style.visibility = "hidden";
        continue;
      }
      const half = t.el.offsetWidth / 2 + 4;
      const x = Math.min(w - half, Math.max(half, ((tmp.x + 1) / 2) * w));
      const y = Math.min(h - 14, Math.max(14, ((1 - tmp.y) / 2) * h));
      t.el.style.visibility = "visible";
      t.el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    }
  };

  let size = "";
  return {
    show(exp, values, data, word) {
      clear();
      root = new T.Group();
      scene.add(root);
      if (view !== exp.view) {
        view = exp.view;
        free = false;
        size = "";
      }
      step = exp.build(kit, values, data, word);
    },
    home() {
      free = false;
    },
    frame(time, now) {
      const w = canvas.parentElement.clientWidth;
      const h = canvas.parentElement.clientHeight;
      if (!w || !h || !root) return;
      if (size !== `${w}x${h}`) {
        size = `${w}x${h}`;
        R.setSize(w, h, false);
        cam.aspect = w / h;
        cam.updateProjectionMatrix();
        if (!free) aim();
      }
      if (!free) aim(calm ? 0 : Math.sin(now / 4200) * 9);
      step?.(time);
      scene.updateMatrixWorld();
      R.render(scene, cam);
      place(w, h);
    },
    dispose() {
      clear();
      ctl.dispose();
      mats.forEach((m) => m.dispose());
      halo?.dispose();
      R.dispose();
      R.forceContextLoss();
    },
  };
}
