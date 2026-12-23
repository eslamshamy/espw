// Pocket: a small seven-sided room under a sky of sand. The arrow pad turns you
// between seven stations; objects that light up open terminal windows.
// Canvas 2D with a tiny mesh renderer (near-plane clipping, painter's sort),
// lit by a warm desk lamp, a soft key and the accent strip, with contact
// shadows, depth fog, a leaning camera and a few toys: the lamp switches,
// the books wobble, and clicking the sky blows its sand about.
window.Pocket = (function () {
  const PK = { active: false, onOpen: null, onStation: null };
  const ACC = window.ACCENT;
  const N = 7, STEP = (Math.PI * 2) / N, AP = 4.7;          // stations, angle step, wall apothem
  const NEAR = 0.08, LENS = 0.7, BACK = 2.1;
  let cv, ctx, W = 0, H = 0, dpr = 1, raf = 0, t0 = performance.now();
  let yaw = 0, tyaw = 0, st = 0;                             // current / target yaw, station index
  let mx = 0.5, my = 0.5, smx = 0.5, smy = 0.5, px = -1, py = -1, hover = -1, hulls = [];
  const drag = { on: false, x: 0, yaw: 0, moved: 0, lx: 0, lt: 0, v: 0 };
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let lastYa = 0, zoom = 0, zoomT = 0, lampOn = true, lampK = 1, lampScr = null, hoverLamp = false;
  let wobT = -10, kickT = -10, prevHover = -1;
  const lift = [0, 0, 0, 0, 0, 0, 0], rings = [], books = [], shadows = [];
  const BG = BM.light ? [232, 232, 230] : [8, 9, 11], WARMLT = [1, 0.84, 0.6];
  // the sand in the sky: a click blows it away from that place, then it drifts home
  let kickX = 0, kickY = 0;

  const STATIONS = [
    { id: "about", name: "About me", tag: "about me" },
    { id: "works", name: "My works", tag: "works/" },
    { id: "research", name: "Research", tag: "research" },
    { id: "fab", name: "Fabrication", tag: "fab lab" },
    { id: "contact", name: "Contact", tag: "contact" },
    { id: "arcade", name: "Arcade", tag: "insert coin" },
    { id: "tv", name: "Television", tag: "Dessau GP" },
  ];
  PK.STATIONS = STATIONS;

  /* ---------------- meshes ---------------- */
  const BOX = { v: [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],
    f: [[0,3,2,1],[4,5,6,7],[0,1,5,4],[2,3,7,6],[1,2,6,5],[0,4,7,3]] };
  const lathe = (n, prof) => {
    const v = [], f = [];
    prof.forEach(([r, y]) => { for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832; v.push([Math.cos(a) * r, y, Math.sin(a) * r]); } });
    for (let k = 0; k < prof.length - 1; k++) for (let i = 0; i < n; i++)
      f.push([k * n + i, (k + 1) * n + i, (k + 1) * n + ((i + 1) % n), k * n + ((i + 1) % n)]);
    if (prof[0][0] > 0) f.push([...Array(n).keys()]);
    const top = prof.length - 1;
    if (prof[top][0] > 0) f.push([...Array(n).keys()].map((i) => top * n + (n - 1 - i)));
    return { v, f };
  };
  const CYL = lathe(14, [[1, -1], [1, 1]]);
  const CONE = lathe(14, [[1, -1], [0.25, 1]]);
  const VASE = lathe(14, [[0.55, -1], [0.95, -0.5], [0.7, 0.1], [0.4, 0.6], [0.55, 1]]);
  const ICO = (() => {
    const t = (1 + Math.sqrt(5)) / 2;
    const v = [[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]];
    const f = [[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
    return { v, f };
  })();

  /* ---------------- scene ---------------- */
  const dir = (a) => [Math.sin(a), 0, Math.cos(a)];
  const rgt = (a) => [-Math.cos(a), 0, Math.sin(a)];
  const rot3 = (v, r) => {
    let [x, y, z] = v, c, s;
    if (r[0]) { c = Math.cos(r[0]); s = Math.sin(r[0]); [y, z] = [y * c - z * s, y * s + z * c]; }
    if (r[1]) { c = Math.cos(r[1]); s = Math.sin(r[1]); [x, z] = [x * c + z * s, -x * s + z * c]; }
    if (r[2]) { c = Math.cos(r[2]); s = Math.sin(r[2]); [x, y] = [x * c - y * s, x * s + y * c]; }
    return [x, y, z];
  };
  const objs = [];
  // place a mesh in a station's frame: u right, v up, w toward the wall
  function put(s, mesh, c, size, o = {}) {
    const a = s * STEP, D = dir(a), R = rgt(a);
    const xf = (p, tilt) => {
      let q = rot3([p[0] * size[0], p[1] * size[1], p[2] * size[2]], o.rot || [0, 0, 0]);
      if (tilt) { const y0 = q[1] + size[1], cs = Math.cos(tilt), sn = Math.sin(tilt); q = [q[0] * cs - y0 * sn, q[0] * sn + y0 * cs - size[1], q[2]]; }
      const u = q[0] + c[0], v = q[1] + c[1], w = q[2] + c[2];
      return [R[0] * u + D[0] * w, v, R[2] * u + D[2] * w];
    };
    const ob = Object.assign({ mesh, xf, col: o.col || FURN, g: o.g == null ? -1 : o.g }, o);
    objs.push(ob);
    return ob;
  }
  const WALL = BM.light ? [214, 213, 209] : [32, 32, 35], FLOOR = BM.light ? [200, 199, 195] : [19, 19, 21], FURN = [190, 186, 177], DARK = BM.light ? [96, 96, 102] : [46, 46, 50], WARM = [150, 138, 120], INK = [14, 14, 16];

  function build() {
    const D = window.DATA;
    // walls: six panels and a lit strip along the top
    for (let s = 0; s < N; s++) {
      const half = AP * Math.tan(Math.PI / N) + 0.05;
      put(s, BOX, [0, 1.2, AP + 0.06], [half, 1.2, 0.06], { col: WALL, wall: true });
      put(s, BOX, [0, 2.42, AP], [half, 0.02, 0.02], { col: ACC, glow: true, wall: true });
      put(s, BOX, [0, 0.05, AP - 0.02], [half, 0.05, 0.02], { col: DARK, wall: true });
    }
    // 0 ABOUT: desk, monitor with the portrait, chair, lamp, mug
    let g = 0;
    put(0, BOX, [0, 0.74, 3.95], [0.85, 0.025, 0.38], { col: WARM, g });
    for (const [u, w] of [[-0.8, 3.62], [0.8, 3.62], [-0.8, 4.28], [0.8, 4.28]]) put(0, BOX, [u, 0.37, w], [0.025, 0.37, 0.025], { col: DARK, g });
    put(0, BOX, [0.05, 1.13, 4.1], [0.36, 0.24, 0.03], { col: INK, g, img: "portrait.webp" });
    put(0, BOX, [0.05, 0.84, 4.12], [0.04, 0.1, 0.04], { col: DARK, g });
    put(0, BOX, [0.05, 0.775, 3.78], [0.24, 0.012, 0.08], { col: FURN, g });
    put(0, CYL, [0.5, 0.82, 3.75], [0.045, 0.06, 0.045], { col: ACC, g });
    put(0, CYL, [-0.62, 0.95, 4.05], [0.012, 0.22, 0.012], { col: DARK, g });
    put(0, CONE, [-0.62, 1.22, 4.05], [0.12, 0.08, 0.12], { col: FURN, g, rot: [Math.PI, 0, 0] });
    put(0, BOX, [-0.05, 0.46, 3.2], [0.26, 0.03, 0.25], { col: DARK, g });
    put(0, BOX, [-0.05, 0.82, 2.96], [0.26, 0.32, 0.03], { col: DARK, g });
    put(0, CYL, [-0.05, 0.24, 3.2], [0.03, 0.22, 0.03], { col: FURN, g });
    put(0, BOX, [-0.05, 0.03, 3.2], [0.3, 0.02, 0.3], { col: FURN, g, rot: [0, 0.78, 0] });
    // 1 WORKS: a wall of framed projects over a low console
    g = 1;
    const withImg = D.projects.filter((p) => p.img).slice(0, 6);
    withImg.forEach((p, i) => {
      const u = (i % 3 - 1) * 0.86, v = i < 3 ? 1.85 : 1.25;
      put(1, BOX, [u, v, 4.55], [0.38, 0.26, 0.03], { col: INK, g, img: p.img });
    });
    put(1, BOX, [0, 0.36, 4.3], [1.25, 0.36, 0.3], { col: DARK, g });
    put(1, BOX, [0, 0.73, 4.3], [1.27, 0.015, 0.32], { col: FURN, g });
    put(1, CYL, [0.85, 0.82, 4.25], [0.08, 0.08, 0.08], { col: FURN, g });
    // 2 RESEARCH: a bookshelf and a lectern with the thesis open
    g = 2;
    const sw = 0.85, sh = 1.05, sd = 0.18, sz = 4.4;
    put(2, BOX, [-sw, sh, sz], [0.025, sh, sd], { col: WARM, g });
    put(2, BOX, [sw, sh, sz], [0.025, sh, sd], { col: WARM, g });
    for (let k = 0; k < 5; k++) put(2, BOX, [0, 0.02 + k * 0.52, sz], [sw, 0.018, sd], { col: WARM, g });
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const BOOK = [[60, 60, 66], [120, 112, 100], [180, 176, 166], [90, 40, 36], [40, 52, 70], ACC];
    for (let k = 0; k < 4; k++) {
      let u = -sw + 0.06;
      while (u < sw - 0.12) {
        const bw = 0.03 + rnd() * 0.035, bh = 0.16 + rnd() * 0.17;
        if (rnd() < 0.12) { u += 0.1; continue; }
        books.push(put(2, BOX, [u + bw, 0.04 + k * 0.52 + bh, sz - 0.02], [bw, bh, 0.13 + rnd() * 0.03], { col: BOOK[(rnd() * (k === 1 ? 6 : 5)) | 0], g, book: true }));
        u += bw * 2 + 0.006;
      }
    }
    put(2, BOX, [0.0, 0.5, 3.45], [0.05, 0.5, 0.05], { col: DARK, g });
    put(2, BOX, [-0.17, 1.05, 3.45], [0.17, 0.01, 0.14], { col: FURN, g, rot: [0, 0, 0.18] });
    put(2, BOX, [0.17, 1.05, 3.45], [0.17, 0.01, 0.14], { col: FURN, g, rot: [0, 0, -0.18] });
    // 3 FABRICATION: bench, printer with a moving head, a printed vase, spool
    g = 3;
    put(3, BOX, [0, 0.78, 4.05], [0.95, 0.03, 0.42], { col: WARM, g });
    for (const [u, w] of [[-0.9, 3.7], [0.9, 3.7], [-0.9, 4.4], [0.9, 4.4]]) put(3, BOX, [u, 0.39, w], [0.03, 0.39, 0.03], { col: DARK, g });
    put(3, BOX, [0.05, 0.84, 4.1], [0.32, 0.03, 0.3], { col: DARK, g });
    for (const [u, w] of [[-0.26, 3.84], [0.36, 3.84], [-0.26, 4.36], [0.36, 4.36]]) put(3, BOX, [u, 1.18, w], [0.018, 0.34, 0.018], { col: FURN, g });
    put(3, BOX, [0.05, 1.53, 4.1], [0.33, 0.02, 0.29], { col: FURN, g });
    put(3, VASE, [0.05, 1.02, 4.1], [0.09, 0.15, 0.09], { col: [236, 235, 230], g });
    put(3, BOX, [0.05, 1.3, 4.1], [0.06, 0.04, 0.05], { col: ACC, g, anim: (t) => [Math.sin(t * 1.6) * 0.18, 0, Math.cos(t * 1.1) * 0.12] });
    put(3, CYL, [-0.62, 0.97, 4.1], [0.15, 0.04, 0.15], { col: ACC, g, rot: [Math.PI / 2, 0, 0] });
    put(3, CYL, [0.7, 0.86, 3.9], [0.1, 0.05, 0.1], { col: FURN, g });
    // 4 CONTACT: plinth with an old telephone, and a filing cabinet
    g = 4;
    put(4, BOX, [-0.3, 0.5, 4.0], [0.28, 0.5, 0.28], { col: DARK, g });
    put(4, BOX, [-0.3, 1.07, 4.0], [0.17, 0.06, 0.13], { col: [210, 60, 44], g });
    put(4, CYL, [-0.3, 1.17, 4.0], [0.035, 0.17, 0.035], { col: [210, 60, 44], g, rot: [0, 0, Math.PI / 2] });
    put(4, CYL, [-0.3, 1.135, 3.89], [0.06, 0.008, 0.06], { col: FURN, g, rot: [Math.PI / 2 - 0.4, 0, 0] });
    put(4, BOX, [0.55, 0.6, 4.25], [0.3, 0.6, 0.32], { col: [96, 100, 92], g });
    for (let k = 0; k < 3; k++) put(4, BOX, [0.55, 0.25 + k * 0.38, 3.92], [0.12, 0.018, 0.012], { col: FURN, g });
    // 5 ARCADE: a cabinet with a lit screen and marquee
    g = 5;
    put(5, BOX, [0, 0.55, 4.15], [0.36, 0.55, 0.32], { col: INK, g });
    put(5, BOX, [0, 1.38, 4.25], [0.36, 0.3, 0.22], { col: INK, g });
    put(5, BOX, [0, 1.36, 4.02], [0.29, 0.22, 0.01], { col: [16, 30, 8], g, screen: true, rot: [-0.18, 0, 0] });
    put(5, BOX, [0, 1.06, 3.92], [0.36, 0.025, 0.16], { col: DARK, g, rot: [0.25, 0, 0] });
    put(5, BOX, [0, 1.8, 4.18], [0.37, 0.09, 0.2], { col: ACC, g, glow: true });
    put(5, CYL, [-0.12, 1.11, 3.86], [0.02, 0.05, 0.02], { col: [210, 60, 44], g });
    put(5, CYL, [0.1, 1.1, 3.88], [0.03, 0.012, 0.03], { col: FURN, g });
    // 6 TELEVISION: an old set on a low shelf, a console on the floor and a cushion to sit on
    g = 6;
    put(6, BOX, [0, 0.28, 4.15], [0.95, 0.28, 0.32], { col: WARM, g });
    put(6, BOX, [-0.42, 0.28, 3.825], [0.4, 0.2, 0.01], { col: DARK, g, near: 0.45 });
    put(6, BOX, [0.42, 0.28, 3.825], [0.4, 0.2, 0.01], { col: DARK, g, near: 0.45 });
    put(6, BOX, [0, 1.02, 4.2], [0.6, 0.45, 0.3], { col: [74, 74, 80], g });
    put(6, BOX, [0, 1.02, 3.89], [0.62, 0.47, 0.02], { col: [104, 104, 110], g, near: 0.3 });
    put(6, BOX, [-0.02, 1.07, 3.865], [0.5, 0.36, 0.008], { col: [16, 20, 40], g, near: 0.4, screen: "gp" });
    put(6, CYL, [0.44, 0.63, 3.86], [0.028, 0.012, 0.028], { col: DARK, g, near: 0.6, rot: [Math.PI / 2, 0, 0] });
    put(6, BOX, [-0.46, 0.63, 3.86], [0.02, 0.012, 0.01], { col: [220, 60, 44], g, near: 0.6, glow: true });
    put(6, CYL, [-0.16, 1.7, 4.2], [0.008, 0.27, 0.008], { col: FURN, g, rot: [0, 0, 0.5] });
    put(6, CYL, [0.16, 1.7, 4.2], [0.008, 0.27, 0.008], { col: FURN, g, rot: [0, 0, -0.5] });
    put(6, BOX, [0.4, 0.05, 3.4], [0.17, 0.05, 0.13], { col: [150, 148, 142], g });
    put(6, BOX, [-0.08, 0.03, 3.05], [0.09, 0.025, 0.05], { col: ACC, g, rot: [0, 0.4, 0] });
    put(6, CYL, [-0.55, 0.08, 3.05], [0.3, 0.08, 0.3], { col: [210, 60, 44], g });
    // bake static geometry
    for (const o of objs) if (o.xf && !o.anim) o.faces = facesOf(o, o.xf);
    // contact shadows: a soft footprint under everything that stands on the floor,
    // and a wide one under each station's furniture
    const grp = STATIONS.map(() => [1e9, -1e9, 1e9, -1e9]);
    for (const o of objs) {
      if (!o.xf || o.wall || o.g < 0) continue;
      const wv = o.mesh.v.map((q) => o.xf(q));
      const ys = wv.map((v) => v[1]), xs = wv.map((v) => v[0]), zs = wv.map((v) => v[2]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
      const G = grp[o.g]; G[0] = Math.min(G[0], x0); G[1] = Math.max(G[1], x1); G[2] = Math.min(G[2], z0); G[3] = Math.max(G[3], z1);
      if (Math.min(...ys) < 0.08) shadows.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, rx: (x1 - x0) / 2 + 0.1, rz: (z1 - z0) / 2 + 0.1, a: 0.55 });
    }
    grp.forEach((G) => { if (G[0] < 1e8) shadows.unshift({ x: (G[0] + G[1]) / 2, z: (G[2] + G[3]) / 2, rx: (G[1] - G[0]) / 2 + 0.35, rz: (G[3] - G[2]) / 2 + 0.35, a: 0.4 }); });
  }

  function facesOf(o, xf) {
    const wv = o.mesh.v.map((p) => xf(p));
    const cen = wv.reduce((a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], [0, 0, 0]).map((v) => v / wv.length);
    return o.mesh.f.map((q, fi) => {
      const pts = q.map((i) => wv[i]);
      const A = pts[0], B = pts[1], C = pts[2];
      let n = [(B[1] - A[1]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[1] - A[1]), (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]), (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])];
      const nl = Math.hypot(...n) || 1; n = n.map((v) => v / nl);
      const fc = pts.reduce((a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], [0, 0, 0]).map((v) => v / pts.length);
      if ((fc[0] - cen[0]) * n[0] + (fc[1] - cen[1]) * n[1] + (fc[2] - cen[2]) * n[2] < 0) n = n.map((v) => -v);
      // face 0 of a box is its front (toward the room centre): it carries the image
      return { pts, n, fc, front: o.mesh === BOX && fi === 0 };
    });
  }

  /* ---------------- images ---------------- */
  const imgs = {};
  const img = (src) => {
    if (!src) return null;
    if (!imgs[src]) { imgs[src] = new Image(); imgs[src].src = "img/" + src; }
    const im = imgs[src];
    return im.complete && im.naturalWidth ? im : null;
  };

  /* ---------------- frame ---------------- */
  const LIGHT = (() => { const l = [0.35, 0.85, -0.4], n = Math.hypot(...l); return l.map((v) => v / n); })();
  function clip(vs) {
    const out = [];
    for (let i = 0; i < vs.length; i++) {
      const a = vs[i], b = vs[(i + 1) % vs.length], ai = a[2] >= NEAR, bi = b[2] >= NEAR;
      if (ai) out.push(a);
      if (ai !== bi) { const k = (NEAR - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, NEAR]); }
    }
    return out;
  }
  function hull(pts) {
    if (pts.length < 3) return pts;
    const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }
  const inPoly = (x, y, h) => {
    let inside = false;
    for (let i = 0, j = h.length - 1; i < h.length; j = i++) {
      const [xi, yi] = h[i], [xj, yj] = h[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  };

  // what the television shows until someone sits down: a road at dusk and the name of the game
  function gpScreen(x, y, w, h, t) {
    const c = ctx, B = (a, b, p, q, col) => { c.fillStyle = col; c.fillRect(x + a * w, y + b * h, p * w + 0.6, q * h + 0.6); };
    ["#171c44", "#3b2f63", "#8d4a62", "#e08a54"].forEach((k, i) => B(0, i * 0.13, 1, 0.13, k));
    c.fillStyle = "#ffdf9a"; c.beginPath(); c.arc(x + w * 0.3, y + h * 0.5, w * 0.06, 0, 7); c.fill();
    B(0, 0.52, 1, 0.48, "#46552f");
    const run = calm ? 0 : t * 1.6;
    for (let i = 0; i < 12; i++) { const a = i / 12, b = (i + 1) / 12, wd = 0.03 + a * a * 0.62 + 0.02, z = Math.floor(1 / (a + 0.12) * 1.4 + run) % 2; const cx = 0.5 + (1 - a) * (1 - a) * 0.12;
      B(cx - wd / 2 - wd * 0.07, 0.52 + a * 0.48, wd * 1.14, (b - a) * 0.48, z ? "#cf3b2c" : "#eee6d6"); B(cx - wd / 2, 0.52 + a * 0.48, wd, (b - a) * 0.48, "#4a4750"); if (z) B(cx - wd * 0.02, 0.52 + a * 0.48, wd * 0.04, (b - a) * 0.48, "#e8dfcc"); }
    B(0.41, 0.78, 0.18, 0.08, "#c8372d"); B(0.44, 0.72, 0.12, 0.07, "#26304a"); B(0.42, 0.86, 0.04, 0.04, "#17151c"); B(0.54, 0.86, 0.04, 0.04, "#17151c");
    c.textAlign = "center"; const f = Math.max(5, Math.min(h * 0.17, w * 0.115)); c.font = `${f.toFixed(0)}px Silkscreen, monospace`; c.fillStyle = "#17131f"; c.fillText("DESSAU GP", x + w / 2 + f * 0.09, y + h * 0.27 + f * 0.09); c.fillStyle = "#f2c230"; c.fillText("DESSAU GP", x + w / 2, y + h * 0.27); c.textAlign = "left";
    c.fillStyle = "rgba(0,0,0,.26)"; for (let q = y; q < y + h; q += 3) c.fillRect(x, q, w, 1);
    c.fillStyle = "rgba(255,255,255,.05)"; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w * 0.5, y); c.lineTo(x, y + h * 0.7); c.fill();
  }

  // lamp head (station 0) and the point light it casts
  const LAMP = (() => { const Dd = dir(0), Rr = rgt(0), u = -0.62, w = 4.05; return [Rr[0] * u + Dd[0] * w, 1.16, Rr[2] * u + Dd[2] * w]; })();
  function shade(o, fc, z) {
    const n = fc.n, p = fc.fc, col = o.col;
    if (o.glow) return col.map((v) => Math.min(255, v * 1.15) | 0);
    const dif = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
    const amb = 0.3 + 0.1 * lampK, key = (0.36 + 0.14 * lampK) * dif;
    // warm lamp: half-lambert so faces just past the terminator still catch a little
    const lx = LAMP[0] - p[0], ly = LAMP[1] - p[1], lz = LAMP[2] - p[2], d2 = lx * lx + ly * ly + lz * lz, d = Math.sqrt(d2) || 1;
    const ndl = Math.max(0, (n[0] * lx + n[1] * ly + n[2] * lz) / d);
    // big wall panels are lit as one flat face, so they take only a little; the halo does the rest
    const li = ((o.wall ? 0.18 : 1) * lampK * 2.4 * (ndl * 0.8 + 0.2)) / (1 + d2 * 1.6);
    const ab = 0.09 * Math.max(0, p[1] - 0.4) / 2;                 // accent strip bounce, stronger up high
    const br = o.g >= 0 && !o.wall ? 1 + 0.25 * lift[o.g] : 1;
    let fz = Math.min(1, Math.max(0, (z - 3.5) / 12)) * 0.55;
    const out = [0, 0, 0];
    for (let k = 0; k < 3; k++) {
      let v = col[k] * (amb + key) * br + (col[k] * 0.9 + 46) * li * WARMLT[k] + ACC[k] * ab;
      v = v * (1 - fz) + BG[k] * fz;
      out[k] = Math.min(255, v) | 0;
    }
    return out;
  }

  // ---- the sky upstairs (../skycore.js): worked out once a second, the stars made once
  const STARS = []; { let q = 7; const r = () => ((q = (q * 9301 + 49297) % 233280) / 233280); for (let i = 0; i < 320; i++) STARS.push({ a: r() * 6.2832, y: Math.pow(r(), 1.3), m: 0.25 + r() * 0.75, f: 0.8 + r() * 1.6, p: r() * 6.3, z: r() < 0.08 ? 2.6 : r() < 0.3 ? 1.9 : 1.4, ox: 0, oy: 0, vx: 0, vy: 0 }); }
  // the sand of the sky: long ribbons that wander round the room, one grain at a time, and a thin loose dust between them.
  // Each ribbon is a slow wave; a grain keeps its own place across it and its own pace along it.
  const SAND = [], phone = Math.min(innerWidth, screen.width || 9999) < 760;
  { let q = 11; const r = () => ((q = (q * 16807) % 2147483647) / 2147483647), g = () => (r() + r() + r()) / 1.5 - 1;
    const B = [[7.4, 1.5, 2, 0.6, 0.9], [10.8, 2.2, 1, 2.1, 1.3], [14.5, 1.8, 3, 4.4, 1], [18.5, 2.6, 2, 1.2, 1.7]];
    for (let i = 0, n = phone ? 2200 : 5200; i < n; i++) { const loose = r() < 0.2, b = B[(r() * 4) | 0], w = g(); SAND.push({ a: r() * 6.2832, y: loose ? 4.5 + r() * 18 : b[0], w: loose ? 0 : w * w * w * b[4] * 1.5 + w * 0.3, am: loose ? 0.4 : b[1], k: loose ? 1 : b[2], p: loose ? r() * 6 : b[3], sp: 0.012 + r() * 0.022, m: 0.25 + r() * 0.75, c: r() < 0.16 ? 1 : 0, z: r() < 0.07 ? 2 : r() < 0.4 ? 1.4 : 1, ox: 0, oy: 0, vx: 0, vy: 0 }); } }
  const DISC = Array.from({ length: 900 }, (_, i) => { const a = i * 2.39996, r = Math.sqrt((i + 0.5) / 900); return [Math.cos(a) * r, Math.sin(a) * r, ((i * 7919) % 100) / 100]; });   // the sun and the moon, a heap of grains each
  const rgbS = (c) => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
  let skyK = null, skyAt = -1, skyWx = null;
  const KC = window.KSkyCore;
  if (KC) { const l = KC.loc(), c0 = KC.cached(l); if (c0) skyWx = c0.w; else KC.weather(l).then((o) => { skyWx = o.w; skyAt = -1; }).catch(() => {}); }
  function skyNow(t) {
    if (skyK && t - skyAt < 1) return skyK; skyAt = t;
    if (!KC) return (skyK = { P: [BM.sky[0], BM.sky[1], BM.sky[2]].map((h) => [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16))), S: { sun: { alt: -30, az: 0 }, moon: { alt: -30, az: 0 }, lit: 0, waxing: true }, night: 1, cover: 0 });
    const l = KC.loc(), S2 = KC.sky(Date.now(), l.lat, l.lon); let P2 = KC.palette(S2.sun.alt, BM.light, BM.acc);
    const kind = skyWx ? KC.wxKind(skyWx.code) : "clear", cover = skyWx ? skyWx.cloud / 100 : 0.3, grey = kind === "clear" ? 0 : KC.clamp(cover - 0.45, 0, 0.55) * (kind === "cloud" ? 0.7 : 1);
    if (grey) { const L = P2.reduce((a, q) => a + KC.lum(q), 0) / 3; P2 = P2.map((q) => KC.mixC(q, [L * 255, L * 255, L * 262], grey)); }
    return (skyK = { P: P2, S: S2, night: KC.clamp((-S2.sun.alt - 3) / 12, 0, 1), cover });
  }

  function frame(now) {
    raf = 0;
    if (!PK.active) return;
    raf = requestAnimationFrame(frame);
    const t = (now - t0) / 1000;
    yaw += (tyaw - yaw) * 0.09;
    smx += (mx - smx) * 0.06; smy += (my - smy) * 0.06;
    zoom += (zoomT - zoom) * 0.13;
    lampK += ((lampOn ? 1 : 0) - lampK) * 0.14;
    for (let i = 0; i < N; i++) lift[i] += ((i === hover ? 1 : 0) - lift[i]) * 0.16;
    const lean = calm ? 0 : 1;
    const ya = yaw + (smx - 0.5) * 0.22 * lean;
    const D = dir(ya), Rg = rgt(ya), back = BACK - zoom * 0.95, side = (smx - 0.5) * 0.4 * lean;
    // the camera leans toward the pointer and dollies in on a click
    const C = [-D[0] * back + Rg[0] * side, 1.62 - (smy - 0.5) * 0.24 * lean - zoom * 0.16, -D[2] * back + Rg[2] * side];
    const Tg = [D[0] * 4, 1.0 - (smy - 0.5) * 0.5, D[2] * 4];
    let F = [Tg[0] - C[0], Tg[1] - C[1], Tg[2] - C[2]]; const fl = Math.hypot(...F); F = F.map((v) => v / fl);
    let R = [-F[2], 0, F[0]]; const rl = Math.hypot(...R); R = R.map((v) => v / rl);
    const U = [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]];
    const f = Math.min(H * 0.92, W * 0.78) * LENS;
    const V = (P) => { const d = [P[0] - C[0], P[1] - C[1], P[2] - C[2]]; return [d[0] * R[0] + d[1] * R[1] + d[2] * R[2], d[0] * U[0] + d[1] * U[1] + d[2] * U[2], d[0] * F[0] + d[1] * F[1] + d[2] * F[2]]; };
    const S = (v) => [W / 2 + (v[0] * f) / v[2], H / 2 - (v[1] * f) / v[2]];

    const c = ctx;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    // the sky: the one upstairs (../skycore.js), the colours of this hour where the visitor's sky is, the weather's grey, the sun
    // and the moon in their real directions round the room, and the stars as loose particles that the pointer pushes about
    const K = skyNow(t), P = K.P;
    const sky = c.createLinearGradient(0, 0, 0, H * 0.75);
    sky.addColorStop(0, rgbS(P[0])); sky.addColorStop(0.55, rgbS(P[1])); sky.addColorStop(1, rgbS(P[2]));
    c.fillStyle = sky; c.fillRect(0, 0, W, H);
    for (const [na, ny, nr] of [[1.1, 5, 0.55], [3.9, 3, 0.7], [5.4, 7, 0.4]]) {
      const nv = V([Math.sin(na) * 40, ny, Math.cos(na) * 40]);
      if (nv[2] <= NEAR) continue;
      const [nx, nyy] = S(nv), rad = W * nr;
      const gr = c.createRadialGradient(nx, nyy, 0, nx, nyy, rad);
      gr.addColorStop(0, `rgba(${ACC},${(0.1 * K.night).toFixed(3)})`); gr.addColorStop(0.5, `rgba(${ACC},${(0.035 * K.night).toFixed(3)})`); gr.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = gr; c.fillRect(nx - rad, nyy - rad, rad * 2, rad * 2);
    }
    // the sun and the moon: azimuth turns them round the room, their height lifts them
    const body = (o, r, col, glowA, lit) => { if (o.alt < -4) return null; const a = o.az * Math.PI / 180, e = Math.max(-0.02, Math.tan(Math.min(o.alt, 75) * Math.PI / 180)) * 0.3;   // heights squeezed into the band of sky over the walls
      const v = V([Math.sin(a) * 40, 1.6 + e * 40, Math.cos(a) * 40]); if (v[2] <= NEAR) return null; const [x, y] = S(v);
      const g2 = c.createRadialGradient(x, y, 0, x, y, r * 7); g2.addColorStop(0, `rgba(${col},${glowA})`); g2.addColorStop(1, `rgba(${col},0)`);
      c.globalCompositeOperation = "screen"; c.fillStyle = g2; c.fillRect(x - r * 7, y - r * 7, r * 14, r * 14); c.globalCompositeOperation = "source-over";
      // the disc is a round heap of grains, looser at the rim; the moon leaves out the part the sun does not reach
      c.fillStyle = `rgb(${col})`; const R2 = r * 1.5;
      for (const [u, v2, q] of DISC) { if (lit !== undefined) { const e2 = Math.sqrt(Math.max(0, 1 - v2 * v2)), side = K.S.waxing ? u : -u; if (side < e2 * (1 - 2 * lit)) continue; } const j = 1 + (q > 0.86 ? (q - 0.86) * 2.4 : 0) + (calm ? 0 : Math.sin(t * 0.7 + q * 40) * 0.012); c.globalAlpha = 0.45 + q * 0.55; c.fillRect(x + u * R2 * j, y + v2 * R2 * j, q > 0.5 ? 1.6 : 1.1, q > 0.5 ? 1.6 : 1.1); }
      c.globalAlpha = 1; };
    body(K.S.sun, Math.min(22, W * 0.022), K.S.sun.alt < 8 ? "255,170,110" : "255,244,220", 0.45);
    body(K.S.moon, Math.min(15, W * 0.016), "240,238,226", 0.16 + 0.2 * K.S.lit, K.S.lit);
    // stars: each sits on the sky dome and carries a small offset of its own; the pointer pushes it, a spring brings it home
    const starA = K.night, dust = 1 - K.night, pr = px >= 0 ? 110 : 0, inkS = BM.light && K.night < 0.5 ? BM.ink : "240,244,255";
    for (const s of STARS) {
      const v = V([Math.sin(s.a) * 40, 3.2 + s.y * 14, Math.cos(s.a) * 40]); if (v[2] <= NEAR) { s.ox = s.oy = s.vx = s.vy = 0; continue; }
      const [bx, by] = S(v); if (bx < -20 || bx > W + 20 || by < -20 || by > H) continue;
      let x = bx + s.ox, y = by + s.oy;
      if (pr && !calm) { const dx = x - px, dy = y - py, d = Math.hypot(dx, dy); if (d < pr && d > 0.1) { const k = (1 - d / pr) * 2.4; s.vx += (dx / d) * k; s.vy += (dy / d) * k; } }
      s.vx = (s.vx - s.ox * 0.035) * 0.88; s.vy = (s.vy - s.oy * 0.035) * 0.88; s.ox += s.vx; s.oy += s.vy; x = bx + s.ox; y = by + s.oy;
      const tw = calm ? 1 : 0.6 + 0.4 * Math.sin(t * s.f + s.p), stir = Math.min(1, Math.hypot(s.vx, s.vy) * 0.25);
      const al = (starA * s.m * tw * 0.9 + dust * 0.2 * s.m + stir * 0.55) * (1 - K.cover * 0.4 * starA);   // cloud thins the stars, never hides the particles
      if (al < 0.01) continue; const z = s.z * (1 + stir * 0.6);
      c.fillStyle = stir > 0.15 ? `rgba(${ACC},${Math.min(1, al + 0.2).toFixed(3)})` : `rgba(${inkS},${al.toFixed(3)})`; c.fillRect(x - z / 2, y - z / 2, z, z);
    }

    // the ribbons of sand, painted in a few strengths so the canvas changes colour only a handful of times
    const LV = 5, bins = Array.from({ length: LV * 2 }, () => []), inkA = BM.light && K.night < 0.5 ? 0.62 : 0.8, kick = t - kickT < 0.05 ? 1 : 0;
    for (const s of SAND) {
      const a = calm ? s.a : s.a + t * s.sp, y = s.y + s.w + Math.sin(a * s.k + s.p + t * 0.05) * s.am, X = Math.sin(a) * 40 - C[0], Y = 1.62 + y * 0.92 - C[1], Z = Math.cos(a) * 40 - C[2];
      const vz = X * F[0] + Y * F[1] + Z * F[2]; if (vz <= 1) { s.ox = s.oy = s.vx = s.vy = 0; continue; }
      const bx = W / 2 + (X * R[0] + Y * R[1] + Z * R[2]) * f / vz, by = H / 2 - (X * U[0] + Y * U[1] + Z * U[2]) * f / vz; if (bx < -30 || bx > W + 30 || by < -30 || by > H * 0.8) continue;
      let gx = bx + s.ox, gy = by + s.oy;
      if (!calm) {
        if (pr) { const dx = gx - px, dy = gy - py, d2 = dx * dx + dy * dy; if (d2 < 12100 && d2 > 1) { const d = Math.sqrt(d2), k = (1 - d / 110) * 1.5 / d; s.vx += dx * k; s.vy += dy * k; } }
        if (kick) { const dx = gx - kickX, dy = gy - kickY, d = Math.sqrt(dx * dx + dy * dy) || 1, k = 46 * Math.exp(-d / 260) * (0.4 + s.m) / d; s.vx += dx * k; s.vy += dy * k; }
        s.vx = (s.vx - s.ox * 0.012) * 0.93; s.vy = (s.vy - s.oy * 0.012) * 0.93; s.ox += s.vx; s.oy += s.vy; gx = bx + s.ox; gy = by + s.oy; }
      const tw = calm ? 1 : 0.75 + 0.25 * Math.sin(t * 1.3 + s.a * 50); bins[s.c * LV + Math.min(LV - 1, (s.m * tw * LV) | 0)].push(gx, gy, s.z);
    }
    bins.forEach((b, i) => { if (!b.length) return; const al = ((i % LV) + 1) / LV * inkA; c.fillStyle = i >= LV ? `rgba(${ACC},${al.toFixed(2)})` : `rgba(${inkS},${(al * 0.8).toFixed(2)})`; for (let j = 0; j < b.length; j += 3) c.fillRect(b[j], b[j + 1], b[j + 2], b[j + 2]); });

    // floor: hex slab, a soft sheen, a faint grid, contact shadows and the lamp's pool
    const floorPts = [];
    for (let s = 0; s < N; s++) { const a = s * STEP + STEP / 2, r = AP / Math.cos(Math.PI / N); floorPts.push([Math.sin(a) * r, 0, Math.cos(a) * r]); }
    const fv = clip(floorPts.map(V));
    if (fv.length > 2) {
      c.beginPath(); fv.map(S).forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath();
      const fb = 0.75 + 0.25 * lampK;
      c.fillStyle = `rgb(${FLOOR.map((v) => (v * fb) | 0)})`; c.fill();
      c.save(); c.clip();
      const cp = V([0, 0, 0]);
      if (cp[2] > NEAR) { const [cx0, cy0] = S(cp), rr = (5 * f) / cp[2]; const gr = c.createRadialGradient(cx0, cy0, 0, cx0, cy0, rr); gr.addColorStop(0, `rgba(${BM.ink},.05)`); gr.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = gr; c.fillRect(0, 0, W, H); }
      c.strokeStyle = `rgba(${BM.ink},.055)`; c.lineWidth = 1;
      for (let k = -6; k <= 6; k++) for (const axis of [0, 1]) {
        const a = axis ? [k * 0.8, 0, -6] : [-6, 0, k * 0.8], b = axis ? [k * 0.8, 0, 6] : [6, 0, k * 0.8];
        const seg = clip([V(a), V(b)]);
        if (seg.length === 2) { const [p, q] = seg.map(S); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); }
      }
      // accent light spilling down from the strip onto the floor edge
      for (let s = 0; s < N; s++) {
        const a = s * STEP, wv = V([Math.sin(a) * (AP - 0.3), 0, Math.cos(a) * (AP - 0.3)]);
        if (wv[2] <= NEAR) continue;
        const [wx, wy] = S(wv), rr = (1.8 * f) / wv[2];
        c.save(); c.translate(wx, wy); c.scale(1, 0.35);
        const gr = c.createRadialGradient(0, 0, 0, 0, 0, rr); gr.addColorStop(0, `rgba(${ACC},.07)`); gr.addColorStop(1, "rgba(0,0,0,0)");
        c.fillStyle = gr; c.fillRect(-rr, -rr, rr * 2, rr * 2); c.restore();
      }
      // soft contact shadows
      for (const sh of shadows) {
        const ps = [[sh.x - sh.rx, sh.z], [sh.x + sh.rx, sh.z], [sh.x, sh.z - sh.rz], [sh.x, sh.z + sh.rz]].map(([x, z]) => V([x, 0.002, z]));
        if (ps.some((v) => v[2] <= NEAR)) continue;
        const sp = ps.map(S), cv0 = V([sh.x, 0.002, sh.z]);
        const [cx0, cy0] = S(cv0);
        const xs = sp.map((p) => p[0]), ys = sp.map((p) => p[1]);
        const rx = Math.max(2, (Math.max(...xs) - Math.min(...xs)) / 2), ry = Math.max(1, (Math.max(...ys) - Math.min(...ys)) / 2);
        c.save(); c.translate(cx0, cy0); c.scale(1, ry / rx);
        const gr = c.createRadialGradient(0, 0, 0, 0, 0, rx);
        gr.addColorStop(0, `rgba(0,0,0,${sh.a})`); gr.addColorStop(0.6, `rgba(0,0,0,${sh.a * 0.45})`); gr.addColorStop(1, "rgba(0,0,0,0)");
        c.fillStyle = gr; c.beginPath(); c.arc(0, 0, rx, 0, 6.2832); c.fill(); c.restore();
      }
      // warm pool under the lamp, and a dimmer one wherever you are looking
      const lp0 = V([LAMP[0], 0, LAMP[2]]);
      if (lp0[2] > NEAR && lampK > 0.02) {
        const [lx, ly] = S(lp0), rr = (1.7 * f) / lp0[2];
        c.save(); c.translate(lx, ly); c.scale(1, 0.45);
        const gr = c.createRadialGradient(0, 0, 0, 0, 0, rr); gr.addColorStop(0, `rgba(255,214,150,${(0.2 * lampK).toFixed(3)})`); gr.addColorStop(1, "rgba(0,0,0,0)");
        c.fillStyle = gr; c.fillRect(-rr, -rr, rr * 2, rr * 2); c.restore();
      }
      const lp = V([D[0] * 3.6, 0, D[2] * 3.6]);
      if (lp[2] > NEAR) { const [lx, ly] = S(lp), gr = c.createRadialGradient(lx, ly, 0, lx, ly, W * 0.45); gr.addColorStop(0, "rgba(255,240,210,.06)"); gr.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = gr; c.fillRect(0, 0, W, H); }
      c.restore();
    }

    // books wobble for a moment after you point at the shelf
    const wa = t - wobT;
    for (let k = 0; k < books.length; k++) {
      const b = books[k];
      if (wa < 2.8 && !calm) { const ang = 0.16 * Math.sin(wa * 10 - k * 0.22) * Math.exp(-wa * 1.6) * Math.min(1, wa * 6); b.dyn = facesOf(b, (p) => b.xf(p, ang)); }
      else b.dyn = null;
    }

    // collect faces
    const faces = [], groupPts = STATIONS.map(() => []);
    const push = (o, list) => {
      const dy = o.g >= 0 && !o.wall && !calm ? lift[o.g] * 0.05 : 0;
      for (const fc of list) {
        { const tc = [C[0] - fc.fc[0], C[1] - fc.fc[1], C[2] - fc.fc[2]]; if (fc.n[0] * tc[0] + fc.n[1] * tc[1] + fc.n[2] * tc[2] <= 0) continue; }
        const vv = clip(fc.pts.map((p) => V(dy ? [p[0], p[1] + dy, p[2]] : p)));
        if (vv.length < 3) continue;
        const sp = vv.map(S);
        let z = 0; for (const v of vv) z += v[2]; z /= vv.length; z -= o.near || 0;   // near: drawn over the thing it is mounted on, from any side
        faces.push({ sp, z, o, fc, full: vv.length === fc.pts.length && vv.every((v, i) => v[2] !== NEAR) });
        if (o.g >= 0) for (const p of sp) groupPts[o.g].push(p);
      }
    };
    for (const o of objs) {
      if (o.anim2) push(o, facesOf(o, o.anim2(t)));
      else if (o.anim) { const d = o.anim(t); push(o, facesOf(o, (p) => { const w = o.xf(p); const a = o.g * STEP, Dd = dir(a), Rr = rgt(a); return [w[0] + Rr[0] * d[0] + Dd[0] * d[2], w[1] + d[1], w[2] + Rr[2] * d[0] + Dd[2] * d[2]]; })); }
      else push(o, o.dyn || o.faces);
    }
    faces.sort((a, b) => b.z - a.z);
    for (const F2 of faces) {
      const { sp, o, fc } = F2;
      c.beginPath(); sp.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath();
      c.fillStyle = `rgb(${shade(o, fc, F2.z)})`; c.fill();
      const accentObj = o.glow || o.col === ACC;
      if (accentObj) { c.shadowColor = `rgba(${ACC},${o.glow ? 1 : 0.8})`; c.shadowBlur = o.glow ? 16 : 9; c.fill(); c.shadowBlur = 0; }
      if (o.screen && fc.front) {
        c.save(); c.clip();
        const xs = sp.map((p) => p[0]), ys = sp.map((p) => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
        if (o.screen === "gp") { gpScreen(x0, y0, w, h, t); c.restore(); continue; }
        c.fillStyle = "#0b120a"; c.fillRect(x0, y0, w, h);
        const sg = c.createRadialGradient(x0 + w / 2, y0 + h / 2, 0, x0 + w / 2, y0 + h / 2, w * 0.7);
        sg.addColorStop(0, `rgba(${ACC},.16)`); sg.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = sg; c.fillRect(x0, y0, w, h);
        c.fillStyle = `rgba(${ACC},.95)`; c.font = `${Math.max(5, Math.min(h * 0.16, w * 0.09)).toFixed(0)}px Silkscreen, monospace`; c.textAlign = "center";
        c.fillText("CRIT NIGHT", x0 + w / 2, y0 + h * 0.42);
        if ((t * 1.4) % 1 < 0.6) c.fillText("PUSH START", x0 + w / 2, y0 + h * 0.72);
        c.textAlign = "left";
        c.fillStyle = "rgba(0,0,0,.3)"; for (let y = y0; y < y0 + h; y += 3) c.fillRect(x0, y, w, 1);
        c.restore();
      } else if (o.img && fc.front && F2.full) {
        const im = img(o.img);
        if (im) {
          // map the image onto the front face: corners 1 (top-left), 2 (top-right), 0 (bottom-left) as seen from inside
          const [p0, p1, p2] = [sp[1], sp[2], sp[0]];
          c.save(); c.clip();
          const iw = im.naturalWidth, ih = im.naturalHeight, ar = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / Math.max(1, Math.hypot(p2[0] - p0[0], p2[1] - p0[1]));
          const sw = Math.min(iw, ih * ar), sh = sw / ar;
          c.setTransform(dpr * (p1[0] - p0[0]) / sw, dpr * (p1[1] - p0[1]) / sw, dpr * (p2[0] - p0[0]) / sh, dpr * (p2[1] - p0[1]) / sh, dpr * p0[0], dpr * p0[1]);
          c.globalAlpha = 0.72 + 0.28 * lampK;
          c.drawImage(im, (iw - sw) / 2, (ih - sh) / 2, sw, sh, 0, 0, sw, sh);
          c.globalAlpha = 1;
          c.setTransform(dpr, 0, 0, dpr, 0, 0);
          // glass: a soft diagonal glare
          const xs = sp.map((p) => p[0]), ys = sp.map((p) => p[1]);
          const gg = c.createLinearGradient(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
          gg.addColorStop(0, "rgba(255,255,255,.12)"); gg.addColorStop(0.45, "rgba(255,255,255,0)"); c.fillStyle = gg; c.fill();
          c.restore();
        }
      }
      if (!o.glow) {
        c.strokeStyle = "rgba(0,0,0,.34)"; c.lineWidth = 0.7; c.stroke();
        // bevel: a faint light edge on faces that look up
        if (fc.n[1] > 0.6 && !o.wall) { c.strokeStyle = `rgba(255,244,226,${(0.07 + 0.07 * lampK).toFixed(3)})`; c.lineWidth = 0.9; c.stroke(); }
      }
    }

    // lamp: bulb and a soft halo while it is on
    const lv = V(LAMP);
    lampScr = null;
    if (lv[2] > NEAR) {
      const [lx, ly] = S(lv), rr = (1.6 * f) / lv[2];
      lampScr = { x: lx, y: ly - (0.06 * f) / lv[2], r: Math.max(12, (0.2 * f) / lv[2]) };
      if (lampK > 0.02) {
        c.globalCompositeOperation = "lighter";
        const gr = c.createRadialGradient(lx, ly, 0, lx, ly, rr);
        gr.addColorStop(0, `rgba(255,226,170,${(0.3 * lampK).toFixed(3)})`); gr.addColorStop(0.35, `rgba(255,200,140,${(0.08 * lampK).toFixed(3)})`); gr.addColorStop(1, "rgba(0,0,0,0)");
        c.fillStyle = gr; c.fillRect(lx - rr, ly - rr, rr * 2, rr * 2);
        c.fillStyle = `rgba(255,244,220,${(0.9 * lampK).toFixed(3)})`; c.beginPath(); c.arc(lx, ly + (0.02 * f) / lv[2], Math.max(1.5, (0.03 * f) / lv[2]), 0, 6.2832); c.fill();
        c.globalCompositeOperation = "source-over";
      }
    }

    // vignette
    const vg = c.createRadialGradient(W / 2, H * 0.48, Math.min(W, H) * 0.35, W / 2, H * 0.48, Math.hypot(W, H) * 0.62);
    vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, BM.light ? "rgba(120,120,118,.18)" : "rgba(0,0,0,.55)");
    c.fillStyle = vg; c.fillRect(0, 0, W, H);

    // hit areas, outline for the hovered station, floating markers
    hulls = groupPts.map((pts) => (pts.length ? hull(pts) : []));
    lastYa = ya;
    hoverLamp = px >= 0 && !drag.on && !!lampScr && Math.hypot(px - lampScr.x, py - lampScr.y) < lampScr.r;
    const h = px >= 0 && !drag.on && !hoverLamp ? pickAt(px, py) : -1;
    if (h !== hover) { hover = h; }
    cv.style.cursor = hover >= 0 || hoverLamp ? "pointer" : "";
    if (hover === 2 && prevHover !== 2) wobT = t;
    prevHover = hover;
    for (let i = 0; i < N; i++) {
      const hu = hulls[i]; if (hu.length < 3) continue;
      const ga = i * STEP, near = Math.abs(Math.atan2(Math.sin(ga - ya), Math.cos(ga - ya)));
      const on = i === hover || (near < 0.3 && hover < 0);
      if (!on) continue;
      const pulse = i === hover && !calm ? Math.sin(t * 5) : 0;
      c.save();
      c.strokeStyle = `rgba(${ACC},${i === hover ? 1 : 0.5})`; c.lineWidth = i === hover ? 2.6 + pulse * 0.8 : 1.6; c.lineJoin = "round";
      c.shadowColor = `rgb(${ACC})`; c.shadowBlur = i === hover ? 16 + pulse * 6 : 6;
      c.beginPath(); hu.forEach((p, k) => (k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.stroke();
      if (i === hover) { c.shadowBlur = 0; c.fillStyle = `rgba(${ACC},${(0.05 + 0.03 * pulse).toFixed(3)})`; c.fill(); }
      c.restore();
    }
    for (let i = 0; i < N; i++) {
      const hu = hulls[i]; if (hu.length < 3) continue;
      const ga = i * STEP, near = Math.abs(Math.atan2(Math.sin(ga - ya), Math.cos(ga - ya)));
      if (near > 1.25) continue;
      const top = Math.min(...hu.map((p) => p[1])), xs = hu.map((p) => p[0]), cx = (Math.min(...xs) + Math.max(...xs)) / 2;
      const bob = calm ? 0 : Math.sin(t * 2.4 + i) * 5, a = Math.max(0, 1 - near / 1.25), big = 1 + 0.3 * lift[i];
      const ay = top - 22 + bob - lift[i] * 6;
      c.globalAlpha = a;
      c.fillStyle = `rgb(${ACC})`; c.shadowColor = `rgb(${ACC})`; c.shadowBlur = 10;
      c.beginPath(); c.moveTo(cx - 11 * big, ay - 16 * big); c.lineTo(cx + 11 * big, ay - 16 * big); c.lineTo(cx, ay); c.closePath(); c.fill();
      c.fillRect(cx - 4 * big, ay - 30 * big, 8 * big, 15 * big);
      c.shadowBlur = 0;
      const tag = i === hover ? STATIONS[i].tag + "  · open" : STATIONS[i].tag; c.font = `500 11px "IBM Plex Mono", monospace`;
      const tw = c.measureText(tag).width + 12, tx = cx + 16, ty = ay - 40 * big;
      c.fillStyle = i === hover ? `rgb(${ACC})` : `rgba(${BM.light ? "250,250,248" : "6,6,7"},.85)`; c.fillRect(tx, ty, tw, 18);
      c.strokeStyle = `rgba(${ACC},.8)`; c.lineWidth = 1; c.strokeRect(tx + 0.5, ty + 0.5, tw - 1, 17);
      c.fillStyle = i === hover ? BM.onAcc : `rgb(${BM.ink})`; c.fillText(tag, tx + 6, ty + 13);
      c.globalAlpha = 1;
    }
    // the lamp's own little tag while you point at it
    if (hoverLamp && lampScr) {
      const tag = lampOn ? "lamp · click to switch off" : "lamp · click to switch on";
      c.font = `500 11px "IBM Plex Mono", monospace`;
      const tw = c.measureText(tag).width + 12, tx = lampScr.x - tw / 2, ty = lampScr.y - lampScr.r - 26;
      c.fillStyle = "rgba(6,6,7,.9)"; c.fillRect(tx, ty, tw, 18);
      c.strokeStyle = "rgba(255,214,150,.8)"; c.strokeRect(tx + 0.5, ty + 0.5, tw - 1, 17);
      c.fillStyle = "#ffe2b0"; c.fillText(tag, tx + 6, ty + 13);
    }
    // click rings
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i], k = (now - r.t) / 520;
      if (k >= 1) { rings.splice(i, 1); continue; }
      c.strokeStyle = r.warm ? `rgba(255,214,150,${(1 - k).toFixed(3)})` : `rgba(${ACC},${(1 - k).toFixed(3)})`; c.lineWidth = 2 * (1 - k) + 0.5;
      c.beginPath(); c.arc(r.x, r.y, 6 + 54 * (1 - Math.pow(1 - k, 3)), 0, 6.2832); c.stroke();
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (PK.onYaw) PK.onYaw(ya, hover);
  }

  // which station's objects sit under a screen point (the one nearest the view wins)
  function pickAt(x, y) {
    let best = 1e9, h = -1;
    hulls.forEach((hu, i) => { if (hu.length > 2 && inPoly(x, y, hu)) { const ga = i * STEP, d = Math.abs(Math.atan2(Math.sin(ga - lastYa), Math.cos(ga - lastYa))); if (d < best) { best = d; h = i; } } });
    return h;
  }

  /* ---------------- control ---------------- */
  function resize() {
    if (!cv) return;
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth || innerWidth; H = cv.clientHeight || innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  }
  PK.go = function (i) {
    // turn the shortest way to station i (or by a step when i is +1/-1 relative)
    const target = i * STEP, cur = tyaw;
    const d = Math.atan2(Math.sin(target - cur), Math.cos(target - cur));
    tyaw = cur + d; st = ((i % N) + N) % N;
    if (PK.onStation) PK.onStation(st);
  };
  PK.step = (d) => PK.go(st + d);
  PK.station = () => st;
  // a short dolly toward what you picked, then back out once its window is up
  PK.zoom = function () { if (calm) return; zoomT = 1; clearTimeout(PK._zt); PK._zt = setTimeout(() => (zoomT = 0), 620); };
  PK.init = function (canvas) {
    cv = canvas; ctx = cv.getContext("2d");
    build(); resize(); addEventListener("resize", resize);
    cv.addEventListener("pointermove", (e) => {
      const r = cv.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top;
      mx = px / W; my = py / H;
      if (drag.on) {
        const dx = e.clientX - drag.x; drag.moved = Math.max(drag.moved, Math.abs(dx)); tyaw = drag.yaw - dx * 0.006;
        const now = performance.now(), dtm = Math.max(1, now - drag.lt);
        drag.v = drag.v * 0.6 + ((e.clientX - drag.lx) / dtm) * 0.4; drag.lx = e.clientX; drag.lt = now;
      }
    });
    cv.addEventListener("pointerleave", () => { px = py = -1; });
    cv.addEventListener("pointerdown", (e) => { drag.on = true; drag.x = drag.lx = e.clientX; drag.lt = performance.now(); drag.v = 0; drag.yaw = tyaw; drag.moved = 0; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointerup", (e) => {
      drag.on = false;
      // a flick carries on: coast by the release speed, then settle on a station
      if (drag.moved > 6) { const coast = performance.now() - drag.lt < 80 ? drag.v * 140 : 0; tyaw -= coast * 0.006; PK.go(Math.round(tyaw / STEP)); return; }
      const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (lampScr && Math.hypot(x - lampScr.x, y - lampScr.y) < lampScr.r) { lampOn = !lampOn; rings.push({ x, y, t: performance.now(), warm: true }); return; }
      const h = pickAt(x, y);
      if (h >= 0) {
        rings.push({ x, y, t: performance.now() });
        if (h !== st) PK.go(h);
        PK.zoom();
        setTimeout(() => { if (PK.onPick) PK.onPick(h); }, calm ? 0 : 240);
      } else {
        // nothing there: the sky answers, its sand blown away from the finger
        rings.push({ x, y, t: performance.now() });
        if (!calm) { kickT = (performance.now() - t0) / 1000; kickX = x; kickY = y; }
      }
    });
  };
  PK.enter = function () { if (PK.active) return; resize(); PK.active = true; if (!raf) raf = requestAnimationFrame(frame); };
  PK.leave = function () { PK.active = false; };
  return PK;
})();
