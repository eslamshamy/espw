/* The universe picker. Under the greeting it is a small solar system in dots: the same three planets as in the void (a city, a globe of shapes, a cloud
   of points) circle a little sun. Pick one, or spin the system with a drag, and that planet swings to the front, grows and sends a wave of its colour
   through my name; the sun, or the same planet again, goes back to all three. In the settings, on every page, it is a plain row of buttons.
   What the choice changes lives with each page: it hears "kuni" (cc-boot.js) and follows. */
(() => {
'use strict';
const D = document, root = D.documentElement, KU = window.KU, AR = root.lang === 'ar' || !!D.querySelector('meta[name=page-lang]'), L = AR ? 1 : 0; if (!KU) return;
const W = { h: ['View as', 'شاهد الموقع كـ'], all: ['All', 'الكل'], architecture: ['Architect', 'معماري'], design: ['Designer', 'مصمم'], research: ['Researcher', 'باحث'] };
/* the line under the system: "View as all three", "View as Architect" (Arabic: seen through the eye of...) */
const SAY = { h: ['View as', 'شاهد بعين'], all: ['all three', 'الثلاثة معًا'], architecture: ['Architect', 'المعماري'], design: ['Designer', 'المصمم'], research: ['Researcher', 'الباحث'] };
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches, TAU = Math.PI * 2, UP = Math.PI / 2, WHO = KU.all.slice(1);
const pref = D.getElementById('pref'), tx = D.querySelector('.hero-tx');
const paint = () => D.querySelectorAll('[data-uv]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.uv === KU.get())));
if (pref) { const p = D.createElement('p'), g = D.createElement('div'); p.className = 'pl'; p.textContent = W.h[L]; g.className = 'pseg uv-p'; g.setAttribute('role', 'group'); g.setAttribute('aria-label', W.h[L]);
  g.innerHTML = KU.all.map((w) => `<button type="button" data-uv="${w}"><span>${W[w][L]}</span></button>`).join(''); pref.querySelector('h2').after(p, g);
  g.addEventListener('click', (e) => { const b = e.target.closest('[data-uv]'); if (b) KU.set(b.dataset.uv); }); }
D.addEventListener('kuni', paint);
if (tx) system();
paint();

function system() {
  const box = D.createElement('div'); box.className = 'uv'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', W.h[L]);
  box.innerHTML = `<canvas aria-hidden="true"></canvas>${KU.all.map((w) => `<button type="button" data-uv="${w}"><span>${W[w][L]}</span></button>`).join('')}<p class="uv-l" aria-hidden="true">${SAY.h[L]} <b></b></p>`;
  tx.querySelector('p:not(.pmsg)').after(box);
  const cv = box.querySelector('canvas'), g = cv.getContext('2d'), btn = [...box.querySelectorAll('button')], line = box.querySelector('.uv-l'), word = line.querySelector('b'), R = Math.random;

  /* ---------- the bodies, as points in a ball of radius 1: [x, y, z, strength] ---------- */
  const city = () => { const o = [], T = [[0, 0, .3, 1.05], [-.34, .08, .22, .7], [.32, -.06, .24, .82], [-.12, .38, .2, .5], [.2, .36, .18, .42], [-.18, -.36, .22, .62], [.5, .3, .16, .34], [-.52, -.2, .16, .36]];
    for (const [x, z, w, h] of T) { const n = 12 + h * 16 | 0; for (let k = 0; k < n; k++) { const e = k % 4, sx = e & 1 ? .5 : -.5, sz = e & 2 ? .5 : -.5; o.push([x + sx * w, -.45 + (k + R()) / n * h, z + sz * w, 1]); }
      for (let k = 0; k < 10; k++) { const e = k % 4, u = R() - .5; o.push([x + (e < 2 ? u : e === 2 ? .5 : -.5) * w, -.45 + h, z + (e < 2 ? (e ? .5 : -.5) : u) * w, 1]); } }
    for (let k = 0; k < 44; k++) { const a = (k % 7 - 3) / 3 * .66, b = (R() - .5) * 1.4; o.push(k & 1 ? [a, -.46, b, .4] : [b, -.46, a, .4]); } return o; };
  const shapes = () => { const o = [], S = 13; for (let q = 0; q < S; q++) { const y = 1 - (q + .5) / S * 2, r = Math.sqrt(1 - y * y), th = 2.39996 * q, n = [Math.cos(th) * r, y, Math.sin(th) * r], l = Math.hypot(n[0], n[2]) || 1, U = [-n[2] / l, 0, n[0] / l], V = [n[1] * U[2], n[2] * U[0] - n[0] * U[2], -n[1] * U[0]], sd = [3, 4, 24][q % 3];
      for (let k = 0; k < 18; k++) { const f = k / 18 * sd, e = Math.floor(f), u = f - e, a0 = e / sd * TAU + .4, a1 = (e + 1) / sd * TAU + .4, a = .25 * (Math.cos(a0) * (1 - u) + Math.cos(a1) * u), b = .25 * (Math.sin(a0) * (1 - u) + Math.sin(a1) * u); o.push([0, 1, 2].map((i) => n[i] * .7 + U[i] * a + V[i] * b).concat(1)); } } return o; };
  const cloud = () => { const o = []; for (let k = 0; k < 9e3 && o.length < 270; k++) { const x = R() * 1.6 - .8, y = R() * 1.6 - .8, z = R() * 1.6 - .8, q = 4.6; if (x * x + y * y + z * z > .62) continue; if (Math.abs(Math.sin(x * q) * Math.cos(y * q) + Math.sin(y * q) * Math.cos(z * q) + Math.sin(z * q) * Math.cos(x * q)) < .1) o.push([x, y, z, .85]); } return o; };
  const glass = () => Array.from({ length: 96 }, (_, k) => [(k + R() * .8) / 96 * TAU, 1 - Math.abs(R() + R() - 1) * .1, .35 + R() * .6]);
  const B = [city(), shapes(), cloud()].map((p, i) => ({ p, rim: glass(), i, s: 0, h: 0, x: 0, y: 0, r: 0, d: 0, spin: R() * 6 }));
  const SUN = Array.from({ length: 120 }, (_, k) => { const y = R() * 2 - 1, a = R() * TAU, q = Math.sqrt(1 - y * y), m = Math.cbrt(R()); return [Math.cos(a) * q * m, y * m, Math.sin(a) * q * m, k % 9]; });
  const sun = { s: 0, h: 0, x: 0, y: 0 }, PATH = 108; let SP = [], still = false; const OFF = [0, 0, 0, 0], here = [1, 1, 1, 1];   /* the brick game: which bodies are knocked out, and how much of each is there */

  /* ---------- colours and size ---------- */
  let ink = [], fg = '#fff', Wd = 0, Hd = 0, k = 1, dpr = 1, cy = 46, rx = 138, ry = 24;
  const colour = () => { const li = root.dataset.theme === 'light'; ink = li ? ['#16845c', '#d93a1b', '#a86e00'] : ['#46d79a', '#ff6a45', '#f4b92a']; fg = li ? '#3a3a3a' : '#d6d8e0'; box.style.setProperty('--uc', KU.get() === 'all' ? 'var(--fg)' : ink[WHO.indexOf(KU.get())]); };
  const size = () => { k = (innerWidth < 760 ? .94 : 1) * (innerHeight < 700 ? .8 : 1); Wd = Math.round(388 * k); Hd = Math.round(112 * k); cy = 44 * k; rx = 142 * k; ry = 25 * k; if (innerWidth < 760 && innerHeight >= 740) { Hd = 168; cy = 70; rx = 138; ry = 46; }   /* a tall phone has the room: the path opens up, so the planets and their names keep clear of each other */ dpr = Math.min(2, devicePixelRatio || 1); cv.width = Wd * dpr; cv.height = Hd * dpr; cv.style.width = Wd + 'px'; cv.style.height = Hd + 'px'; box.style.width = Wd + 'px'; box.style.setProperty('--uh', Hd + 'px'); };

  /* ---------- the turning: one angle for the whole system. With a planet chosen it is a spring that brings it to the front; otherwise it drifts, and waits while you point at it ---------- */
  const DIR = AR ? -1 : 1, off = (i) => UP - DIR * i * TAU / 3, near = (to, from) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from));
  let th = 0, w = 0, goal = 0, sel = WHO.indexOf(KU.get()), drag = null, over = false, kill = 0, last = 0, raf = 0, shown = true, t0 = performance.now();
  th = goal = sel < 0 ? .5 : off(sel); if (CALM && sel < 0) th = off(1);
  const step = (dt) => { if (still) { w = 0; return; } if (drag && drag.on) return; if (CALM) { th = sel < 0 ? off(1) : off(sel); return; }
    if (sel < 0) { w += ((over ? 0 : -.2 * DIR) - w) * (1 - Math.exp(-dt * 3)); th += w * dt; } else { const o = 5.2, d = th - goal, a = (w + o * d) * dt, e = Math.exp(-o * dt); th = goal + (d + a) * e; w = (w - o * a) * e; } };

  const dot = (x, y, s) => g.fillRect(x - s / 2, y - s / 2, s, s);
  const draw = (t) => { raf = 0; const dt = Math.min(.05, (t - (last || t - 16)) / 1000); last = t; step(dt);
    const el = CALM ? 1 : 1 - Math.pow(.004, dt), T = CALM ? 0 : (t - t0) / 1000, any = sel >= 0, born = CALM ? 1 : Math.min(1, T / 1.6), bo = 1 - Math.pow(1 - born, 3);
    sun.s += ((any ? 1 : 0) - sun.s) * el; sun.x = Wd / 2; sun.y = cy - 27 * k * sun.s;
    for (const b of B) { const a = th + DIR * b.i * TAU / 3; b.d = Math.sin(a); b.s += ((b.i === sel ? 1 : 0) - b.s) * el; b.x = Wd / 2 + rx * Math.cos(a) * bo; b.y = cy + ry * b.d + 3 * k * b.s; b.dim = any ? 1 - b.s : 0; b.r = k * (18 + 3 * b.d + 12.5 * b.s * Math.max(0, b.d) - 1.5 * b.dim + 3 * b.h * (1 - b.s)) * (.4 + .6 * bo); b.spin += dt * (.35 + .25 * b.h + Math.abs(w) * .5); }
    for (let n = 0; n < 4; n++) here[n] += ((OFF[n] ? 0 : 1) - here[n]) * (OFF[n] ? 1 : 1 - Math.pow(.02, dt)); for (const b of B) b.r *= .2 + .8 * here[b.i];
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, Wd, Hd);
    /* the path: a dotted ellipse, brighter near the planets and coloured just behind them while they move */
    for (let q = 0; q < PATH; q++) { const a = q / PATH * TAU, d = Math.sin(a); let x = Wd / 2 + rx * Math.cos(a), y = cy + ry * d, al = (.27 + .13 * d) * (here[0] + here[1] + here[2]) / 3, c = fg;
      for (const b of B) { const da = Math.atan2(Math.sin(a - th - DIR * b.i * TAU / 3), Math.cos(a - th - DIR * b.i * TAU / 3)), tail = da * (w < 0 ? 1 : -1); if (tail > 0 && tail < .9 && Math.abs(w) > .1) { const f = (1 - tail / .9) * Math.min(1, Math.abs(w) * .7); if (f * .9 > al) { al = f * .9; c = ink[b.i]; } } }
      if (B.some((b) => Math.hypot(x - b.x, y - b.y) < b.r + 2 * k) || q / PATH > born) continue; g.globalAlpha = al; g.fillStyle = c; dot(x, y, 1.15); }
    const orb = (b) => { const li = root.dataset.theme === 'light', al = here[b.i] * (.78 + .22 * Math.max(0, b.d)) * (1 - .22 * b.dim + .22 * b.dim * b.h), c = Math.cos(b.spin), s = Math.sin(b.spin), tl = .24 - b.i * .2, ct = Math.cos(tl), st = Math.sin(tl), big = b.r > 22 * k, r = b.r; g.fillStyle = ink[b.i];
      for (let q = 0; q < b.rim.length; q += 1) { const u = b.rim[q], a = u[0] + b.spin * .12; g.globalAlpha = al * u[2] * (big ? .95 : .8); dot(b.x + Math.cos(a) * r * u[1], b.y + Math.sin(a) * r * u[1], big ? 1.2 : 1.05); }
      const st_ = big ? 1 : 2; for (let q = 0; q < b.p.length; q += st_) { const p = b.p[q], X = p[0] * c + p[2] * s, Z = p[2] * c - p[0] * s, x = X * ct - p[1] * st, y = X * st + p[1] * ct, f = .5 + .5 * Z; g.globalAlpha = Math.min(1, al * p[3] * (.28 + .72 * f) * (li ? 1 : .95)); dot(b.x + x * r * .92, b.y - (y + Z * .16) * r * .92, big ? 1.25 : 1.05); } };
    const star = () => { const r = k * (9.5 - 2.5 * sun.s + 2.5 * sun.h) * bo, a = T * .5, c = Math.cos(a), s = Math.sin(a); for (const p of SUN) { const x = p[0] * c + p[2] * s, z = p[2] * c - p[0] * s; g.globalAlpha = here[3] * (.35 + .4 * (z + 1) / 2) * (1 - .25 * sun.s + .25 * sun.h); g.fillStyle = p[3] < 3 ? ink[p[3]] : fg; dot(sun.x + x * r, sun.y + p[1] * r, 1.3); } };
    let lit = false; for (const b of [...B].sort((m, n) => m.d - n.d)) { if (!lit && b.d > 0) { star(); lit = true; } orb(b); } if (!lit) star();
    if (SP.length) SP = SP.filter((q) => { q.x += q.vx; q.y += q.vy; q.vx *= .955; q.vy *= .955; q.l -= dt * 1.1; if (q.l <= 0) return false; g.globalAlpha = q.l * q.l; g.fillStyle = q.c; dot(q.x, q.y, 1.3); return true; });
    g.globalAlpha = 1;
    /* the buttons ride on the bodies; a name steps aside when its planet passes behind the sun, and while the line below says it */
    btn.forEach((e, n) => { const b = n ? B[n - 1] : sun, r = n ? b.r : 8 * k, h = Math.max(n ? 40 : 30, r * 2 + 6), side = n ? Math.min(1, Math.max(0, (Math.abs(b.x - Wd / 2) - 26 * k) / (30 * k) + Math.max(0, b.d) * 2)) : sun.s; b.h += ((e.matches(':hover, :focus-visible') ? 1 : 0) - b.h) * el; e.style.width = e.style.height = h.toFixed(1) + 'px'; e.style.zIndex = n ? Math.round(10 + b.d * 5) : any ? 16 : 10; e.style.transform = `translate(${(b.x - h / 2).toFixed(1)}px, ${(b.y - h / 2).toFixed(1)}px)`; let clear = 1; if (n) for (const c of B) if (c !== b && Math.abs(c.y - b.y - r - 11) < c.r + 9) clear = Math.min(clear, Math.max(0, Math.min(1, (Math.abs(c.x - b.x) - c.r - 24) / 16)));   /* and while another planet passes over it */
      const sp = e.firstChild; sp.style.opacity = ((n ? clear * side * (1 - b.s) : side) * (any && n ? .75 + .25 * b.h : 1) * bo * here[n ? n - 1 : 3]).toFixed(2); if (n) sp.style.top = (h / 2 + r + 5).toFixed(1) + 'px'; });
    if (!CALM) go(); };
  let nap = 0; const go = () => { if (raf || !shown || D.hidden) return; if (++nap % 24 === 0 && +getComputedStyle(tx).opacity < .03) { setTimeout(go, 300); last = 0; return; } raf = requestAnimationFrame(draw); };

  const caption = (first) => { const to = SAY[KU.get()][L]; if (first || CALM) { word.textContent = to; return; }
    word.animate([{ opacity: 1, filter: 'blur(0)', transform: 'none' }, { opacity: 0, filter: 'blur(5px)', transform: 'translateY(-5px)' }], { duration: 160, easing: 'ease-in', fill: 'forwards' }).onfinish = (e) => { word.textContent = SAY[KU.get()][L]; e.target.cancel(); word.animate([{ opacity: 0, filter: 'blur(5px)', transform: 'translateY(6px)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' }); }; };
  D.addEventListener('kuni', () => { sel = WHO.indexOf(KU.get()); if (sel >= 0) goal = near(off(sel), th); colour(); caption();
    if (!CALM) { const b = sel >= 0 ? B[sel] : sun, r = cv.getBoundingClientRect(); for (let q = 0; q < 46; q++) { const a = R() * TAU, v = .8 + R() * 2.6; SP.push({ x: b.x + Math.cos(a) * (b.r || 8), y: b.y + Math.sin(a) * (b.r || 8), vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: .7 + R() * .5, c: sel >= 0 ? ink[sel] : ink[q % 3] }); }
      if (window.__kDOTS && __kDOTS.wave) __kDOTS.wave(r.left + b.x, r.top + b.y, sel >= 0 ? ink[sel] : null); }
    if (CALM) draw(performance.now()); else go(); });

  /* the brick game (home5.js): the bodies stand still, one that is hit bursts into its own dots, and all come back with the page */
  window.KOrb = { hold: (on) => { still = on; if (!on) { OFF.fill(0); last = 0; go(); } }, back: () => OFF.fill(0),
    spots: () => { const r = cv.getBoundingClientRect(); return r.width && getComputedStyle(box).display !== 'none' ? [...B, sun].map((b, n) => { const q = n < 3 ? b.r / (.2 + .8 * here[n]) : 9 * k; return { n, x: r.left + b.x - q, y: r.top + b.y - q, w: q * 2, h: q * 2 }; }) : []; },
    burst: (n, vx, vy) => { const b = n < 3 ? B[n] : sun, r = n < 3 ? b.r : 9 * k; OFF[n] = 1; for (let q = 0; q < 90; q++) { const a = R() * TAU, m = Math.sqrt(R()), s = .5 + R() * 2.4; SP.push({ x: b.x + Math.cos(a) * r * m, y: b.y + Math.sin(a) * r * m, vx: Math.cos(a) * s + vx * .28, vy: Math.sin(a) * s + vy * .28, l: .7 + R() * .6, c: n < 3 ? ink[n] : ink[q % 3] }); } go(); } };

  /* ---------- the hand ---------- */
  box.addEventListener('click', (e) => { if (performance.now() - kill < 90) { e.preventDefault(); e.stopPropagation(); return; } const b = e.target.closest('[data-uv]'); if (b) KU.set(b.dataset.uv === KU.get() ? 'all' : b.dataset.uv); });
  box.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') over = true; }); box.addEventListener('pointerleave', () => { over = false; }); box.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) over = true; }); box.addEventListener('focusout', () => { over = false; });
  if (!CALM) { box.addEventListener('pointerdown', (e) => { if (!e.button) drag = { id: e.pointerId, x: e.clientX, x0: e.clientX, t: performance.now(), on: false }; });
    addEventListener('pointermove', (e) => { if (!drag || e.pointerId !== drag.id) return; if (!drag.on) { if (Math.abs(e.clientX - drag.x0) < 7) return; drag.on = true; drag.x = e.clientX; box.classList.add('grab'); try { box.setPointerCapture(e.pointerId); } catch (er) {} return; }
      const now = performance.now(), dt = Math.max(8, now - drag.t) / 1000, d = -(e.clientX - drag.x) / rx; th += d; w += (d / dt - w) * .4; drag.x = e.clientX; drag.t = now; });
    const up = (e) => { if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; if (!d.on) return; box.classList.remove('grab'); kill = performance.now(); if (kill - d.t > 90) w = 0; w = Math.max(-14, Math.min(14, w)); const end = th + w * .22; let best = 0, m = 9; for (let i = 0; i < 3; i++) { const q = Math.abs(near(off(i), end) - end); if (q < m) { m = q; best = i; } }
      if (best === sel) goal = near(off(best), end); else { KU.set(WHO[best]); goal = near(off(best), end); } };
    addEventListener('pointerup', up); addEventListener('pointercancel', up); }
  box.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d || e.metaKey || e.ctrlKey || e.altKey) return; e.preventDefault(); e.stopPropagation(); const n = (Math.max(-1, sel) + (sel < 0 ? (d * DIR > 0 ? 1 : 3) : d * DIR) + 3) % 3; KU.set(WHO[n]); btn[n + 1].focus(); });

  new IntersectionObserver((en) => { shown = en[0].isIntersecting; last = 0; go(); }).observe(box); D.addEventListener('visibilitychange', () => { last = 0; go(); });
  addEventListener('resize', () => { size(); if (CALM) draw(performance.now()); }); new MutationObserver(() => { colour(); if (CALM) draw(performance.now()); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: light)').addEventListener('change', colour);
  size(); colour(); caption(true); draw(performance.now()); }
})();
