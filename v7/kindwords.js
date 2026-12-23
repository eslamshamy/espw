/* Kind words: the testimonials, just before the contact section. Each voice leaves its own figure in the sand: a plate of fine grains
   that shakes while the words arrive and settles into a pattern worked out from those very words (the figures Ernst Chladni, born in
   Wittenberg just up the river from Dessau, drew with sand on a sounding plate). The same figure, small, stands for the person in the row
   below, in place of a portrait. A pointer stirs the sand and it finds its way back; a tap on it brings the next voice.
   The heading is one of the site's dotted headings (dotfly.js draws it with the name's dots on the way to the contact heading).
   Strings: I18N.en/ar.voices in i18n.js, each [quote, name, role]. While every quote is still a placeholder the section stays out
   of the live site (it shows on localhost, or with ?voices in the address, so it can be seen and styled before the real quotes are in). */
(() => {
const D = document, root = D.documentElement, AR = root.lang === 'ar', CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const L = (typeof I18N !== 'undefined' && I18N[AR ? 'ar' : 'en']) || {}, voices = L.voices || [], contact = D.getElementById('contact');
if (!contact || !voices.length) return;
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const placeholder = voices.every((v) => /placeholder|مؤقت/i.test(v.join(' ')));
const preview = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || /[?&]voices\b/.test(location.search);
if (placeholder && !preview) return;

const sec = D.createElement('section'); sec.className = 'voices'; sec.id = 'voices'; sec.setAttribute('aria-labelledby', 'h-voices');
const split = (t, c) => String(t).trim().split(/\s+/).map((w, i) => `<span class="${c}" style="--i:${i}">${esc(w)}</span>`).join(' ');
const q1 = AR ? '«' : '\u201C', q2 = AR ? '»' : '\u201D', many = voices.length > 1;
sec.innerHTML = `<div class="vo-grid">
  <h2 class="c-head vo-h" id="h-voices">${split(String(L.vH || 'Kind words').replace(/<[^>]+>/g, ''), 'w')}</h2>
  <div class="vo-plate"${many ? ' data-tap' : ''}><canvas aria-hidden="true"></canvas></div>
  <div class="vo-say"><div class="vo-qs">${voices.map(([q, n, r], i) => `<figure class="vo-q" id="vo-q${i}"${many ? ` role="tabpanel" aria-labelledby="vo-t${i}"` : ''}><blockquote><p>${split(q1 + String(q).trim() + q2, 'vw')}</p></blockquote><figcaption><b>${esc(n)}</b><span>${esc(r)}</span></figcaption></figure>`).join('')}</div>
    ${many ? `<div class="vo-seals" role="tablist" aria-label="${esc(L.vPick || 'Choose a voice')}">${voices.map(([, n, r], i) => `<button type="button" role="tab" id="vo-t${i}" aria-controls="vo-q${i}" aria-label="${esc(n)}, ${esc(r)}"><canvas aria-hidden="true"></canvas></button>`).join('')}</div>` : ''}
    <p class="vo-note">${esc(L.vSand || '')}</p></div>
</div>`;
contact.before(sec);
const plate = sec.querySelector('.vo-plate'), cv = plate.firstElementChild, g = cv.getContext('2d'), figs = [...sec.querySelectorAll('.vo-q')], seals = [...sec.querySelectorAll('.vo-seals button')];

/* ---------- a figure from words: they choose which two waves cross on the plate, and how strongly a third one bends them ---------- */
const PAIRS = [[1, 2], [2, 3], [1, 3], [3, 4], [1, 4], [2, 5], [3, 5], [4, 5], [2, 4], [1, 5]], S = 280, used = new Set();
const hash = (t) => { let h = 2166136261; for (const c of t) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ (h >>> 13)) >>> 0; };
const FD = voices.map(([q]) => { const h = hash(q); let a = h % PAIRS.length; while (used.has(a) && used.size < PAIRS.length) a = (a + 1) % PAIRS.length; used.add(a); return { a: PAIRS[a], s: h >>> 8 & 1 ? 1 : -1, b: PAIRS[(a + 3 + (h >>> 10) % 5) % PAIRS.length], k: .18 + (h >>> 14 & 15) / 15 * .34 }; });
/* for every place on the plate: how much it moves there, and the way to the nearest still line */
const field = (d) => { if (d.f) return d; const F = d.f = new Float32Array(S * S), X = d.x = new Float32Array(S * S), Y = d.y = new Float32Array(S * S), T = {}; const tb = (n) => T[n] || (T[n] = [Float32Array.from({ length: S }, (_, i) => Math.cos(n * Math.PI * ((i + .5) / S * 2 - 1))), Float32Array.from({ length: S }, (_, i) => -n * Math.PI * Math.sin(n * Math.PI * ((i + .5) / S * 2 - 1)))]);
  const W = [[...d.a, 1], [...d.b, d.k]].map(([n, m, k]) => [tb(n), tb(m), k]);
  for (let j = 0, p = 0; j < S; j++) for (let i = 0; i < S; i++, p++) { let f = 0, x = 0, y = 0; for (const [N, M, k] of W) { f += k * (N[0][i] * M[0][j] + d.s * M[0][i] * N[0][j]); x += k * (N[1][i] * M[0][j] + d.s * M[1][i] * N[0][j]); y += k * (N[0][i] * M[1][j] + d.s * M[0][i] * N[1][j]); }
    const q = x * x + y * y + 1.2; let u = -f * x / q, v = -f * y / q; const l = Math.hypot(u, v); if (l > .09) { u *= .09 / l; v *= .09 / l; } F[p] = Math.min(1.4, Math.abs(f)); X[p] = u; Y[p] = v; } return d; };
const at = (x, y) => { const i = (x + 1) / 2 * S | 0, j = (y + 1) / 2 * S | 0; return (j < 0 ? 0 : j >= S ? S - 1 : j) * S + (i < 0 ? 0 : i >= S ? S - 1 : i); };

/* ---------- the grains ---------- */
const N = Math.min(innerWidth, screen.width || 9999) < 760 ? 17000 : 40000, PX = new Float32Array(N), PY = PX.slice(), VX = PX.slice(), VY = PX.slice(), OX = PX.slice(), OY = PX.slice(), RN = new Float32Array(N), R = 4096, RND = Float32Array.from({ length: R }, () => (Math.random() + Math.random() + Math.random()) / 1.5 - 1);
for (let i = 0; i < N; i++) { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * .97, w = Math.random() < .1 ? .05 : .0115; PX[i] = Math.cos(a) * r; PY[i] = Math.sin(a) * r; RN[i] = Math.random(); OX[i] = RND[i % R] * w; OY[i] = RND[(i * 7 + 13) % R] * w; }
let W = 0, dpr = 1, img = null, buf = null, now = -1, cur = null, raf = 0, last = 0, say = 0, said = 0, still = 0, started = false, seen = true, ink = [0, 0]; const M = { x: 9, y: 9, vx: 0, vy: 0, on: 0 };
const pack = (v, f) => { const p = D.createElement('i'); p.style.cssText = `display:none;color:${v}`; sec.append(p); const m = getComputedStyle(p).color.match(/[\d.]+/g); p.remove(); return m ? m.slice(0, 3).map(Number) : f; };
const tint = () => { ink = ['var(--fg)', 'var(--acc)'].map((v) => { const [r, h, b] = pack(v, [200, 200, 200]); return (b << 16 | h << 8 | r) >>> 0; }); };
const size = () => { const w = plate.clientWidth; if (!w) return; dpr = Math.min(2, devicePixelRatio || 1); const q = Math.min(1160, Math.round(w * dpr)); if (q === W) return; W = q; cv.width = cv.height = q; img = g.createImageData(q, q); buf = new Uint32Array(img.data.buffer); };
const draw = () => { if (!W) return; buf.fill(0); const h = W / 2, fat = W / plate.clientWidth > 1.4; for (let i = 0; i < N; i++) { const x = PX[i] + OX[i], y = PY[i] + OY[i]; if (x * x + y * y > .985) continue; const X = (x * h + h) | 0, Y = (y * h + h) | 0, r = RN[i], c = (ink[r > .8 ? 1 : 0] | ((110 + 145 * ((r * 7) % 1)) << 24)) >>> 0, p = Y * W + X; buf[p] = c; if (fat && r * 13 % 1 > .45) { buf[p + 1] = c; buf[p + W] = c; buf[p + W + 1] = c; } } g.putImageData(img, 0, 0); };
let rk = 0;
const step = (dt) => { const sh = say > 0 ? say : 0, home = 1 - Math.exp(-dt * (sh > .25 ? 1.6 : 5.2)), amp = sh * .55 * Math.sqrt(dt), drag = Math.exp(-dt * 5.5), { x: X, y: Y, f: F } = cur, stir = M.on > .02; rk = Math.random() * R | 0;
  for (let i = 0; i < N; i++) { let x = PX[i], y = PY[i]; const p = at(x, y); let u = X[p] * home * 1.6, v = Y[p] * home * 1.6; if (amp) { const k = amp * (.12 + F[p] * .5); u += RND[(i * 3 + rk) % R] * k; v += RND[(i * 5 + rk * 3 + 7) % R] * k; }
    if (stir) { const dx = x - M.x, dy = y - M.y, d = dx * dx + dy * dy; if (d < .05) { const k = (1 - d / .05) * M.on; VX[i] += (M.vx * .5 + dx * 2.2) * k * dt * 9; VY[i] += (M.vy * .5 + dy * 2.2) * k * dt * 9; } }
    if (VX[i] || VY[i]) { u += VX[i] * dt; v += VY[i] * dt; VX[i] *= drag; VY[i] *= drag; if (Math.abs(VX[i]) + Math.abs(VY[i]) < .002) VX[i] = VY[i] = 0; }
    x += u; y += v; const r = x * x + y * y; if (r > .94) { const k = .969 / Math.sqrt(r); x *= k; y *= k; } PX[i] = x; PY[i] = y; } };
/* the plate sounds while the words come, a small beat for each; then it is quiet, the sand lies still and nothing is drawn any more */
const tick = (t) => { raf = 0; if (!seen) { last = 0; return; } const dt = Math.min(.04, (t - (last || t - 16)) / 1000); last = t; if (said > 0) { said -= dt; say = said > 0 ? Math.min(1, said * 2.4) * (.62 + .38 * Math.sin(t * .0285)) : 0; }
  step(dt); draw(); M.on *= Math.exp(-dt * 4); M.vx *= Math.exp(-dt * 6); M.vy *= Math.exp(-dt * 6); still = said > 0 || M.on > .02 ? 0 : still + dt; if (still < 2.6) raf = requestAnimationFrame(tick); else last = 0; };
const wake = () => { still = 0; if (!raf && started && seen && !CALM) { last = 0; raf = requestAnimationFrame(tick); } };

const show = (i, by) => { if (i === now) return; now = i; cur = field(FD[i]); figs.forEach((f, k) => { f.classList.toggle('on', k === i); f.toggleAttribute('inert', k !== i); }); seals.forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; });
  if (by && window.KS) KS.play('note', i * 2 + 1); if (!started) return; if (CALM) { for (let k = 0; k < 90; k++) step(.05); draw(); return; } said = .55 + figs[i].querySelectorAll('.vw').length * .045; wake(); };

/* ---------- the small figures, one for each person ---------- */
const seal = (b, i) => { const c = b.firstElementChild, w = 96, x = c.getContext('2d'), d = field(FD[i]), im = (c.width = c.height = w, x.createImageData(w, w)), u = new Uint32Array(im.data.buffer); let s = 7 + i * 91; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 2600; k++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * .95; let px = Math.cos(a) * r, py = Math.sin(a) * r; for (let n = 0; n < 9; n++) { const p = at(px, py); px += d.x[p] * .9; py += d.y[p] * .9; } if (px * px + py * py > .94) continue; const p = ((py * w / 2 + w / 2) | 0) * w + ((px * w / 2 + w / 2) | 0); u[p] = (ink[0] | (Math.min(255, (u[p] >>> 24) + 120) << 24)) >>> 0; } x.putImageData(im, 0, 0); };

const paint = () => { tint(); seals.forEach(seal); if (started) draw(); };
size(); paint(); show(0);
new MutationObserver(() => setTimeout(() => { paint(); }, 60)).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-style', 'style', 'class'] });
new ResizeObserver(() => { size(); if (started) { draw(); } }).observe(plate);
new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; D.body.classList.toggle('atv', seen && e[e.length - 1].intersectionRatio > .3); if (seen && still < 2.6) wake(); }, { threshold: [0, .3, .35] }).observe(plate);

seals.forEach((b, i) => { b.addEventListener('click', () => show(i, true)); b.addEventListener('keydown', (e) => { const n = seals.length, d = { ArrowRight: AR ? -1 : 1, ArrowLeft: AR ? 1 : -1, ArrowDown: 1, ArrowUp: -1 }[e.key], k = e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : d ? (i + d + n) % n : -1; if (k < 0) return; e.preventDefault(); e.stopPropagation(); seals[k].focus(); show(k, true); }); });
let dn = null; const where = (e) => { const r = plate.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1]; };
plate.addEventListener('pointerdown', (e) => { dn = [e.clientX, e.clientY]; });
plate.addEventListener('pointermove', (e) => { const [x, y] = where(e); if (M.x < 5) { M.vx += ((x - M.x) * 14 - M.vx) * .4; M.vy += ((y - M.y) * 14 - M.vy) * .4; } M.x = x; M.y = y; M.on = Math.min(1, M.on + .3); wake(); });
plate.addEventListener('pointerleave', () => { M.x = M.y = 9; M.on = 0; });
if (many) plate.addEventListener('click', (e) => { if (dn && Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 8) return; const [x, y] = where(e); if (x * x + y * y > 1) return; show((now + 1) % voices.length, true); });

/* the heading rises when it comes into view; the sand starts to move, and the first voice with it, when the plate does */
KM.see(sec.querySelector('.vo-h'), (n) => sec.querySelector('.vo-h').classList.add('in'), .12);
KM.see(plate, () => { if (started) return; started = true; size(); sec.classList.add('live'); const i = now; now = -1; show(i); }, .3);
})();
