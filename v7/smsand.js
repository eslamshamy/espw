/* What lies under the screen in the destroy game (smash.js loads this when a game starts): the dunes of the void (void.js), seen from above, in the same fine
   sand. It draws into a canvas of its own, a little larger than the window; smash.js shows it through the holes, and all of it once the screen has fallen.
   KSand.make() gives { cv, M, draw(seconds, ripples), slow(), end() }, or null without WebGL 2. */
(() => {
'use strict';
/* dunes: long ridges with a soft windward side and a steep lee, and fine ripples blown across them; and the low light that rakes over them */
const DUNE = `
float ridge(float a) { float f = fract(a); return f < .7 ? smoothstep(0.0, 1.0, f / .7) : 1.0 - smoothstep(0.0, 1.0, (f - .7) / .3); }
float dune(vec2 q) { float w = sin(q.x * .34 + 1.1) * .8 + sin(q.x * .13 - q.y * .09) * 1.5; return ridge((q.y + w) * .235 + q.x * .06) * (.62 + .2 * sin(q.x * .21 + q.y * .13)) + sin(q.x * .5 + sin(q.y * .4) * 1.4) * .12 + sin((q.y + w * .9) * 7.5 + sin(q.x * 1.6) * 1.2) * .013; }
vec3 light(vec2 q, float h) { float hx = dune(q + vec2(.07, 0.0)) - h, hz = dune(q + vec2(0.0, .07)) - h; vec3 nm = normalize(vec3(-hx, .07, -hz)); return vec3(pow(clamp(dot(nm, normalize(vec3(.5, .5, -.62))) * 1.12, 0.0, 1.0), 2.2), smoothstep(.45, .85, h), 0.0); }
/* the three universes glow on it from left to right, as under their planets */
vec4 glow(float x) { vec3 a = vec3(.36, .86, .6), b = vec3(1.0, .4, .28), g = vec3(.97, .75, .16); float wa = exp(-pow((x + .72) * 2.4, 2.0)), wb = exp(-pow(x * 2.4, 2.0)), wg = exp(-pow((x - .72) * 2.4, 2.0)); return vec4((a * wa + b * wb + g * wg) / (wa + wb + wg + 1e-4), wa + wb + wg); }`;
const VS = `#version 300 es
precision highp float;
layout(location=0) in vec4 aR; uniform mat4 uVP; uniform vec3 uEye, uF, uX, uY; uniform vec2 uTan; uniform float uT, uDpr, uGain; uniform vec4 uP[4]; out vec4 vCol; out float vBig;
vec3 wind(vec3 p, float t) { return vec3(sin(p.y * 1.1 + t) + sin(p.z * .7 - t * .8 + 1.3), sin(p.z * .9 + t * .7) + sin(p.x * .8 - t * .5 + 2.1), sin(p.x * 1.05 - t * .6) + sin(p.y * .9 + t * .9 + .7)) * .5; }
${DUNE}
void main() {
  /* every grain has its place on the screen, so the sand is equally fine everywhere, and creeps along with the wind */
  float t = uT; vec2 n = vec2(fract(aR.x + t * (.0016 + .003 * aR.z)), aR.y) * 2.1 - 1.05; vec3 d = uF + uX * n.x * uTan.x + uY * n.y * uTan.y; vec3 p = uEye + d * (uEye.y / max(.05, -d.y)); vec2 q = p.xz;
  float h = dune(q); vec3 li = light(q, h); p.y = h;
  float gust = smoothstep(.2, 1.0, sin(q.x * .17 - t * .5 + sin(q.y * .15 + t * .16) * 1.8)), hop = pow(aR.z, 9.0) * gust; p += vec3(1.0, .75, .25) * hop * (.5 + .5 * sin(t * 1.6 + aR.x * 50.0)); p += wind(p * 1.3 + aR.w * 4.0, t) * (.012 + hop * .3);
  /* what breaks sends a ring through it */
  float hot = 0.0; for (int i = 0; i < 4; i++) { vec4 u = uP[i]; if (u.w <= 0.0) continue; vec2 e = (n - u.xy) * vec2(uTan.x / uTan.y, 1.0); float r = length(e), k = r - u.z * .8, l = max(0.0, 1.0 - u.z / 2.0), g = exp(-k * k * 90.0) * l * l; p += (vec3(0.0, .9, 0.0) + wind(p * 2.0, t * 2.0) * .5) * g * (.3 + aR.z); hot += g + exp(-r * r * 26.0) * l * l * .5; }
  vec4 c = uVP * vec4(p, 1.0); float rake = li.x, crest = li.y, dull = .28 + .62 * aR.z + 2.7 * step(.965, fract(aR.z * 37.0 + aR.x * 11.0)), sp = pow(.5 + .5 * sin(t * (.5 + aR.z) + aR.w * 600.0), 40.0);
  float lum = (.12 + .9 * rake + .3 * crest * rake + .12 * gust * rake) * dull + sp * (.1 + rake * .8) + hop * .35 + hot * .5;
  vec4 gw = glow(n.x + sin(q.y * .2) * .12); vec3 col = mix(vec3(.925, .94, .99), gw.rgb, clamp(gw.w * (.34 + .4 * crest) * smoothstep(.1, .8, fract(aR.w * 7.3) + rake * .4), 0.0, .85));
  float depth = c.w, big = step(.996, aR.w), px = (1.15 + .8 * aR.z * smoothstep(30.0, 8.0, depth)) * uDpr * (1.0 + big * 3.0); lum *= mix(1.0, .16, big);
  vCol = vec4(col, lum * uGain); vBig = big; gl_Position = c; gl_PointSize = px; }`;
const FS = `#version 300 es
precision mediump float; in vec4 vCol; in float vBig; out vec4 o; void main() { vec2 d = gl_PointCoord - .5; float l = dot(d, d) * 4.0; if (l > 1.0) discard; o = vec4(vCol.rgb * vCol.a * mix(1.0 - l * l * .6, (1.0 - l) * (1.0 - l), vBig), 1.0); }`;
/* below the grains one can tell apart lie all the others: a soft sheen in the shape of the dunes */
const VQ = `#version 300 es
out vec2 v; void main() { v = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2.0 - 1.0; gl_Position = vec4(v, 0.0, 1.0); }`;
const FQ = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform vec3 uEye, uF, uX, uY; uniform vec2 uTan; uniform float uT;
${DUNE}
void main() { vec3 d = uF + uX * v.x * uTan.x + uY * v.y * uTan.y; vec2 q = (uEye + d * ((uEye.y - .4) / max(.05, -d.y))).xz; float h = dune(q); vec3 li = light(q, h); vec4 g = glow(v.x + sin(q.y * .2) * .12);
  float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453); vec3 c = mix(vec3(.62, .68, .92), g.rgb, min(.6, g.w * (.3 + .35 * li.y))) * (.028 + .2 * li.x + .05 * li.y * li.x) * (.72 + .56 * n); o = vec4(vec3(.008, .016, .043) + c, 1.0); }`;
window.KSand = { make() {
  const M = 28, W = innerWidth + M * 2, H = innerHeight + M * 2, dpr = Math.min(innerWidth < 760 ? 2 : 1.5, devicePixelRatio || 1), cv = document.createElement('canvas'); cv.width = W * dpr; cv.height = H * dpr;
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) return null;
  const make = (v, f) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(p)); return null; } const u = {}; for (const k of ['uVP', 'uEye', 'uF', 'uX', 'uY', 'uTan', 'uT', 'uDpr', 'uGain', 'uP']) u[k] = gl.getUniformLocation(p, k); return { p, u }; };
  const S = make(VS, FS), Q = make(VQ, FQ); if (!S || !Q) return null; const u = S.u;
  /* as many grains as the window needs to look the same on every screen */
  const N = Math.round(Math.min(520000, Math.max(110000, W * H * .36))), r = new Uint16Array(N * 4); for (let i = 0; i < r.length; i++) r[i] = Math.random() * 65536; let n = N, lost = false;
  gl.bindVertexArray(gl.createVertexArray()); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, r, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.UNSIGNED_SHORT, true, 0, 0);
  /* the eye stands over the dunes and looks down at them, far enough that the sand fills the window from edge to edge */
  const eye = [0, 15, 0], pitch = .82, ty = Math.tan(.46), tx = ty * W / H, cs = Math.cos(pitch), sn = Math.sin(pitch), F = [0, -sn, -cs], X = [1, 0, 0], Y = [0, cs, -sn], ne = 1, fa = 200, A = (fa + ne) / (ne - fa), B = 2 * fa * ne / (ne - fa), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], ex = -dot(X, eye), ey = -dot(Y, eye), ez = dot(F, eye);
  const VP = new Float32Array([X[0] / tx, Y[0] / ty, -F[0] * A, F[0], X[1] / tx, Y[1] / ty, -F[1] * A, F[1], X[2] / tx, Y[2] / ty, -F[2] * A, F[2], ex / tx, ey / ty, ez * A + B, -ez]), P = new Float32Array(16);
  for (const { p, u } of [Q, S]) { gl.useProgram(p); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform3fv(u.uEye, eye); gl.uniform3fv(u.uF, F); gl.uniform3fv(u.uX, X); gl.uniform3fv(u.uY, Y); gl.uniform2f(u.uTan, tx, ty); gl.uniform1f(u.uDpr, dpr); }
  gl.viewport(0, 0, cv.width, cv.height); gl.blendFunc(gl.ONE, gl.ONE); cv.addEventListener('webglcontextlost', () => { lost = true; });
  return { cv, M, W, H, draw(t, rip) { if (lost) return false; gl.disable(gl.BLEND); gl.useProgram(Q.p); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.BLEND); gl.useProgram(S.p); P.fill(0); rip.slice(-4).forEach((q, i) => P.set([(q.x + M) / W * 2 - 1, 1 - (q.y + M) / H * 2, q.t, q.t < 2 ? 1 : 0], i * 4)); gl.uniform4fv(u.uP, P); gl.uniform1f(u.uT, t); gl.uniform1f(u.uGain, .9 * Math.pow(N / n, .6)); gl.drawArrays(gl.POINTS, 0, n); return true; },
    slow() { if (n > N * .35) n = Math.round(n * .7); }, end() { const e = gl.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); cv.width = cv.height = 1; } }; } };
})();
