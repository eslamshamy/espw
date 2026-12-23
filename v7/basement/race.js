/* Dessau GP: a small racing game on the old television in the basement (#race).
   A lap of Dessau in the order the city has it: Bauhaus, Hauptbahnhof, Rathaus, over the Mulde on the Tiergartenbrücke,
   Umweltbundesamt, Kornhaus on the Elbe. The five buildings are Eslam's own Digital Dessau models, thinned out by
   tools/dessau/bake.py into dessau.bin; the bridge is rebuilt here along the road, after the same model.
   Drawn in 3D at 400 x 300, then put through a picture-tube shader. Nothing here loads until the television is switched on. */
window.Race = (function () {
  'use strict';
  const A = { active: false, ready: false, onSound: null, onMode: null, onExit: null };
  const AR = new URLSearchParams(location.search).get('l') === 'ar', L = (en, ar) => (AR ? ar : en);
  const TAP = matchMedia('(hover: none)').matches;
  const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const VW = 400, VH = 300, LAPS = 2, KEY = 'k-dessau-gp';
  const RED = '#d8412f', YEL = '#f2c230', BLU = '#2f62c9', INK = '#f3ecdc', DIM = '#a9a08c', NIGHT = '#10131f';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, TAU = Math.PI * 2;
  const wrapA = (a) => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };
  let seed = 1926; const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  let T3 = null, cv, gl, scene, cam, rt, post, postCam, U, hud, h2, hudTex, raf = 0, last = 0, acc = 0, time = 0, loading = null, failed = false;

  /* ---------------- the lap ---------------- */
  /* metres, x east, z south: the same places as on the map, pulled closer together */
  const PTS = [[-170, 6], [-60, 0], [60, 0], [190, 2], [310, 14], [396, 62], [424, 150], [470, 218], [560, 244], [668, 246], [762, 232], [846, 190], [908, 118], [934, 30],
    [928, -62], [884, -142], [796, -184], [700, -206], [606, -250], [506, -306], [396, -322], [300, -314], [214, -360], [136, -438], [30, -470], [-84, -462], [-172, -404], [-204, -316], [-176, -226], [-206, -140], [-262, -78], [-248, -10]];
  const W = 7, SHO = 3.2, STEP = 4;          /* half the road, the shoulder up to the barrier, one slice of track */
  let N = 0, LEN = 0; const TX = [], TZ = [], TY = [], DX = [], DZ = [], CU = [], HW = [], VMAX = [];
  let brA = 0, brB = 0, b2A = 0, b2B = 0;    /* the slices of the two river crossings */
  function track() {
    const raw = [], n = PTS.length, cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    for (let i = 0; i < n; i++) for (let k = 0; k < 40; k++) { const t = k / 40, p = [-1, 0, 1, 2].map((o) => PTS[(i + o + n) % n]); raw.push([cr(p[0][0], p[1][0], p[2][0], p[3][0], t), cr(p[0][1], p[1][1], p[2][1], p[3][1], t)]); }
    const d = [0]; for (let i = 1; i <= raw.length; i++) { const a = raw[i - 1], b = raw[i % raw.length]; d.push(d[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
    LEN = d[raw.length]; N = Math.round(LEN / STEP); let j = 0;
    for (let i = 0; i < N; i++) { const s = i / N * LEN; while (d[j + 1] < s) j++; const k = (s - d[j]) / (d[j + 1] - d[j]), a = raw[j], b = raw[(j + 1) % raw.length]; TX.push(lerp(a[0], b[0], k)); TZ.push(lerp(a[1], b[1], k)); }
    for (let i = 0; i < N; i++) { const a = (i - 1 + N) % N, b = (i + 1) % N, l = Math.hypot(TX[b] - TX[a], TZ[b] - TZ[a]); DX.push((TX[b] - TX[a]) / l); DZ.push((TZ[b] - TZ[a]) / l); }
    const raw2 = []; for (let i = 0; i < N; i++) { const a = (i - 2 + N) % N, b = (i + 2) % N; raw2.push(wrapA(Math.atan2(DX[b], DZ[b]) - Math.atan2(DX[a], DZ[a])) / (4 * STEP)); }
    for (let i = 0; i < N; i++) { let s = 0; for (let k = -3; k <= 3; k++) s += raw2[(i + k + N) % N]; CU.push(s / 7); }
    const near = (x, z) => { let b = 0, bd = 1e9; for (let i = 0; i < N; i++) { const q = (TX[i] - x) ** 2 + (TZ[i] - z) ** 2; if (q < bd) { bd = q; b = i; } } return b; };
    brA = near(796, 218); brB = near(916, 100); b2A = near(890, -134); b2B = near(786, -186);
    const hump = (i, a, b, h, r) => { const u = i < a ? 1 - (a - i) / r : i > b ? 1 - (i - b) / r : 1; const q = clamp(u, 0, 1); return h * q * q * (3 - 2 * q); };
    for (let i = 0; i < N; i++) { TY.push(hump(i, brA, brB, 4.6, 16) + hump(i, b2A, b2B, 3, 14)); let w = W; if (i > brA - 8 && i < brB + 8) w = lerp(W, 5.6, clamp(Math.min(i - brA + 8, brB + 8 - i) / 8, 0, 1)); HW.push(w); }
    /* how fast the others dare to go, looking ahead */
    const v = CU.map((c) => Math.min(60, Math.sqrt(17 / Math.max(.0001, Math.abs(c)))));
    for (let r = 0; r < 2; r++) for (let i = N - 1; i >= 0; i--) { const q = v[(i + 1) % N]; v[i] = Math.min(v[i], Math.sqrt(q * q + 2 * 15 * STEP)); } VMAX.push(...v);
  }
  const wall = (i) => HW[i] + (i > brA - 4 && i < brB + 4 ? .5 : SHO);
  const at = (s, d, y) => { const f = ((s / STEP) % N + N) % N, i = f | 0, j = (i + 1) % N, k = f - i, dx = lerp(DX[i], DX[j], k), dz = lerp(DZ[i], DZ[j], k); return [lerp(TX[i], TX[j], k) - dz * d, lerp(TY[i], TY[j], k) + (y || 0), lerp(TZ[i], TZ[j], k) + dx * d]; };   /* d > 0 is the right-hand side */

  /* ---------------- landmarks: where they stand and what the picture says as you pass ---------------- */
  const MARKS = [
    { id: 'bauhaus', n: ['BAUHAUS', 'الباوهاوس'], by: 'WALTER GROPIUS, 1926', x: 128, z: 31, r: -Math.PI / 2, k: 1.2, see: [48, 0] },
    { id: 'hbf', n: ['HAUPTBAHNHOF', 'المحطة الرئيسية'], by: L('MAIN STATION, SINCE 1840', 'منذ 1840'), x: 306, z: -42, r: -.34, k: 1.05, see: [205, 3] },
    { id: 'rathaus', n: ['RATHAUS', 'دار البلدية'], by: 'REINHARDT & SÜSSENGUTH, 1901', x: 606, z: 320, r: .02, k: 1.08, see: [505, 234] },
    { id: 'bridge', n: ['TIERGARTENBRÜCKE', 'جسر تيرغارتن'], by: L('THE "EIERSCHNEIDER", 2000', 'قطّاعة البيض، 2000'), see: [815, 210] },
    { id: 'uba', n: ['UMWELTBUNDESAMT', 'الوكالة الاتحادية للبيئة'], by: 'SAUERBRUCH HUTTON, 2005', x: 550, z: -146, r: .86, see: [668, -218] },
    { id: 'kornhaus', n: ['KORNHAUS', 'كورنهاوس'], by: 'CARL FIEGER, 1930', x: 2, z: -513, r: Math.PI + .16, k: 1.3, see: [92, -456] },
  ];

  /* ---------------- building geometry: flat colours, light baked in, kind tells the shader about windows ---------------- */
  const SUN = [.62, .55, .56], hex = (h) => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
  let LIFT = 1;   /* the landmarks stand in floodlight, the rest of town in the dusk */
  const Buf = () => ({ p: [], c: [], k: [], l: [] });
  function tri(B, a, b, c, col, kind, lit) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const sun = Math.max(0, nx * SUN[0] + ny * SUN[1] + nz * SUN[2]), sky = .5 + .5 * ny, q = lit ? 1 : 0;
    /* evening: low orange sun from the south-west, blue from above */
    const r = q || .30 + .20 * sky + .80 * sun, g = q || .31 + .25 * sky + .55 * sun, b2 = q || .42 + .36 * sky + .28 * sun;
    /* windows are laid out along the wall, whichever way it faces */
    const tx = nz, tz = -nx, m = Math.hypot(tx, tz), wallish = Math.abs(ny) < .5 && m > .01;
    for (const v of [a, b, c]) { B.p.push(v[0], v[1], v[2]); B.c.push(Math.min(1, col[0] * r * LIFT), Math.min(1, col[1] * g * LIFT), Math.min(1, col[2] * b2 * (LIFT > 1 ? 1.08 : 1))); B.k.push(wallish || !kind ? kind : 0); B.l.push(wallish ? (v[0] * tx + v[2] * tz) / m : 0, v[1]); }
  }
  const quad = (B, a, b, c, d, col, kind, lit) => { tri(B, a, b, c, col, kind, lit); tri(B, a, c, d, col, kind, lit); };
  /* a box standing at x, z and turned by r; roof: 0 flat, else the height of a gable */
  function house(B, x, z, r, w, d, h, col, kind, roof, rc, y0) {
    const c = Math.cos(r), s = Math.sin(r), P = (u, y, v) => [x + u * c + v * s, y + (y0 || 0), z - u * s + v * c], a = w / 2, b = d / 2;
    quad(B, P(-a, 0, b), P(a, 0, b), P(a, h, b), P(-a, h, b), col, kind); quad(B, P(a, 0, -b), P(-a, 0, -b), P(-a, h, -b), P(a, h, -b), col, kind);
    quad(B, P(a, 0, b), P(a, 0, -b), P(a, h, -b), P(a, h, b), col, kind); quad(B, P(-a, 0, -b), P(-a, 0, b), P(-a, h, b), P(-a, h, -b), col, kind);
    if (!roof) { quad(B, P(-a, h, b), P(a, h, b), P(a, h, -b), P(-a, h, -b), rc || col, 0); return; }
    const e = .5; quad(B, P(-a - e, h - .2, b + e), P(a + e, h - .2, b + e), P(a + e, h + roof, 0), P(-a - e, h + roof, 0), rc, 0); quad(B, P(a + e, h - .2, -b - e), P(-a - e, h - .2, -b - e), P(-a - e, h + roof, 0), P(a + e, h + roof, 0), rc, 0);
    tri(B, P(a, h, b), P(a, h, -b), P(a, h + roof, 0), col, 0); tri(B, P(-a, h, -b), P(-a, h, b), P(-a, h + roof, 0), col, 0);
  }
  function cone(B, x, y, z, r0, r1, h, n, col) { const P = (i, r, yy) => [x + Math.cos(i / n * TAU) * r, yy, z + Math.sin(i / n * TAU) * r];
    for (let i = 0; i < n; i++) { if (r1 > .01) quad(B, P(i + 1, r0, y), P(i, r0, y), P(i, r1, y + h), P(i + 1, r1, y + h), col, 0); else tri(B, P(i + 1, r0, y), P(i, r0, y), [x, y + h, z], col, 0); } }
  function treeAt(B, x, z, s) { const g = [[.24, .36, .17], [.30, .40, .16], [.20, .31, .19], [.42, .38, .14]][rnd() * 4 | 0];
    cone(B, x, 0, z, .32 * s, .22 * s, 2.4 * s, 4, [.30, .23, .17]);
    if (rnd() < .3) { cone(B, x, 1.6 * s, z, 2.1 * s, 0, 6.6 * s, 6, [.15, .27, .19]); return; }
    cone(B, x, 1.9 * s, z, 1.4 * s, 2.7 * s, 1.8 * s, 6, g); cone(B, x, 3.7 * s, z, 2.7 * s, 1.5 * s, 2 * s, 6, g); cone(B, x, 5.7 * s, z, 1.5 * s, 0, 1.1 * s, 6, g); }
  /* a thin bar between two points, seen from every side */
  function bar(B, a, b, r, col, lit) { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1; let u = Math.abs(d[1]) / l > .9 ? [1, 0, 0] : [0, 1, 0];
    let s = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]]; let m = Math.hypot(...s); s = s.map((v) => v / m * r);
    let t = [s[1] * d[2] - s[2] * d[1], s[2] * d[0] - s[0] * d[2], s[0] * d[1] - s[1] * d[0]]; m = Math.hypot(...t); t = t.map((v) => v / m * r);
    const c = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([p, q]) => [s[0] * p + t[0] * q, s[1] * p + t[1] * q, s[2] * p + t[2] * q]);
    for (let i = 0; i < 4; i++) { const p = c[i], q = c[(i + 1) % 4], P = (o, e) => [o[0] + e[0], o[1] + e[1], o[2] + e[2]]; quad(B, P(a, q), P(a, p), P(b, p), P(b, q), col, 0, lit); } }
  function meshOf(B, mat) { const g = new T3.BufferGeometry(), f = (n, a, s) => g.setAttribute(n, new T3.Float32BufferAttribute(a, s)); f('position', B.p, 3); f('col', B.c, 3); f('kind', B.k, 1); f('wl', B.l, 2); g.computeBoundingSphere(); return new T3.Mesh(g, mat); }

  /* ---------------- materials ---------------- */
  const FOG = [.80, .47, .36];
  const SNAP = 'vec4 snap(vec4 p){ p.xy = floor(p.xy / p.w * vec2(' + VW / 2 + '., ' + VH / 2 + '.) + .5) / vec2(' + VW / 2 + '., ' + VH / 2 + '.) * p.w; return p; }\n';
  const FOGF = 'vec3 fogged(vec3 c, float d){ float f = 1. - exp(-pow(d * .00235, 1.55)); return mix(c, vec3(' + FOG.join(',') + '), f); }\n';
  function solid() { return new T3.ShaderMaterial({ side: T3.FrontSide,
    vertexShader: SNAP + 'attribute vec3 col; attribute float kind; attribute vec2 wl; varying vec3 vC; varying float vK, vD; varying vec2 vW; void main(){ vC = col; vK = kind; vW = wl; vec4 m = modelViewMatrix * vec4(position, 1.); vD = -m.z; gl_Position = snap(projectionMatrix * m); }',
    fragmentShader: FOGF + 'varying vec3 vC; varying float vK, vD; varying vec2 vW; float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }\n' +
      'void main(){ vec3 c = vC; if (vK > .5) { vec2 s = vK < 1.5 ? vec2(1.35, 1.12) : vK < 2.5 ? vec2(3., 3.1) : vec2(2.4, 2.8); vec2 g = vW / s, id = floor(g), f = fract(g); float r = h(id + floor(vK) * 7.), far = clamp(1.6 - vD * .006, .0, 1.);' +
      ' if (vK < 1.5) { float m = step(.13, f.x) * step(.15, f.y); vec3 gl = mix(vec3(.20, .29, .40), vec3(1., .70, .32), step(.52, h(floor(g / vec2(3., 3.)))) * (.55 + .45 * r)); c = mix(mix(gl * .8, vec3(.15, .17, .21), .25), mix(vec3(.13, .14, .17), gl, m), far); }' +
      ' else { float w = step(.27, f.x) * step(f.x, .73) * step(.25, f.y) * step(f.y, .78) * step(.6, vW.y); vec3 gl = r > .56 ? vec3(1., .74, .36) : vec3(.17, .21, .31); c = mix(c, gl, w * mix(.45, 1., far)); } }' +
      ' gl_FragColor = vec4(fogged(c, vD), 1.); }' }); }
  function tex(w, h, draw, rx) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; draw(g, w, h); const t = new T3.CanvasTexture(c); t.wrapS = rx ? T3.ClampToEdgeWrapping : T3.RepeatWrapping; t.wrapT = T3.RepeatWrapping; t.magFilter = T3.NearestFilter; t.minFilter = T3.NearestMipmapNearestFilter; t.generateMipmaps = true; return t; }
  function painted(map, o) { o = o || {}; return new T3.ShaderMaterial({ side: o.both ? T3.DoubleSide : T3.FrontSide, transparent: !!o.alpha, depthWrite: !o.ground, uniforms: { map: { value: map }, tint: { value: new T3.Vector3(...(o.tint || [1, 1, 1])) }, off: { value: new T3.Vector2() } },
    vertexShader: SNAP + 'varying vec2 vU; varying float vD; void main(){ vU = uv; vec4 m = modelViewMatrix * vec4(position, 1.); vD = -m.z; gl_Position = snap(projectionMatrix * m); }',
    fragmentShader: FOGF + 'uniform sampler2D map; uniform vec3 tint; uniform vec2 off; varying vec2 vU; varying float vD; void main(){ vec4 t = texture2D(map, vU + off); if (t.a < .4) discard; gl_FragColor = vec4(' + (o.glow ? 'mix(t.rgb * tint, fogged(t.rgb * tint, vD), .4)' : 'fogged(t.rgb * tint, vD)') + ', 1.); }' }); }

  /* a strip along the road between two offsets */
  function strip(from, to, fa, fb, y, vlen, mat, order, u) { const p = [], v = [], ix = []; let n = 0; for (let q = from; q <= to; q++) { const i = (q % N + N) % N, a = fa(i), b = fb(i), ya = typeof y === 'function' ? y(i) : [y, y];
      p.push(TX[i] - DZ[i] * a, TY[i] + ya[0], TZ[i] + DX[i] * a, TX[i] - DZ[i] * b, TY[i] + ya[1], TZ[i] + DX[i] * b); v.push(0, q * STEP / vlen, u || 1, q * STEP / vlen); if (q < to) ix.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); n += 2; }
    /* one long strip is cut in pieces so the far side of town is not drawn */
    const G = new T3.Group(); for (let s = 0; s < ix.length; s += 6 * 40) { const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(v, 2)); const part = ix.slice(s, s + 240); g.setIndex(part);
      const box = new T3.Box3(); for (const q of part) box.expandByPoint(new T3.Vector3(p[q * 3], p[q * 3 + 1], p[q * 3 + 2])); g.boundingSphere = box.getBoundingSphere(new T3.Sphere()); const m = new T3.Mesh(g, mat); m.renderOrder = order || 0; G.add(m); }
    scene.add(G); return G; }
  function flat(x0, x1, z0, z1, y, rep, mat, order) { const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z0], 3)); g.setAttribute('uv', new T3.Float32BufferAttribute([x0 / rep, z1 / rep, x1 / rep, z1 / rep, x1 / rep, z0 / rep, x0 / rep, z0 / rep], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); const m = new T3.Mesh(g, mat); m.renderOrder = order; scene.add(m); return m; }

  const inWater = (x, z, m) => (x > 822 - m && x < 884 + m) || z < -572 + m;
  let WATER = null, bridgeBuf = null;
  const PX = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  function world(bin) {
    scene = new T3.Scene(); cam = new T3.PerspectiveCamera(62, 4 / 3, .4, 1500);
    const mat = solid();
    /* sky */
    const sky = new T3.Mesh(new T3.SphereGeometry(1300, 24, 12), new T3.ShaderMaterial({ side: T3.BackSide, depthWrite: false, uniforms: {},
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'varying vec3 vP; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); } void main(){ vec3 d = normalize(vP); float y = max(d.y, 0.); vec3 c = mix(vec3(' + FOG.join(',') + '), vec3(.62, .33, .42), smoothstep(.0, .13, y)); c = mix(c, vec3(.25, .22, .45), smoothstep(.09, .33, y)); c = mix(c, vec3(.07, .09, .24), smoothstep(.28, .75, y));' +
        ' vec3 s = normalize(vec3(-.74, .13, .66)); float a = acos(clamp(dot(d, s), -1., 1.)); c = mix(c, vec3(1., .74, .34), exp(-a * 3.2) * .75); c = mix(c, vec3(1., .93, .66), step(a, .072));' +
        ' float b = step(.55, sin(d.x * 5. + d.z * 3.7 + sin(d.z * 9.) * .8) * .5 + .5) * smoothstep(.02, .0, abs(d.y - .17 - .03 * sin(d.x * 7.)) - .012); c = mix(c, vec3(.96, .56, .42), b * .5);' +
        ' vec2 g = floor(vec2(atan(d.x, d.z) * 90., d.y * 120.)); c += step(.996, h(g)) * smoothstep(.3, .6, y) * .7; gl_FragColor = vec4(c, 1.); }' }));
    sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky); scene.userData.sky = sky;
    /* ground, rivers, pavements, road */
    const speck = (g, w, h, n, cols) => { for (let i = 0; i < n; i++) PX(g, rnd() * w | 0, rnd() * h | 0, 1, 1, cols[rnd() * cols.length | 0]); };
    const grass = tex(64, 64, (g, w, h) => { PX(g, 0, 0, w, h, '#4b5a30'); PX(g, 0, 0, 32, 32, '#465530'); PX(g, 32, 32, 32, 32, '#465530'); speck(g, w, h, 700, ['#55653a', '#3e4c2a', '#5d6a38', '#6a6a3c']); });
    flat(-1100, 1700, -1300, 1100, -.06, 14, painted(grass, { ground: 1 }), -5);
    const wt = tex(64, 64, (g, w, h) => { PX(g, 0, 0, w, h, '#4d5a78'); for (let i = 0; i < 60; i++) PX(g, rnd() * w | 0, rnd() * h | 0, 4 + rnd() * 9 | 0, 1, ['#e79a72', '#6b7896', '#39466a', '#f3b985'][rnd() * 4 | 0]); });
    WATER = painted(wt, { ground: 1 }); flat(828, 878, -640, 1100, -.05, 22, WATER, -4); flat(-1100, 1700, -760, -578, -.04, 26, WATER, -4);
    const sand = painted(tex(32, 32, (g, w, h) => { PX(g, 0, 0, w, h, '#8d7f5c'); speck(g, w, h, 160, ['#7c7050', '#a0906a']); }), { ground: 1 }); flat(822, 828, -640, 1100, -.03, 8, sand, -3); flat(878, 884, -640, 1100, -.03, 8, sand, -3); flat(-1100, 822, -578, -572, -.03, 8, sand, -3);
    const pave = painted(tex(32, 32, (g, w, h) => { PX(g, 0, 0, w, h, '#837d78'); for (let y = 0; y < 32; y += 8) { PX(g, 0, y, 32, 1, '#6b6663'); for (let x = (y % 16) / 2; x < 32; x += 8) PX(g, x, y, 1, 8, '#6b6663'); } speck(g, w, h, 60, ['#8f8983', '#757069']); }));
    const outL = (i) => -HW[i] - SHO - 5, outR = (i) => HW[i] + SHO + 5;
    const dry = [[brB + 4, b2A - 4], [b2B + 4, N + brA - 4]];
    for (const [a, b] of dry) strip(a, b, outL, outR, .0, 8, pave, -2, 4);
    /* the plazas in front of the five buildings */
    const plaza = (x, z, r, w, d) => { const m = flat(-w / 2, w / 2, -d / 2, d / 2, 0, 8, pave, -2); m.position.set(x, .0, z); m.rotation.y = r; }; plaza(100, 44, 0, 150, 76); plaza(302, -38, -.34, 180, 84); plaza(606, 312, .02, 116, 80); plaza(2, -508, .16, 110, 60); plaza(552, -146, .86, 180, 110);
    const roadT = tex(64, 64, (g, w, h) => { PX(g, 0, 0, w, h, '#4a4750'); speck(g, w, h, 900, ['#514e57', '#423f49', '#57535c', '#3d3a44']); PX(g, 2, 0, 1, h, '#d9d2c3'); PX(g, 61, 0, 1, h, '#d9d2c3'); PX(g, 31, 0, 2, 28, '#d9d2c3'); PX(g, 14, 0, 5, h, 'rgba(20,18,26,.25)'); PX(g, 45, 0, 5, h, 'rgba(20,18,26,.25)'); }, 1);
    const roadM = painted(roadT); roadM.polygonOffset = true; roadM.polygonOffsetFactor = -1; roadM.polygonOffsetUnits = -2;
    const wood = painted(tex(32, 32, (g, w, h) => { for (let y = 0; y < h; y += 4) { PX(g, 0, y, w, 4, ['#8a6a4c', '#7d5f44', '#957455'][rnd() * 3 | 0]); PX(g, 0, y, w, 1, '#5b4431'); } }));
    const L0 = (i) => -HW[i], R0 = (i) => HW[i];
    strip(brB, N + brA, L0, R0, .04, 12, roadM, 0); strip(brA, brB, L0, R0, .04, 6, wood, 0, 2);
    /* kerbs on the inside of the bends */
    const kerb = painted(tex(8, 16, (g) => { PX(g, 0, 0, 8, 8, '#cf3b2c'); PX(g, 0, 8, 8, 8, '#eee6d6'); }, 1)); kerb.polygonOffset = true; kerb.polygonOffsetFactor = -2; kerb.polygonOffsetUnits = -4;
    for (const sd of [-1, 1]) { let a = -1; for (let q = 0; q <= N; q++) { const i = q % N, on = CU[i] * sd < -.0042 && !(i > brA - 6 && i < brB + 6) && q < N; if (on && a < 0) a = q; else if (!on && a >= 0) { if (q - a > 4) strip(a, q, (k) => sd * HW[k] - (sd > 0 ? .5 : -.9 + 1.8), (k) => sd * HW[k] + (sd > 0 ? 1.3 : .5), .1, 4, kerb, 1); a = -1; } } }
    /* start line */
    const chk = painted(tex(16, 4, (g) => { for (let x = 0; x < 16; x++) for (let y = 0; y < 4; y++) PX(g, x, y, 1, 1, (x + y) % 2 ? '#1c1b22' : '#efe8d8'); }, 1)); chk.polygonOffset = true; chk.polygonOffsetFactor = -3; chk.polygonOffsetUnits = -6; const S0 = startI(); strip(S0, S0 + 1, L0, R0, .06, 4, chk, 2);
    /* barriers with boards: real names from the site only */
    const boards = tex(512, 16, (g) => { let x = 0; [['DIGITAL DESSAU', '#cf3b2c', '#f6efe0'], ['DESSCOVER', '#f2c230', '#1c1b22'], ['HOLODECK DESSAU', '#234f9f', '#f6efe0'], ['DESSAU GP', '#efe8d8', '#1c1b22']].forEach(([t, b, f]) => { PX(g, x, 0, 128, 16, b); PX(g, x, 0, 1, 16, '#15141a'); g.fillStyle = f; g.font = '16px Silkscreen, monospace'; g.textBaseline = 'middle'; g.textAlign = 'center'; if (g.measureText(t).width > 120) { g.save(); g.translate(x + 64, 8); g.scale(120 / g.measureText(t).width, 1); g.fillText(t, 0, 0); g.restore(); } else g.fillText(t, x + 64, 8); x += 128; }); PX(g, 0, 15, 512, 1, '#15141a'); });
    const boardM = painted(boards, { both: 1 }); const wallStrip = (a, b, sd) => { const p = [], v = [], ix = []; let n = 0; const G = new T3.Group();
      for (let q = a; q <= b; q++) { const i = (q % N + N) % N, d = sd * (HW[i] + SHO); p.push(TX[i] - DZ[i] * d, TY[i], TZ[i] + DX[i] * d, TX[i] - DZ[i] * d, TY[i] + 1.15, TZ[i] + DX[i] * d); const u = (sd > 0 ? -1 : 1) * q * STEP / 38; v.push(u, 0, u, 1); if (q < b) ix.push(n, n + 2, n + 1, n + 1, n + 2, n + 3); n += 2; }
      for (let s = 0; s < ix.length; s += 240) { const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(v, 2)); const part = ix.slice(s, s + 240); g.setIndex(part); const bx = new T3.Box3(); for (const q of part) bx.expandByPoint(new T3.Vector3(p[q * 3], p[q * 3 + 1], p[q * 3 + 2])); g.boundingSphere = bx.getBoundingSphere(new T3.Sphere()); G.add(new T3.Mesh(g, boardM)); } scene.add(G); };
    for (const [a, b] of dry) { wallStrip(a, b, 1); wallStrip(a, b, -1); }

    /* the five buildings, from the baked file */
    const dv = new DataView(bin), hn = dv.getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(bin, 4, hn))), base = 4 + hn, pal = H.pal.map(([h, l]) => [hex(h), l]);
    for (const M of MARKS) { if (!H.m[M.id]) continue; const [o, n, s] = H.m[M.id], P = new Int16Array(bin.slice(base + o, base + o + n * 18)), C = new Uint8Array(bin, base + o + n * 18, n), B = Buf(), c = Math.cos(M.r), q = Math.sin(M.r), sc = M.k || 1, V = (k) => { const x = P[k] / s * sc, y = P[k + 1] / s * sc, z = P[k + 2] / s * sc; return [M.x + x * c + z * q, y, M.z - x * q + z * c]; };
      LIFT = 1.24; for (let f = 0; f < n; f++) { const e = pal[C[f]]; tri(B, V(f * 9), V(f * 9 + 3), V(f * 9 + 6), e[0], e[1] ? 1 : 0); } LIFT = 1; scene.add(meshOf(B, mat));
      if (M.id === 'bauhaus') { const lt = tex(32, 224, (g) => { g.fillStyle = '#f6efe0'; g.font = '32px Silkscreen, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; 'BAUHAUS'.split('').forEach((ch, i) => g.fillText(ch, 17, 32 * i + 16)); }, 1); lt.minFilter = T3.LinearMipmapLinearFilter; const m = new T3.Mesh(new T3.PlaneGeometry(2.1, 11), painted(lt, { both: 1, glow: 1 })); const lx = 1.75 * sc, lz = 51.5 * sc; m.scale.setScalar(sc); m.position.set(M.x + lx * c + lz * q, 8.9 * sc, M.z - lx * q + lz * c); m.rotation.y = M.r; scene.add(m); } }

    /* the Tiergartenbrücke along the road: white box girder, railings, and the leaning arch with its fan of hangers */
    const B = bridgeBuf = Buf(), white = [.93, .92, .90], steel = [.62, .64, .68];
    const E = (i, d, y) => [TX[i] - DZ[i] * d, TY[i] + (y || 0), TZ[i] + DX[i] * d];
    for (let i = brA; i < brB; i++) { for (const sd of [-1, 1]) { const a = E(i, sd * (HW[i] + .5), .06), b = E(i + 1, sd * (HW[i + 1] + .5), .06), a2 = E(i, sd * (HW[i] + .3), -1.5), b2 = E(i + 1, sd * (HW[i + 1] + .3), -1.5); if (sd > 0) quad(B, a, a2, b2, b, white, 0); else quad(B, b, b2, a2, a, white, 0);
        for (const h of [.62, 1.15]) bar(B, E(i, sd * (HW[i] + .5), h), E(i + 1, sd * (HW[i + 1] + .5), h), .06, white); if (i % 2 === 0) bar(B, E(i, sd * (HW[i] + .5), 0), E(i, sd * (HW[i] + .5), 1.15), .05, steel); }
      quad(B, E(i, -HW[i] - .5, -1.5), E(i + 1, -HW[i + 1] - .5, -1.5), E(i + 1, HW[i + 1] + .5, -1.5), E(i, HW[i] + .5, -1.5), steel, 0); }
    { const n = 28, top = [], foot = [], in0 = Math.sign(CU[(brA + brB) >> 1]) > 0 ? -1 : 1;   /* the arch stands on the inside of the curve and leans further in */
      for (let k = 0; k <= n; k++) { const i = Math.round(lerp(brA + 1, brB - 1, k / n)), h = 25 * Math.sin(Math.PI * k / n), d = in0 * (HW[i] + 1.4); top.push(E(i, d + in0 * h * .3, h)); foot.push(E(i, -in0 * (HW[i] + .5), .3)); }
      for (let k = 0; k < n; k++) bar(B, top[k], top[k + 1], .55, white); for (let k = 2; k < n - 1; k++) bar(B, top[k], foot[k], .055, white); }
    /* the plain road bridge back over the river, and the banks that carry both */
    for (let i = b2A - 4; i < b2B + 4; i++) for (const sd of [-1, 1]) { const w = HW[i] + 1.6, w2 = HW[i + 1] + 1.6, a = E(i, sd * w, .1), b = E(i + 1, sd * w2, .1), a2 = E(i, sd * w, -1.6), b2 = E(i + 1, sd * w2, -1.6), con = [.62, .59, .56]; if (sd > 0) quad(B, a, a2, b2, b, con, 0); else quad(B, b, b2, a2, a, con, 0);
        quad(B, E(i, sd * w - (sd > 0 ? 1.7 : 0), .03), E(i + 1, sd * w2 - (sd > 0 ? 1.7 : 0), .03), E(i + 1, sd * w2 + (sd > 0 ? 0 : 1.7), .03), E(i, sd * w + (sd > 0 ? 0 : 1.7), .03), con, 0); quad(B, E(i, sd * w - (sd > 0 ? 1.7 : 0), .03), E(i, sd * w + (sd > 0 ? 0 : 1.7), .03), E(i + 1, sd * w2 + (sd > 0 ? 0 : 1.7), .03), E(i + 1, sd * w2 - (sd > 0 ? 1.7 : 0), .03), con, 0);
        bar(B, E(i, sd * w, 1), E(i + 1, sd * w2, 1), .09, steel); bar(B, E(i, sd * w, 0), E(i, sd * w, 1), .07, steel); }
    const bank = [.30, .35, .19]; for (let q = 0; q < N; q++) { const i = q, j = (q + 1) % N; if (TY[i] < .02 && TY[j] < .02) continue; if ((i >= brA && i < brB) || (i >= b2A + 3 && i < b2B - 3)) continue; for (const sd of [-1, 1]) { const w = HW[i] + 8.2, w2 = HW[j] + 8.2, a = E(i, sd * w, -.02), b = E(j, sd * w2, -.02), f = (k, ww) => { const p = E(k, sd * (ww + TY[k] * 1.7), 0); p[1] = -.06; return p; }; if (inWater(a[0], a[2], -2)) continue; if (sd > 0) quad(B, a, f(i, w), f(j, w2), b, bank, 0); else quad(B, b, f(j, w2), f(i, w), a, bank, 0); } }
    scene.add(meshOf(B, mat));

    /* the rest of town: houses, slabs, trees, lamps. Kept clear of the road, the water and the landmarks */
    const zones = [[100, 52, 88], [306, -46, 100], [606, 316, 66], [550, -146, 116], [2, -516, 62], [20, 34, 34], [186, -26, 34], [520, 262, 40], [676, -186, 34], [622, -214, 30], [88, -478, 44], [48, -490, 30]], free = (x, z, m) => { if (inWater(x, z, m + 4)) return false; for (const [a, b, r] of zones) if (Math.hypot(x - a, z - b) < r + m) return false; for (let i = 0; i < N; i += 2) if (Math.hypot(TX[i] - x, TZ[i] - z) < 16 + m) return false; return true; };
    let T = Buf(), H2 = Buf(); const done = [], roofs = [[.55, .27, .20], [.46, .25, .20], [.33, .33, .38]], walls = [[.86, .78, .62], [.80, .68, .54], [.74, .72, .68], [.84, .70, .58], [.66, .60, .56], [.90, .86, .76]];
    const flush = () => { if (T.p.length) scene.add(meshOf(T, mat)); if (H2.p.length) scene.add(meshOf(H2, mat)); T = Buf(); H2 = Buf(); };
    for (let q = 0; q < N; q++) { if (q % 36 === 0) flush(); const i = q, park = TX[i] > 780 || (TZ[i] < -390) || (TX[i] < -140 && TZ[i] < -60);
      for (const sd of [-1, 1]) {
        if (q % 6 === (sd > 0 ? 0 : 3) && !(q > brA - 10 && q < brB + 6)) { /* lamps */ const b = E(i, sd * (HW[i] + SHO + 1.1), 0); if (!inWater(b[0], b[2], 0)) { bar(T, b, [b[0], b[1] + 6.4, b[2]], .07, [.30, .31, .34]); const e = E(i, sd * (HW[i] + SHO - 1.2), 6.5); bar(T, [b[0], b[1] + 6.4, b[2]], e, .06, [.30, .31, .34]); bar(T, e, [e[0], e[1] - .22, e[2]], .34, [1, .84, .52], 1); } }
        if (!park && q % 5 === 0) { const w = 9 + rnd() * 9, d = HW[i] + SHO + 14 + rnd() * 4, [x, , z] = E(i, sd * d), slab = rnd() < .16, r = Math.atan2(DX[i], DZ[i]) + Math.PI / 2; const R = slab ? 22 : w * .62; if (free(x, z, slab ? 12 : 2) && done.every(([a, b, m]) => Math.hypot(a - x, b - z) > m + R)) { done.push([x, z, R]);
            if (slab) house(H2, x, z, r, 40, 12, 17 + (rnd() * 3 | 0) * 3, [[.80, .76, .66], [.70, .72, .74], [.84, .74, .56]][rnd() * 3 | 0], 3, 0, [.42, .42, .45]); else { const fl = 2 + (rnd() * 3 | 0); house(H2, x, z, r, w * 1.15, 11, fl * 3.1 + .6, walls[rnd() * 6 | 0], 2, 3.4 + rnd() * 1.4, roofs[rnd() * 3 | 0]); } } }
        const n = park ? 2 : 1; for (let k = 0; k < n; k++) if (rnd() < (park ? .42 : .2)) { const d = HW[i] + SHO + (park ? 6 + rnd() * rnd() * 70 : 3.4 + rnd() * 1.2), p = E(i, sd * d); if (park || Math.abs(d) < 20) { let ok = !inWater(p[0], p[2], 3); for (const [a, b, r] of zones) if (Math.hypot(p[0] - a, p[2] - b) < r * .94) ok = false; if (ok) { let cl = 1e9; for (let j = 0; j < N; j += 2) cl = Math.min(cl, Math.hypot(TX[j] - p[0], TZ[j] - p[2]) - HW[j]); if (cl > SHO + 2.6) treeAt(T, p[0], p[2], .85 + rnd() * .5); } } }
      } }
    flush();
    /* a second row further out, so there is a skyline */
    for (let k = 0; k < 260; k++) { const i = rnd() * N | 0, sd = rnd() < .5 ? -1 : 1, d = 46 + rnd() * 90, [x, , z] = E(i, sd * d); if (!free(x, z, 14) || z < -400 || x > 790 || !done.every(([a, b, m]) => Math.hypot(a - x, b - z) > m + 13)) continue; done.push([x, z, 12]); const fl = 2 + (rnd() * 4 | 0); house(H2, x, z, rnd() * 3, 12 + rnd() * 8, 11, fl * 3.1, walls[rnd() * 6 | 0], 2, 4, roofs[rnd() * 3 | 0]); if (k % 40 === 39) flush(); }
    flush();
    /* the start gantry */
    const G = Buf(), gi = S0 + 1, l = E(gi, -HW[gi] - 1.6, 0), r = E(gi, HW[gi] + 1.6, 0), up = (p, h) => [p[0], p[1] + h, p[2]]; bar(G, l, up(l, 7.2), .22, steel); bar(G, r, up(r, 7.2), .22, steel); scene.add(meshOf(G, mat));
    const gt = tex(256, 24, (g) => { PX(g, 0, 0, 256, 24, '#1c1b22'); for (let x = 0; x < 256; x += 8) { PX(g, x, 0, 4, 2, '#efe8d8'); PX(g, x + 4, 22, 4, 2, '#efe8d8'); } g.fillStyle = '#f2c230'; g.font = '16px Silkscreen, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DESSAU GRAND PRIX', 128, 12); }, 1);
    const gm = new T3.Mesh(new T3.PlaneGeometry(HW[gi] * 2 + 3.4, 1.9), painted(gt, { both: 1, glow: 1 })); const c0 = E(gi, 0, 6.6); gm.position.set(c0[0], c0[1], c0[2]); gm.rotation.y = Math.atan2(-DX[gi], -DZ[gi]); scene.add(gm);
  }
  const startI = () => { let b = 0, bd = 1e9; for (let i = 0; i < N; i++) { const q = Math.hypot(TX[i] + 90, TZ[i]); if (q < bd) { bd = q; b = i; } } return b; };

  /* ---------------- the cars: three shapes, three colours ---------------- */
  const CARS = [
    { n: 'QUADRAT', c: 0xc8372d, top: 57, acc: 14.5, grip: 5.4, d: ['BALANCED', 'متوازنة'], s: [4, 4, 4] },
    { n: 'DREIECK', c: 0xefb91f, top: 55, acc: 17.5, grip: 4.8, d: ['FAST OFF THE LINE', 'انطلاقة سريعة'], s: [3, 5, 3] },
    { n: 'KREIS', c: 0x2a58b8, top: 60, acc: 12.5, grip: 5.1, d: ['HIGHEST TOP SPEED', 'أعلى سرعة'], s: [5, 3, 4] },
  ];
  let shadowM = null, carM = null;
  function carMesh(c) {
    const B = Buf(), col = hex(c), dk = [.10, .10, .13], gls = [.20, .26, .36], w = .92, sec = (y, x, z) => [x, y, z];
    /* side outline from tail to nose: z, height of the sill, height of the shoulder; then a cabin on top */
    const P = [[-2.05, .42, .92], [-1.7, .28, 1.02], [-.4, .24, .98], [.75, .24, .90], [1.75, .28, .70], [2.08, .36, .56]];
    for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], wa = i === 0 ? w - .06 : w, wb = i === P.length - 2 ? w - .14 : w;
      quad(B, sec(a[1], wa, a[0]), sec(a[1], wa, a[0]).map((v, k) => k === 1 ? a[1] : v), sec(b[1], wb, b[0]), sec(b[2], wb, b[0]), col, 0); tri(B, sec(a[1], wa, a[0]), sec(b[2], wb, b[0]), sec(a[2], wa, a[0]), col, 0); tri(B, sec(a[1], wa, a[0]), sec(b[1], wb, b[0]), sec(b[2], wb, b[0]), col, 0);
      tri(B, sec(a[1], -wa, a[0]), sec(a[2], -wa, a[0]), sec(b[2], -wb, b[0]), col, 0); tri(B, sec(a[1], -wa, a[0]), sec(b[2], -wb, b[0]), sec(b[1], -wb, b[0]), col, 0);
      quad(B, sec(a[2], -wa, a[0]), sec(a[2], wa, a[0]), sec(b[2], wb, b[0]), sec(b[2], -wb, b[0]), col, 0); }
    const t = P[0], n = P[5]; quad(B, [-w + .06, t[1], t[0]], [w - .06, t[1], t[0]], [w - .06, t[2], t[0]], [-w + .06, t[2], t[0]].slice(), col, 0); quad(B, [w - .06, t[1], t[0]], [-w + .06, t[1], t[0]], [-w + .06, t[2], t[0]], [w - .06, t[2], t[0]], col, 0); quad(B, [-w + .14, n[1], n[0]], [w - .14, n[1], n[0]], [w - .14, n[2], n[0]], [-w + .14, n[2], n[0]], col, 0);
    /* cabin: glass all round, painted roof */
    const lo = [-1.62, .92], hi = [-1.12, .18], yb = 1.0, yt = 1.44, r = .82, rt2 = .66, q = (a, b, c2, d, k) => quad(B, a, b, c2, d, k, 0);
    q([r, yb, lo[0]], [-r, yb, lo[0]], [-rt2, yt, hi[0]], [rt2, yt, hi[0]], gls); q([-r, yb - .1, lo[1]], [r, yb - .1, lo[1]], [rt2, yt, hi[1]], [-rt2, yt, hi[1]], gls); q([r, yb - .1, lo[1]], [r, yb, lo[0]], [rt2, yt, hi[0]], [rt2, yt, hi[1]], gls); q([-r, yb, lo[0]], [-r, yb - .1, lo[1]], [-rt2, yt, hi[1]], [-rt2, yt, hi[0]], gls); q([-rt2, yt, hi[1]], [rt2, yt, hi[1]], [rt2, yt, hi[0]], [-rt2, yt, hi[0]], col);
    /* wing, lights, plate, wheels */
    bar(B, [-.86, 1.24, -1.98], [.86, 1.24, -1.98], .055, col); bar(B, [-.6, .95, -1.9], [-.6, 1.24, -1.98], .035, dk); bar(B, [.6, .95, -1.9], [.6, 1.24, -1.98], .035, dk);
    const back = (x0, x1, y0, y1, k, l) => quad(B, [x1, y0, -2.07], [x0, y0, -2.07], [x0, y1, -2.07], [x1, y1, -2.07], k, 0, l); back(-.82, -.42, .68, .84, [.95, .16, .12], 1); back(.42, .82, .68, .84, [.95, .16, .12], 1); back(-.28, .28, .58, .72, [.94, .90, .80], 1); back(-.8, .8, .42, .52, dk);
    const front = (x0, x1, y0, y1, k) => quad(B, [x0, y0, 2.1], [x1, y0, 2.1], [x1, y1, 2.1], [x0, y1, 2.1], k, 0, 1); front(-.72, -.4, .42, .54, [1, .92, .68]); front(.4, .72, .42, .54, [1, .92, .68]);
    for (const [x, z] of [[-.86, -1.28], [.86, -1.28], [-.86, 1.3], [.86, 1.3]]) { const n2 = 8, R = .35, o = x < 0 ? -.1 : .1; for (let i = 0; i < n2; i++) { const a = i / n2 * TAU, b = (i + 1) / n2 * TAU, p = (g, k, rr) => [x + k, .35 + Math.sin(g) * rr, z + Math.cos(g) * rr]; quad(B, p(a, -.13, R), p(b, -.13, R), p(b, .13, R), p(a, .13, R), dk, 0); quad(B, p(b, -.13, R), p(a, -.13, R), p(a, .13, R), p(b, .13, R), dk, 0); if (x > 0) { tri(B, p(b, .13, R), p(a, .13, R), [x + .13, .35, z], dk, 0); tri(B, p(b, .14, R * .6), p(a, .14, R * .6), [x + .15, .35, z], [.74, .74, .78], 0); } else { tri(B, p(a, -.13, R), p(b, -.13, R), [x - .13, .35, z], dk, 0); tri(B, p(a, -.14, R * .6), p(b, -.14, R * .6), [x - .15, .35, z], [.74, .74, .78], 0); } } }
    if (!carM) { carM = solid(); shadowM = new T3.MeshBasicMaterial({ color: 0x0a0910, transparent: true, opacity: .42, depthWrite: false }); shadowM.polygonOffset = true; shadowM.polygonOffsetFactor = -6; shadowM.polygonOffsetUnits = -12; }
    const G = new T3.Group(), body = new T3.Group(); body.add(meshOf(B, carM)); G.add(body); const sh = new T3.Mesh(new T3.PlaneGeometry(2.3, 4.7), shadowM); sh.rotation.x = -Math.PI / 2; sh.position.y = .09; sh.renderOrder = 3; G.add(sh); G.userData.body = body; return G;
  }

  /* ---------------- the race ---------------- */
  let mode = 'load', menu = 0, pick = 0, cars = [], me = null, clock = 0, count = 0, lap = 1, lapT = 0, best = 0, bestRace = 0, laps = [], newBest = false, newRace = false, wrong = 0, pop = null, seen = [], shake = 0, over = 0, place = 1, sparks = [], turnt = 0, smokeN = 0, lastGear = 0, show = null, on = 0, wantOn = 1;
  const K = { L: 0, R: 0, U: 0, D: 0, B: 0 }, touch = { on: false };
  try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); best = s.lap || 0; bestRace = s.race || 0; pick = clamp(s.car | 0, 0, 2); } catch (e) { /* no records kept */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ lap: best, race: bestRace, car: pick })); } catch (e) { /* no records kept */ } };
  function placeCar(o, s, d) { const p = at(s, d, 0); o.x = p[0]; o.z = p[2]; o.y = p[1]; const i = ((s / STEP) | 0) % N; o.h = Math.atan2(DX[i], DZ[i]); o.i = i; o.s = s; o.d = d; o.v = 0; o.vx = o.vz = 0; }
  function grid() {
    for (const c of cars) scene.remove(c.m); cars = []; const S0 = startI() * STEP, others = [0, 1, 2].filter((k) => k !== pick).concat(pick);
    /* three rivals in front, you at the back of the grid */
    others.forEach((k, j) => { const c = { k, m: carMesh(j === 2 ? 0xe9e2d2 : CARS[k].c), ai: true, sk: [.955, .925, .895][j], off: [-2.6, 2.6, -2.2][j], lap: 0, dist: 0 }; placeCar(c, S0 - 7 - j * 8, j % 2 ? 3 : -3); c.dist = -7 - j * 8; cars.push(c); });
    me = { k: pick, m: carMesh(CARS[pick].c), ai: false, dist: -31 }; placeCar(me, S0 - 31, 3); cars.push(me); cars.forEach((c) => scene.add(c.m)); for (const c of cars) c.sp0 = S0;
    clock = 0; lapT = 0; lap = 1; laps = []; newBest = newRace = false; count = 4.2; pop = null; seen = MARKS.map(() => 0); sparks = []; wrong = 0; place = 4; over = 0;
  }
  function setMode(m) { mode = m; time = 0; if (A.onMode) A.onMode(m); }
  function startRace() { save(); grid(); setMode('race'); camSnap = true; }
  /* the nearest slice of road to a car, looking only around where it was */
  function locate(c) { let b = c.i, bd = 1e9; for (let k = -8; k <= 12; k++) { const i = (c.i + k + N) % N, q = (TX[i] - c.x) ** 2 + (TZ[i] - c.z) ** 2; if (q < bd) { bd = q; b = i; } }
    let di = b - c.i; if (di > N / 2) di -= N; if (di < -N / 2) di += N; c.i = b; const rx = c.x - TX[b], rz = c.z - TZ[b], al = rx * DX[b] + rz * DZ[b]; c.d = -rx * DZ[b] + rz * DX[b]; c.s = b * STEP + al; const f = al / STEP, j = f >= 0 ? (b + 1) % N : (b - 1 + N) % N; c.y = lerp(TY[b], TY[j], Math.min(1, Math.abs(f))); return di; }
  function progress(c, before) { let ds = c.s - before; if (ds > LEN / 2) ds -= LEN; if (ds < -LEN / 2) ds += LEN; c.dist += ds; }
  function drive(c, dt) {
    const C = CARS[c.k], go = count <= 0 && mode === 'race', gas = go && (K.U || (touch.on && !K.D)) ? 1 : 0, brk = K.D ? 1 : 0, hb = K.B && c.v > 8 ? 1 : 0; const st = (K.L ? 1 : 0) - (K.R ? 1 : 0);
    c.st = lerp(c.st || 0, st, 1 - Math.exp(-dt * (st ? 7 : 11)));
    const off = Math.abs(c.d) > HW[c.i] + .4, top = off ? C.top * .55 : C.top;
    if (gas) c.v += C.acc * (1 - c.v / top) * dt * (c.v < top ? 1 : 2.2); else c.v -= (off ? 9 : 4.2) * dt; if (brk) c.v -= 27 * dt; if (hb) c.v -= 9 * dt;
    if (brk && c.v < .5 && go) c.v = Math.max(-7, c.v - 8 * dt); else if (c.v < 0 && !brk) c.v = Math.min(0, c.v + 12 * dt); else if (!brk) c.v = Math.max(0, c.v); c.v = Math.min(c.v, C.top * 1.02);
    const sp = Math.abs(c.v), yaw = c.st * Math.min(1, sp / 7) * (1.95 / (1 + sp / 34)) * (hb ? 1.5 : 1) * Math.sign(c.v || 1); c.h += yaw * dt;
    /* the car points one way and slides another; grip pulls the two together */
    const fx = Math.sin(c.h) * c.v, fz = Math.cos(c.h) * c.v, g = 1 - Math.exp(-dt * (hb ? 1.5 : off ? 2.6 : C.grip)); c.vx = lerp(c.vx, fx, g); c.vz = lerp(c.vz, fz, g); c.x += c.vx * dt; c.z += c.vz * dt;
    const slip = Math.abs(c.vx * Math.cos(c.h) - c.vz * Math.sin(c.h)); c.slip = slip; if (slip > 5) c.v -= slip * .22 * dt;
    const s0 = c.s; locate(c); progress(c, s0);
    const lim = wall(c.i) - .95; if (Math.abs(c.d) > lim) { const sd = Math.sign(c.d), nx = -DZ[c.i] * sd, nz = DX[c.i] * sd, hit = c.vx * nx + c.vz * nz; const ex = Math.abs(c.d) - lim; c.x -= nx * ex; c.z -= nz * ex; c.d = sd * lim;
      if (hit > 0) { c.vx -= nx * hit * 1.35; c.vz -= nz * hit * 1.35; c.v *= 1 - clamp(hit * .03, .004, .5); const th = Math.atan2(DX[c.i], DZ[c.i]), fwd = Math.cos(c.h - th) >= 0 ? th : th + Math.PI; c.h += wrapA(fwd - c.h) * clamp(hit * .05, .02, .5);
        if (hit > 2.5) { shake = Math.min(1, hit / 14); SFX.bump(hit); const p = [c.x + nx * .9, c.y + .6, c.z + nz * .9]; for (let k = 0; k < 7; k++) sparks.push({ p: p.slice(), v: [c.vx * .5 + (Math.random() - .5) * 8, 1 + Math.random() * 4, c.vz * .5 + (Math.random() - .5) * 8], l: .5 }); } } }
    c.off = off; const back = Math.cos(c.h - Math.atan2(DX[c.i], DZ[c.i])) < -.3 && sp > 3; wrong = back ? wrong + dt : 0;
  }
  function robot(c, dt) {
    if (count > 0) return; const s0 = c.s, i = c.i, gap = c.dist - me.dist, el = clamp(1 - gap / 900, .93, 1.045);   /* they wait a little and hurry a little, so there is a race */
    const want = Math.min(VMAX[(i + 2) % N] * 1.06, CARS[c.k].top) * c.sk * el; c.v += clamp(want - c.v, -24 * dt, CARS[c.k].acc * .92 * (1 - c.v / 64) * dt);
    /* they cut towards the inside of the bend and step aside for a car ahead */
    let aim = clamp(-CU[(i + 6) % N] * 420, -1, 1) * (HW[i] - 2.4) * .7 + c.off * .5; for (const o of cars) { if (o === c) continue; let ds = o.s - c.s; if (ds > LEN / 2) ds -= LEN; if (ds < -LEN / 2) ds += LEN; if (ds > 0 && ds < 16 && Math.abs(o.d - c.d) < 2.6 && o.v < c.v + 2) aim = o.d + (o.d > 0 ? -3.6 : 3.6); }
    aim = clamp(aim, -HW[i] + 1.5, HW[i] - 1.5); const dv = clamp((aim - c.d) * .9, -4.5, 4.5) * Math.min(1, c.v / 14); c.d += dv * dt; c.s = (c.s + c.v * dt) % LEN; const p = at(c.s, c.d, 0); c.x = p[0]; c.y = p[1]; c.z = p[2]; c.i = Math.round(c.s / STEP) % N; const j = (c.i + 1) % N; c.h = Math.atan2(DX[j], DZ[j]) - Math.atan2(dv, Math.max(8, c.v)); c.st = clamp(CU[c.i] * 40, -1, 1); progress(c, s0);
  }
  function bumps() { for (let a = 0; a < cars.length; a++) for (let b = a + 1; b < cars.length; b++) { const p = cars[a], q = cars[b]; let ds = p.s - q.s; if (ds > LEN / 2) ds -= LEN; if (ds < -LEN / 2) ds += LEN; const dd = p.d - q.d; if (Math.abs(ds) > 4.1 || Math.abs(dd) > 1.95) continue;
      const push = (1.95 - Math.abs(dd)) * .5 * (Math.sign(dd) || 1), side = Math.abs(dd) / 1.95 > Math.abs(ds) / 4.1; const move = (c, o) => { if (c.ai) c.d = clamp(c.d + o, -HW[c.i] + 1, HW[c.i] - 1); else { c.x -= DZ[c.i] * o; c.z += DX[c.i] * o; } }; if (side) { move(p, push); move(q, -push); }
      else { const back = ds < 0 ? p : q, front = ds < 0 ? q : p; const rel = back.v - front.v; if (rel > 0) { back.v -= rel * .75; front.v += rel * .3; if (!back.ai) { back.vx *= .9; back.vz *= .9; } } move(p, push * .35); move(q, -push * .35); }
      if (p === me || q === me) { const r = Math.abs(p.v - q.v); if (r > 3 || side) SFX.bump(Math.min(6, 2 + r * .3)); shake = Math.max(shake, .15); } } }
  function step(dt) {
    time += dt; if (shake > 0) shake = Math.max(0, shake - dt * 2.6); on = clamp(on + (wantOn ? dt : -dt) * 2.4, 0, 1); WATER && (WATER.uniforms.off.value.y = (WATER.uniforms.off.value.y + dt * .06) % 1);
    if (mode !== 'race' && mode !== 'done') { turnt += dt; if (show) show.rotation.y = CALM ? .7 : turnt * .8; return; }
    if (count > 0) { const c0 = Math.ceil(count); count -= dt; const c1 = Math.ceil(count); if (c1 !== c0 && c1 <= 3) SFX.beep(c1 > 0 ? 440 : 880, c1 > 0 ? .14 : .4); }
    if (mode === 'race') { if (count <= 0) { clock += dt; lapT += dt; } drive(me, dt); } else { /* finished: the car drives itself on */ me.off = 0; me.sk = .8; robotMe(dt); over += dt; }
    for (const c of cars) if (c.ai) robot(c, dt); bumps(); locate(me);
    if (mode === 'race') place = 1 + cars.filter((c) => c !== me && c.dist > me.dist).length;
    MARKS.forEach((M, i) => { const d = Math.hypot(M.see[0] - me.x, M.see[1] - me.z); if (d < 30 && !(M.near)) { M.near = true; if (mode === 'race') { if (!seen[i]) SFX.stamp(); seen[i] = 1; pop = { M, t: 3.6 }; } } else if (d > 60) M.near = false; }); if (pop && (pop.t -= dt) < 0) pop = null;
    if (mode === 'race' && me.dist >= lap * LEN) { laps.push(lapT); if (!best || lapT < best) { best = lapT; newBest = true; } lapT = 0; lap++; if (lap > LAPS) { lap = LAPS; me.fin = place; if (!bestRace || clock < bestRace) { bestRace = clock; newRace = true; } save(); menu = 0; SFX.finish(place === 1); setMode('done'); } else { SFX.beep(660, .12); SFX.beep(990, .2, .12); lapMsg = { t: 2.6, v: laps[laps.length - 1], b: newBest }; } }
    if (lapMsg && (lapMsg.t -= dt) < 0) lapMsg = null;
    for (const s of sparks) { s.l -= dt; s.v[1] -= 14 * dt; for (let k = 0; k < 3; k++) s.p[k] += s.v[k] * dt; } sparks = sparks.filter((s) => s.l > 0);
  }
  let lapMsg = null, robotOff = 0;
  function robotMe(dt) { const s0 = me.s; me.v = lerp(me.v, 26, 1 - Math.exp(-dt)); me.d *= 1 - dt; me.s = (me.s + me.v * dt) % LEN; const p = at(me.s, me.d, 0); me.x = p[0]; me.y = p[1]; me.z = p[2]; me.i = Math.round(me.s / STEP) % N; const j = (me.i + 1) % N; me.h += wrapA(Math.atan2(DX[j], DZ[j]) - me.h) * .1; me.st = 0; me.slip = 0; progress(me, s0); }

  /* ---------------- camera ---------------- */
  const cp = { x: 0, y: 0, z: 0, h: 0 }; let camSnap = true, fly = 0;
  function shoot(dt) {
    if (mode === 'race' || mode === 'done') { const c = me, ro = mode === 'done' && !CALM ? over * .35 : 0; if (camSnap) cp.h = c.h; const mv = Math.hypot(c.vx, c.vz) > 4 && mode === 'race' && c.v > 0 ? c.h + wrapA(Math.atan2(c.vx, c.vz) - c.h) * .55 : c.h; cp.h += wrapA(mv - cp.h) * (camSnap ? 1 : 1 - Math.exp(-dt * 6.5)); const h = cp.h + ro, R = 6.4 + (c.v || 0) * .018, sx = shake && !CALM ? (Math.random() - .5) * shake * .5 : 0;
      cp.y = camSnap ? c.y : lerp(cp.y, c.y, 1 - Math.exp(-dt * 7)); cam.position.set(c.x - Math.sin(h) * R + sx, cp.y + 2.75 + sx, c.z - Math.cos(h) * R); cam.lookAt(c.x + Math.sin(h) * 7, cp.y + 1.25, c.z + Math.cos(h) * 7); const f = 60 + (CALM ? 0 : c.v * .22); if (Math.abs(cam.fov - f) > .05) { cam.fov = lerp(cam.fov, f, camSnap ? 1 : .1); cam.updateProjectionMatrix(); } camSnap = false; }
    else if (mode === 'pick') { const S = startI() * STEP + 26, p = at(S, 0, 0), i = (S / STEP) | 0, h = Math.atan2(DX[i], DZ[i]); cam.fov = 40; cam.updateProjectionMatrix(); cam.position.set(p[0] - Math.sin(h) * 7.6 - Math.cos(h) * 1.2, 2.1, p[2] - Math.cos(h) * 7.6); cam.lookAt(p[0], .15, p[2]); }
    else { /* the title: a slow flight round the lap */ fly = (fly + dt * (CALM ? 0 : 17)) % LEN; const S = startI() * STEP + 92 + fly, p = at(S, -1.5, 6.4), q = at(S + 34, 3, 4.6); cam.fov = 58; cam.updateProjectionMatrix(); cam.position.set(...p); cam.lookAt(...q); }
    scene.userData.sky.position.copy(cam.position);
  }
  function pose() { for (const c of cars) { c.m.visible = mode === 'race' || mode === 'done'; c.m.position.set(c.x, c.y + .04, c.z); const j = (c.i + 2) % N, k = (c.i - 2 + N) % N; c.m.rotation.set(0, c.h, 0); const pit = Math.atan2(TY[j] - TY[k], 4 * STEP) * Math.cos(c.h - Math.atan2(DX[c.i], DZ[c.i])); c.m.rotateX(-pit); const b = c.m.userData.body; b.rotation.z = lerp(b.rotation.z, clamp((c.st || 0) * c.v * .0022, -.09, .09), .15); b.position.y = c.off === true && c.v > 5 && !CALM ? Math.random() * .06 : 0; } }

  /* ---------------- the picture on top: a 400 x 300 canvas ---------------- */
  const FN = AR ? '"Readex Pro", sans-serif' : 'Silkscreen, monospace';
  function text(s, x, y, size, col, al, plain) { h2.font = (AR && /[\u0600-\u06ff]/.test(s) ? '600 ' + Math.round(size * .92) + 'px "Readex Pro", sans-serif' : size + 'px Silkscreen, monospace'); h2.textAlign = al || 'left'; h2.textBaseline = 'middle'; h2.direction = AR && /[\u0600-\u06ff]/.test(s) ? 'rtl' : 'ltr'; if (!plain) { h2.fillStyle = 'rgba(14,12,22,.9)'; const o = size > 20 ? 2 : 1; for (const [a, b] of [[o, o], [-o, 0], [o, 0], [0, -o], [0, o]]) h2.fillText(s, x + a, y + b); } h2.fillStyle = col; h2.fillText(s, x, y); }
  const wide = (s, z) => { h2.font = (AR && /[\u0600-\u06ff]/.test(s) ? '600 ' + Math.round(z * .92) + 'px "Readex Pro", sans-serif' : z + 'px Silkscreen, monospace'); return Math.ceil(h2.measureText(s).width); };
  const fmt = (t) => { if (!t) return "-'--\"---"; const m = t / 60 | 0, s = t % 60 | 0, k = (t * 1000 % 1000) | 0; return m + "'" + String(s).padStart(2, '0') + '"' + String(k).padStart(3, '0'); };
  const box = (x, y, w, h, c) => { h2.fillStyle = c; h2.fillRect(x, y, w, h); };
  let hits = [];   /* what can be clicked, in picture coordinates */
  function item(s, x, y, w, i, go) { const on2 = menu === i, h = 26; box(x + 2, y + 2, w, h, 'rgba(8,7,14,.6)'); box(x, y, w, h, on2 ? YEL : 'rgba(22,24,40,.88)'); if (!on2) { box(x, y, w, 1, 'rgba(243,236,220,.35)'); } text(s, x + w / 2, y + h / 2 + 1, 16, on2 ? '#1b1822' : INK, 'center', on2); hits.push({ x, y, w, h, i, go }); }
  const foot = (s) => { box(0, VH - 22, VW, 22, 'rgba(12,11,20,.82)'); text(s, VW / 2, VH - 12, 8, DIM, 'center', true); };
  function shape(k, x, y, r, c) { h2.fillStyle = c; h2.beginPath(); if (k === 0) h2.rect(x - r, y - r, r * 2, r * 2); else if (k === 1) { h2.moveTo(x, y - r); h2.lineTo(x + r * 1.08, y + r); h2.lineTo(x - r * 1.08, y + r); h2.closePath(); } else h2.arc(x, y, r, 0, TAU); h2.fill(); }
  function logo(y) { /* three shapes, then the name set over them */ shape(0, VW / 2 - 78, y + 4, 27, RED); shape(1, VW / 2, y + 3, 28, YEL); shape(2, VW / 2 + 78, y + 4, 28, BLU); text('DESSAU', VW / 2, y, 48, INK, 'center'); text('GRAND PRIX', VW / 2, y + 37, 16, YEL, 'center'); }
  function minimap(x, y, w) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; if (!minimap.b) { for (let i = 0; i < N; i++) { x0 = Math.min(x0, TX[i]); x1 = Math.max(x1, TX[i]); z0 = Math.min(z0, TZ[i]); z1 = Math.max(z1, TZ[i]); } minimap.b = [x0, z0, x1 - x0, z1 - z0]; } const b = minimap.b, k = w / b[2], X = (v) => x + (v - b[0]) * k, Y = (v) => y + (v - b[1]) * k;
    h2.lineJoin = 'round'; for (const [lw, c] of [[5, 'rgba(12,11,20,.75)'], [2.4, INK]]) { h2.strokeStyle = c; h2.lineWidth = lw; h2.beginPath(); for (let i = 0; i < N; i += 4) h2.lineTo(X(TX[i]), Y(TZ[i])); h2.closePath(); h2.stroke(); }
    MARKS.forEach((M, i) => { box(X(M.see[0]) - 2, Y(M.see[1]) - 2, 4, 4, seen[i] ? YEL : '#6d6878'); }); for (const c of cars) if (c !== me) box(X(c.x) - 1.5, Y(c.z) - 1.5, 3, 3, '#b9b2a4'); if (me) { box(X(me.x) - 3, Y(me.z) - 3, 6, 6, '#120f1a'); box(X(me.x) - 2, Y(me.z) - 2, 4, 4, RED); } }
  const gear = (v) => { const r = [0, 11, 21, 32, 44, 70]; let g = 1; while (g < 5 && v > r[g]) g++; return [g, clamp(.22 + .78 * (v - r[g - 1] * .72) / (r[g] - r[g - 1] * .72), .1, 1)]; };
  function dial() { const x = VW - 58, y = VH - 52, r = 38, [g, q] = gear(Math.abs(me.v)); h2.lineWidth = 2; for (let i = 0; i <= 8; i++) { const a = Math.PI * (.80 + i / 8 * 1.0), c = Math.cos(a), s = Math.sin(a); h2.strokeStyle = i > 6 ? RED : INK; h2.beginPath(); h2.moveTo(x + c * (r - 5), y + s * (r - 5)); h2.lineTo(x + c * r, y + s * r); h2.stroke(); }
    const a = Math.PI * (.80 + q * .98); h2.strokeStyle = RED; h2.lineWidth = 2.5; h2.beginPath(); h2.moveTo(x, y); h2.lineTo(x + Math.cos(a) * (r - 8), y + Math.sin(a) * (r - 8)); h2.stroke(); box(x - 2, y - 2, 4, 4, INK); text(String(Math.round(Math.abs(me.v) * 3.6)), x + 16, y + 18, 24, INK, 'right'); text('KM/H', x + 20, y + 21, 8, DIM); text(me.v < -.2 ? 'R' : String(g), x + 38, y + 2, 16, YEL, 'center'); }
  function paint() {
    h2.clearRect(0, 0, VW, VH); hits = [];
    if (mode === 'load') { box(0, 0, VW, VH, '#15131f'); logo(118); text(failed ? L('NO SIGNAL', 'لا توجد إشارة') : L('TUNING IN', 'جارٍ الضبط') + '...'.slice(0, 1 + ((performance.now() / 400) % 3 | 0)), VW / 2, 206, 16, DIM, 'center'); return; }
    if (mode === 'title') { const g = h2.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, 'rgba(14,12,24,.5)'); g.addColorStop(.5, 'rgba(14,12,24,.05)'); g.addColorStop(1, 'rgba(14,12,24,.6)'); h2.fillStyle = g; h2.fillRect(0, 0, VW, VH); logo(70);
      item(L('START RACE', 'ابدأ السباق'), VW / 2 - 92, 142, 184, 0, () => { menu = 0; setMode('pick'); showcase(); SFX.ok(); }); item(L('RECORDS', 'الأرقام القياسية'), VW / 2 - 92, 174, 184, 1, () => { SFX.ok(); setMode('records'); }); item(sound ? L('SOUND ON', 'الصوت يعمل') : L('SOUND OFF', 'الصوت مغلق'), VW / 2 - 92, 206, 184, 2, () => A.toggleSound());
      foot(TAP ? L('TAP TO CHOOSE', 'المس للاختيار') : L('ARROWS: PICK   ENTER: OK   ESC: BACK TO THE ROOM', 'الأسهم: اختيار   Enter: موافق   Esc: العودة إلى الغرفة')); return; }
    if (mode === 'records') { box(0, 0, VW, VH, 'rgba(14,12,24,.62)'); text(L('RECORDS', 'الأرقام القياسية'), VW / 2, 42, 24, YEL, 'center'); [[L('BEST LAP', 'أسرع لفة'), fmt(best)], [LAPS + ' ' + L('LAPS', 'لفات'), fmt(bestRace)]].forEach(([a, b], i) => { const y = 92 + i * 34; if (AR) { text(b, 60, y, 16, INK); text(a, VW - 60, y, 16, DIM, 'right'); } else { text(a, 60, y, 16, DIM); text(b, VW - 60, y, 16, INK, 'right'); } }); text(L('ONCE ROUND: ', 'اللفة: ') + (LEN / 1000).toFixed(1) + L(' KM, SIX LANDMARKS', ' كم وستة معالم'), VW / 2, 176, 8, DIM, 'center'); item(L('BACK', 'رجوع'), VW / 2 - 60, 212, 120, 0, () => { menu = 1; setMode('title'); SFX.ok(); }); foot(L('KEPT ON THIS COMPUTER ONLY', 'محفوظة على هذا الجهاز فقط')); return; }
    if (mode === 'pick') { const C = CARS[pick]; text(L('PICK A CAR', 'اختر سيارة'), 18, 20, 16, YEL); text((pick + 1) + '/3', VW - 18, 20, 16, INK, 'right');
      for (const [x, d, s] of [[10, -1, '<'], [VW - 38, 1, '>']]) { box(x, 118, 28, 40, 'rgba(22,24,40,.88)'); text(s, x + 15, 139, 24, YEL, 'center'); hits.push({ x, y: 118, w: 28, h: 40, i: -1, go: () => swap(d) }); }
      box(70, 184, 260, 44, 'rgba(22,24,40,.88)'); shape(pick, 92, 206, 10, ['#d8412f', '#f2c230', '#3f73dd'][pick]); text(C.n, 112, 199, 16, INK); text(C.d[AR ? 1 : 0], 112, 216, 8, DIM);
      [L('SPEED', 'سرعة'), L('START', 'انطلاق'), L('GRIP', 'ثبات')].forEach((t, i) => { const y = 195 + i * 12; text(t, 284, y, 8, DIM, 'right', true); for (let k = 0; k < 5; k++) box(290 + k * 7, y - 3, 5, 6, k < C.s[i] ? YEL : 'rgba(243,236,220,.18)'); });
      item(L('GO', 'انطلق'), 70, 234, 164, 0, startRace); item(L('BACK', 'رجوع'), 240, 234, 90, 1, () => { menu = 0; setMode('title'); showcase(true); SFX.ok(); }); foot(TAP ? L('TAP THE ARROWS: CAR   IT DRIVES ON ITS OWN, YOU STEER', 'المس السهمين للسيارة، ثم وجّهها') : L('LEFT, RIGHT: CAR   ENTER: GO', 'يمين ويسار: السيارة   Enter: انطلق')); return; }
    /* driving */
    text(L('LAP', 'لفة'), 14, 14, 8, INK); text(lap + '/' + LAPS, 14, 29, 24, YEL); text(L('POS', 'مركز'), 78, 14, 8, INK); text(place + '/4', 78, 29, 24, YEL);
    text(L('TIME', 'الزمن'), VW / 2 + 20, 14, 8, INK, 'center'); text(fmt(clock), VW / 2 + 20, 30, 24, INK, 'center'); text(L('BEST LAP', 'أسرع لفة'), VW - 14, 14, 8, INK, 'right'); text(fmt(best), VW - 14, 26, 8, YEL, 'right'); minimap(14, VH - 82, 92);
    MARKS.forEach((M, i) => { const x = VW / 2 - 35 + i * 14; box(x - 1, 46, 10, 10, 'rgba(12,11,20,.7)'); box(x + 1, 48, 6, 6, seen[i] ? [RED, YEL, BLU][i % 3] : 'rgba(243,236,220,.25)'); });
    if (mode === 'race') { dial();
      if (count > 0) { const n = Math.ceil(count); for (let i = 0; i < 3; i++) { h2.fillStyle = 'rgba(12,11,20,.85)'; h2.beginPath(); h2.arc(VW / 2 - 34 + i * 34, 92, 14, 0, TAU); h2.fill(); h2.fillStyle = n <= 3 - i ? RED : '#3a3540'; h2.beginPath(); h2.arc(VW / 2 - 34 + i * 34, 92, 10, 0, TAU); h2.fill(); } }
      else if (clock < 1.2) text(L('GO!', 'انطلق!'), VW / 2, 96, 48, YEL, 'center');
      if (wrong > .8 && (time * 3 | 0) % 2) text(L('WRONG WAY', 'اتجاه خاطئ'), VW / 2, 120, 24, RED, 'center');
      if (paused) { box(0, 0, VW, VH, 'rgba(14,12,24,.62)'); text(L('PAUSED', 'متوقف مؤقتاً'), VW / 2, 86, 32, YEL, 'center'); item(L('GO ON', 'متابعة'), VW / 2 - 80, 120, 160, 0, unpause); item(L('START AGAIN', 'من البداية'), VW / 2 - 80, 152, 160, 1, () => { paused = false; startRace(); }); item(L('LEAVE THE RACE', 'مغادرة السباق'), VW / 2 - 80, 184, 160, 2, leaveRace); return; }
      if (lapMsg) { text(L('LAP TIME ', 'زمن اللفة ') + fmt(lapMsg.v), VW / 2, 76, 16, lapMsg.b ? YEL : INK, 'center'); if (lapMsg.b) text(L('A NEW BEST', 'رقم جديد'), VW / 2, 91, 8, YEL, 'center'); }
      if (pop && count <= 0) { const k = clamp(Math.min((3.6 - pop.t) * 5, pop.t * 4), 0, 1), nm = pop.M.n[AR ? 1 : 0], w = Math.max(130, wide(nm, 16), wide(pop.M.by, 8)) + 26, x = VW / 2 - w / 2, y = 64 - (1 - k) * 24; h2.globalAlpha = k; const bx0 = Math.max(8, Math.round(x)); box(bx0, y, w, 34, 'rgba(18,16,28,.86)'); box(bx0, y, 5, 34, [RED, YEL, BLU][MARKS.indexOf(pop.M) % 3]); text(nm, bx0 + 14, y + 12, 16, INK, 'left', true); text(pop.M.by, bx0 + 14, y + 26, 8, YEL, 'left', true); h2.globalAlpha = 1; } }
    if (mode === 'done') { const k = clamp(over * 1.6, 0, 1); box(0, 0, VW, VH, 'rgba(14,12,24,' + .5 * k + ')'); if (k < 1) return; const nth = [L('1ST', 'الأول'), L('2ND', 'الثاني'), L('3RD', 'الثالث'), L('4TH', 'الرابع')][me.fin - 1]; text(me.fin === 1 ? L('YOU WIN!', 'فزت!') : nth, VW / 2, 84, 48, YEL, 'center');
      const row = (a, b, y, c) => { text(a, AR ? 298 : 102, y, 8, DIM, AR ? 'right' : 'left'); text(b, AR ? 102 : 298, y, 8, c || INK, AR ? 'left' : 'right'); }; row(L('RACE', 'السباق'), fmt(clock), 124, newRace ? YEL : INK); laps.forEach((t, i) => row(L('LAP ', 'لفة ') + (i + 1), fmt(t), 138 + i * 13, newBest && t === best ? YEL : INK)); if (newRace || newBest) text(L('NEW RECORD', 'رقم قياسي جديد'), VW / 2, 169, 8, YEL, 'center');
      item(L('RACE AGAIN', 'سباق آخر'), VW / 2 - 98, 184, 196, 0, startRace); item(L('OTHER CAR', 'سيارة أخرى'), VW / 2 - 98, 214, 96, 1, () => { menu = 0; setMode('pick'); showcase(); SFX.ok(); }); item(L('MENU', 'القائمة'), VW / 2 + 2, 214, 96, 2, leaveRace); foot(L('THE SIX LANDMARKS COME FROM DIGITAL DESSAU', 'المعالم الستة من مشروع ديساو الرقمية')); }
  }
  let paused = false; const unpause = () => { paused = false; last = performance.now(); }, leaveRace = () => { paused = false; menu = 0; for (const c of cars) scene.remove(c.m); cars = []; me = null; setMode('title'); SFX.ok(); };
  function showcase(off) { if (show) { scene.remove(show); show = null; } if (off) return; show = carMesh(CARS[pick].c); const S = startI() * STEP + 26, p = at(S, 0, .06); show.position.set(...p); show.rotation.y = CALM ? .7 : turnt * .8; scene.add(show); }
  function swap(d) { pick = (pick + d + 3) % 3; showcase(); SFX.blip(); }

  /* ---------------- sound: made on the spot, off until asked for ---------------- */
  let sound = false, ac = null, eng = null;
  const SFX = (() => {
    const ctx2 = () => { if (!sound) return null; if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = new C(); } if (ac.state === 'suspended') ac.resume(); return ac; };
    const note = (f, d, w, type, vol, to) => { const a = ctx2(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + (w || 0); o.type = type || 'square'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(vol || .05, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .02); };
    let nb = null; const noise = (a) => { if (!nb) { nb = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = a.createBufferSource(); s.buffer = nb; s.loop = true; return s; };
    let lastB = 0; return { blip: () => note(660, .06), ok: () => { note(520, .07); note(780, .1, .06); }, beep: (f, d, w) => note(f, d, w, 'square', .06), stamp: () => { note(784, .09, 0, 'triangle', .1); note(1175, .16, .08, 'triangle', .1); },
      finish: (win) => (win ? [523, 659, 784, 1047, 784, 1047] : [523, 494, 440, 392]).forEach((f, i) => note(f, .22, i * .13, 'square', .05)),
      bump: (h) => { const a = ctx2(); if (!a || a.currentTime - lastB < .12) return; lastB = a.currentTime; const s = noise(a), g = a.createGain(), f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; g.gain.setValueAtTime(clamp(h * .025, .04, .25), a.currentTime); g.gain.exponentialRampToValueAtTime(.001, a.currentTime + .22); s.connect(f).connect(g).connect(a.destination); s.start(); s.stop(a.currentTime + .24); },
      engine: () => { const run = A.active && !paused && mode === 'race'; if (!run || !sound) { if (eng) eng.g.gain.setTargetAtTime(0, ac.currentTime, .05), eng.sg.gain.setTargetAtTime(0, ac.currentTime, .05); return; } const a = ctx2(); if (!a) return;
        if (!eng) { const o = a.createOscillator(), o2 = a.createOscillator(), f = a.createBiquadFilter(), g = a.createGain(), n = noise(a), nf = a.createBiquadFilter(), sg = a.createGain(); o.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; nf.type = 'bandpass'; nf.frequency.value = 1500; nf.Q.value = 2.5; g.gain.value = sg.gain.value = 0; o.connect(f); o2.connect(f); f.connect(g).connect(a.destination); n.connect(nf).connect(sg).connect(a.destination); o.start(); o2.start(); n.start(); eng = { o, o2, f, g, sg }; }
        const [g, q] = gear(Math.abs(me.v)), hz = 46 + q * 92 + g * 5, t = a.currentTime; if (g !== lastGear) { lastGear = g; } eng.o.frequency.setTargetAtTime(hz, t, .04); eng.o2.frequency.setTargetAtTime(hz * .5, t, .04); eng.f.frequency.setTargetAtTime(380 + q * 900, t, .05); eng.g.gain.setTargetAtTime(K.U || touch.on ? .045 : .028, t, .08); eng.sg.gain.setTargetAtTime(me.slip > 4 || me.off === true && me.v > 8 ? clamp(me.slip * .008, .02, .07) : 0, t, .05); } }; })();
  A.toggleSound = () => { sound = !sound; if (A.onSound) A.onSound(sound); if (sound) SFX.ok(); SFX.engine(); return sound; };

  /* ---------------- the tube ---------------- */
  function tube() {
    U = { a: { value: null }, b: { value: null }, t: { value: 0 }, on: { value: 0 }, px: { value: new T3.Vector2(1, 1) }, calm: { value: CALM ? 1 : 0 }, snow: { value: 0 } };
    post = new T3.Scene(); postCam = new T3.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    post.add(new T3.Mesh(new T3.PlaneGeometry(2, 2), new T3.ShaderMaterial({ depthTest: false, uniforms: U, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: 'uniform sampler2D a, b; uniform float t, on, calm, snow; uniform vec2 px; varying vec2 u; const vec2 S = vec2(' + VW + '., ' + VH + '.);\n' +
        'float hs(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }\n' +
        'float bay(vec2 p){ vec2 q = mod(p, 4.); float x = q.x, y = q.y; vec4 r = y < 1. ? vec4(0., 8., 2., 10.) : y < 2. ? vec4(12., 4., 14., 6.) : y < 3. ? vec4(3., 11., 1., 9.) : vec4(15., 7., 13., 5.); float v = x < 1. ? r.x : x < 2. ? r.y : x < 3. ? r.z : r.w; return v / 16. - .47; }\n' +
        'vec2 sharp(vec2 p){ vec2 q = p * S, f = fract(q) - .5, w = clamp(S / px * 1.15, .02, .5); return (floor(q) + .5 + sign(f) * smoothstep(.5 - w, vec2(.5), abs(f)) * .5) / S; }\n' +
        'vec3 pic(vec2 p){ vec2 c = (floor(p * S) + .5); vec3 q = texture2D(a, sharp(p)).rgb; q = floor(q * 31. + .5 + bay(c) * .9) / 31.; vec4 h = texture2D(b, sharp(p)); return mix(q, h.rgb / max(h.a, .001), h.a); }\n' +
        'void main(){ vec2 c = u * 2. - 1.; vec2 k = c * (1. + dot(c.yx * c.yx, vec2(.016, .022))); vec2 q = k * .5 + .5;' +
        /* switching on: a line that opens into a picture */
        ' float o1 = smoothstep(0., .45, on), o2 = smoothstep(.35, 1., on); float hh = max(.004, o2); vec2 z = vec2((q.x - .5) / max(.02, o1) + .5, (q.y - .5) / hh + .5);' +
        ' if (z.x < 0. || z.x > 1. || z.y < 0. || z.y > 1. || on <= .001) { gl_FragColor = vec4(vec3(.022, .021, .026) + .02 * smoothstep(1.3, .2, length(c - vec2(-.5, .7))), 1.); return; }' +
        ' vec3 p; float e = .0011; p.r = pic(z + vec2(e, 0.)).r; p.g = pic(z).g; p.b = pic(z - vec2(e, 0.)).b;' +
        /* the glow around bright things */
        ' vec3 g = vec3(0.); for (int i = 0; i < 8; i++) { float an = float(i) * .7854; vec2 d = vec2(cos(an), sin(an) * 1.33) * .012; vec4 h = texture2D(b, z + d); vec3 s = mix(texture2D(a, z + d).rgb, h.rgb, h.a); g += max(s - .45, 0.); } p += g * .085;' +
        ' float ln = .5 + .5 * cos((z.y * S.y) * 6.28318); float fine = clamp(px.y / S.y / 2.2, 0., 1.); p *= mix(1., .74 + .36 * (1. - ln), fine);' +
        ' float m = mod(gl_FragCoord.x, 3.); vec3 tri = m < 1. ? vec3(1.12, .92, .92) : m < 2. ? vec3(.92, 1.12, .92) : vec3(.92, .92, 1.12); p *= mix(vec3(1.), tri, .75 * fine);' +
        ' float r = calm > .5 ? 0. : 1.; p += r * (hs(floor(z * S) + fract(t) * 91.) - .5) * .035; p *= 1. + r * .018 * sin(t * 50.) + r * .03 * smoothstep(.96, 1., sin(z.y * 3. - t * 1.3));' +
        ' p = mix(p, vec3(hs(floor(z * S * .6) + fract(t * 7.) * 131.)) * .55, snow); p = pow(max(p, 0.), vec3(.94)) * 1.1; p += (1. - o2) * .8;' +
        ' float v = 1. - dot(c * .62, c * .62); p *= .62 + .42 * clamp(v, 0., 1.); p += vec3(.035, .036, .045) * smoothstep(1.25, 0., length((c - vec2(-.45, .72)) * vec2(1., 1.7)));' +
        ' vec2 ed = 1. - abs(k); p *= smoothstep(0., .012, min(ed.x, ed.y)); gl_FragColor = vec4(p, 1.); }' })));
  }
  function size() { const b = cv.parentNode.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2), w = Math.min(1600, Math.max(400, Math.round(b.width * k))), h = Math.round(w * .75); if (cv.width !== w || cv.height !== h) gl.setSize(w, h, false); U.px.value.set(w, h); }
  /* the light the set throws on the room: a handful of pixels of the picture, blurred by the page */
  let glow = null, glowC = null, tick = 0;
  function render(dt) {
    if (mode !== 'load' && scene) { pose(); shoot(dt); drawSparks(); gl.setRenderTarget(rt); gl.clear(); gl.render(scene, cam); gl.setRenderTarget(null); }
    paint(); hudTex.needsUpdate = true; U.a.value = rt.texture; U.b.value = hudTex; U.t.value = (performance.now() / 1000) % 60; U.on.value = CALM ? (wantOn ? 1 : 0) : on; U.snow.value = mode === 'load' ? (CALM ? 0 : .35) : Math.max(0, .8 - time * 3) * (firstPic ? 1 : 0); if (time > .4 && mode !== 'load') firstPic = false; gl.render(post, postCam);
    if (glowC && tick++ % 5 === 0) { glowC.drawImage(cv, 0, 0, 16, 12); }
  }
  let firstPic = true, spk = null;
  function drawSparks() { if (!spk) { const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(new Float32Array(64 * 3), 3)); spk = new T3.Points(g, new T3.PointsMaterial({ color: 0xffd27a, size: 2.4, sizeAttenuation: false })); spk.frustumCulled = false; scene.add(spk); } const a = spk.geometry.attributes.position, n = Math.min(64, sparks.length); for (let i = 0; i < n; i++) a.setXYZ(i, ...sparks[i].p); a.needsUpdate = true; spk.geometry.setDrawRange(0, n); }
  const DT = 1 / 60; let frozen = false;
  function loop(now) { raf = 0; if (!A.active) return; raf = requestAnimationFrame(loop); if (frozen) return; const d = Math.min(.1, (now - last) / 1000); last = now; if (!paused) { acc += d; let n = 0; while (acc >= DT && n < 6) { if (mode !== 'load') step(DT); else on = clamp(on + (wantOn ? DT : -DT) * 2.4, 0, 1); acc -= DT; n++; } } render(d); SFX.engine(); if (!wantOn && (on <= 0 || CALM)) stop(); }
  function stop() { A.active = false; on = 0; if (raf) { cancelAnimationFrame(raf); raf = 0; } render(0); SFX.engine(); }

  /* ---------------- loading: three.js and the models come with the first switch-on ---------------- */
  function load() {
    if (loading) return loading; const lib = window.THREE ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = '../assets/vendor/three.min.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
    const f = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('16px Silkscreen'), AR ? document.fonts.load('600 16px "Readex Pro"', 'سباق') : 0]).catch(() => 0) : 0;
    loading = Promise.all([lib, fetch('dessau.bin').then((r) => { if (!r.ok) throw new Error('models ' + r.status); return r.arrayBuffer(); }), f]).then(([, bin]) => bin); loading.catch(() => { loading = null; }); return loading; }
  function start3() { T3 = window.THREE; gl = new T3.WebGLRenderer({ canvas: cv, antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); gl.setPixelRatio(1); rt = new T3.WebGLRenderTarget(VW, VH, { minFilter: T3.LinearFilter, magFilter: T3.LinearFilter }); hudTex = new T3.CanvasTexture(hud); hudTex.minFilter = hudTex.magFilter = T3.LinearFilter; hudTex.generateMipmaps = false; hudTex.premultiplyAlpha = true; tube(); size(); }

  /* ---------------- keys and pointer ---------------- */
  const MAP = { ArrowLeft: 'L', a: 'L', A: 'L', ArrowRight: 'R', d: 'R', D: 'R', ArrowUp: 'U', w: 'U', W: 'U', ArrowDown: 'D', s: 'D', S: 'D', ' ': 'B' };
  const count2 = () => { const s = new Set(hits.filter((h) => h.i >= 0).map((h) => h.i)); return s.size; };
  function act(k) { /* one press in a menu */ const n = Math.max(1, count2()); if (k === 'ok') { const h = hits.find((q) => q.i === menu); if (h) h.go(); return; } if (mode === 'pick' && (k === 'L' || k === 'R')) { swap(k === 'L' ? -1 : 1); return; } if (k === 'U' || k === 'L') menu = (menu + n - 1) % n; else if (k === 'D' || k === 'R') menu = (menu + 1) % n; else return; SFX.blip(); }
  const inMenu = () => mode !== 'load' && (mode !== 'race' || paused);
  function back() { if (mode === 'race') { if (paused) unpause(); else { paused = true; menu = 0; for (const k in K) K[k] = 0; } return; } if (mode === 'pick' || mode === 'records') { menu = 0; showcase(true); setMode('title'); return; } if (mode === 'done') { leaveRace(); return; } if (A.onExit) A.onExit(); }
  function onKey(e, down) { if (!A.active || e.altKey || e.ctrlKey || e.metaKey) return; if (e.target.closest && e.target.closest('a,button') && (e.key === 'Enter' || e.key === ' ')) return; const k = MAP[e.key];
    if (k) { e.preventDefault(); if (down && inMenu()) { if (k === 'B') { if (!e.repeat) act('ok'); } else act(k); } else if (!inMenu()) K[k] = down ? 1 : 0; if (!down) K[k] = 0; return; } if (!down || e.repeat) return;
    if (e.key === 'Enter') { e.preventDefault(); if (inMenu()) act('ok'); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); back(); } else if (e.key === 'p' || e.key === 'P') { if (mode === 'race') back(); } else if (e.key === 'm' || e.key === 'M') A.toggleSound(); }
  A.press = (k, v) => { touch.on = true; if (inMenu()) { if (v) act(k === 'D' ? 'ok' : k); return; } K[k] = v ? 1 : 0; };
  A.back = back; A.menu = inMenu;
  const spot = (e) => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * VW, (e.clientY - b.top) / b.height * VH]; }, under = (e) => { const [x, y] = spot(e); return hits.find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h); };

  /* ---------------- api ---------------- */
  A.init = (canvas, glowCanvas) => { cv = canvas; glow = glowCanvas; if (glow) { glow.width = 16; glow.height = 12; glowC = glow.getContext('2d'); } hud = document.createElement('canvas'); hud.width = VW; hud.height = VH; h2 = hud.getContext('2d');
    addEventListener('keydown', (e) => onKey(e, true), true); addEventListener('keyup', (e) => onKey(e, false), true); addEventListener('blur', () => { for (const k in K) K[k] = 0; });
    cv.addEventListener('pointermove', (e) => { if (!inMenu()) { cv.style.cursor = ''; return; } const h = under(e); cv.style.cursor = h ? 'pointer' : ''; if (h && h.i >= 0 && h.i !== menu) { menu = h.i; SFX.blip(); } }); cv.addEventListener('click', (e) => { if (!A.active) return; if (e.pointerType === 'touch') touch.on = true; if (inMenu()) { const h = under(e); if (h) { if (h.i >= 0) menu = h.i; h.go(); } } });
    addEventListener('resize', () => { if (gl && A.active) size(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'race' && !paused) { paused = true; menu = 0; } last = performance.now(); if (document.hidden) SFX.engine(); }); };
  A.enter = () => { if (A.active && wantOn) return; wantOn = 1; A.active = true; for (const k in K) K[k] = 0;
    load().then((bin) => { if (!gl) start3(); size(); last = performance.now(); if (!raf) raf = requestAnimationFrame(loop); if (!A.ready) setTimeout(() => { track(); world(bin); A.ready = true; setMode('title'); }, 60); }).catch(() => { failed = true; A.active = false; if (A.onMode) A.onMode('failed'); }); };
  A.leave = (now) => { if (mode === 'race' && !paused) { paused = true; menu = 0; } wantOn = 0; for (const k in K) K[k] = 0; if (now || !gl) { if (gl) stop(); A.active = false; } };
  A.state = () => ({ mode, paused, me, cars, lap, clock, place, best, N, LEN, seen, on, info: gl && gl.info.render }); A.debug = { at, startI, jump: (s, d) => { placeCar(me, s, d || 0); me.dist = s - startI() * STEP; camSnap = true; }, sim: (n) => { for (let i = 0; i < n; i++) step(DT); }, freeze: (v) => { frozen = v; last = performance.now(); }, tick: (n) => { for (let i = 0; i < n; i++) step(DT); render(DT); }, keys: K, view: (p, q) => { shoot = () => { cam.fov = 60; cam.updateProjectionMatrix(); cam.position.set(...p); cam.lookAt(...q); scene.userData.sky.position.copy(cam.position); }; }, get TX() { return TX; }, TZ, CU };
  return A;
})();
