/* The basement: the place the site's sand falls to. One dark room with a floor of dunes and eight things half buried in it: an arcade cabinet, a typewriter,
   an easel, an old television, a ring, a brick phone, a door and a set of blocks. The pointer is the lamp. Reach for a thing and it comes up out of the sand, sheds what lies on it and wakes; click it and you go in
   (basement.js opens the game). The shapes are flat faces drawn in the colour of the page, so they hide what is behind them, with grains of sand over them.
   WebGL2; without it they are a plain list (room.css, .nogl). */
window.Room = (function () {
  'use strict';
  const D = document, CALM = matchMedia('(prefers-reduced-motion: reduce)').matches, TOUCH = matchMedia('(hover: none)').matches, SMALL = Math.min(innerWidth, innerHeight) < 700, LIGHT = !!(window.BM && BM.light), TAU = Math.PI * 2;
  const IDS = ['arcade', 'writer', 'canvas', 'race', 'rings', 'phone', 'flat', 'memory'], NT = IDS.length, R = { onPick: null, ids: IDS };
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, jt = (a) => (rnd() - .5) * 2 * a, cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), sm = (t) => t * t * (3 - 2 * t);

  /* ---------- the things: faces for the solid, grains for the skin. Each stands at its own origin and looks towards +z ---------- */
  const F = [], P = [], S = [], SCR = [];   /* F: x y z, nx ny nz, thing. P: x y z, nx ny nz, thing, kind (0 skin, 1 edge, 2 loose sand lying on it), four random numbers. S: the screens, x y z, u v, thing */
  let G = 0, DENS = SMALL ? 430 : 1050;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = (a) => Math.hypot(...a) || 1;
  const pt = (p, n, k) => P.push(p[0], p[1], p[2], n[0], n[1], n[2], G, k, rnd(), rnd(), rnd(), rnd());
  function tri(a, b, c, dens = 1) { const n = cross(sub(b, a), sub(c, a)), l = len(n), N = n.map((v) => v / l); for (const p of [a, b, c]) F.push(...p, ...N, G);
    for (let i = 0, m = l / 2 * DENS * dens; i < m; i++) { let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; } pt([0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * u + (c[k] - a[k]) * v + N[k] * .004), N, 0); }
    if (N[1] > .5) for (let i = 0, m = l / 2 * DENS * 1.6; i < m; i++) { let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; } pt([0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * u + (c[k] - a[k]) * v + (k === 1 ? Math.pow(rnd(), 2) * .1 : 0)), N, 2); } }
  function edge(a, b, w = 1) { const l = len(sub(b, a)); for (let i = 0, m = l * (SMALL ? 60 : 110) * w; i < m; i++) { const t = rnd(); pt(a.map((v, k) => v + (b[k] - v) * t + jt(.006)), [0, 0, 1], 1); } }
  /* a flat outline pushed through the room: o puts (across, up, deep) into place */
  function prism(poly, z0, z1, o, dens) { const n = poly.length, c = poly.reduce((a, p) => [a[0] + p[0] / n, a[1] + p[1] / n], [0, 0]), round = n > 12;
    for (let i = 0; i < n; i++) { const p = poly[i], q = poly[(i + 1) % n]; tri(o(...c, z1), o(...p, z1), o(...q, z1), dens); tri(o(...c, z0), o(...q, z0), o(...p, z0), dens); tri(o(...p, z1), o(...p, z0), o(...q, z0), dens); tri(o(...p, z1), o(...q, z0), o(...q, z1), dens);
      edge(o(...p, z1), o(...q, z1)); edge(o(...p, z0), o(...q, z0)); if (!round) edge(o(...p, z0), o(...p, z1)); } }
  const ID = (x, y, z) => [x, y, z], box = (x, y, z, w, h, d, dens, o = ID) => prism([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], z, z + d, o, dens);
  const rr = (w, h, r, q = 5) => { const p = []; for (const [sx, sy, a] of [[1, -1, -.25], [1, 1, 0], [-1, 1, .25], [-1, -1, .5]]) for (let i = 0; i <= q; i++) { const t = (a + i / q * .25) * TAU; p.push([sx * (w / 2 - r) + Math.cos(t) * r, sy * (h / 2 - r) + Math.sin(t) * r]); } return p; };
  /* a screen: four corners from the bottom left, anticlockwise */
  const screen = (a, b, c, d) => { const u = G % 4 / 4, v = (G >> 2) / 2, q = [[a, u, v + .5], [b, u + .25, v + .5], [c, u + .25, v], [a, u, v + .5], [c, u + .25, v], [d, u, v]]; for (const [p, s, t] of q) S.push(...p, s, t, G); SCR[G] = [0, 1, 2].map((k) => (a[k] + c[k]) / 2); const n = cross(sub(b, a), sub(d, a)), l = len(n); SCR[G].n = n.map((x) => x / l); for (const [p, r] of [[a, b], [b, c], [c, d], [d, a]]) edge(p, r, 1.2); };

  G = 0; { /* the arcade cabinet, in three slices from the side */
    const o = (z, y, x) => [x, y, z], W = .78; for (const s of [[[-.75, 0], [.6, 0], [.6, 1.3], [.95, 1.48], [.9, 1.6], [.3, 1.86], [-.75, 1.86]], [[-.75, 1.86], [.3, 1.86], [.04, 2.8], [-.75, 2.8]], [[-.75, 2.8], [.04, 2.8], [.5, 2.88], [.5, 3.32], [-.75, 3.32]]]) prism(s, W, -W, o);
    screen([-.62, 1.92, .292], [.62, 1.92, .292], [.62, 2.72, .07], [-.62, 2.72, .07]);
    for (const [x, z] of [[.12, .74], [.32, .7], [.52, .74]]) prism(rr(.13, .13, .06, 2), 0, .05, (u, v, w) => [x + u, 1.66 + w - (z - .7) * .43, z - v]);
    box(-.4, 1.62, .66, .045, .22, .045); prism(rr(.13, .13, .06, 2), -.06, .06, (u, v, w) => [-.378 + u, 1.9 + v, .68 + w]); box(-.3, .42, .6, .6, .5, .02); }
  G = 3; { /* the television: a deep box on short legs, two aerials */
    prism(rr(2.7, 1.8, .16, 3).map(([x, y]) => [x, y + 1.08]), -.35, .62, ID); prism(rr(1.9, 1.25, .16, 2).map(([x, y]) => [x, y + 1.05]), -.8, -.35, ID); for (const x of [-1.05, .9]) box(x, 0, -.2, .15, .2, .5);
    screen([-1.18, .42, .635], [.6, .42, .635], [.6, 1.74, .635], [-1.18, 1.74, .635]); for (const y of [1.55, 1.2]) prism(rr(.24, .24, .115, 3), 0, .09, (u, v, w) => [.97 + u, y + v, .62 + w]); for (let i = 0; i < 6; i++) edge([.78, .5 + i * .08, .63], [1.17, .5 + i * .08, .63], .8);
    edge([-.1, 1.98, 0], [-.85, 2.95, -.2], 2); edge([.1, 1.98, 0], [.7, 3.05, -.1], 2); }
  G = 5; { /* the brick phone, as tall as a person */
    const o = (x, y, z) => [x * (1 - .05 * Math.cos((y - 1.5) * 2.2)), y, z - .1 * Math.pow((y - 1.45) / 1.45, 2)]; prism(rr(1.36, 2.95, .5, 6).map(([x, y]) => [x, y + 1.5]), -.24, .24, o);
    screen([-.44, 1.72, .262], [.44, 1.72, .262], [.44, 2.36, .23], [-.44, 2.36, .23]); const key = (x, y, w, h) => prism(rr(w, h, Math.min(w, h) * .48, 3).map(([a, b]) => [a + x, b + y]), .22, .3, ID); key(0, 1.42, .42, .15); key(-.38, 1.32, .16, .24); key(.4, 1.32, .2, .16);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) key((c - 1) * .37, 1.04 - r * .22, .28, .14); for (let i = 0; i < 5; i++) edge([-.16 + Math.abs(i - 2) * .02, 2.62 + i * .035, .2], [.16 - Math.abs(i - 2) * .02, 2.62 + i * .035, .2], .7); }
  G = 6; { /* a door in its frame, standing by itself, ajar, with the light on behind it */
    box(-.92, 0, -.14, .15, 3.2, .28); box(.77, 0, -.14, .15, 3.2, .28); box(-.92, 3.2, -.14, 1.84, .16, .28); screen([-.77, 0, -.06], [.77, 0, -.06], [.77, 3.2, -.06], [-.77, 3.2, -.06]);
    const a = .98, o = (x, y, z) => [.77 - x * Math.cos(a) - z * Math.sin(a), y, .1 + x * Math.sin(a) - z * Math.cos(a)]; box(0, .02, 0, 1.5, 3.14, .07, 1, o); for (const y of [.35, 1.75]) for (const z of [-.006, .076]) { const c = [[.25, y], [1.25, y], [1.25, y + 1.05], [.25, y + 1.05]]; c.forEach((p, i) => edge(o(...p, z), o(...c[(i + 1) % 4], z), .9)); } prism(rr(.12, .12, .055, 2), .07, .17, (u, v, w) => o(1.36 + u, 1.55 + v, w)); prism(rr(.12, .12, .055, 2), -.1, 0, (u, v, w) => o(1.36 + u, 1.55 + v, w)); }
  const beam = (p, q, r) => prism([[-r, -r], [r, -r], [r, r], [-r, r]], 0, 1, (u, v, w) => [p[0] + (q[0] - p[0]) * w + u, p[1] + (q[1] - p[1]) * w, p[2] + (q[2] - p[2]) * w - v]);
  /* a round skin: a grid of points, each face turned away from the middle it belongs to */
  const skin = (n, m, at, mid) => { for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1), o = mid(i); for (const [p, q, r] of [[a, b, c], [a, c, d]]) { const k = cross(sub(q, p), sub(r, p)), s = sub(p, o); if (len(k) < 1e-6) continue; if (k[0] * s[0] + k[1] * s[1] + k[2] * s[2] < 0) tri(p, r, q); else tri(p, q, r); } } };
  G = 1; { /* the typewriter, with a sheet in it */
    const o = (z, y, x) => [x, y, z]; prism([[-.6, 0], [.85, 0], [.85, .22], [.05, .6], [-.6, .6]], .95, -.95, o); prism([[-.6, .6], [.05, .6], [-.08, .95], [-.6, .95]], .8, -.8, o); prism(rr(.26, .26, .125, 4).map(([z, y]) => [z - .32, y + 1.05]), 1.08, -1.08, o); for (const x of [-1.2, 1.12]) prism(rr(.2, .2, .095, 3).map(([z, y]) => [z - .32, y + 1.05]), x + .08, x, o);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 8; k++) { const z = .7 - r * .22, y = .6 - (z - .05) * .475; prism(rr(.15, .15, .072, 2), 0, .06, (u, v, w) => [(k - 3.5) * .215 + (r % 2 - .5) * .06 + u, y + w - v * -.4, z - v]); } box(-.55, .245, .77, 1.1, .05, .07);
    screen([-.68, 1.1, -.18], [.68, 1.1, -.18], [.68, 2.25, -.5], [-.68, 2.25, -.5]); }
  G = 2; { /* the easel */
    beam([-.92, 0, .42], [-.1, 3.35, -.12], .05); beam([.92, 0, .42], [.1, 3.35, -.12], .05); beam([0, 0, -1.05], [0, 3.2, -.2], .05); box(-.95, 1.02, .14, 1.9, .08, .34); box(-.95, 1.1, .25, 1.9, 1.62, .07); box(-.16, 2.7, .16, .32, .12, .2); screen([-.9, 1.15, .335], [.9, 1.15, .335], [.9, 2.67, .335], [-.9, 2.67, .335]); }
  G = 4; { /* a ring standing on its edge, with the track inside it */
    const Y = 1.42, B = 1.24, C = .15, a = (i) => i / 30 * TAU; skin(30, 8, (i, j) => { const t = a(i), p = j / 8 * TAU, r = B + Math.cos(p) * C; return [Math.cos(t) * r, Y + Math.sin(t) * r, Math.sin(p) * C]; }, (i) => { const t = a(i + .5); return [Math.cos(t) * B, Y + Math.sin(t) * B, 0]; });
    for (let i = 0; i < 30; i++) for (const [r, z] of [[B + C, 0], [B - C, .06], [B, C]]) edge([Math.cos(a(i)) * r, Y + Math.sin(a(i)) * r, z], [Math.cos(a(i + 1)) * r, Y + Math.sin(a(i + 1)) * r, z]);
    const D = B - C * .7, vx = (t, r) => S.push(Math.cos(t) * r, Y + Math.sin(t) * r, 0, G % 4 / 4 + .125 + Math.cos(t) * r / D * .122, (G >> 2) / 2 + .25 - Math.sin(t) * r / D * .245, G); for (let i = 0; i < 30; i++) { vx(0, 0); vx(a(i), D); vx(a(i + 1), D); } SCR[G] = [0, Y, 0]; SCR[G].n = [0, 0, 1]; }
  G = 7; { /* the blocks: a cube with the four forms on it, a pyramid on top, a ball beside it */
    const X = -.3; box(X - .72, 0, -.72, 1.44, 1.44, 1.44); screen([X - .66, .06, .735], [X + .66, .06, .735], [X + .66, 1.38, .735], [X - .66, 1.38, .735]); const p = [[X - .5, 1.45, .5], [X + .5, 1.45, .5], [X + .5, 1.45, -.5], [X - .5, 1.45, -.5]], t = [X, 2.45, 0]; p.forEach((a, i) => { tri(a, p[(i + 1) % 4], t); edge(a, p[(i + 1) % 4]); edge(a, t); });
    const c = [.92, .45, .35], r = .45, s = (i, j) => { const u = i / 14 * TAU, v = (j / 8 - .5) * Math.PI; return [c[0] + Math.cos(u) * Math.cos(v) * r, c[1] + Math.sin(v) * r, c[2] + Math.sin(u) * Math.cos(v) * r]; }; skin(14, 8, s, () => c); for (let i = 0; i < 28; i++) { const q = (k) => [c[0] + Math.cos(k / 28 * TAU) * r, c[1] + Math.sin(k / 28 * TAU) * r, c[2]]; edge(q(i), q(i + 1)); } }
  /* the floor: grains thicker near the front, and the thread that keeps falling from upstairs */
  const NG = SMALL ? 46000 : 120000, NF = SMALL ? 1600 : 3600, GR = new Float32Array((NG + NF) * 4); for (let i = 0; i < NG + NF; i++) GR.set([rnd(), rnd(), rnd(), i < NG ? 0 : 1], i * 4);
  const GX = 120, GZ = 90, GM = new Float32Array(GX * GZ * 12); { let i = 0; const q = (x, z) => { GM[i++] = x / GX; GM[i++] = z / GZ; }; for (let x = 0; x < GX; x++) for (let z = 0; z < GZ; z++) { q(x, z); q(x, z + 1); q(x + 1, z + 1); q(x, z); q(x + 1, z + 1); q(x + 1, z); } }

  /* ---------- where they stand: x, z, turn, lean, how deep (buried, and once up), size. A front and a back row, one looking between the other, on a wide window; three, two and three on a phone ---------- */
  const WIDE = [[-5.65, -3, .34, -.08, .8, .12, 1], [-2.72, 3.2, .24, .05, .2, .03, .66], [-2.75, -3.2, .12, .05, .55, .05, 1], [-.72, 3.1, .08, -.05, .42, .05, .62], [.95, -3.4, -.1, .06, .6, .04, 1], [1.32, 3.2, -.2, -.11, .85, .1, .6], [4.7, -3.1, -.3, .05, .7, .05, 1], [2.95, 3.2, -.32, -.08, .35, .03, .58]],
    TALL = [[-2.1, -5, .28, -.08, .7, .1, .86], [-1.12, 4.7, .22, .05, .05, .03, .5], [.05, -5.2, .05, .05, .5, .05, .84], [-1.12, .5, .16, .05, .4, .05, .66], [1.2, .5, -.2, .06, .5, .04, .66], [.1, 4.7, -.08, -.1, .6, .1, .5], [2.1, -5.1, -.3, .05, .6, .05, .84], [1.16, 4.7, -.26, -.07, .3, .03, .47]];
  const T = IDS.map(() => ({ h: 0, to: 0, b: null })); let POS = WIDE, tall = false;
  const DUNE = `
uniform vec4 uO[8], uB; uniform vec4 uPt; uniform float uT;
float dune(vec2 p){ float r = p.x * .55 + sin(p.y * .45) * 1.1, a = .5 + .5 * sin(r + p.y * .35); return .34 * pow(a, 1.6) + .16 * sin(p.x * .9 - p.y * .8) + .34 * smoothstep(-1., -9., p.y) * (1. + sin(p.x * .4 + 1.)) + .012 * sin(p.x * 9. + p.y * 5. + sin(p.y * 3.) * 2.) - .2; }
/* the sand is heaped against each thing; when one comes up it is pushed aside into a ring. The pointer leaves a hollow */
float land(vec2 p){ float h = dune(p); for (int i = 0; i < 8; i++) { vec2 d = p - uO[i].xy; float l = length(d * vec2(1., 1.25)) / uO[i].w; if (l > 3.5) continue; float k = uO[i].z; h += mix(.42, .06, k) * exp(-l * l * 1.1) + .24 * k * exp(-pow((l - 1.5) * 2.4, 2.)); }
  vec2 c = p - uB.xy; h += uB.z * .75 * exp(-dot(c, c) * 1.3); vec2 q = p - uPt.xy; float s = dot(q, q); h += uPt.z * (-.13 * exp(-s * 5.) + .055 * exp(-pow(sqrt(s) - .75, 2.) * 14.)); return h; }
vec3 landN(vec2 p){ float e = .06, h = land(p); return normalize(vec3(h - land(p + vec2(e, 0.)), e, h - land(p + vec2(0., e)))); }`;
  const HEAD = `#version 300 es
precision highp float; uniform mat4 uVP; uniform vec3 uLamp; uniform vec3 uFg, uBg, uAc; uniform float uLt, uDpr, uH, uGlow;
/* the lamp in your hand: near it things are lit, further off they are only guessed at */
float lit(vec3 p, vec3 n){ vec3 d = uLamp - p; float l = length(d); return max(dot(n, d / l), 0.) * (1.15 / (1. + l * l * .075)) + .09 + .1 * max(n.y, 0.); }
float ink(float l){ return uLt > .5 ? .1 + .72 * pow(clamp(1. - l * 1.15, 0., 1.), 1.5) : .05 + .95 * pow(clamp(l, 0., 1.), 1.35); }
float far(float d){ return 1. - smoothstep(13., 24., d); }`;
  const FS = `#version 300 es
precision highp float; in vec4 vC; out vec4 o; uniform float uDot; void main(){ float a = vC.a; if (uDot > .5) { vec2 d = gl_PointCoord - .5; a *= 1. - smoothstep(.3, .5, length(d)); if (a < .02) discard; } o = vec4(vC.rgb * a, a); }`;
  const VSF = HEAD + `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in float aG; uniform mat4 uM[8]; out vec4 vC;
void main(){ mat4 m = uM[int(aG + .5)]; vec3 p = (m * vec4(aP, 1.)).xyz, n = normalize(mat3(m) * aN); gl_Position = uVP * vec4(p, 1.); float l = lit(p, n), d = gl_Position.w; float k = uLt > .5 ? .025 + .1 * clamp(1. - l * 1.3, 0., 1.) : .012 + .15 * min(l, 1.); vC = vec4(mix(uBg, uFg, k * far(d)), 1.); }`;
  const VSP = HEAD + DUNE + `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aK; layout(location=3) in vec4 aR; uniform mat4 uM[8]; uniform float uCalm; out vec4 vC;
void main(){ int i = int(aK.x + .5); mat4 m = uM[i]; float h = uO[i].z, a = 1.; vec3 p = (m * vec4(aP, 1.)).xyz, n = normalize(mat3(m) * aN);
  if (aK.y > 1.5) { /* what lies on it runs off as it rises, a grain at a time, and a little keeps falling while it is up */
    float t = clamp(h * 2.2 - aR.x * 1.2, 0., 1.); vec2 out2 = normalize(p.xz - uO[i].xy + (aR.yz - .5) * .6 + 1e-4); p.xz += out2 * (t * .9 + aR.w * .25 * t); p.y = mix(p.y, land(p.xz) + .02, t * t); n = vec3(0., 1., 0.); a = 1. - smoothstep(.75, 1., t);
    if (aR.w > .8 && uCalm < .5) { float ph = fract(uT * (.35 + .3 * aR.y) + aR.x); vec3 f = (m * vec4(aP, 1.)).xyz; f.xz += out2 * ph * .35; f.y = mix(f.y, land(f.xz), ph * ph); float w = sin(h * 3.1416) + .25 * h; p = mix(p, f, step(.03, w)); a = mix(a, w * (1. - ph), step(.03, w)); } }
  gl_Position = uVP * vec4(p, 1.); float d = gl_Position.w, l = lit(p, n) * (.62 + .76 * aR.y), e = step(.5, aK.y) * step(aK.y, 1.5); if (e > .5) l = 1.35 / (1. + dot(uLamp - p, uLamp - p) * .05) * (.4 + .6 * aR.y);
  float q = e > .5 ? (uLt > .5 ? .5 + .45 * l : .1 + .9 * l) : ink(l) * .8; a *= q * far(d); vC = vec4(mix(uFg, uAc, e * h * .85), clamp(a, 0., 1.)); if (p.y < land(p.xz) - .02) vC.a = 0.; gl_PointSize = max(1.15 * uDpr, .013 * (.7 + .8 * aR.z) * uH / d); }`;
  const GRID = `vec2 spot(vec2 q){ float z = mix(8.8, -15., pow(q.y, 1.35)); return vec2((q.x - .5) * (13. + (8.8 - z) * 1.25), z); }`;
  const VSG = HEAD + DUNE + GRID + `
layout(location=0) in vec2 aQ; out vec4 vC; void main(){ vec2 s = spot(aQ); vec3 p = vec3(s.x, land(s), s.y); gl_Position = uVP * vec4(p, 1.); float l = lit(p, landN(s)); vC = vec4(mix(uBg, uFg, far(gl_Position.w) * (uLt > .5 ? .07 * clamp(1. - l * 1.2, 0., 1.) : .085 * l)), 1.); }`;
  const VSS = HEAD + DUNE + GRID + `
layout(location=0) in vec4 aR; uniform float uCalm; out vec4 vC;
void main(){ float r2 = fract(aR.z * 91.7), r3 = fract(aR.z * 17.3); vec2 s = spot(aR.xy); vec3 p, n; float a = 1., l;
  if (aR.w > .5) { float ph = fract(uT * (.42 + .05 * r2) + aR.z), g = land(uB.xy); s = uB.xy + (vec2(aR.x, r2) - .5) * (.07 + .22 * ph * ph); p = vec3(s.x, mix(9., g, ph * ph), s.y); l = .75 * (.3 + aR.y); a = uB.w * (1. - uCalm); n = vec3(0., 1., 0.); a *= .5 + .5 * ph; }
  else { p = vec3(s.x, land(s) + .004, s.y); n = landN(s); l = lit(p, n) * (.5 + r2); if (r3 > .985 && uCalm < .5) { float ph = fract(uT * .16 + r2); p += vec3(ph * 1.6, .28 * sin(ph * 3.14), 0.); a = sin(ph * 3.14); } }
  /* the light of a waking screen falls on the sand in front of it */
  vec3 c = uFg; float gl = 0.; for (int i = 0; i < 8; i++) { vec2 d = s - uO[i].xy - vec2(0., 1.1); gl += uO[i].z * exp(-dot(d, d) * .55); } c = mix(c, uAc, min(.8, gl)); l += gl * .5 * (1. - uLt);
  gl_Position = uVP * vec4(p, 1.); float d = gl_Position.w; vC = vec4(c, clamp(a * (ink(l) * (uLt > .5 ? .62 : .9) + gl * .25 * uLt) * far(d), 0., 1.)); gl_PointSize = max(1.1 * uDpr, .013 * (.6 + r3) * uH / d); }`;
  const VSC = HEAD + DUNE + `
layout(location=0) in vec3 aP; layout(location=1) in vec2 aU; layout(location=2) in float aG; uniform mat4 uM[8]; out vec2 vU; out float vH, vD, vG; void main(){ int i = int(aG + .5); vec3 p = (uM[i] * vec4(aP, 1.)).xyz; gl_Position = uVP * vec4(p, 1.); vU = aU; vH = uO[i].z; vD = gl_Position.w; vG = aG; }`;
  const FSC = `#version 300 es
precision highp float; in vec2 vU; in float vH, vD, vG; uniform sampler2D uTx; uniform vec3 uBg; uniform float uT, uLt; out vec4 o; float hs(vec2 p){ return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5); }
void main(){ vec3 c = texture(uTx, vU).rgb; vec2 q = fract(vU * vec2(4., 2.)); float door = (vG > .5 && vG < 2.5) || (vG > 5.5 && vG < 6.5) ? 1. : 0., n = hs(floor(q * 64.) + floor(uT * 12.)); vec3 off = mix(mix(uBg, vec3(.5), .16), vec3(n), .1); c = mix(mix(off, c, .3 + .35 * door), c * mix(1.12, .97, door), smoothstep(.1, .9, vH)); c *= 1. - .16 * (1. - door) * step(.5, fract(q.y * 48.)); c = mix(uBg, c, 1. - smoothstep(13., 24., vD)); o = vec4(c, 1.); }`;

  /* ---------- what is on the screens: small pictures, drawn in pixels ---------- */
  const tx = D.createElement('canvas'); tx.width = 512; tx.height = 256; const c2 = tx.getContext('2d'), TINT = window.BM ? BM.hex : '#1034a6', rc = (c, x, y, w, h) => { c2.fillStyle = c; c2.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const word = (t, x, y, s, c) => { c2.font = `700 ${s}px "Silkscreen", monospace`; c2.textAlign = 'center'; c2.fillStyle = c; c2.fillText(t, x, y); };
  /* the words on the sheet, as points: where each dot belongs and where it comes from */
  const WORDS = ['HELLO', 'SAND', 'TYPE'].map((w) => { const c = D.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d', { willReadFrequently: true }); g.font = '800 40px "Readex Pro", Arial, sans-serif'; g.textAlign = 'center'; g.fillText(w, 64, 78, 112); const d = g.getImageData(0, 0, 128, 128).data, o = []; for (let y = 0; y < 128; y += 3) for (let x = 0; x < 128; x += 3) if (d[(y * 128 + x) * 4 + 3] > 120) o.push([x, y, rnd() * 124, rnd() * 124]); return o; });
  function pictures(t) {
    c2.setTransform(1, 0, 0, 1, 0, 0);   /* Crit Night: the studio at night, somebody walking through it */
    rc('#07080a', 0, 0, 128, 128); for (let i = 0; i < 9; i++) { const x = ((i * 20 - t * 6) % 180 + 180) % 180 - 24; rc('#1b1e22', x, 46 + (i * 7 % 4) * 6, 16, 50); rc(i % 3 ? '#1b1e22' : '#b6f02c', x + 5, 54 + (i * 7 % 4) * 6, 2, 2); }
    rc('#0c1206', 0, 84, 128, 44); for (let i = 0; i < 6; i++) rc('#4f6b17', 0, 84 + Math.pow((i + t * 1.5 % 1) / 6, 2) * 44, 128, 1); for (let y = 84; y < 128; y += 2) for (let k = -6; k <= 6; k++) rc('#4f6b17', 64 + k * (9 + (y - 84) * .75), y, 1, 2);
    { const s = Math.floor(t * 6) % 2; rc('#f1c9a5', 40, 78, 9, 9); rc('#e8265f', 38, 87, 13, 13); rc('#d9d9de', 39, 100, 4, 11 - s * 3); rc('#d9d9de', 46, 100, 4, 8 + s * 3); rc('#f3f1ea', 50, 89, 9, 3); rc('#f1c9a5', 82, 80, 9, 9); rc('#8b8a95', 80, 89, 13, 12); rc('#5a5a64', 81, 101, 4, 10); rc('#5a5a64', 88, 101, 4, 10); } word('CRIT', 66, 25, 24, '#e8265f'); word('CRIT', 64, 24, 24, '#f3f1ea'); word('NIGHT', 66, 47, 24, '#e8265f'); word('NIGHT', 64, 46, 24, '#b6f02c');
    c2.setTransform(1, 0, 0, 1, 384, 0);   /* Dessau GP: the road coming at you */
    for (let y = 0; y < 60; y += 6) rc(['#2b1a4a', '#43245c', '#63306a', '#8a3f6b', '#b25364', '#d86d56', '#ef8c4a', '#f7ab48', '#fbc455', '#fdd76c'][y / 6], 0, y, 128, 6); rc('#ffe9a0', 54, 40, 20, 20); rc('#2c1c44', 10, 44, 26, 16); rc('#2c1c44', 88, 48, 34, 12); rc('#2c1c44', 98, 38, 5, 12);
    for (let y = 60; y < 128; y += 2) { const p = (y - 58) / 70, z = 1 / p + t * 5, w = 9 + p * 62, x = 64 + Math.sin(t * .5) * 26 * (1 - p) * (1 - p), b = Math.floor(z * 1.6) % 2; rc(b ? '#2f6b45' : '#357a4f', 0, y, 128, 2); rc(b ? '#e63b1f' : '#f3f1ea', x - w * 1.12, y, w * 2.24, 2); rc('#3a3a44', x - w, y, w * 2, 2); if (b) rc('#f3f1ea', x - p * 2, y, p * 4 + 1, 2); }
    { const x = 64 + Math.sin(t * .9) * 12; rc('#141419', x - 16, 112, 7, 8); rc('#141419', x + 9, 112, 7, 8); rc('#e63b1f', x - 12, 104, 24, 12); rc('#f7ab48', x - 7, 99, 14, 7); rc('#fff', x - 10, 109, 4, 3); rc('#fff', x + 6, 109, 4, 3); }
    c2.setTransform(1, 0, 0, 1, 128, 128);   /* the phone: a snake, of course */
    rc('#9fb84a', 0, 0, 128, 128); { const k = '#23300f'; rc(k, 6, 10, 116, 4); rc(k, 6, 114, 116, 4); rc(k, 6, 10, 4, 108); rc(k, 118, 10, 4, 108); const path = (u) => { u = ((u % 48) + 48) % 48; return u < 14 ? [u, 0] : u < 24 ? [14, u - 14] : u < 38 ? [38 - u, 10] : [0, 48 - u]; }; for (let i = 0; i < 15; i++) { const [a, b] = path(Math.floor(t * 7) - i); rc(k, 21 + a * 6, 34 + b * 5.6, 5, 5); } if (Math.floor(t * 3) % 3) rc(k, 62, 62, 6, 6); }
    c2.setTransform(1, 0, 0, 1, 256, 128);   /* the flat: lamplight, a window, a plant */
    rc('#f0b45c', 0, 0, 128, 128); rc('#e59f47', 0, 70, 128, 58); rc('#b5683a', 0, 100, 128, 28); for (let i = 0; i < 5; i++) rc('#a05a31', i * 28, 100, 2, 28); rc('#7a3f26', 24, 18, 44, 34); rc('#31457e', 28, 21, 36, 28); rc('#7a3f26', 45, 18, 3, 34); rc('#fbe6a4', 52, 25, 6, 5); rc('#3b6b46', 88, 62, 22, 20); rc('#4d8a58', 93, 54, 12, 14); rc('#7a3f26', 93, 82, 12, 18); rc('#c8452f', 16, 82, 50, 18); rc('#dd5a3e', 16, 74, 10, 26); rc('#fff3c4', 84 + Math.sin(t) * .6, 0, 3, 14); rc('#fff3c4', 78, 12, 16, 7);
    const poly = (c, p) => { c2.fillStyle = c; c2.beginPath(); p.forEach(([x, y], i) => (i ? c2.lineTo(x, y) : c2.moveTo(x, y))); c2.fill(); }, disc = (c, x, y, r, a = TAU) => { c2.fillStyle = c; c2.beginPath(); c2.arc(x, y, r, 0, a); c2.fill(); };
    c2.setTransform(1, 0, 0, 1, 128, 0);   /* the sheet in the typewriter: dots that find their word */
    rc('#efe9dc', 0, 0, 128, 128); { const W3 = WORDS[Math.floor(t / 5) % WORDS.length], k = t % 5, e = k < 1.6 ? 1 - Math.pow(1 - k / 1.6, 3) : k > 4.2 ? 1 - Math.pow((k - 4.2) / .8, 2) : 1; W3.forEach(([x, y, a, b], i) => rc(i % 15 ? '#1a1a1d' : TINT, a + (x - a) * e, b + (y - b) * e, 2, 2)); }
    c2.setTransform(1, 0, 0, 1, 256, 0);   /* the canvas on the easel: point, line, plane */
    rc('#efe8d8', 0, 0, 128, 128); c2.globalCompositeOperation = 'multiply'; { const s = Math.sin(t * .5), q = Math.cos(t * .37); disc('#1034a6', 44 + s * 4, 46, 25); poly('#f2b90f', [[58, 96 + q * 3], [112, 86], [82 + s * 5, 30]]); poly('#d93a1b', [[18, 74 + q * 3], [44, 70], [48, 98], [22, 102]]); disc('#141416', 100, 28 + s * 3, 9, Math.PI); poly('#141416', [[10, 112], [118, 60 + q * 5], [118, 62 + q * 5], [10, 115]]); poly('#141416', [[30, 12], [32, 12], [92, 118], [89, 118]]); } c2.globalCompositeOperation = 'source-over';
    c2.setTransform(1, 0, 0, 1, 0, 128);   /* through the ring: the drafting road and more rings */
    rc('#101113', 0, 0, 128, 128); disc('#d93a1b', 44, 50, 13); rc('#3f6fe0', 57, 36, 22, 22); poly('#f2b90f', [[78, 58], [102, 58], [90, 38]]); rc('#101113', 0, 58, 128, 70); for (let k = -3; k <= 3; k += 2) poly('#f2f0eb', [[64 + k * 4, 58], [64 + k * 4 + .6, 58], [64 + k * 26 + 1.5, 128], [64 + k * 26, 128]]); for (let i = 0; i < 7; i++) { const p = (i + t * 1.6 % 1) / 7; rc('#6d6c69', 0, 58 + p * p * p * 70, 128, 1); }
    for (let i = 0; i < 3; i++) { const p = Math.pow((i / 3 + t * .22) % 1, 3), x = 64 + [-1, 1, 0][(i + Math.floor(i / 3 + t * .22)) % 3] * (8 + p * 44); c2.strokeStyle = '#f2b90f'; c2.lineWidth = 1 + p * 5; c2.beginPath(); c2.ellipse(x, 58 + p * 42, (3 + p * 17) * Math.max(.2, Math.abs(Math.cos(t * 2 + i))), 3 + p * 17, 0, 0, TAU); c2.stroke(); } { const x = 64 + Math.sin(t * 1.1) * 20; poly('#f2f0eb', [[x, 92], [x + 9, 112], [x - 9, 112]]); rc('#f2b90f', x - 12, 114, 24, 2); }
    c2.setTransform(1, 0, 0, 1, 384, 128);   /* the cube: four forms, lit in turn */
    rc('#101113', 0, 0, 128, 128); { const on = [0, 3, 1, 2, 2, 0, 1, 3][Math.floor(t * 1.5) % 8], lit = t * 1.5 % 1 < .7; [[34, 34], [94, 34], [34, 94], [94, 94]].forEach(([x, y], i) => { const u = i === on && lit; rc(u ? '#3a3b40' : '#1f2024', x - 26, y - 26, 52, 52); c2.globalAlpha = u ? 1 : .42; if (i === 0) disc('#e8492a', x, y, 16); else if (i === 1) rc('#3f6fe0', x - 15, y - 15, 30, 30); else if (i === 2) poly('#f2b90f', [[x, y - 17], [x + 17, y + 13], [x - 17, y + 13]]); else { c2.fillStyle = '#f2f0eb'; c2.beginPath(); c2.arc(x, y + 7, 17, Math.PI, 0); c2.fill(); } c2.globalAlpha = 1; }); } }

  /* ---------- the stage ---------- */
  let drop = 0, cv, gl, W = 0, H = 0, dpr = 1, raf = 0, on = false, t0 = 0, last = 0, shown = 0, labs = [], prog = {}, vao = {}, tex, nP = 0, slow = 0, frames = 0, keep = 1;
  const cam = { k: 0, to: 0, i: 0, x: 0, y: 0 }, ptr = { x: .12, y: -.1, on: 0, to: 0, gx: 0, gz: 2, hx: 0, hz: 2 };
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16) / 255), css = (n) => { const v = getComputedStyle(D.documentElement).getPropertyValue(n).trim(); return /^#[0-9a-f]{6}$/i.test(v) ? hex(v) : null; };
  const COL = {}; const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let v = 0; for (let k = 0; k < 4; k++) v += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = v; } return o; };
  const persp = (f, a, n, z) => { const t = 1 / Math.tan(f / 2), q = 1 / (n - z); return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (z + n) * q, -1, 0, 0, 2 * z * n * q, 0]; };
  const look = (e, c) => { const z = sub(e, c).map((v, i, a) => v / len(a)), x0 = cross([0, 1, 0], z), x = x0.map((v) => v / len(x0)), y = cross(z, x), d = (a) => -(a[0] * e[0] + a[1] * e[1] + a[2] * e[2]); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, d(x), d(y), d(z), 1]; };
  const place = (i) => { const [x, z, ya, le, deep, up, s] = POS[i], h = sm(T[i].h), a = ya * (1 - .45 * h), r = le * (1 - .7 * h), y = -(deep + (up - deep) * h) * s + (CALM ? 0 : Math.sin(t0 * 1.3 + i * 2) * .012 * h), ca = Math.cos(a) * s, sa = Math.sin(a) * s, cr = Math.cos(r), sr = Math.sin(r); return new Float32Array([ca * cr, s * sr, -sa * cr, 0, -ca * sr, s * cr, sa * sr, 0, sa, 0, ca, 0, x, y + .12, z, 1]); };
  const app = (m, p) => [0, 1, 2].map((k) => m[k] * p[0] + m[4 + k] * p[1] + m[8 + k] * p[2] + m[12 + k]);

  function make(v, f) { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a.replace('[0]', '')] = gl.getUniformLocation(p, a); } return { p, u }; }
  function feed(data, parts) { const a = gl.createVertexArray(), b = gl.createBuffer(), st = parts.reduce((x, y) => x + y) * 4; gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); let o = 0; parts.forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, st, o); o += n * 4; }); gl.bindVertexArray(null); return a; }
  function setup() { prog = { f: make(VSF, FS), p: make(VSP, FS), g: make(VSG, FS), s: make(VSS, FS), c: make(VSC, FSC) }; nP = P.length / 12;
    { const n = nP, a = new Float32Array(P), o = new Float32Array(n * 12), ix = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [ix[i], ix[j]] = [ix[j], ix[i]]; } ix.forEach((q, i) => o.set(a.subarray(q * 12, q * 12 + 12), i * 12)); vao.p = feed(o, [3, 3, 2, 4]); }   /* shuffled, so a slow machine can draw fewer and lose them evenly */
    vao.f = feed(new Float32Array(F), [3, 3, 1]); vao.g = feed(GM, [2]); vao.s = feed(GR, [4]); vao.c = feed(new Float32Array(S), [3, 2, 1]);
    tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); }
  function size() { if (!cv) return; W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, SMALL ? 1.6 : 1.75) * (slow > 1 ? .7 : 1); tall = W / H < .85; POS = tall ? TALL : WIDE; if (gl) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); } if (on && CALM) draw(performance.now()); }

  function draw(now) { cancelAnimationFrame(raf); if (!on) return; if (!CALM || moving()) raf = requestAnimationFrame(draw);
    const ms = now - last, dt = cl(ms / 1000, .001, .05); last = now; t0 += dt; const e = (k) => CALM ? 1 : 1 - Math.pow(k, dt);
    if (!CALM && ms < 250 && shown > 60) { frames++; if (ms > 26) slow += .02; if (frames > 90) { frames = 0; if (slow > 1.2 && keep > .5) { keep = .5; slow = 2; size(); } else if (slow < 2) slow = 0; } } shown++;
    T.forEach((q) => { q.h = CALM ? q.to : cl(q.h + (q.to - q.h) * e(q.to > q.h ? .035 : .09)); if (Math.abs(q.to - q.h) < .001) q.h = q.to; });
    const want = cam.to; cam.k = CALM ? want : cam.k + (want - cam.k) * e(want ? .012 : .03); ptr.on += (ptr.to - ptr.on) * e(.02); if (!ptr.to && !CALM) { ptr.x = Math.sin(t0 * .32) * .62; ptr.y = -.05 + Math.sin(t0 * .5) * .12; }
    cam.x += (ptr.x - cam.x) * e(.12); cam.y += (ptr.y - cam.y) * e(.12);
    /* the eye: standing at the foot of the stairs; going in, it moves up to the screen of what was picked */
    const asp = W / H, fov = tall ? cl(.8 * .46 / asp, .62, .9) : cl(.62 * 1.6 / asp, .56, 1), k = sm(cl(cam.k)); let eye = tall ? [cam.x * .4, 7.6, 11.8] : [cam.x * .75, 5.1 + cam.y * .3, 11.6], at = tall ? [cam.x * .15, .5, .5] : [cam.x * .25, .85, 0]; const M = IDS.map((_, i) => place(i));
    { const m = M[cam.i], c = app(m, SCR[cam.i]), n0 = app(m, SCR[cam.i].map((v, j) => v + SCR[cam.i].n[j])), n = sub(n0, c), l = len(n), D2 = cam.i === 6 ? 1.5 : cam.i === 4 ? 1.9 : 1.25; eye = eye.map((v, j) => v + (c[j] + n[j] / l * D2 - v) * k); at = at.map((v, j) => v + (c[j] - v) * Math.min(1, k * 1.25)); }
    /* fallen in from the void: you come down with the sand, and land where the stairs would have left you */
    if (drop > 0) { drop = Math.max(0, drop - dt / 2.6); const q = drop * drop * drop; eye[0] += (.1 - eye[0]) * q; eye[1] += 11 * q; eye[2] += (-2.6 - eye[2]) * q; at[1] -= 1.2 * q; at[2] += (-4.4 - at[2]) * q; }
    const V = look(eye, at), VP = mul(persp(fov, asp, .1, 60), V), tn = Math.tan(fov / 2);
    /* where the pointer meets the floor, and the lamp over it */
    { const rx = cam.x * tn * asp, ry = cam.y * tn, d = [0, 1, 2].map((j) => V[j * 4] * rx + V[j * 4 + 1] * ry - V[j * 4 + 2]), s = d[1] < -.02 ? Math.min(16, (eye[1] - .2) / -d[1]) : 16; ptr.gx = eye[0] + d[0] * s; ptr.gz = Math.max(-9, eye[2] + d[2] * s); ptr.hx += (ptr.gx - ptr.hx) * e(.003); ptr.hz += (ptr.gz - ptr.hz) * e(.003); }
    const lamp = tall ? [cam.x * 3, 3.6 + cam.y * 1.6, 5.4 - cam.y * 3] : [cam.x * 6.2, 2.7 + cam.y * 1.9, 3.7];
    labels(VP, M); if (!gl) return;
    if (shown % (SMALL ? 8 : 5) === 1) { pictures(CALM ? 2.4 : t0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tx); }
    const O = new Float32Array(NT * 4), MM = new Float32Array(NT * 16); IDS.forEach((_, i) => { O.set([POS[i][0], POS[i][1], sm(T[i].h), POS[i][6] * (i === 3 ? 1.25 : i === 1 ? 1.05 : .95)], i * 4); MM.set(M[i], i * 16); });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(...COL.bg, 1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    const use = (q, a, dot) => { const u = q.u; gl.useProgram(q.p); gl.bindVertexArray(a); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform3f(u.uLamp, ...lamp); gl.uniform3f(u.uFg, ...COL.fg); gl.uniform3f(u.uBg, ...COL.bg); gl.uniform3f(u.uAc, ...COL.ac); gl.uniform1f(u.uLt, LIGHT ? 1 : 0); gl.uniform1f(u.uDpr, dpr); gl.uniform1f(u.uH, cv.height / (2 * tn)); gl.uniform1f(u.uDot, dot); gl.uniform1f(u.uT, CALM ? 1 : t0); gl.uniform1f(u.uCalm, CALM ? 1 : 0); gl.uniform4fv(u.uO, O); gl.uniform4f(u.uB, tall ? .1 : .1, tall ? -5.6 : -4.4, 1, 1); gl.uniform4f(u.uPt, ptr.hx, ptr.hz, ptr.on * (1 - k), 0); if (u.uM) gl.uniformMatrix4fv(u.uM, false, MM); return u; };
    gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); use(prog.g, vao.g, 0); gl.drawArrays(gl.TRIANGLES, 0, GX * GZ * 6); use(prog.f, vao.f, 0); gl.drawArrays(gl.TRIANGLES, 0, F.length / 7); gl.disable(gl.POLYGON_OFFSET_FILL);
    use(prog.c, vao.c, 0); gl.drawArrays(gl.TRIANGLES, 0, S.length / 6); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    use(prog.s, vao.s, 1); gl.drawArrays(gl.POINTS, 0, NG * keep | 0); gl.drawArrays(gl.POINTS, NG, NF); use(prog.p, vao.p, 1); gl.drawArrays(gl.POINTS, 0, nP * keep | 0); }
  const moving = () => T.some((q) => q.h !== q.to);

  /* the buttons lie over the things and follow them; each carries the name of what is inside */
  const BOX = [[-.8, 3.35, .95], [-1.1, 2.3, .85], [-.98, 3.4, .45], [-1.4, 2.1, .6], [-1.4, 2.85, .15], [-.7, 3, .3], [-.95, 3.4, 1.2], [-1.2, 2.5, .75]];
  function labels(VP, M) { const o = cl(1 - cam.k * 4); labs.forEach((b, i) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const [w, h, z] = BOX[i], y = POS[i][4] + (POS[i][5] - POS[i][4]) * sm(T[i].h); for (const p of [[w, h, z], [-w, h, z], [w, y, z], [-w, y, z]]) { const v = app(M[i], p), q = VP[3] * v[0] + VP[7] * v[1] + VP[11] * v[2] + VP[15], X = ((VP[0] * v[0] + VP[4] * v[1] + VP[8] * v[2] + VP[12]) / q * .5 + .5) * W, Y = (.5 - (VP[1] * v[0] + VP[5] * v[1] + VP[9] * v[2] + VP[13]) / q * .5) * H; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
      b.style.opacity = o; b.style.pointerEvents = o > .5 ? '' : 'none'; if (cam.k > .3) return; b.style.transform = `translate3d(${x0.toFixed(1)}px,${y0.toFixed(1)}px,0)`; b.style.width = (x1 - x0).toFixed(1) + 'px'; b.style.height = (y1 - y0).toFixed(1) + 'px'; }); }

  const wake = (i, v) => { T[i].to = v; if (CALM) requestAnimationFrame(draw); };
  R.init = (canvas, buttons) => { cv = canvas; labs = buttons; COL.bg = css('--win') || (LIGHT ? hex('#f5f3ef') : hex('#101113')); COL.fg = css('--fg') || [1, 1, 1]; COL.ac = (window.ACCENT || [120, 150, 255]).map((v) => v / 255);
    try { gl = cv.getContext('webgl2', { alpha: false, antialias: !SMALL, powerPreference: 'high-performance' }); if (gl) setup(); } catch (e) { console.error(e); gl = null; } if (!gl) { D.body.classList.add('nogl'); return; }
    size(); addEventListener('resize', size); cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); gl = null; on = false; D.body.classList.add('nogl'); labs.forEach((b) => b.removeAttribute('style')); });
    addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; ptr.x = e.clientX / W * 2 - 1; ptr.y = 1 - e.clientY / H * 2; ptr.to = 1; if (on && CALM) requestAnimationFrame(draw); }); D.addEventListener('pointerleave', () => { ptr.to = 0; });
    cv.addEventListener('pointerdown', (e) => { ptr.x = e.clientX / W * 2 - 1; ptr.y = 1 - e.clientY / H * 2; ptr.to = 1; if (e.pointerType === 'touch') cv.setPointerCapture(e.pointerId); }); cv.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') { ptr.x = e.clientX / W * 2 - 1; ptr.y = 1 - e.clientY / H * 2; } }); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, (e) => { if (e.pointerType === 'touch') ptr.to = 0; });
    labs.forEach((b, i) => { const a = () => wake(i, 1), z = () => { if (!cam.to) wake(i, 0); }; b.addEventListener('pointerenter', a); b.addEventListener('focus', a); b.addEventListener('pointerleave', z); b.addEventListener('blur', z); }); };
  /* go in: up to the screen, then the game takes over. Coming back, the eye steps away from the same screen */
  R.go = (i, done) => { if (!gl || CALM) { done(); return; } if (cam.to) return; cam.i = i; cam.to = 1; T.forEach((q, k) => { q.to = k === i ? 1 : 0; }); setTimeout(done, 1050); };
  R.enter = (from) => { if (!gl) return; on = true; const i = IDS.indexOf(from); T.forEach((q, k) => { q.h = k === i ? 1 : 0; q.to = 0; }); if (i >= 0 && !CALM) { cam.i = i; cam.k = .96; } else cam.k = 0; cam.to = 0; last = performance.now(); shown = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); };
  R.fall = () => { if (gl && !CALM) drop = 1; };
  R.leave = () => { on = false; cancelAnimationFrame(raf); };
  /* on a touch screen nothing can hover, so the things take turns: every few seconds another one stirs */
  if (TOUCH && !CALM) { let n = -1; setInterval(() => { if (!on || cam.to || D.hidden) return; if (n >= 0) T[n].to = 0; n = (n + 3) % NT; T[n].to = 1; }, 3400); }
  D.addEventListener('visibilitychange', () => { if (!D.hidden && on) { last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); } });
  return R;
})();
