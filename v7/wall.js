/* The archive as a wall: every project hangs on the inside of a large sphere that goes on for ever. Drag it (or use the wheel or the arrow keys) and
   look around: far from the middle a project is only a pattern of dots; as it comes to the middle it turns into its picture. Let go and the wall
   settles on the nearest one, whose name stands underneath. archive7.js decides what hangs on it: KWall.show(items), KWall.hide(). */
(() => {
'use strict';
const D = document, root = D.documentElement, CALM = matchMedia('(prefers-reduced-motion: reduce)').matches, AR = root.lang === 'ar' || !!D.querySelector('meta[name=page-lang]');
const T = { wall: ['Wall of projects. Drag, or use the arrow keys to look around; Enter opens the project in the middle.', 'جدار المشاريع. اسحب أو استخدم مفاتيح الأسهم للتجوّل، وEnter لفتح المشروع في الوسط.'][AR ? 1 : 0],
  hint: ['Drag to look around', 'اسحب لتتجوّل'][AR ? 1 : 0], none: ['No write-up yet', 'لا توجد دراسة بعد'][AR ? 1 : 0] };
const el = (t, c) => { const e = D.createElement(t); e.className = c; return e; }, mod = (a, n) => ((a % n) + n) % n, cl = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (x) => x * x * (3 - 2 * x);
const wall = el('div', 'wall'), space = el('div', 'wall-in'), cap = el('a', 'wall-cap'), hint = el('p', 'wall-hint');
wall.hidden = cap.hidden = true; wall.tabIndex = 0; wall.setAttribute('role', 'group'); wall.setAttribute('aria-label', T.wall); cap.setAttribute('aria-live', 'polite'); hint.textContent = T.hint; hint.setAttribute('aria-hidden', 'true'); wall.append(space, hint);
D.body.append(wall, cap);

let on = false, items = [], perm = [], step = 1, n = 0, W = 0, H = 0, CW = 400, CH = 300, GX = 0, GY = 0, R = 1500, raf = 0, last = 0, hov = null, mid = -1, idle = 0, art = new Map(), queue = [];
const P = { x: 0, y: 0 }, V = { x: 0, y: 0 }, G = { x: 0, y: 0 }, cells = new Map(), spare = [];
const offY = (c) => (mod(c, 2) ? GY / 2 : 0);

/* which project hangs where: rows are shifted by a step, chosen so that the same project never hangs near itself; the first projects of the list hang round the middle */
function arrange() { n = items.length; let best = -1; step = 0;
  for (let s = 0; s < Math.max(1, n); s++) { let m = 99; for (let r = 0; r <= 6; r++) for (let c = -12; c <= 12; c++) if ((c || r) && mod(c + s * r, n) === 0) m = Math.min(m, Math.hypot(c, r * .9)); if (m > best) { best = m; step = s; } }
  const near = new Array(n).fill(99); for (let r = -5; r <= 5; r++) for (let c = -8; c <= 8; c++) { const k = mod(c + step * r, n), d = Math.hypot(c, r + (mod(c, 2) ? .5 : 0) + .01 * c); if (d < near[k]) near[k] = d; }
  perm = []; near.map((d, k) => [d, k]).sort((a, b) => a[0] - b[0]).forEach(([, k], i) => { perm[k] = i; }); }
const at = (c, r) => perm[mod(c + step * r, n)];

function size() { W = wall.clientWidth || innerWidth; H = wall.clientHeight || innerHeight; CW = Math.round(W < 700 ? Math.min(W * .66, 270) : cl(W * .27, 300, 560)); CH = Math.round(CW * .72); GX = CW * 1.07; GY = CH * 1.1; R = Math.max(W * 1.02, 760); wall.style.setProperty('--cw', CW + 'px'); wall.style.setProperty('--ch', CH + 'px'); }

/* the two faces of a project: its picture, and the same picture as dots in the site's own grain */
const light = () => root.dataset.theme === 'light';
function face(p) { let a = art.get(p.slug); if (a) return a; a = { src: '', dots: null }; art.set(p.slug, a);
  if (p.img) a.src = /\.webp$/.test(p.img) ? p.img.replace(/\.webp$/, '-800.webp') : p.img;
  else if (typeof SCENES !== 'undefined' && SCENES[p.scene]) { try { const c = D.createElement('canvas'); c.width = 800; c.height = 576; SCENES[p.scene](c.getContext('2d'), 800, 576, 2.4, p.seed || 1); a.src = c.toDataURL('image/webp', .85); } catch (e) { /* the name stands in for it */ } }
  if (a.src) { const im = new Image(); im.onload = () => { a.im = im; queue.push(a); kick(); }; im.onerror = () => { if (p.img && a.src !== p.img) im.src = a.src = p.img; }; im.src = a.src; } return a; }
function dots(a) { const N = 56, M = Math.round(N * .72), c = D.createElement('canvas'), s = D.createElement('canvas'), im = a.im, w = im.naturalWidth || 800, h = im.naturalHeight || 576, k = Math.max(N / w, M / h); s.width = N; s.height = M;
  const x = s.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(im, (N - w * k) / 2, (M - h * k) / 2, w * k, h * k); const d = x.getImageData(0, 0, N, M).data, q = 11, g = c.getContext('2d'), li = light(); c.width = N * q; c.height = M * q;
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const o = (j * N + i) * 4, l = (d[o] * .3 + d[o + 1] * .59 + d[o + 2] * .11) / 255, v = li ? 1 - l * .92 : .1 + l * .9, r = q * .5 * Math.sqrt(v) * .92; if (r < .8) continue; const m = (t) => Math.round(t * .62 + l * 255 * .2 + (li ? 0 : 34));
      g.fillStyle = `rgb(${m(d[o])},${m(d[o + 1])},${m(d[o + 2])})`; g.beginPath(); g.arc((i + .5) * q, (j + .5) * q, r, 0, 6.3); g.fill(); }
  a.dots = c; cells.forEach((e) => { if (e.a === a) paint(e); }); }
const paint = (e) => { const c = e.a.dots, g = e.cv.getContext('2d'); if (!c) { g.clearRect(0, 0, e.cv.width, e.cv.height); return; } e.cv.width = c.width; e.cv.height = c.height; g.drawImage(c, 0, 0); };

function hang(key, c, r) { const i = at(c, r), p = items[i]; let e = spare.pop();
  if (!e) { e = { el: el('a', 'wc'), cv: D.createElement('canvas'), im: new Image(), t: el('b', '') }; e.im.alt = ''; e.im.draggable = false; e.im.decoding = 'async'; e.el.draggable = false; e.el.tabIndex = -1; e.el.setAttribute('aria-hidden', 'true'); e.cv.width = e.cv.height = 1; e.el.append(e.t, e.cv, e.im); e.el.addEventListener('dragstart', (v) => v.preventDefault()); }
  e.i = i; e.p = p; e.c = c; e.r = r; e.k = -1; e.h = 0; e.el.dataset.s = p.slug; if (p.href) e.el.href = p.href; else e.el.removeAttribute('href'); e.a = face(p); e.t.textContent = e.a.src ? '' : p.title; if (e.a.src) e.im.src = e.a.src; else e.im.removeAttribute('src'); paint(e); space.append(e.el); cells.set(key, e); return e; }
const drop = (key, e) => { e.el.remove(); e.el.style.viewTransitionName = ''; if (hov === e) hov = null; cells.delete(key); spare.push(e); };

function lay(dt) { const X = Math.ceil(W / 2 / GX) + 1, Y = Math.ceil(H / 2 / GY) + 1, c0 = Math.round(P.x / GX), r0 = Math.round(P.y / GY), seen = new Set(); let near = 9, m = null, busy = false;
  for (let c = c0 - X; c <= c0 + X; c++) for (let r = r0 - Y - 1; r <= r0 + Y; r++) { const dx = c * GX - P.x, dy = r * GY + offY(c) - P.y; if (Math.abs(dx) > W / 2 + CW * .75 || Math.abs(dy) > H / 2 + CH) continue; const key = c + ',' + r; seen.add(key);
    const e = cells.get(key) || hang(key, c, r), ax = dx / R, ay = dy / R, d = Math.hypot(dx / GX, dy / GY); if (d < near) { near = d; m = e; }
    e.el.style.transform = `translate3d(${(R * Math.sin(ax) * Math.cos(ay)).toFixed(1)}px,${(R * Math.sin(ay)).toFixed(1)}px,${(R * (1 - Math.cos(ax) * Math.cos(ay))).toFixed(1)}px) rotateY(${(-ax).toFixed(4)}rad) rotateX(${ay.toFixed(4)}rad)`;
    const goal = hov === e ? 1 : 0; e.h += (goal - e.h) * (CALM ? 1 : 1 - Math.pow(.002, dt)); if (Math.abs(goal - e.h) > .004) busy = true;
    const k = Math.round(Math.max(1 - sm(cl((d - .5) / 1.25, 0, 1)), sm(e.h)) * 100) / 100, far = Math.round((1 - .5 * sm(cl((d - 1) / 2.6, 0, 1))) * 100) / 100; if (k !== e.k) { e.k = k; e.im.style.opacity = k; e.cv.style.opacity = 1 - k * k; } if (far !== e.far) { e.far = far; e.el.style.opacity = far; } }
  cells.forEach((e, key) => { if (!seen.has(key)) drop(key, e); });
  if (m && (m.i !== mid || !cap.firstChild)) { mid = m.i; const p = m.p; cap.innerHTML = '<b></b><span></span>'; cap.firstChild.textContent = p.title; cap.lastChild.textContent = p.href ? p.meta : [p.meta, T.none].filter(Boolean).join(' · '); if (p.href) cap.href = p.href; else cap.removeAttribute('href'); if (last && window.KS) KS.play('tap'); }
  return busy; }

/* the wall is a weight on a soft spring: it follows the hand, keeps its swing when let go and comes to rest on a project */
const nearest = (x, y) => { let b = 1e9, o = [0, 0]; const c0 = Math.round(x / GX); for (let c = c0 - 1; c <= c0 + 1; c++) { const r = Math.round((y - offY(c)) / GY), X = c * GX, Y = r * GY + offY(c), d = Math.hypot(X - x, Y - y); if (d < b) { b = d; o = [X, Y]; } } return o; };
const settle = (x, y) => { [G.x, G.y] = nearest(x, y); kick(); };
function frame(t) { raf = 0; if (!on) return; const dt = Math.min(.05, (t - (last || t - 16)) / 1000); last = t; let busy = false;
  if (!drag || !drag.moved) { if (CALM) { P.x = G.x; P.y = G.y; } else for (const k of ['x', 'y']) { const w = 6.2, d = P[k] - G[k], a = (V[k] + w * d) * dt, e = Math.exp(-w * dt); P[k] = G[k] + (d + a) * e; V[k] = (V[k] - w * a) * e; if (Math.abs(d) > .05 || Math.abs(V[k]) > .5) busy = true; } } else busy = true;
  if (queue.length) { dots(queue.shift()); busy = true; }
  if (lay(dt)) busy = true; if (busy) kick(); else last = 0; }
const kick = () => { if (on && !raf && !D.hidden) raf = requestAnimationFrame(frame); };

let drag = null, kill = 0;
wall.addEventListener('pointerdown', (e) => { if (e.button) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, px: P.x, py: P.y, t: performance.now(), moved: false }; });
addEventListener('pointermove', (e) => { if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.moved) { if (Math.hypot(dx, dy) < 6) return; drag.moved = true; drag.px = P.x + dx; drag.py = P.y + dy; hov = null; wall.classList.add('grab', 'used'); try { wall.setPointerCapture(e.pointerId); } catch (er) {} }
  const now = performance.now(), h = Math.max(1, now - drag.t) / 1000, x = drag.px - dx, y = drag.py - dy, m = Math.min(1, h * 18); V.x += ((x - P.x) / h - V.x) * m; V.y += ((y - P.y) / h - V.y) * m; P.x = x; P.y = y; drag.t = now; kick(); });
const up = (e) => { if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; if (!d.moved) return; wall.classList.remove('grab'); kill = performance.now(); if (performance.now() - d.t > 90) V.x = V.y = 0; settle(P.x + V.x * .22, P.y + V.y * .22); };
addEventListener('pointerup', up); addEventListener('pointercancel', up);
wall.addEventListener('click', (e) => { if (performance.now() - kill < 80) { e.preventDefault(); e.stopPropagation(); } }, true);
wall.addEventListener('pointerover', (e) => { if (e.pointerType !== 'mouse' || (drag && drag.moved)) return; const a = e.target.closest('.wc'); hov = null; if (a) cells.forEach((q) => { if (q.el === a) hov = q; }); kick(); });
wall.addEventListener('pointerleave', () => { hov = null; kick(); });
wall.addEventListener('wheel', (e) => { if (e.ctrlKey) return; e.preventDefault(); wall.classList.add('used'); const u = e.deltaMode ? 16 : 1; G.x += (e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX) * u; G.y += (e.shiftKey && !e.deltaX ? 0 : e.deltaY) * u; kick(); clearTimeout(idle); idle = setTimeout(() => settle(G.x, G.y), 150); }, { passive: false });
addEventListener('keydown', (e) => { if (!on || e.metaKey || e.ctrlKey || e.altKey) return; const f = D.activeElement; if (f && f !== D.body && f !== wall && f !== cap) return; const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (k) { e.preventDefault(); wall.classList.add('used'); if (k[0]) settle(G.x + k[0] * GX, G.y); else settle(G.x, G.y + k[1] * GY); } else if (e.key === 'Enter' && f === wall && cap.href) { e.preventDefault(); cap.click(); } });
const redo = () => { if (!on) return; const c = Math.round(P.x / GX), r = Math.round((P.y - offY(c)) / GY); size(); P.x = G.x = c * GX; P.y = G.y = r * GY + offY(c); V.x = V.y = 0; lay(1); kick(); };
addEventListener('resize', redo); D.addEventListener('visibilitychange', kick);
new MutationObserver(() => { art.forEach((a) => { if (a.im && a.dots) queue.push(a); }); kick(); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

window.KWall = {
  show(list) { items = list; cells.forEach((e, k) => drop(k, e)); on = true; wall.hidden = cap.hidden = false; root.classList.add('walled'); size(); arrange(); P.x = P.y = V.x = V.y = G.x = G.y = 0; mid = -1; last = 0; lay(1); kick(); },
  hide() { if (!on) return; on = false; cancelAnimationFrame(raf); raf = 0; drag = null; wall.hidden = cap.hidden = true; root.classList.remove('walled'); cells.forEach((e, k) => drop(k, e)); },
  /* the hanging of a project nearest to the middle; if none is well in view, the wall is turned to it */
  to(slug) { const best = () => [...cells.values()].filter((e) => e.p.slug === slug).map((e) => [Math.hypot(e.c * GX - P.x, e.r * GY + offY(e.c) - P.y), e]).sort((a, b) => a[0] - b[0])[0]; let b = best();
    if (!b || b[0] > Math.min(W, H) * .5) { const i = items.findIndex((p) => p.slug === slug); if (i < 0) return null; let o = null, d0 = 1e9; for (let c = -14; c <= 14; c++) for (let r = -14; r <= 14; r++) { if (at(c, r) !== i) continue; const x = c * GX, y = r * GY + offY(c), d = Math.hypot(x - P.x, y - P.y); if (d < d0) { d0 = d; o = [x, y]; } } if (!o) return null; P.x = G.x = o[0]; P.y = G.y = o[1]; V.x = V.y = 0; lay(1); kick(); b = best(); } return b && b[1].el; },
  pics: () => [...cells.values()].sort((a, b) => b.k - a.k || Math.hypot(a.c, a.r) - Math.hypot(b.c, b.r)).map((e) => [e.p.slug, e.el]) };
})();
