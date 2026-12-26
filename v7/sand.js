/* One body of sand for the whole home page. It is there from the name to the last heading, and it is always the same grains:
     the name        every dot of the name holds a pile of them, unseen until the page moves
     the work        they pour down and become the ground the projects stand in: it drifts up against the edges of the cards, and goes by with
                     them when the row moves, the near sand faster than the far
     kind words      they rise into the dunes under the quote, a dune for every long word (kindwords.js has the land); the name's own dots write the heading
     the contact     all of it, dunes and heading, runs together into the last heading
   The trip is tied to the scroll, both ways. The words themselves stay the business of dotfly.js: once a grain has landed in a letter it is covered by that letter's dot.
   Drawn on the graphics card (WebGL): the places are worked out there, so the page itself has almost nothing to do. With reduced motion only the dunes are
   drawn, still, inside their own frame. */
(() => {
const D = document, body = D.body, root = D.documentElement, DOTS = window.__kDOTS, FLY = window.KTrip, VO = window.KVoices, LT = window.KLT;
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches; if (CALM ? !VO : !DOTS || !FLY) return;
const AR = root.lang === 'ar', DIR = AR ? -1 : 1, PH = Math.min(innerWidth, screen.width || 9999) < 760, N = PH ? 36000 : 100000;

/* ---------- the ground under the projects, in window pixels. The same sum is done in the shader below; here it is for the name's own dots ---------- */
const swale = (w, z) => { const a = Math.sin(w * .0052 + z * 5 + Math.sin(w * .0017) * 1.4), b = Math.sin(w * .0121 - z * 8 + 2); return (15 * (1 - Math.abs(a)) * (1 - Math.abs(a)) + 5 * b) * Math.min(1, .15 + z * 2.2) * (1.15 - z * .5); };
const digAt = (F, w) => { const v = Math.min(1, Math.max(0, (Math.abs((w - F.w / 2 - F.pos + F.pad - F.gap / 2) / F.S) - .3) / .7)); return v * v * (3 - 2 * v); };
const swell = (F, w, z) => { const q = w / F.S, id = Math.floor(q), f = q - id, a = .62 + .38 * Math.sin(id * 2.4 + 1), b = .62 + .38 * Math.sin(id * 2.4 + 3.4);
  return Math.max(b * Math.pow(f, 3.4), a * Math.pow(Math.max(0, 1 - f / .2), 1.7)) * F.rise * Math.exp(-z * z * 14) + F.rise * (.3 + .08 * Math.sin(w * .011)) * Math.exp(-z * z * 30) + F.rise * .6 * digAt(F, w) * Math.exp(-z * z * 20) + swale(w, z); };   /* the second part is a bank along the whole row: the foot of a picture is never bare. The third is what was dug out round the card in front: higher the further from it */
const ground = (F, u, z) => { const span = F.w * 1.16, k = 1 + .4 * z; let x = u * span - F.pos * k; x -= Math.floor(x / span) * span; x -= F.w * .08; const w = (x - F.w / 2) / k + F.w / 2 + F.pos - F.pad + F.gap / 2, h = swell(F, w, z), s = (swell(F, w + 3, z) - swell(F, w - 3, z)) / 6;
  return [F.x + (AR ? F.w - x : x), F.yc + 5 + Math.pow(z, 1.1) * (F.bot - F.yc + 14) - h, Math.min(1, Math.max(0, .46 + s * 3 + .1 * Math.sin(w * .16 + z * 60 - h * .4)))]; };
window.KSand = { ground };

const cv = D.createElement('canvas'), gl = cv.getContext('webgl', { alpha: true, antialias: false, depth: false, powerPreference: 'low-power' }); if (!gl) return;
cv.className = 'sandcv'; cv.setAttribute('aria-hidden', 'true'); if (CALM) VO.plate.prepend(cv); else body.append(cv);

const COMMON = `precision highp float; uniform vec2 uR; uniform float uDpr, uDir;
uniform vec4 uF, uG; /* x, width, card bottom, floor bottom; row position, step, page margin, gap */ uniform float uRise;
float swale(float w, float z){ float a = 1. - abs(sin(w * .0052 + z * 5. + sin(w * .0017) * 1.4)); return (15. * a * a + 5. * sin(w * .0121 - z * 8. + 2.)) * min(1., .15 + z * 2.2) * (1.15 - z * .5); }
float dig(float d){ return smoothstep(.3, 1., abs(d)); }
float swell(float w, float z){ float q = w / uG.y, id = floor(q), f = q - id, a = .62 + .38 * sin(id * 2.4 + 1.), b = .62 + .38 * sin(id * 2.4 + 3.4);
  return max(b * pow(f, 3.4), a * pow(max(0., 1. - f / .2), 1.7)) * uRise * exp(-z * z * 14.) + uRise * (.3 + .08 * sin(w * .011)) * exp(-z * z * 30.) + uRise * .6 * dig((w - uF.y * .5 - uG.x + uG.z - uG.w * .5) / uG.y) * exp(-z * z * 20.) + swale(w, z); }
vec4 at(vec2 p){ return vec4(p.x / uR.x * 2. - 1., 1. - p.y / uR.y * 2., 0., 1.); }`;
const VS = COMMON + `
attribute vec4 a0, a1, a2; attribute vec2 a3; varying vec4 vC;
uniform vec2 uS, uM, uHd; uniform vec4 uP, uBox[3]; uniform float uOff; uniform vec3 uFg, uAc, uGd; uniform highp sampler2D uFld; uniform vec4 uCd, uUp; uniform float uE, uA, uB, uOn, uT, uGu, uLt, uMm, uV;
float ez(float x){ return x < .5 ? 4. * x * x * x : 1. - pow(-2. * x + 2., 3.) / 2.; }
float seen(float l, float z, float q){ float a = mix(.06 + .94 * pow(l, 1.5), .2 + .8 * pow(1. - l, 1.3), uLt) * min(1., (1. - z) * 3.2 + .02); return step(q, a * 1.25 + .05) * (.235 + .765 * a); }
/* how far the pointer's hand has moved the sand here: a coarse sheet of offsets (hand() below), read between its cells */
vec2 cel(vec2 i){ vec4 c = floor(texture2D(uFld, (i + .5) / uGd.xy) * 255. + .5); return vec2(c.x * 256. + c.y, c.z * 256. + c.w) / 128. - 256.; }
vec2 fld(vec2 p){ vec2 q = p / uGd.z - .5; if (uGd.z < 1. || q.x < 0. || q.y < 0. || q.x > uGd.x - 1.01 || q.y > uGd.y - 1.01) return vec2(0.); vec2 i = floor(q), f = q - i;
  return mix(mix(cel(i), cel(i + vec2(1., 0.)), f.x), mix(cel(i + vec2(0., 1.)), cel(i + vec2(1., 1.)), f.x), f.y); }
void main(){ float u = a3.x, r = a3.y, z = a2.w, r2 = fract(r * 91.7), r3 = fract(r * 17.3), r4 = fract(r * 7.7);
  /* the dunes, and the gust that carries one land over into the next */
  float g = clamp((uGu - a1.w) / .85, 0., 1.); g = g * g * (3. - 2. * g); float dx = a2.x - a1.x; dx -= floor(dx + .5); float f = sin(g * 3.1416);
  vec2 c = vec2(fract(a1.x + dx * g) + uDir * f * .05 * r, mix(a1.y, a2.y, g) - f * (.02 + .34 * r * r * r * r)); float ca = 1.;
  if (r4 > .93 && z < .3) { float ph = fract(uT * (.3 + .3 * r2) + r3); c += vec2(uDir * ph * (.03 + .14 * r2), -ph * (.02 + .12 * r3) + .05 * ph * ph); ca = sin(ph * 3.1416) * 1.2; }
  float aC = seen(mix(a1.z, a2.z, g), z, r2) * ca; vec2 C = uP.xy + c * uP.zw;
  /* the ground under the projects */
  float span = uF.y * 1.16, k = 1. + .4 * z, x = u * span - uG.x * k; x -= floor(x / span) * span; x -= uF.y * .08; float w = (x - uF.y * .5) / k + uF.y * .5 + uG.x - uG.z + uG.w * .5, h = swell(w, z), s = (swell(w + 3., z) - swell(w - 3., z)) / 6.;
  float l = clamp(.46 + s * 3. + .1 * sin(w * .16 + z * 60. - h * .4), 0., 1.), kick = pow(r4, 9.) * min(1., abs(uV) / 26.);
  vec2 B = vec2(uF.x + (uDir < 0. ? uF.y - x : x), uF.z + 5. + pow(z, 1.1) * (uF.w - uF.z + 14.) - h) + kick * vec2(uV * 1.4 * uDir, -54. * r2); float aB = seen(l, z, r2) * uOn;
  /* some of the grains belong to the cards (home5.js: dig, pose): they lie heaped on the upper edge of a buried one, and run down its face in a few threads while it rises or sinks */
  float rk = fract(r * 53.9); if (uOn > .5 && rk < .2) { aB = 0.; x = u * span - uG.x; x -= floor(x / span) * span; x -= uF.y * .08; w = x + uG.x - uG.z + uG.w * .5; float id = floor(w / uG.y), lx = w - (id + .5) * uG.y;
    if (id > -.5 && id < uCd.w - .5 && abs(lx) < uCd.x * .5 - 1.) { float cx = x - lx, d = (cx - uF.y * .5) / uG.y, up = (abs(id - uUp.x) < .5 ? uUp.y : 0.) + (abs(id - uUp.z) < .5 ? uUp.w : 0.), b = dig(d) * (1. - .6 * up), a = radians(b * (sign(d) * 3.2 + sin(id * 2.4) * .8)), ly, r5 = fract(r * 131.3);
      if (rk < .1) { float e1 = min(1., (uCd.x * .5 - abs(lx)) / 60.), hp = (.35 + .65 * pow(.5 + .5 * sin(lx * .017 + id * 1.9 + sin(lx * .006) * 2.), 2.)) * e1; ly = uCd.y - 2. + 28. * hp * b * r5; aB = smoothstep(.02, .3, b) * (.35 + .65 * r2); }
      else { float st = floor(r5 * 6.), sx = (fract(sin(id * 12.99 + st * 78.23) * 437.5) - .5) * uCd.x * .92, ph = fract(uT * (.42 + .12 * r2) + r3), q = ph * ph; lx = sx + (fract(r * 211.7) - .5) * (9. + 46. * q); ly = uCd.y * (1. - q); aB = smoothstep(0., .2, b) * (1. - smoothstep(.72, .98, b)) * (.9 - .45 * q); }
      x = cx + lx * cos(a) + ly * sin(a); float y = uF.z + b * uCd.z + lx * sin(a) - ly * cos(a); w = x + uG.x - uG.z + uG.w * .5; aB *= step(y, uF.z + 5. - swell(w, 0.)) * smoothstep(.92, 1., uE);
      B = vec2(uF.x + (uDir < 0. ? uF.y - x : x), y); } }
  B = mix(C + vec2(-uDir * (60. + 260. * r3), 40. + 150. * r2), B, uOn);
  /* from the name to the ground: sideways first and then down, each in its own time, as its dots do */
  float e = clamp(uE * 1.4 - r * .4, 0., 1.); vec2 p = vec2(mix(uS.x + a0.x, B.x, e), mix(uS.y + a0.y, B.y, e * e)); float al = mix(.4 * uOn, aB, e * e) * smoothstep(0., .25, e);
  float t = ez(clamp((uA - r3 * .35) / .65, 0., 1.)), n = sin(t * 3.1416); p = mix(p, C, t) + n * vec2(uDir * 90. * (r2 - .3), -80. * r4); al = mix(al, aC, t);
  t = ez(clamp((uB - r2 * .3) / .7, 0., 1.)); n = sin(t * 3.1416); p = mix(p, uHd + a0.zw, t) + n * vec2(uDir * 110. * (r4 - .3), 60. * (r3 - .5)); al = mix(al, .7, t) * (1. - smoothstep(.93, 1., t));
  vec2 m = p - uM; float md = length(m) + .01, mf = max(0., 1. - md / 74.) * uMm; p += m / md * mf * mf * 30.; vec2 o = fld(p); p += o * (.75 + .5 * r2); float hot = step(2.5 + 3. * r4, length(o));
  for (int i = 0; i < 3; i++) { vec2 b = abs(p - uBox[i].xy) - uBox[i].zw + uBox[i].w; float d = length(max(b, 0.)) + min(max(b.x, b.y), 0.) - uBox[i].w; al *= mix(1., smoothstep(0., 16., d + r2 * 10.), uOff); }
  if (al < .02) { gl_Position = vec4(2., 2., 0., 1.); gl_PointSize = 1.; vC = vec4(0.); return; }
  gl_Position = at(p); gl_PointSize = uDpr > 1.3 && r4 > .35 ? 2. : 1.; vC = vec4(mix(uFg, uAc, max(hot, step(.88, r3))) * min(1., al), min(1., al)); }`;
const FS = 'precision mediump float; varying vec4 vC; void main(){ gl_FragColor = vC; }';
/* the foot of the cards, covered from the edge of the drift down, so that they stand in the sand and not behind a veil of it. It reaches
   under the row, because a card under the pointer leans and grows, and lets go softly above the view switcher. While the dunes form it rises with them */
const VS2 = COMMON + ` attribute vec2 a; uniform vec4 uBg; uniform vec2 uLo; varying vec4 vC; void main(){ float x = a.x * uF.y, w = x + uG.x - uG.z + uG.w * .5; gl_Position = at(vec2(uF.x + (uDir < 0. ? uF.y - x : x), uF.z + (a.y < .5 ? mix(uLo.x, 5. - swell(w, 0.), uLo.y) : a.y < 1.5 ? uLo.x * .6 + 2. : uLo.x + 2.))); vC = uBg * step(a.y, 1.5); }`;
const prog = (vs, fs, names) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(h)); return null; } gl.attachShader(p, h); }
  names.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null; const U = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const n = gl.getActiveUniform(p, i).name; U[n] = gl.getUniformLocation(p, n); } return { p, U }; };

let P1, P2, B = [], strip, lost = false; const SN = 420;
const setup = () => { P1 = prog(VS, FS, ['a0', 'a1', 'a2', 'a3']); P2 = prog(VS2, FS, ['a']); if (!P1 || !P2) return false; B = [0, 1, 2, 3].map(() => gl.createBuffer()); strip = gl.createBuffer();
  const s = new Float32Array(SN * 8); for (let j = 0; j < 2; j++) for (let i = 0; i < SN; i++) s.set([i / (SN - 1), j, i / (SN - 1), j + 1], (j * SN + i) * 4); gl.bindBuffer(gl.ARRAY_BUFFER, strip); gl.bufferData(gl.ARRAY_BUFFER, s, gl.STATIC_DRAW); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); return true; };
if (!setup()) { cv.remove(); return; }

/* ---------- the pointer's hand: the sand parts like the dots of the name (letters.js: the same push, the same glide home, the same tint on the way).
   A hundred thousand grains live on the graphics card, so the hand moves a coarse sheet of points instead, and each grain goes with the points round it ---------- */
const CELL = 12; let CO = 0, RO = 0, Q = [], tex = null, sheet = null, moved = 0; const live = new Set();
const lay = () => { CO = RO = 0; if (CALM || !gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS)) return; CO = Math.ceil(W / CELL) + 1; RO = Math.ceil(H / CELL) + 1; live.clear(); Q = Array.from({ length: CO * RO }, () => ({ x: 0, y: 0, vx: 0, vy: 0, hv: 0 })); sheet = new Uint8Array(CO * RO * 4);
  for (let i = 0; i < CO * RO; i++) sheet[i * 4] = sheet[i * 4 + 2] = 128; if (!tex || !gl.isTexture(tex)) tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); moved = 1; };
const hand = () => { if (!CO) return; const kc = window.KCUR, fl = kc && kc.fly, hx = fl ? kc.x : mx, hy = fl ? kc.y : my, RR = LT.radius();
  if (hx > -1e3) { const c = (v, m) => Math.max(0, Math.min(m, v)), x0 = c(Math.floor((hx - RR * 2) / CELL), CO - 1), x1 = c(Math.ceil((hx + RR * 2) / CELL), CO - 1), y0 = c(Math.floor((hy - RR * 2) / CELL), RO - 1), y1 = c(Math.ceil((hy + RR * 2) / CELL), RO - 1);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * CO + x, q = Q[i]; if (LT.push(q, (x + .5) * CELL + q.x - hx, (y + .5) * CELL + q.y - hy, RR, 0)) live.add(i); } }
  if (!live.size) return; moved = 1;
  for (const i of live) { const q = Q[i]; LT.cool(q); LT.pull(q, -q.x, -q.y, .075, 0); q.x += q.vx; q.y += q.vy; if (!q.hv && Math.abs(q.x) + Math.abs(q.y) < .05) { q.x = q.y = q.vx = q.vy = 0; live.delete(i); }
    const a = Math.round((q.x + 256) * 128), b = Math.round((q.y + 256) * 128); sheet[i * 4] = a >> 8; sheet[i * 4 + 1] = a & 255; sheet[i * 4 + 2] = b >> 8; sheet[i * 4 + 3] = b & 255; } };

/* ---------- the grains ---------- */
const A0 = new Float32Array(N * 4), A1 = new Float32Array(N * 4), A2 = new Float32Array(N * 4), A3 = new Float32Array(N * 2); for (let i = 0; i < N; i++) { A3[i * 2] = Math.random(); A3[i * 2 + 1] = Math.random(); A2[i * 4 + 3] = Math.pow(Math.random(), 1.2); }
const send = (i, a) => { gl.bindBuffer(gl.ARRAY_BUFFER, B[i]); gl.bufferData(gl.ARRAY_BUFFER, a, gl.DYNAMIC_DRAW); };
let W = 0, H = 0, dpr = 1, fg = [1, 1, 1], ac = [1, 1, 1], bg = [0, 0, 0], from = [], to = [], sx = 0, gust = 9, raf = 0, last = 0, T = 0, mx = -1e4, my = -1e4, mm = 0, vel = 0, stale = true, drawn = false, F = null, late = 0;
const px = D.createElement('canvas').getContext('2d', { willReadFrequently: true }), rgb = (v) => { px.clearRect(0, 0, 1, 1); px.fillStyle = v; px.fillRect(0, 0, 1, 1); const d = px.getImageData(0, 0, 1, 1).data; return [d[0] / 255, d[1] / 255, d[2] / 255]; };
const inks = () => { const i = LT.inks(); fg = rgb(i[0]); ac = rgb(i[1]); const cs = getComputedStyle(root); bg = rgb(cs.getPropertyValue('--win').trim() || '#101113'); };
const size = () => { W = CALM ? VO.plate.clientWidth : innerWidth; H = CALM ? VO.plate.clientHeight : innerHeight; dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); if (!lost) lay(); };
/* where each grain goes in the last heading: the letter's dot that lies the same share of the way across, so the ways are short */
const letters = () => { for (let i = 0; i < N; i++) { const q = to.length ? to[Math.min(to.length - 1, Math.floor((A2[i * 4] - Math.floor(A2[i * 4])) * to.length))] : [0, 0]; A0[i * 4 + 2] = q[0]; A0[i * 4 + 3] = q[1]; } };
/* the land of the next voice: every grain moves a little with the wind, a few of them far */
const settle = (first) => { if (!VO) return; for (let i = 0; i < N; i++) { const j = i * 4, r = A3[i * 2 + 1], z = A2[j + 3]; if (!first) { A1[j] = A2[j]; A1[j + 1] = A2[j + 1]; A1[j + 2] = A2[j + 2]; const x = A2[j] + DIR * (.015 + .3 * Math.pow(r, 5)); A2[j] = x - Math.floor(x); }
    const o = VO.lie(A2[j], z); A2[j + 1] = o[0]; A2[j + 2] = o[1]; if (first) { A1[j] = A2[j]; A1[j + 1] = o[0]; A1[j + 2] = o[1]; } A1[j + 3] = (AR ? 1 - A1[j] : A1[j]) * 1.35 + (r * 7.3 % 1) * .3; }
  letters(); };
const build = () => { stale = false; if (!CALM) { from = DOTS.points().sort((a, b) => a[0] - b[0]); const pts = FLY.last(); if (!from.length || !pts.length) { stale = true; return false; } to = pts.map((p) => [p[0], p[1]]).sort((a, b) => a[0] - b[0]); const s = DOTS.floor();
    for (let i = 0; i < N; i++) { const u = A3[i * 2], q = from[Math.floor((AR ? 1 - u : u) * (from.length - .001))]; A0[i * 4] = q[0] - s.x; A0[i * 4 + 1] = q[1] - s.top;
      let x = u; if (s.on) { const e = ground({ ...s, pos: s.travel }, u, A2[i * 4 + 3]); x = (e[0] - s.x) / s.w; } A2[i * 4] = x - Math.floor(x); } }
  else for (let i = 0; i < N; i++) A2[i * 4] = A3[i * 2];
  settle(true); send(0, A0); send(1, A1); send(2, A2); send(3, A3); return true; };

const uni = (P, k) => { gl.useProgram(P.p); const U = P.U; gl.uniform2f(U.uR, W, H); gl.uniform1f(U.uDir, DIR); gl.uniform4f(U.uF, F.x, F.w, F.yc, F.bot); gl.uniform4f(U.uG, F.pos, F.S, F.pad, F.gap); gl.uniform1f(U.uRise, F.rise); if (U.uDpr) gl.uniform1f(U.uDpr, dpr); return U; };
const draw = (e, a, b) => { gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); drawn = true; const on = F.on && !CALM ? 1 : 0, c = Math.max(0, Math.min(1, (e - .6) / .25)) * (1 - Math.min(1, a * 6));
  if (on && c > 0) { const U = uni(P2); gl.uniform4f(U.uBg, bg[0], bg[1], bg[2], 1); gl.uniform2f(U.uLo, F.lo, c * c * (3 - 2 * c)); gl.bindBuffer(gl.ARRAY_BUFFER, strip); gl.enableVertexAttribArray(0); for (const i of [1, 2, 3]) gl.disableVertexAttribArray(i); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, SN * 2); gl.drawArrays(gl.TRIANGLE_STRIP, SN * 2, SN * 2); }
  const U = uni(P1), pr = CALM ? { left: 0, top: 0, width: W, height: H } : VO ? VO.plate.getBoundingClientRect() : { left: 0, top: H * 2, width: W, height: 300 }, hd = CALM ? { left: 0, top: 0 } : FLY.head.getBoundingClientRect(); const bx = new Float32Array(12).fill(-9e3); if (on) F.btn.forEach((q, i) => bx.set(q, i * 4));
  gl.uniform2f(U.uS, F.x, F.top); gl.uniform2f(U.uM, mx, my); gl.uniform2f(U.uHd, hd.left, hd.top); gl.uniform4f(U.uP, pr.left, pr.top, pr.width, pr.height); gl.uniform4fv(U['uBox[0]'], bx); gl.uniform1f(U.uOff, on ? Math.max(0, Math.min(1, (e - .9) / .1)) : 0);
  gl.uniform3fv(U.uFg, fg); gl.uniform3fv(U.uAc, ac); gl.uniform1f(U.uE, e); gl.uniform1f(U.uA, a); gl.uniform1f(U.uB, b); gl.uniform1f(U.uOn, on); gl.uniform1f(U.uT, T % 1000); gl.uniform1f(U.uGu, gust); gl.uniform1f(U.uLt, root.dataset.theme === 'light' ? 1 : 0); gl.uniform1f(U.uMm, CO ? 0 : mm); gl.uniform3f(U.uGd, CO, RO, CO ? CELL : 0); if (CO) { gl.bindTexture(gl.TEXTURE_2D, tex); if (moved) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, CO, RO, 0, gl.RGBA, gl.UNSIGNED_BYTE, sheet); moved = 0; } } gl.uniform1f(U.uV, vel); if (on) { gl.uniform4f(U.uCd, F.cw, F.ch, F.deep, F.n); gl.uniform4fv(U.uUp, F.up); }
  [4, 4, 4, 2].forEach((n, i) => { gl.bindBuffer(gl.ARRAY_BUFFER, B[i]); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 0, 0); }); gl.drawArrays(gl.POINTS, 0, N); };
const wipe = () => { if (!drawn) return; drawn = false; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); };

const still = () => { if (lost || !W) return; F = { x: 0, w: W, yc: 0, bot: H, pos: 0, S: 1000, pad: 0, gap: 0, rise: 0, top: 0, on: false }; if (stale && !build()) return; gust = 9; draw(1, 1, 0); };
const tick = (t) => { raf = 0; if (lost) return; const dt = Math.min(.05, last ? (t - last) / 1000 : .016); last = t; if (body.dataset.v !== 'work') { wipe(); last = 0; return; }
  F = DOTS.floor(); const [a, b] = FLY.prog(); if (F.e < .002 || b >= 1) { wipe(); last = 0; return; }   /* the name stands, or the last heading does: nothing of it to be seen */
  if (stale && !build()) { wipe(); clearTimeout(late); late = setTimeout(go, 250); return; }
  T += dt; gust += dt; vel += (F.vel - vel) * .25; mm += ((mx > -1e3 ? 1 : 0) - mm) * .1; hand(); draw(F.e, a, b); raf = requestAnimationFrame(tick); };
const go = () => { if (CALM) { still(); return; } if (!raf) raf = requestAnimationFrame(tick); };

/* the next voice (kindwords.js) */
if (VO) VO.change = () => { if (stale) return go(); settle(false); send(0, A0); send(1, A1); send(2, A2); gust = CALM ? 9 : 0; go(); };
const again = () => { size(); stale = true; go(); }; let rz = 0; addEventListener('resize', () => { size(); go(); clearTimeout(rz); rz = setTimeout(again, 180); });
addEventListener('scroll', go, { passive: true }); addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; }, { passive: true }); const gone = (e) => { if (e.type === 'pointerleave' || e.pointerType !== 'mouse') mx = my = -1e4; }; D.addEventListener('pointerleave', gone); addEventListener('pointerup', gone); addEventListener('pointercancel', gone);   /* a finger that lifts lets the sand go home */
new MutationObserver(() => setTimeout(() => { inks(); go(); }, 60)).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-tint', 'data-style', 'style'] }); new MutationObserver(() => { stale = true; go(); }).observe(body, { attributes: true, attributeFilter: ['data-v', 'data-mode'] });
if (D.fonts && D.fonts.ready) D.fonts.ready.then(() => { stale = true; go(); }); if (VO) new ResizeObserver(() => { if (CALM) again(); }).observe(VO.plate); if (!CALM) new ResizeObserver(() => { stale = true; go(); }).observe(FLY.head);
cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; say(); }); cv.addEventListener('webglcontextrestored', () => { lost = !setup(); say(); tex = null; size(); stale = true; go(); });
/* the cards are only buried while there is sand to bury them in */
const say = () => { KSand.up = !lost && !CALM; dispatchEvent(new CustomEvent('k-sand')); };
size(); inks(); say(); go();
})();
