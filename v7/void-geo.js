/* The void's sand, worked out off the main thread (a worker started by void.js) so the page never stutters while it is made.
   Every scene is the same number of grains. A grain has a place, the direction its surface faces and how close it is to an edge:
   edges carry most of the sand, so a building reads as a drawing. Grains are put in one shared order, neighbours beside neighbours,
   so when one room turns into the next the sand moves as streams rather than as noise. */
'use strict';
let X, Y, Z, NX, NY, NZ, B, n = 0, DENS = 1, seed = 1, OX = 0;
const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const fr = x => x - Math.floor(x), TAU = Math.PI * 2;
function grow(cap) { X = new Float32Array(cap); Y = new Float32Array(cap); Z = new Float32Array(cap); NX = new Float32Array(cap); NY = new Float32Array(cap); NZ = new Float32Array(cap); B = new Float32Array(cap); }
function pt(x, y, z, nx = 0, ny = 0, nz = 0, b = 1) { if (n < X.length) { X[n] = x; Y[n] = y; Z[n] = z; NX[n] = nx; NY[n] = ny; NZ[n] = nz; B[n] = b; } n++; }
const cnt = v => { const c = v * DENS, f = Math.floor(c); return f + (rnd() < c - f ? 1 : 0); };
const jt = (r = .02) => (rnd() + rnd() - 1) * r;
const LINE = .3;          /* a metre of edge holds as much sand as this many square metres of wall */
/* walls are dusty in bands, like layers in sandstone, that wander a little */
const vein = (x, y, z) => { const v = y * 2.2 + Math.sin(x * .7 + z * .5 + Math.sin(y * .9 + x * .3) * 1.4) * 1.5; return .35 + 1.5 * Math.pow(.5 + .5 * Math.sin(v * 2.4), 3); };
/* an edge: grains along a line, thickest on the line itself */
function line(p, q, k = 1, nm = [0, 0, 0], b = 1, r = .038) { const len = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), c = cnt(len * LINE * k);
  for (let i = 0; i < c; i++) { const t = rnd(), w = rnd() < .3 ? r * 4.5 : r; pt(p[0] + (q[0] - p[0]) * t + jt(w), p[1] + (q[1] - p[1]) * t + jt(w), p[2] + (q[2] - p[2]) * t + jt(w), nm[0], nm[1], nm[2], w > r ? b * .4 : b); } }
/* a flat wall from corner o along u and v; hole(a, b) leaves openings, whose rims are drawn; fill: how dusty the wall between is; pat(a, b) 0..1 draws lines on it */
function face(o, u, v, nm, o2 = {}) { const { hole, dens = 1, fill = .3, edge = 1, pat } = o2, lu = Math.hypot(...u), lv = Math.hypot(...v), mul = hole ? 7 : 3, fl = fill * 3 / mul, c = cnt(lu * lv * mul * dens), ea = .06 / lu, eb = .06 / lv;
  for (let i = 0; i < c; i++) { const a = rnd(), b = rnd(); if (hole && hole(a, b)) continue;
    let e = 0; if (hole && (hole(a + ea, b) || hole(a - ea, b) || hole(a, b + eb) || hole(a, b - eb))) e = 1; if (!e && pat) e = pat(a, b);
    const x = o[0] + u[0] * a + v[0] * b, y = o[1] + u[1] * a + v[1] * b, z = o[2] + u[2] * a + v[2] * b; if (e < .5 && rnd() > fl * vein(x, y, z)) continue; const g = e >= .5 ? .03 : .015; pt(x + jt(g), y + jt(g), z + jt(g), nm[0], nm[1], nm[2], e >= .5 ? .7 * e : .16); }
  if (edge) { const A = o, C = [o[0] + u[0], o[1] + u[1], o[2] + u[2]], D = [o[0] + v[0], o[1] + v[1], o[2] + v[2]], E = [C[0] + v[0], C[1] + v[1], C[2] + v[2]];
    line(A, C, edge * dens, nm); line(D, E, edge * dens, nm); line(A, D, edge * dens, nm); line(C, E, edge * dens, nm); } }
/* a box from its low corner; h = { front, back, left, right, top } options for each side */
function box(x, y, z, w, hh, d, h = {}, all = {}) { const m = k => typeof h[k] === 'function' ? { ...all, hole: h[k] } : { ...all, ...h[k] };
  face([x, y, z + d], [w, 0, 0], [0, hh, 0], [0, 0, 1], m('front')); face([x + w, y, z], [-w, 0, 0], [0, hh, 0], [0, 0, -1], m('back'));
  face([x, y, z], [0, 0, d], [0, hh, 0], [-1, 0, 0], m('left')); face([x + w, y, z + d], [0, 0, -d], [0, hh, 0], [1, 0, 0], m('right'));
  face([x, y + hh, z], [w, 0, 0], [0, 0, d], [0, 1, 0], m('top')); }
function tube(p, q, r, dens = 1, b = .22) { const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], len = Math.hypot(...d), t = d.map(v => v / len);
  const a = Math.abs(t[1]) < .9 ? [0, 1, 0] : [1, 0, 0]; let u = [t[1] * a[2] - t[2] * a[1], t[2] * a[0] - t[0] * a[2], t[0] * a[1] - t[1] * a[0]]; const ul = Math.hypot(...u); u = u.map(v => v / ul);
  const v = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]], c = cnt(TAU * r * len * dens);
  for (let i = 0; i < c; i++) { const s = rnd(), th = rnd() * TAU, cs = Math.cos(th), sn = Math.sin(th), nx = u[0] * cs + v[0] * sn, ny = u[1] * cs + v[1] * sn, nz = u[2] * cs + v[2] * sn;
    pt(p[0] + d[0] * s + nx * r, p[1] + d[1] * s + ny * r, p[2] + d[2] * s + nz * r, nx, ny, nz, b); } }
function ring(cx, cy, cz, r, k = 1, b = 1, w = .02) { const c = cnt(TAU * r * LINE * k); for (let i = 0; i < c; i++) { const a = rnd() * TAU, q = r + jt(w); pt(cx + Math.cos(a) * q, cy + jt(w), cz + Math.sin(a) * q, 0, 0, 0, b); } }
/* a triangle; pat(y) draws courses across it */
function tri(a, b, c, o = {}) { const { pat, fill = .3, dens = 1, out } = o, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  let nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0]; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
  if (out ? nx * out[0] + ny * out[1] + nz * out[2] < 0 : ny < 0) { nx = -nx; ny = -ny; nz = -nz; } const nm = [nx, ny, nz], k = cnt(l / 2 * 3 * dens);
  for (let i = 0; i < k; i++) { let p = rnd(), q = rnd(); if (p + q > 1) { p = 1 - p; q = 1 - q; } const x = a[0] + u[0] * p + v[0] * q, y = a[1] + u[1] * p + v[1] * q, z = a[2] + u[2] * p + v[2] * q, e = pat ? pat(y, x, z) : 0;
    if (e < .2 && rnd() > fill * vein(x, y, z)) continue; pt(x + jt(), y + jt(), z + jt(), nx, ny, nz, e >= .2 ? e : .16); }
  line(a, b, dens, nm); line(b, c, dens, nm); line(c, a, dens, nm); }
/* a surface of revolution; prof(t) is the radius (times R) at height t */
function rev(cx, cy, cz, R, hh, prof, dens = 1, ribs = 0) { const c = cnt(TAU * R * hh * dens * 1.6);
  for (let i = 0; i < c; i++) { const t = rnd(), a = rnd() * TAU, r = R * prof(t), dr = (prof(Math.min(1, t + .01)) - prof(Math.max(0, t - .01))) * R / (.02 * hh), q = 1 / Math.hypot(1, dr), cs = Math.cos(a), sn = Math.sin(a), rb = ribs && Math.abs(fr(a / TAU * ribs) - .5) < .06;
    if (!rb && rnd() > .45) continue; pt(cx + cs * r, cy + t * hh, cz + sn * r, cs * q, -dr * q, sn * q, rb ? .6 : .16); } }
const onion = t => Math.pow(Math.max(0, 1 - t), .6) * (1 + .38 * Math.sin(Math.min(1, t * 1.7) * Math.PI));
function circ(c, r, nm, k = 1, w = .05, b = 1) { const l = Math.hypot(...nm), m = nm.map(x => x / l), a = Math.abs(m[1]) < .9 ? [0, 1, 0] : [1, 0, 0];
  let u = [m[1] * a[2] - m[2] * a[1], m[2] * a[0] - m[0] * a[2], m[0] * a[1] - m[1] * a[0]]; const ul = Math.hypot(...u); u = u.map(x => x / ul);
  const v = [m[1] * u[2] - m[2] * u[1], m[2] * u[0] - m[0] * u[2], m[0] * u[1] - m[1] * u[0]], q = cnt(TAU * r * LINE * k);
  for (let i = 0; i < q; i++) { const t = rnd() * TAU, far = rnd() < .28 ? w * 4 : w, cs = Math.cos(t) * r, sn = Math.sin(t) * r; pt(c[0] + u[0] * cs + v[0] * sn + jt(far), c[1] + u[1] * cs + v[1] * sn + jt(far), c[2] + u[2] * cs + v[2] * sn + jt(far), 0, 0, 0, far > w ? b * .4 : b); } }

/* ---------- things the scenes are made of ---------- */
/* a stone: a ball cut by flat planes, so it has faces and sharp edges */
function rock(cx, cy, cz, r, dens = 1, b = .2) { const P = []; for (let i = 0; i < 13; i++) { const y = rnd() * 2 - 1, a = rnd() * TAU, q = Math.sqrt(1 - y * y); P.push([Math.cos(a) * q, y, Math.sin(a) * q, .62 + rnd() * .34]); } const sx = .8 + rnd() * .5, sy = .7 + rnd() * .5, c = cnt(9 * r * r * 2.4 * dens);
  for (let i = 0; i < c; i++) { const y = rnd() * 2 - 1, a = rnd() * TAU, q = Math.sqrt(1 - y * y), d = [Math.cos(a) * q, y, Math.sin(a) * q]; let t = 1.25, t2 = 2, m = null;
    for (const p of P) { const k = d[0] * p[0] + d[1] * p[1] + d[2] * p[2]; if (k > .05) { const u = p[3] / k; if (u < t) { t2 = t; t = u; m = p; } else if (u < t2) t2 = u; } }
    const e = t2 - t < .035, n0 = m || d; if (!e && rnd() > .62) continue; pt(cx + d[0] * t * r * sx, cy + d[1] * t * r * sy, cz + d[2] * t * r, n0[0], n0[1], n0[2], e ? .85 : b); } }
/* grass: thin blades bent by the wind */
function grass(c, x0, x1, z0, z1, h, skip) { for (let i = 0; i < c; i++) { const x = x0 + rnd() * (x1 - x0), z = z0 + rnd() * (z1 - z0); if (skip && skip(x, z)) continue; const l = h * (.4 + rnd()), bx = l * (.2 + rnd() * .5), bz = jt(l * .5), k = cnt(l * .5); for (let q = 0; q < k; q++) { const t = rnd(); pt(x + bx * t * t + jt(.008), l * t * (1 - .15 * t), z + bz * t * t, 0, 0, 0, .3 + .5 * t); } } }
/* a figure, not an anatomy: a few long curves that swell and taper and flow into each other, without joints, hands or feet, and a head that floats just above them.
   Each curve is [from, pulled towards, to, how thick it starts, how thick it ends] */
const POSE = {
  stand: { hd: [0, 1.77, .02], c: [[[0, 1.38, 0], [0, 1.1, .03], [0, .8, 0], .13, .105], [[-.1, 1.38, 0], [0, 1.52, 0], [.1, 1.38, 0], .07, .07], [[.12, 1.38, 0], [.24, 1.1, 0], [.1, .7, .04], .06, .018], [[-.12, 1.38, 0], [-.24, 1.1, 0], [-.1, .7, .04], .06, .018], [[.04, .86, 0], [.09, .45, .02], [.02, -.04, 0], .1, .02], [[-.04, .86, 0], [-.09, .45, .02], [-.02, -.04, 0], .1, .02]] },
  run: { hd: [0, 1.76, .5], c: [[[0, 1.42, .33], [0, 1.12, .24], [0, .86, .02], .135, .1], [[-.08, 1.4, .32], [0, 1.52, .36], [.08, 1.4, .32], .066, .066], [[.1, 1.4, .32], [.26, .98, .24], [.12, 1.2, .82], .06, .012], [[-.1, 1.4, .32], [-.26, 1.28, .04], [-.16, 1.02, -.46], .06, .012], [[.02, .9, .04], [.05, .62, -.12], [.03, .36, -1.02], .098, .01], [[-.02, .9, .04], [-.05, .78, .62], [-.04, -.02, .36], .098, .014]] },
  open: { hd: [0, 1.82, .02], c: [[[0, 1.42, .02], [0, 1.12, .05], [0, .8, 0], .125, .095], [[-.1, 1.42, .02], [0, 1.53, .02], [.1, 1.42, .02], .066, .066], [[.1, 1.42, .02], [.52, 1.4, .02], [.96, 1.98, .08], .066, .01], [[-.1, 1.42, .02], [-.52, 1.4, .02], [-.96, 1.98, .08], .066, .01], [[.02, .86, 0], [.06, .45, .06], [0, -.14, -.03], .1, .016], [[-.02, .86, 0], [-.06, .45, .06], [0, -.14, -.03], .1, .016]] },
  fly: { hd: [0, 1.8, .08], c: [[[0, 1.42, .02], [0, 1.12, .08], [0, .8, 0], .125, .095], [[-.1, 1.42, .02], [0, 1.52, .02], [.1, 1.42, .02], .066, .066], [[.1, 1.42, .02], [.34, 1.66, .06], [.2, 2.3, .1], .064, .01], [[-.1, 1.42, .02], [-.42, 1.2, -.02], [-.5, .66, -.14], .064, .01], [[.03, .86, 0], [.08, .4, -.04], [.08, -.4, -.2], .1, .01], [[-.03, .86, 0], [-.1, .46, .04], [-.14, -.16, -.24], .1, .01]] } };
/* the skin of each pose is worked out once, as a cloud of points; a figure is then drawn by picking from it and moving each grain a hair along the skin */
const SKIN = {}, STEPS = 7;
function skin(pose) { if (SKIN[pose]) return SKIN[pose]; const p = POSE[pose], L = [], q2 = (a, b, c, t) => a.map((v, i) => v * (1 - t) * (1 - t) + 2 * b[i] * t * (1 - t) + c[i] * t * t), add = (a, b, r, s) => { const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2]; L.push({ ax: a[0], ay: a[1], az: a[2], x, y, z, r, s, l: x * x + y * y + z * z || 1e-6 }); };
  add(p.hd, [p.hd[0], p.hd[1] + .035, p.hd[2]], .112, .118);   /* the head is first and stays by itself */
  const G = []; for (const [a, b, c, r, s] of p.c) { const g0 = L.length; for (let i = 0; i < STEPS; i++) { const t = i / STEPS, u = (i + 1) / STEPS; add(q2(a, b, c, t), q2(a, b, c, u), r + (s - r) * t, r + (s - r) * u); } G.push([g0, L.length]); }
  const cap = (q, x, y, z) => { const X0 = x - q.ax, Y0 = y - q.ay, Z0 = z - q.az; let t = (X0 * q.x + Y0 * q.y + Z0 * q.z) / q.l; t = t < 0 ? 0 : t > 1 ? 1 : t; const u = X0 - q.x * t, v = Y0 - q.y * t, w = Z0 - q.z * t; return Math.sqrt(u * u + v * v + w * w) - q.r - (q.s - q.r) * t; };
  /* along a curve the pieces simply join; between the curves everything melts, widely, so no crease is left */
  const K0 = .15, sdf = (x, y, z) => { let m = 9; for (const [i0, i1] of G) { let d = 9; for (let i = i0; i < i1; i++) { const e = cap(L[i], x, y, z), h = .02 - Math.abs(d - e); d = d < e ? d : e; if (h > 0) d -= h * h * 12.5; } const h = K0 - Math.abs(m - d); m = m < d ? m : d; if (h > 0) m -= h * h * .25 / K0; } const hd = cap(L[0], x, y, z); return m < hd ? m : hd; };
  /* the grains are spread evenly over the finished, melted surface: the space round the figure is cut into small cubes, the ones the skin passes through are kept, and only points that fall on the skin itself count. So no seam and no gap shows where two pieces meet */
  const G0 = .05, K = 24000, out = new Float32Array(K * 6), keep = seed, lo = [9, 9, 9], hi = [-9, -9, -9], C = []; seed = 4021;
  for (const q of L) { const R = Math.max(q.r, q.s) + .06; [[q.ax, q.ay, q.az], [q.ax + q.x, q.ay + q.y, q.az + q.z]].forEach((v) => v.forEach((w, k) => { lo[k] = Math.min(lo[k], w - R); hi[k] = Math.max(hi[k], w + R); })); }
  for (let x = lo[0]; x < hi[0]; x += G0) for (let y = lo[1]; y < hi[1]; y += G0) for (let z = lo[2]; z < hi[2]; z += G0) if (Math.abs(sdf(x + G0 / 2, y + G0 / 2, z + G0 / 2)) < G0 * .9) C.push(x, y, z);
  for (let i = 0, tries = 0; i < K && tries < K * 40; tries++) { const c = (rnd() * C.length / 3 | 0) * 3; let px = C[c] + rnd() * G0, py = C[c + 1] + rnd() * G0, pz = C[c + 2] + rnd() * G0, nx = 0, ny = 1, nz = 0; if (Math.abs(sdf(px, py, pz)) > .008) continue;
    for (let g = 0; g < 2; g++) { const d = sdf(px, py, pz), e = .012; nx = sdf(px + e, py, pz) - d; ny = sdf(px, py + e, pz) - d; nz = sdf(px, py, pz + e) - d; const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= l; ny /= l; nz /= l; px -= nx * d; py -= ny * d; pz -= nz * d; }
    out.set([px, py, pz, nx, ny, nz], i++ * 6); }
  seed = keep; return SKIN[pose] = out; }
/* lit like a polished stone: hardly anything on the side that faces you, and a clean line of light round the edge */
function human(o, sc, pose, turn, k = 1) { const n0 = cnt(26 * k * sc * sc); if (X.length < 9) { n += n0; return; } const S = skin(pose), K = S.length / 6;
  for (let i = 0; i < n0; i++) { const q = (rnd() * K | 0) * 6, nx = S[q + 3], ny = S[q + 4], nz = S[q + 5], a = jt(.012), b = jt(.012), c = jt(.012), d = a * nx + b * ny + c * nz, v = turn([S[q] + a - d * nx, S[q + 1] + b - d * ny, S[q + 2] + c - d * nz]), m = turn([nx, ny, nz]), rim = 1 - Math.min(1, Math.abs(m[2])); pt(o[0] + v[0] * sc, o[1] + v[1] * sc, o[2] + v[2] * sc, m[0], m[1], m[2], .015 + .42 * rim * rim * rim); } }
const yaw = (a) => (v) => [v[0] * Math.cos(a) + v[2] * Math.sin(a), v[1], v[2] * Math.cos(a) - v[0] * Math.sin(a)];
/* a broken fluted column, standing (from y0 to y1) or as a drum lying on its side */
function column(cx, cz, r, y0, y1, broken, tilt) { const c = cnt(TAU * r * (y1 - y0) * 5), cs = tilt ? Math.cos(tilt[0]) : 1, sn = tilt ? Math.sin(tilt[0]) : 0;
  for (let i = 0; i < c; i++) { const a = rnd() * TAU, y = y0 + rnd() * (y1 - y0), top = y1 - (broken ? .9 * (.5 + .5 * Math.sin(a * 2 + 1)) + .35 * Math.sin(a * 5) * .6 : 0); if (y > top) continue; const f = Math.abs(fr(a / TAU * 20) - .5) * 2, rr = r * (1 - .035 * (1 - f * f)) * (1 - .1 * (y - y0) / 9), e = f > .86 || top - y < .07 || fr(y / 1.9) < .02; if (!e && rnd() > .5 * vein(cx + a, y, cz)) continue; const lx = Math.cos(a) * rr, lz = Math.sin(a) * rr, nx = Math.cos(a + (f > .5 ? 0 : .35)), nz = Math.sin(a + (f > .5 ? 0 : .35));
    if (!tilt) pt(cx + lx, y, cz + lz, nx, 0, nz, e ? .62 : .16); else { const h = y - y0; pt(cx + h * cs + lz * sn, tilt[1] + lx, cz + h * sn - lz * cs, nz * sn, nx, -nz * cs, e ? .62 : .16); } } }

/* ---------- the globe ---------- */
/* the land, drawn by hand from longitudes and latitudes: close enough for sand */
const LAND = [
  [-168,66,-156,71,-141,70,-125,70,-115,68,-95,68,-85,69,-82,67,-87,64,-94,60,-92,57,-82,55,-80,51,-78,53,-77,60,-73,62,-65,59,-60,55,-56,52,-60,50,-66,50,-65,48,-61,46,-66,44,-70,43,-71,41,-75,39,-76,35,-81,31,-80,26,-82,28,-84,30,-90,29.5,-94,29.5,-97,27,-98,22,-95,18.5,-91,18.5,-90,21,-87,21.3,-88,16,-84,15.5,-83,11,-80,9,-78,8,-80,7.5,-83,8.3,-86,11,-88,13,-94,16,-98,16,-105,20,-106,23,-110,27,-113,31,-114.6,31,-111,25.5,-110,23,-113,27,-117,32.5,-121,35,-124,40,-124,47,-128,51,-134,57,-140,60,-150,60,-158,57,-163,55,-158,58.5,-165,61,-166,64],
  [-80,73,-68,70,-62,66,-66,63,-73,65,-80,70], [-115,73,-102,72,-105,69,-117,70], [-90,81,-62,82.5,-75,78,-88,77], [-73,78,-60,82,-30,83,-18,80,-20,74,-25,70,-40,65,-43,60,-50,62,-54,68,-58,75],
  [-78,8,-72,12,-62,10.5,-52,5,-50,0,-44,-2.5,-35,-6,-35,-9,-39,-14,-41,-22,-48,-26,-53,-33,-57,-35,-57,-38,-62,-39,-65,-43,-67,-47,-69,-52,-72,-54,-75,-50,-73,-42,-73,-36,-71,-29,-70,-19,-76,-14,-81,-6,-80,-2,-78,2], [-85,22,-80,23,-75,20.5,-77,20], [-74,19.5,-69,18.7,-71,18,-74,18.3],
  [-6,36,3,37,10,37,11,33.5,20,31,25,32,32,31,34,28,37,21,39,15.5,43,11.5,51,12,49,7,42,-1,39,-6,40.5,-13,35,-20,35,-24,32,-28,27,-34,19,-34.5,17,-29,14.5,-22,12,-16,13.5,-9,9,-1,9.5,4,5,4.5,-4,5,-8,4.5,-13,8.5,-17,14.5,-17,21,-13,27.5,-10,30,-9,32.5], [49,-12,50.4,-16,47,-25,44,-24,44,-17],
  [-9,43.5,-9,37,-6,36.5,-2,36.8,0,39,3,42,4.5,43.4,9,44.3,12,42,16,38.5,16,40,18.5,40,14,42.5,12.5,44.5,13.5,45.7,15,44.5,19.5,41.5,21,38,23,36.6,24,38,23,40.3,26.5,40.5,27,37,31,36.3,36,36.5,35,32,34.4,29.5,35,28,39,21,43,13,45,12.8,52,16.5,55,17.5,59.5,22.5,56.4,26,51.6,24.5,50,26.5,48,30,51,28,57,27,62,25,67,24.7,70,21,73,18,76,10,77.5,8,80,13,80.5,16,87,21.5,91,22.5,94,17,97.5,16,98.5,9,100,6,103.5,1.4,103.5,4,100.5,8,100,13,103,11,105,8.7,109,11.5,108.5,15.5,106,19,108,21.5,114,22.3,119,25.5,122,30,119.5,35,122,37,118,39,121.5,40.8,125,39.7,126.5,35,129.3,35.5,127.5,39.5,131,43,140,48,141,53,137,54,143,59,155,59.5,156,57,156,51,162,56,163,60,171,60,179,62.5,179,69,170,70,160,69.7,150,71.5,140,72.5,128,72,113,74,104,77.7,87,75,80,73,73,71.5,67,69,60,69,50,68,44,66.5,41,64.5,38,64,33,67,41,67.5,33,69.5,26,71,18,69.5,12,65,5,62,5.5,59,8,58,11,59,12.5,56,16,56.5,18.5,60,17.5,61.5,22,65.5,25,65,21.5,61,24,60,30,60,23.5,59,24,57.5,21,56.5,20,54.5,14,54,11,54.2,10.5,57.5,8,56.5,8.5,53.7,4.5,52.5,2,51,-1.5,49.5,-4.5,48.4,-1.5,46,-1.7,43.5],
  [-5.5,50,1,51,1.5,53,-1.5,55,-2,57.5,-5,58.5,-5.5,55.5,-3,54,-4.5,52.5], [-10,52,-6,52.2,-6,55,-10,54], [-24,65.5,-18,66.5,-14,65,-19,63.5], [130,31.5,131,34.5,136,35.7,140,38,141.5,41.5,141.8,38,140.5,35.5,136,34,132,33], [140,42,142,45.5,145,43.5],
  [95,5.5,104,-2,105.5,-6,101,-2.5], [109,1.5,113,3.5,117,7,119,5,116,-3.5,110.5,-3], [105.5,-6.5,114,-7.5,114,-8.6,106,-7.5], [119.5,-5,119.7,0,125,1.5,121,-1,123,-5], [131,-1,141,-2.7,147,-6,150.5,-10.5,144,-8,138,-8,133,-4], [120.5,18,122,18,124,12.5,126,7,123,8,121,13.5], [80,9.5,81.8,7,80.3,6],
  [114,-22,122,-18,129,-15,132,-11.5,136,-12,135.5,-15,140.5,-17.5,142,-11,146,-19,153,-26,153,-31,150,-37.5,145,-38.5,140,-38,136,-35,131,-31.5,124,-33,118,-35,115,-34], [173,-35,178.3,-37.8,175.5,-41.5,174,-39.3], [172.5,-40.7,174,-41.8,170.5,-46,166.5,-46]];
const SEA = [[28,43,33,45,37,45,41.5,42,36,41.5,30,41.2], [47,45,52,46.5,53.5,41,54,37,50,37.3,49,41]];
const inPoly = (P, x, y) => { let o = false; for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) if ((P[i + 1] > y) !== (P[j + 1] > y) && x < (P[j] - P[i]) * (y - P[i + 1]) / (P[j + 1] - P[i + 1]) + P[i]) o = !o; return o; };
let LM = null; const land = () => { if (LM) return LM; LM = new Uint8Array(720 * 360); for (let j = 0; j < 360; j++) for (let i = 0; i < 720; i++) { const x = i / 2 - 179.75, y = j / 2 - 89.75; LM[j * 720 + i] = y < -72 || (LAND.some((P) => inPoly(P, x, y)) && !SEA.some((P) => inPoly(P, x, y))) ? 1 : 0; } return LM; };
const ll = (lon, lat) => { const a = lon * Math.PI / 180, b = lat * Math.PI / 180; return [Math.cos(b) * Math.sin(a), Math.sin(b), Math.cos(b) * Math.cos(a)]; };
/* the places, in the order I came to them: Bahrain, Egypt, Mexico, Pakistan, Italy, Germany (void.js has the same list) */
const WHERE = [[50.6, 26.2], [31.2, 30], [-99.1, 19.4], [74.3, 31.5], [12.3, 45.4], [10.4, 50.8]];
const roadX = (z) => Math.sin(z * .21) * 1.7 * Math.min(1, Math.max(0, (z + 1) / 8));

const GEO = {
  /* one person under a hanging loop of light, which lets its sand run down like a curtain */
  one() { human([0, .42, .6], 1.75, 'stand', yaw(Math.PI + .12), 3); let m = cnt(26); for (let i = 0; i < m; i++) { const a = rnd() * TAU, r = 5 * Math.sqrt(rnd()); pt(Math.cos(a) * r, .45 * Math.exp(-r * r / 5) + jt(.02), .6 + Math.sin(a) * r * .8, 0, 1, 0, .22); }
    m = cnt(60); for (let i = 0; i < m; i++) { const u = Math.round((rnd() * 2 - 1) * 60) / 60 + jt(.012), x = u * 3.5, top = 8 - Math.sqrt(Math.max(0, 1 - u * u)) * 3.2, t = Math.pow(rnd(), 1.5); pt(x + jt(.02), top * (1 - t) + .05, -.3 + jt(.05) - t * .5, 0, 0, 0, (.55 - .4 * t) * (.3 + .7 * rnd())); }
    m = cnt(20); for (let i = 0; i < m; i++) { const a = rnd() * TAU, r = 3.4 + Math.abs(jt(1.6)) * (rnd() < .3 ? 2 : .4); pt(Math.cos(a) * r, 7.9 + Math.sin(a) * r, -.4 + jt(.6), 0, 0, 0, .2 + .4 * rnd()); }
    for (let i = 0; i < 16; i++) { const a = rnd() * TAU, r = 9 + rnd() * 6; rock(Math.cos(a) * r, 2 + rnd() * 10, -4 - rnd() * 6, .15 + rnd() * .4); } },
  /* what stood before: broken columns, stones and grass, and one small screen still glowing between them */
  old() { column(-3.4, -3, 1.1, .5, 8.6, 1); box(-4.8, 0, -4.4, 2.8, .5, 2.8, {}, { dens: 1.1 }); column(3.6, -7.5, 1, .5, 5.2, 1); box(2.3, 0, -8.8, 2.6, .5, 2.6); column(7.4, -10, 1, 0, 9.5, 1); column(-8.6, -9.5, 1, 0, 3.2, 1);
    column(1.4, 1.4, .95, 0, 2.7, 0, [.22, .92]); column(5.4, .4, .9, 0, 1.7, 0, [-.5, .85]); circ([1.4, .92, 1.4], .9, [Math.cos(.22), 0, Math.sin(.22)], 1.2, .02, .8);
    box(5.4, 9.5, -11, 4, .8, 2.2, {}, { dens: 1.2 });
    for (let i = 0; i < 26; i++) { const a = rnd() * TAU, r = 2 + rnd() * 8; rock(Math.cos(a) * r - .6, .12, Math.sin(a) * r * .8 - 2, .14 + Math.pow(rnd(), 2) * .75); }
    /* the screen, leaning on a stone */
    const c = Math.cos(-.32), sn = Math.sin(-.32), P = (u, v, w = 0) => [-.9 + u * c + w * -sn, .95 + v + w * .2, 3.4 + u * sn + w * c]; for (const [a, b] of [[[-.95, -.62], [.95, -.62]], [[-.95, .62], [.95, .62]], [[-.95, -.62], [-.95, .62]], [[.95, -.62], [.95, .62]]]) { line(P(...a), P(...b), 5, [0, 0, 0], 1, .012); line(P(a[0], a[1], -.16), P(b[0], b[1], -.16), 3, [0, 0, 0], .5, .012); }
    let m = cnt(11); for (let i = 0; i < m; i++) { const u = rnd() * 1.7 - .85, v = Math.round((rnd() * 2 - 1) * 13) / 13 * .54, k = Math.abs(u) < .5 && Math.abs(v) < .07 ? 1 : .3; const q = P(u, v + jt(.006)); pt(q[0], q[1], q[2], 0, 0, 0, k); }
    grass(900, -13, 13, -9, 9, .62, (x, z) => Math.hypot(x + .9, z - 3.6) < 1.1); },
  /* one frame, tall and tilted, standing in the grass with a low sun behind it */
  frame() { const a = .17, C = Math.cos(a), S2 = Math.sin(a), T = (x, y, z) => { const X1 = x * C - y * S2, Y1 = x * S2 + y * C, w = -.3; return [X1 * Math.cos(w) + z * Math.sin(w), Y1 - .5, z * Math.cos(w) - X1 * Math.sin(w)]; };
    const B = (x0, y0, x1, y1, d) => { for (const [o, u, v, nm] of [[[x0, y0, d], [x1 - x0, 0, 0], [0, y1 - y0, 0], [0, 0, 1]], [[x0, y0, -d], [x1 - x0, 0, 0], [0, y1 - y0, 0], [0, 0, -1]], [[x0, y0, -d], [0, 0, 2 * d], [0, y1 - y0, 0], [-1, 0, 0]], [[x1, y0, -d], [0, 0, 2 * d], [0, y1 - y0, 0], [1, 0, 0]], [[x0, y0, -d], [x1 - x0, 0, 0], [0, 0, 2 * d], [0, -1, 0]], [[x0, y1, -d], [x1 - x0, 0, 0], [0, 0, 2 * d], [0, 1, 0]]]) { const k = n; face(o, u, v, nm, { dens: 2.6, fill: .5, edge: .9 }); for (let i = k; i < Math.min(n, X.length); i++) { const q = T(X[i], Y[i], Z[i]), m = T(NX[i], NY[i] + .0, NZ[i]); X[i] = q[0]; Y[i] = q[1]; Z[i] = q[2]; NX[i] = m[0]; NY[i] = m[1] + .5; NZ[i] = m[2]; } } };
    B(-3.1, 0, -2.6, 11, .3); B(2.6, 0, 3.1, 11, .3); B(-2.6, 10.5, 2.6, 11, .3); B(-2.6, 0, 2.6, .5, .3);
    let m = cnt(44); for (let i = 0; i < m; i++) { const r = 4.4 * Math.sqrt(rnd()), u = rnd() * TAU, y = 3 + Math.sin(u) * r; if (y < .1 || (y < 3 && fr(y * 2.1) < .4 - y * .1)) continue; pt(-9 + Math.cos(u) * r, y, -24, 0, 0, 0, .5 + .4 * rnd()); }
    circ([-9, 3, -24], 4.4, [0, 0, 1], 1.4, .03, 1); for (let i = 0; i < 9; i++) rock(jt(14), .1, jt(8), .12 + rnd() * .3);
    grass(1700, -15, 15, -12, 10, .85, (x) => Math.abs(x) < .5 && rnd() < .8); },
  /* the work: a long dune with a sharp crest, sand blowing off it, and a lower one behind; the projects rise out of it (void.js) */
  dunes() { const ridge = (z0, hm, len, ph, k) => { const zc = (x) => z0 + 1.3 * Math.sin(x * .32 + ph) + .8 * Math.sin(x * .11 + ph), H = (x) => hm * (1 + .32 * Math.sin(x * .27 + 1 + ph) + .14 * Math.sin(x * .7 + ph)) * Math.exp(-Math.pow(x / len, 4)), X0 = () => (rnd() * 2 - 1) * len * 1.25;
      let c = cnt(210 * k); for (let i = 0; i < c; i++) { const x = X0(), d = Math.pow(rnd(), 2) * 8.5, w = Math.sin(d * 6.5 + Math.sin(x * .9) * 1.6 + x * .5 + Math.sin(x * .23 + d) * 1.4), f = 1 - d / 8.5; pt(x + jt(.03), H(x) * Math.pow(f, 1.5) + .03 * w * f + jt(.02), zc(x) + d, -.1, .92, .36, (.1 + .34 * Math.pow(.5 + .5 * w, 3)) * Math.pow(f, 1.6)); }
      c = cnt(34 * k); for (let i = 0; i < c; i++) { const x = X0(), d = rnd() * 2.2; pt(x, H(x) * (1 - d / 2.2), zc(x) - d, 0, .6, -.8, .1); }
      c = cnt(20 * k); for (let i = 0; i < c; i++) { const x = X0(), w = rnd() < .4 ? .16 : .035; pt(x, H(x) + jt(w), zc(x) + jt(w), 0, 0, 0, w > .1 ? .35 : .85); }
      c = cnt(13 * k); for (let i = 0; i < c; i++) { const x = X0(), u = Math.pow(rnd(), 1.8); pt(x + u * 1.5, H(x) + u * 1.1 * (.6 + .4 * Math.sin(x * 1.3)) + jt(.08), zc(x) - u * .8 + jt(.2), 0, 0, 0, .3 * (1 - u)); } };
    ridge(0, 1.15, 17, .6, 1); ridge(-11, 1.5, 26, 2.4, .4); },
  /* the same sand gathers into a spout, and somebody rises out of it, still shedding grains */
  born() { human([0, 3.1, 0], 2.1, 'open', yaw(0), 3.4); 
    let c = cnt(52); for (let i = 0; i < c; i++) { const t = Math.pow(rnd(), .9), k = rnd() * 3 | 0, thin = rnd() < .4, r = (.14 + 2.6 * Math.pow(1 - t, 3)) * (thin ? 1 + jt(.12) : .55 + rnd() * .8), a = k / 3 * TAU + t * 3.4 + jt(thin ? .9 : 3.4); pt(Math.cos(a) * r, .12 + t * 3.05, Math.sin(a) * r, 0, 0, 0, thin ? .34 : .17); }
    c = cnt(13); for (let i = 0; i < c; i++) { const s = rnd() < .5 ? -1 : 1, u = Math.min(1, Math.pow(rnd(), .6) + jt(.12)), x = s * (.55 + u * 1.12), top = 6.1 + u * .55, d = Math.pow(rnd(), 1.9); pt(x + s * d * .7 + jt(.06 + d * 1.1), top - d * (top - .1), .08 + jt(.08 + d * .5), 0, 0, 0, .5 * Math.pow(1 - d, 1.3) + .05); }
    c = cnt(30); for (let i = 0; i < c; i++) { const k = rnd() * 40 | 0, a = k / 40 * TAU + jt(.03), r = 1.6 + Math.pow(rnd(), 1.6) * 8; pt(Math.cos(a) * r, 4.9 + Math.sin(a) * r, -.8 + jt(.2), 0, 0, 0, .5 * Math.exp(-r * .32) + .06); }
    c = cnt(24); for (let i = 0; i < c; i++) { const a = rnd() * TAU, r = .6 + 5 * Math.pow(rnd(), 1.2); pt(Math.cos(a) * r, .95 * Math.exp(-r * r * .28) + jt(.05), Math.sin(a) * r, 0, 1, 0, .22); } },
  /* the world, with the six places I worked in and the way between them (void.js turns it) */
  globe() { const R = 5.1, cy = 6.1, L = land(); let c = cnt(150); for (let i = 0; i < c; i++) { const y = rnd() * 2 - 1, q = Math.sqrt(1 - y * y), lon = rnd() * 360 - 180, lat = Math.asin(y) * 57.29578, on = L[Math.min(359, (lat + 90) * 2 | 0) * 720 + Math.min(719, (lon + 180) * 2 | 0)]; if (!on && rnd() > .1) continue; const a = lon / 57.29578; pt(Math.sin(a) * q * R, cy + y * R, Math.cos(a) * q * R, Math.sin(a) * q, y, Math.cos(a) * q, on ? .3 : .08); }
    const arc = (p, w = 1, b = .8) => { const k = cnt(LINE * R * w); for (let i = 0; i < k; i++) { const [v, h] = p(rnd()); pt(v[0] * (R + h) + jt(.012), cy + v[1] * (R + h) + jt(.012), v[2] * (R + h) + jt(.012), v[0], v[1], v[2], b); } };
    for (const P of LAND) for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) { const d = Math.hypot((P[i] - P[j]) * Math.cos(P[i + 1] / 57.3), P[i + 1] - P[j + 1]) / 57.3; arc((t) => [ll(P[j] + (P[i] - P[j]) * t, P[j + 1] + (P[i + 1] - P[j + 1]) * t), .01], d * 1.5, .75); }
    for (let k = -60; k <= 60; k += 30) arc((t) => [ll(t * 360, k), 0], Math.cos(k / 57.3) * 2.2, .2); for (let k = 0; k < 360; k += 30) arc((t) => [ll(k, t * 170 - 85), 0], 1.1, .2);
    for (let i = 0; i < 5; i++) { const A = ll(...WHERE[i]), B2 = ll(...WHERE[i + 1]), w = Math.acos(Math.max(-1, Math.min(1, A[0] * B2[0] + A[1] * B2[1] + A[2] * B2[2]))), q = Math.sin(w); arc((t) => { const u = Math.sin((1 - t) * w) / q, v = Math.sin(t * w) / q; return [[A[0] * u + B2[0] * v, A[1] * u + B2[1] * v, A[2] * u + B2[2] * v], Math.sin(t * Math.PI) * (.25 + w * .8)]; }, w * 4, 1); }
    for (const p of WHERE) { const v = ll(...p); let k = cnt(.5); for (let i = 0; i < k; i++) { const h = rnd() * .75; pt(v[0] * (R + h) + jt(.02), cy + v[1] * (R + h) + jt(.02), v[2] * (R + h) + jt(.02), 0, 0, 0, 1); } const u0 = [v[2], 0, -v[0]], l = Math.hypot(...u0), u = u0.map((x) => x / l), w = [v[1] * u[2], v[2] * u[0] - v[0] * u[2], -v[1] * u[0]]; k = cnt(.7); for (let i = 0; i < k; i++) { const a = rnd() * TAU, r = i & 1 ? .16 : .3; pt((v[0] + (u[0] * Math.cos(a) + w[0] * Math.sin(a)) * r / R) * R * 1.004, cy + (v[1] + (u[1] * Math.cos(a) + w[1] * Math.sin(a)) * r / R) * R * 1.004, (v[2] + (u[2] * Math.cos(a) + w[2] * Math.sin(a)) * r / R) * R * 1.004, v[0], v[1], v[2], 1); } } },
  /* shipped: a road of light to the 360 dome where the work was shown, its door open, and somebody running to it */
  shipped() { const R = 6.6, cz = -7, c = cnt(TAU * R * R * 1.3); for (let i = 0; i < c; i++) { const y = rnd(), rr = Math.sqrt(1 - y * y), a = rnd() * TAU, x = Math.cos(a) * rr, z = Math.sin(a) * rr, door = z > 0 && y < .46 && Math.abs(x) < .24; if (z > .2 && y < .42 && Math.abs(x) < .2) continue; const e = door || Math.abs(fr(a / TAU * 24) - .5) < .03 || fr(Math.asin(y) * 5.1) < .05; if (!e && rnd() > .3) continue; pt(x * R, y * R, cz + z * R, x, y, z, e ? .6 : .12); }
    let m = cnt(16); for (let i = 0; i < m; i++) { const y = rnd(), x = (rnd() * 2 - 1) * 1.28; pt(x, y * 2.7, cz + 6.3 - rnd() * 1.6, 0, 0, 0, .5 + .5 * rnd()); }
    for (const sg of [-1, 0, 1]) { m = cnt(sg ? 9 : 5); for (let i = 0; i < m; i++) { const t = rnd(), z = -1 + t * 26; if (!sg && fr(z * .7) > .5) continue; pt(roadX(z) + sg * (1.05 + .03 * z) + jt(.03), .05, z, 0, 0, 0, sg ? 1 : .8); } }
    m = cnt(40); for (let i = 0; i < m; i++) { const z = -1 + rnd() * 26, u = rnd() * 2 - 1; pt(roadX(z) + u * (1.05 + .03 * z), .03, z, 0, 0, 0, .13 + .2 * Math.exp(-(z + 1) * .16)); }
    human([roadX(7.4) + .1, .32, 7.4], 1.6, 'run', yaw(Math.PI + .95), 3);
    for (let i = 0; i < 30; i++) { const sg = rnd() < .5 ? -1 : 1, z = -4 + rnd() * 18; rock(sg * (3.4 + rnd() * 8), rnd() < .45 ? .1 : .8 + rnd() * 7, z - 4, .1 + Math.pow(rnd(), 2) * .8); } },
  /* what's next: a gate of light, rain of light round it, and the same person about to go through */
  next() { const c = [0, 6, -2]; for (const [r, k, b] of [[4.7, 2.4, 1], [4.55, 1.2, .6], [4.95, .9, .5], [5.4, .4, .3], [3.4, .4, .35]]) circ(c, r, [0, 0, 1], k, .025, b);
    let m = cnt(60); for (let i = 0; i < m; i++) { const r = 4.6 * Math.pow(rnd(), .55), arm = rnd() * 7 | 0, a = arm / 7 * TAU + r * .85 + jt(.35); pt(Math.cos(a) * r, c[1] + Math.sin(a) * r, c[2] - .3 - (4.6 - r) * .7, 0, 0, 0, .12 + .5 * Math.pow(r / 4.6, 3)); }
    for (let i = 0; i < 230; i++) { const x = jt(17), z = -12 + rnd() * 18, len = .6 + Math.pow(rnd(), 2) * 6, y = rnd() * 15; if (Math.abs(x) < 5 && z > -3 && z < 0) continue; const k = cnt(len * .14); for (let q = 0; q < k; q++) { const t = Math.pow(rnd(), .6); pt(x + jt(.006), Math.max(.04, y + len * (1 - t)), z, 0, 0, 0, .25 + .75 * t); } }
    human([.2, 1.25, 3.2], 1.7, 'run', yaw(Math.PI - .95), 3); for (let i = 0; i < 16; i++) rock(jt(9), .15 + (rnd() < .4 ? rnd() * 3 : 0), 1 + jt(6), .1 + rnd() * .35);
    m = cnt(10); for (let i = 0; i < m; i++) { const a = rnd() * TAU, r = 5 * Math.sqrt(rnd()); pt(Math.cos(a) * r, .04, -1 + Math.sin(a) * r, 0, 1, 0, .3); } },
  /* and through it: a tunnel of veins of light, and the person flying along the thread */
  end() { const cy = 5.8; for (let k = 0; k < 46; k++) { const a0 = k / 46 * TAU, w = rnd() * 9, big = k % 5 === 0, c = cnt(big ? 5.4 : 2.6); for (let i = 0; i < c; i++) { const z = 24 - rnd() * 74, a = a0 + z * .018 + Math.sin(z * .13 + w) * .16 + Math.sin(z * .31 + w * 2) * .06, r = 5.5 + Math.sin(z * .22 + w) * .4 + Math.sin(z * .07 + k) * .5, j = rnd() < .2 ? .16 : .02; pt(Math.cos(a) * r + jt(j), Math.max(.05, cy + Math.sin(a) * r + jt(j)), z, 0, 0, 0, (big ? .95 : .5) * (.4 + .6 * rnd())); } }
    for (let k = 0; k < 90; k++) { const z0 = 22 - rnd() * 66, a0 = rnd() * TAU, l = 2 + rnd() * 6, w = (rnd() - .5) * .5, c = cnt(l * .1); for (let i = 0; i < c; i++) { const t = rnd(), a = a0 + w * t, z = z0 - l * t; pt(Math.cos(a) * 5.4 + jt(.02), Math.max(.05, cy + Math.sin(a) * 5.4), z, 0, 0, 0, .35 * (1 - t) + .1); } }
    const tilt = (v) => { const a = -.92; return yaw(.5)([v[0], v[1] * Math.cos(a) - v[2] * Math.sin(a), v[1] * Math.sin(a) + v[2] * Math.cos(a)]); }; human([.5, 5.4, 5.2], 1.75, 'fly', tilt, 1.5);
    let m = cnt(16); for (let i = 0; i < m; i++) { const t = rnd(); pt(.4 + jt(.5) * (1 - t * .5), 5.3 + jt(.5) - t * .4, 6 + t * 12, 0, 0, 0, .5 * (1 - t) * rnd()); } },
  /* Bahrain, 2021: the World Trade Center, two sails with bands of glass, joined by three bridges that each carry a wind turbine */
  towers() { const TH = 12.5;
    for (const sx of [-1, 1]) { const w = y => 2.7 * (1 - Math.pow(y / TH, 1.7)) + .25, th = y => 1.5 * (1 - .6 * y / TH), c = cnt(2.6 * TH * 2 * 3);
      for (let i = 0; i < c; i++) { const y = rnd() * TH, u = rnd(), f = rnd() < .5 ? 1 : -1, band = fr(y * 1.5) < .12; if (!band && rnd() > .24) continue; const l = Math.hypot(u * .9, .2, 1);
        pt(sx * (1 + u * w(y)), y, f * th(y) * (1 - u * u * .85), sx * u * .9 / l, .2 / l, f / l, band ? .62 : .1); }
      const m = cnt(TH * LINE * 1.3); for (let i = 0; i < m; i++) for (let q = 0; q < 3; q++) { const y = rnd() * TH; if (q === 0) pt(sx * (1 + w(y)) + jt(), y, jt()); else pt(sx + jt(), y, th(y) * (q === 1 ? 1 : -1) + jt(), 0, 0, q === 1 ? .6 : -.6, 1); } }
    [4.2, 7, 9.8].forEach((h, k) => { box(-1, h - .14, -.5, 2, .28, 1, {}, { dens: 1.2 }); const c = [0, h, .75]; circ(c, .85, [0, 0, 1], 1.2, .02);
      for (let b = 0; b < 3; b++) { const an = k + b * 2.094; line(c, [Math.cos(an) * .82, c[1] + Math.sin(an) * .82, c[2]], 1.4); } });
    box(-5, 0, -2.6, 10, 1.1, 5.2, { front: (a, b) => fr(a * 10) > .2 && b < .75 && b > 0 }); },
  /* Egypt, 2022: the three pyramids of Giza, course upon course */
  pyramids() { const pyramid = (cx, cz, b, h, s) => { const A = [cx, h, cz], C = [[cx - b, 0, cz - b], [cx + b, 0, cz - b], [cx + b, 0, cz + b], [cx - b, 0, cz + b]], O = [[0, 0, -1], [1, 0, 0], [0, 0, 1], [-1, 0, 0]];
      for (let i = 0; i < 4; i++) tri(C[i], C[(i + 1) % 4], A, { out: O[i], fill: .26, pat: (y, x, z) => { const q = y * s, f = fr(q); if (f < .13) return .62; return fr((i % 2 ? z : x) * 1.6 + Math.floor(q) * .5) < .05 && rnd() < .5 ? .3 : 0; } }); };
    pyramid(-2.5, -3.5, 4.6, 6.6, 3.2); pyramid(4, .5, 3.4, 5, 3.2); pyramid(-6.8, 3, 1.9, 2.8, 3.6); },
  /* Mexico, 2023: El Castillo, nine terraces, one central stair and the temple on top */
  castillo() { const st = .62, top = 9 * st, z0 = 6.4, z1 = 6 - 8 * .55;
    for (let k = 0; k < 9; k++) { const hw = 6 - k * .55; box(-hw, k * st, -hw, hw * 2, st, hw * 2, { front: { hole: a => Math.abs(a - .5) * hw * 2 < 1.1, pat: a => fr(a * hw * 1.4) < .07 ? .5 : 0 }, left: { pat: a => fr(a * hw * 1.4) < .07 ? .5 : 0 }, right: { pat: a => fr(a * hw * 1.4) < .07 ? .5 : 0 } }, { fill: .3, edge: .8 }); }
    face([-1, 0, z0], [2, 0, 0], [0, top, -(z0 - z1)], [0, .7, .7], { pat: (a, b) => fr(b * 22) < .2 ? .7 : 0, dens: 1.2 });
    line([-1.1, 0, z0], [-1.1, top, z1], 1.6); line([1.1, 0, z0], [1.1, top, z1], 1.6);
    box(-1.7, top, -1.7, 3.4, 1.9, 3.4, { front: (a, b) => a > .38 && a < .62 && b < .7 }); box(-1.9, top + 1.9, -1.9, 3.8, .3, 3.8); },
  /* Pakistan, 2023: the Badshahi Mosque, a hall of arches, the great portal, three onion domes and four minarets */
  mosque() { const arch = (a, b, c, w, h) => { const x = Math.abs(a - c) / w; return x < 1 && b < h * (.62 + .38 * Math.pow(1 - x, .55)); };
    box(-7, 0, -2.6, 14, 3.4, 5.2, { front: (a, b) => Math.abs(a - .5) > .16 && arch(fr(a * 9), b, .5, .3, .76) });
    box(-2.1, 0, 2.6, 4.2, 5.2, .7, { front: (a, b) => arch(a, b, .5, .28, .8) });
    rev(0, 3.4, -.2, 2.1, 3.4, onion, 1.5, 24); line([0, 6.8, -.2], [0, 7.6, -.2], 1.5); ring(0, 3.45, -.2, 2.1);
    for (const x of [-4.3, 4.3]) { rev(x, 3.4, -.2, 1.45, 2.4, onion, 1.6, 20); line([x, 5.8, -.2], [x, 6.4, -.2], 1.5); ring(x, 3.45, -.2, 1.45); }
    for (const x of [-7.6, 7.6]) for (const z of [-3.1, 3.1]) { tube([x, 0, z], [x, 8.2, z], .32, 1.2); for (const y of [2.7, 5.4, 7.4]) ring(x, y, z, y > 3 ? .55 : .38, 1.2); rev(x, 8.2, z, .45, .9, onion, 2); } },
  /* Italy, 2024: the Rialto Bridge, one stone arch under two arcades of shops, the raised pavilion in the middle, and the canal */
  rialto() { const LL = 8, dk = x => 1.6 + 2.2 * (1 - (x / LL) ** 2), und = x => Math.max(0, 3.3 * (1 - (x / 6) ** 2)); let c = cnt(2 * LL * 4.4 * .5);
    for (let i = 0; i < c; i++) { const x = (rnd() * 2 - 1) * LL; pt(x, dk(x), (rnd() * 2 - 1) * 2.2, 0, 1, 0, .16); }
    for (const z of [-2.2, 2.2]) { c = cnt(2 * LL * 3 * 2); const s = Math.sign(z);
      for (let i = 0; i < c; i++) { const x = (rnd() * 2 - 1) * LL, y = rnd() * (dk(x) + .3); if (y < und(x)) continue; const vou = y - und(x) < .42 && Math.abs(x) < 6, j = vou && fr(Math.atan2(y, x) * 9) < .1; if (!j && rnd() > .3 * vein(x, y, z)) continue; pt(x, y, z, 0, 0, s, j ? .6 : .12); }
      for (const [f, h, a] of [[und, 0, 6], [und, .42, 5.9], [dk, .3, LL], [dk, 0, LL]]) { c = cnt(2 * a * LINE * 1.3); for (let i = 0; i < c; i++) { const x = (rnd() * 2 - 1) * a; pt(x + jt(), f(x) + h + jt(), z + jt(), 0, 0, s, 1); } } }
    c = cnt(12 * 4.4 * .5); for (let i = 0; i < c; i++) { const x = (rnd() * 2 - 1) * 6; pt(x, und(x), (rnd() * 2 - 1) * 2.2, 0, 0, 0, .1); }
    const sh = (a, b) => b < .5 + .3 * Math.sqrt(Math.max(0, 1 - ((a - .5) / .27) ** 2)) && Math.abs(a - .5) < .27;
    for (const sg of [-1, 1]) for (let x0 = 1.5; x0 < 6.4; x0 += 1) { const y = dk(x0 + .5), x = sg > 0 ? x0 : -x0 - 1; for (const z of [-2.2, .9]) box(x, y, z, 1, 1.4, 1.3, { front: sh, back: sh }, { edge: .7 }); }
    const py = dk(0), pv = (a, b) => b < .6 + .2 * Math.sqrt(Math.max(0, 1 - ((a - .5) / .22) ** 2)) && Math.abs(a - .5) < .22; box(-1.3, py, -2.2, 2.6, 2.4, 4.4, { front: pv, back: pv });
    for (const z of [-2.2, 2.2]) tri([-1.45, py + 2.4, z], [1.45, py + 2.4, z], [0, py + 3.3, z], { out: [0, 0, z] });
    for (let k = 0; k < 9; k++) { c = cnt(24 * LINE * .7); for (let i = 0; i < c; i++) { const x = (rnd() * 2 - 1) * 12; pt(x, .03, -5 + k * 1.5 + Math.sin(x * .9 + k * 1.7) * .22 + jt(.03), 0, 0, 0, .5); } } },
  /* Germany, 2026: the Bauhaus in Dessau, a block with ribbon windows, a glass workshop wing drawn by its mullions, and stacked balconies */
  bauhaus() { const ribbon = (a, b) => ((b > .16 && b < .32) || (b > .48 && b < .64) || (b > .8 && b < .94)) && fr(a * 12) > .07 && a > .01 && a < .99;
    box(-7.5, 0, -3, 9, 7.5, 6, { front: ribbon, back: ribbon, left: (a, b) => fr(b * 4) > .35 && fr(b * 4) < .8 && a > .2 && a < .8 });
    const glass = k => ({ fill: .05, pat: (a, b) => (fr(a * k) < .05 || fr(b * 9) < .045 || b > .965) ? .7 : 0 });
    box(1.5, 0, -4, 7, 9.5, 8, { front: glass(10), left: glass(11), right: glass(11), back: glass(10) });
    for (const h of [1.9, 3.7, 5.5, 7.1]) box(-9.1, h, -2.2, 1.6, .14, 3.2, {}, { dens: 1.4 });
    box(-2.5, 0, 3, .3, 2.6, .3); box(-6.5, 0, 3, .3, 2.6, .3); face([-7.5, 2.6, 3], [5.3, 0, 0], [0, 0, 1.6], [0, 1, 0], { dens: .9 }); },
  /* My philosophy: five rings, one for each principle, turned into a gyroscope, with sand running out of its centre (b below zero: a running grain, its place is where it lands) */
  gyro() { const c = [0, 6.2, 0]; [[0, 1, 0], [1, 0, 0], [0, .3, 1], [1, 1, 0], [-1, 1, .6]].forEach((nm, i) => circ(c, 4.6 - i * .4, nm, 1, .09, .5));
    let m = cnt(3); for (let i = 0; i < m; i++) { const u = rnd() * TAU, v = Math.acos(rnd() * 2 - 1), r = .42 * Math.cbrt(rnd()); pt(c[0] + Math.sin(v) * Math.cos(u) * r, c[1] + Math.cos(v) * r, c[2] + Math.sin(v) * Math.sin(u) * r, 0, 0, 0, .7); }
    m = cnt(16); for (let i = 0; i < m; i++) { const a = rnd() * TAU, r = 3.4 * Math.pow(rnd(), .62); pt(Math.cos(a) * r, .05, Math.sin(a) * r, 0, 0, 0, -1); }
    m = cnt(14); for (let i = 0; i < m; i++) { const a = rnd() * TAU, r = 4.4 * Math.sqrt(rnd()); pt(Math.cos(a) * r, .75 * Math.exp(-r * r / 3.6) + jt(.03), Math.sin(a) * r, 0, 1, 0, .3); } } };

/* words: a mask painted by the page, filled lightly and drawn along the outline of the letters */
function words(w) { const { d, W, H, wid, y0, mir } = w, u = wid / W, ink = [], rim = []; const on = (i, j) => i >= 0 && j >= 0 && i < W && j < H && d[j * W + i] > 110;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (on(i, j)) { (!on(i - 2, j) || !on(i + 2, j) || !on(i, j - 2) || !on(i, j + 2) ? rim : ink).push(j * W + i); }
  const put = (arr, c, b, t) => { for (let k = 0; k < c && arr.length; k++) { const q = arr[rnd() * arr.length | 0]; pt((q % W + rnd() - W / 2) * u * mir, y0 + (H / 2 - (q / W | 0) - rnd()) * u, jt(t), 0, 0, 0, b); } };
  const q = Math.min(1, (rim.length + ink.length) * u * u / 34); put(rim, cnt(46), .8 * q, .16); put(ink, cnt(54), .3 * q, .3); }   /* fewer letters, the same sand: each grain gives less light */

/* along a curve that keeps neighbours together */
function hil(x, y) { let d = 0; for (let s = 512; s > 0; s >>= 1) { const rx = (x & s) > 0 ? 1 : 0, ry = (y & s) > 0 ? 1 : 0; d += s * s * ((3 * rx) ^ ry); if (!ry) { if (rx) { x = 1023 - x; y = 1023 - y; } const t = x; x = y; y = t; } } return d; }
let PERM = null;
function bake(job, M) { const run = () => { n = 0; seed = job.k * 7919 + 11; if (job.words) words(job.words); else GEO[job.geo](); };
  DENS = 40; grow(1); run(); DENS = 40 * M * 1.02 / Math.max(1, n); grow(Math.ceil(M * 1.2)); run(); n = Math.min(n, X.length);
  if (!PERM || PERM.length !== M) { PERM = new Uint32Array(M); for (let i = 0; i < M; i++) PERM[i] = i; seed = 99; for (let i = M - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0, t = PERM[i]; PERM[i] = PERM[j]; PERM[j] = t; } }
  /* exactly M of them: drop at random, or repeat a few */
  const pick = new Uint32Array(M); if (n >= M) { const all = new Uint32Array(n); for (let i = 0; i < n; i++) all[i] = i; for (let i = 0; i < M; i++) { const j = i + (rnd() * (n - i) | 0), t = all[i]; all[i] = all[j]; all[j] = t; pick[i] = all[i]; } } else for (let i = 0; i < M; i++) pick[i] = i < n ? i : rnd() * n | 0;
  let x0 = 1e9, x1 = -1e9, y1 = 1; for (let i = 0; i < M; i++) { const q = pick[i]; if (X[q] < x0) x0 = X[q]; if (X[q] > x1) x1 = X[q]; if (Y[q] > y1) y1 = Y[q]; }
  const key = new Float64Array(M), kx = 1023 / Math.max(.01, x1 - x0), ky = 1023 / y1; for (let i = 0; i < M; i++) { const q = pick[i]; key[i] = hil(Math.min(1023, (X[q] - x0) * kx | 0), Math.min(1023, Math.max(0, Y[q] * ky | 0))) * 1048576 + i; } key.sort();
  const pos = new Float32Array(M * 3), nrm = new Int8Array(M * 4);
  for (let i = 0; i < M; i++) { const q = pick[key[i] % 1048576], o = PERM[i]; pos[o * 3] = X[q] + (job.ox || 0); pos[o * 3 + 1] = Y[q]; pos[o * 3 + 2] = Z[q];
    nrm[o * 4] = NX[q] * 127; nrm[o * 4 + 1] = NY[q] * 127; nrm[o * 4 + 2] = NZ[q] * 127; nrm[o * 4 + 3] = B[q] * 127; }
  return { pos, nrm }; }
onmessage = e => { const { M, jobs } = e.data; for (const j of jobs) { const r = bake(j, M); postMessage({ k: j.k, pos: r.pos, nrm: r.nrm }, [r.pos.buffer, r.nrm.buffer]); } };
