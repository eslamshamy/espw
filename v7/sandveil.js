/* The way into the void and out of it: nothing but particles. The dots of the text you came from spiral into a small vortex while the page goes dark;
   the void opens from that same vortex, whose sand flies out into "Welcome to the void" (void.js). Leaving is the same thing backwards: the sand is drawn
   back into the vortex, the page you came from opens under it, and the dots fly out and write the text you entered from.
   The vortex is one formula, here and in the void's shader, and one clock goes from page to page in sessionStorage, so the change of page is not seen.
   Loaded in the head, before anything is painted. KFly.go(href, dots): fly to href, from these dots ([x, y] on screen) if there are any; sandy: they are the void's sand already, not the
   letters of the page.
   Without canvas, or with reduced motion, links are plain links. */
(() => {
const D = document, R = D.documentElement, CALM = matchMedia('(prefers-reduced-motion: reduce)').matches, isVoid = (p) => /(^|\/)void(\.html)?$/.test(p), VOID = isVoid(location.pathname);
const WORDS = ['#h-work', '.voices .vo-h', '.contact .c-head', '.arc-hd h1', 'h1'];   /* the texts written in particles, and any page's title */
const IN = 1700, OUT = 1350, WRITE = 2300, SAND = [242, 240, 235], TAU = Math.PI * 2;
/* the sheet and the sand are the site's own: pale sand on the dark one, dark sand on the light one */
let SHEET = '#101113'; const tones = () => { const l = R.dataset.theme === 'light'; SHEET = l ? '#f5f3ef' : '#101113'; (l ? [44, 43, 40] : [242, 240, 235]).forEach((v, i) => { SAND[i] = v; }); };
let cv = null, g = null, raf = 0, busy = false, clock = 0, last = 0, act = null, bg = 0, show = 0, dots = [], ink = SAND, px = innerWidth / 2, py = innerHeight / 2;

/* ---------- the vortex: where grain (s1 s2 s3 s4) stands at time t, in pixels from the middle. The same lines are in void.js, in the shader */
const rad = () => Math.min(innerWidth, innerHeight) * (innerWidth < 760 ? .27 : .19);
const vortex = (s, t, q) => { const u = Math.pow(s[0], .62), r = .05 + .95 * u, a = Math.floor(s[1] * 3) / 3 * TAU + (s[2] - .5) * (2.3 - 1.5 * u) + u * 3.7 - t * .6, x = Math.cos(a) * r, y = Math.sin(a) * r * .44 + (s[3] - .5) * .13 * (1 - u); q[0] = x * .966 + y * .259; q[1] = y * .966 - x * .259; };
const seed = (i) => [1, 2, 3, 4].map((k) => { const v = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); });
const COUNT = () => (innerWidth < 760 ? 4200 : 7000), ez = (t) => t * t * t * (t * (t * 6 - 15) + 10), cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const deal = (n) => { while (dots.length < n) dots.push({ s: seed(dots.length), x: 0, y: 0, a: 1 }); dots.length = n; };

const make = () => { if (cv) return true; cv = D.createElement('canvas'); g = cv.getContext('2d'); if (!g) { cv = null; return false; } cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:2147483600;pointer-events:none'; R.append(cv); return true; };
const Q = [0, 0];
/* k: 0 every dot in the vortex, 1 every dot in its place. On the way it is flung round the middle, so the vortex unwinds into the text */
function paint(k) { const w = innerWidth, h = innerHeight, d = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
  g.setTransform(d, 0, 0, d, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, w, h); if (bg > 0) { g.globalAlpha = Math.min(1, bg); tones(); g.fillStyle = SHEET; g.fillRect(0, 0, w, h); }
  const cx = w / 2, cy = h / 2, r = rad(), z1 = innerWidth < 760 ? .77 : .96, n = COUNT(); g.fillStyle = `rgb(${ink.map(Math.round).join()})`; if (show <= 0) return;
  for (let i = 0; i < dots.length; i++) { const p = dots[i], s = p.s; vortex(s, clock, Q); const e = k <= 0 ? 0 : k >= 1 ? 1 : ez(cl(k * 1.4 - s[0] * .28 - s[3] * .12)), f = Math.sin(e * Math.PI), z = 1.15 + (z1 - 1.15) * e;   /* in the text each dot is as large as the text's own (letters.js) */
    let x = Q[0] * r, y = Q[1] * r, a = i < n ? .3 + .6 * s[2] : 0;
    if (e > 0) { x += (p.x - x) * e; y += (p.y - y) * e; const an = f * (.95 + s[1] * .8), c = Math.cos(an), q = Math.sin(an), m = 1 + .16 * f, x1 = (x * c + y * q) * m; y = (y * c - x * q) * m; x = x1; a += (p.a - a) * e; }
    a *= show; if (a < .02) continue; g.globalAlpha = a > 1 ? 1 : a; g.fillRect(cx + x - z / 2, cy + y - z / 2, z, z); }
  g.globalAlpha = 1; }
function tick(t) { raf = 0; const dt = Math.min(50, t - (last || t)); last = t; clock += dt / 1000;
  if (act) { const m = act; m.e = Math.min(1, m.e + dt / m.ms); paint(m.step(m.e)); if (m.e >= 1) { act = null; if (m.done) m.done(); } } else paint(0);
  if (cv) raf = requestAnimationFrame(tick); }
const run = () => { last = 0; if (!raf) raf = requestAnimationFrame(tick); }, clear = () => { cancelAnimationFrame(raf); raf = 0; act = null; if (cv) cv.remove(); cv = null; dots = []; bg = show = 0; ink = SAND; busy = false; };

/* ---------- a text on screen as points: every word drawn where it stands */
function points(el) { const box = el.getBoundingClientRect(); if (!box.width) return []; const pad = 24, w = Math.ceil(box.width + pad * 2), h = Math.ceil(box.height + pad * 2), S = 2, c = D.createElement('canvas'); c.width = w * S; c.height = h * S;
  const o = c.getContext('2d', { willReadFrequently: true }), it = D.createTreeWalker(el, NodeFilter.SHOW_TEXT), ra = D.createRange(); o.scale(S, S); o.textAlign = 'left';
  for (let n = it.nextNode(); n; n = it.nextNode()) { const cs = getComputedStyle(n.parentElement); if (cs.display === 'none') continue; o.font = `${cs.fontStyle === 'italic' ? 'italic ' : ''}${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; o.direction = 'ltr'; if ('letterSpacing' in o) o.letterSpacing = cs.letterSpacing;
    for (const m of n.nodeValue.matchAll(/\S+/g)) { ra.setStart(n, m.index); ra.setEnd(n, m.index + m[0].length); const b = ra.getBoundingClientRect(); if (!b.width) continue; const t = cs.textTransform === 'uppercase' ? m[0].toUpperCase() : m[0], q = o.measureText(t), fa = q.fontBoundingBoxAscent || b.height * .8, fd = q.fontBoundingBoxDescent || b.height * .2; o.fillText(t, b.left - box.left + pad, b.top - box.top + pad + (b.height - fa - fd) / 2 + fa); } }
  const im = o.getImageData(0, 0, w * S, h * S).data, P = []; let st = innerWidth < 760 ? 1.2 : 1.5;
  for (;;) { P.length = 0; for (let y = 0; y < h; y += st) for (let x = 0; x < w; x += st) if (im[((y * S | 0) * w * S + (x * S | 0)) * 4 + 3] > 90) P.push([x + box.left - pad, y + box.top - pad]); if (P.length < 13000) break; st *= 1.25; }
  return P; }
const seen = (el) => { if (!el) return false; const b = el.getBoundingClientRect(); return b.width > 0 && b.bottom > 30 && b.top < innerHeight - 30; };
/* the particle text nearest to the pointer */
const near = () => { let b = -1, bd = 1e9; WORDS.forEach((q, i) => { const el = D.querySelector(q); if (!seen(el)) return; const r = el.getBoundingClientRect(), d = Math.hypot(px - Math.max(r.left, Math.min(r.right, px)), py - Math.max(r.top, Math.min(r.bottom, py))); if (d < bd - 1) { bd = d; b = i; } }); return b; };
const hide = (el) => { R.classList.add('k-form'); if (el) el.dataset.kform = ''; }, unhide = () => { R.classList.remove('k-form'); D.querySelectorAll('[data-kform]').forEach((e) => e.removeAttribute('data-kform')); };
const fgInk = () => (getComputedStyle(D.body || R).color.match(/[\d.]+/g) || SAND).map(Number).slice(0, 3);
const from = () => { try { return JSON.parse(sessionStorage.getItem('k-from') || 'null'); } catch (e) { return null; } };

/* ---------- leaving this page */
function go(href, pts, sandy) { if (busy) return; let to = new URL(href, D.baseURI); if (CALM || !make()) { location.href = to.href; return; } busy = true; dispatchEvent(new CustomEvent('k-fly'));
  const leave = () => { try { sessionStorage.setItem('k-fly', JSON.stringify([+clock.toFixed(3), Date.now()])); } catch (e) {} location.href = to.href; };
  cv.style.pointerEvents = 'auto'; deal(COUNT());
  if (VOID) {   /* out: the void's own sand is drawn into the vortex first (void.js), then these dots stand in for it. The home page means: back to the text you entered from */
    const f = from(); if (f && /^\/(ar\/?)?(index\.html)?$/.test(to.pathname) && !to.hash) { const u = new URL(f.u), ar = R.lang === 'ar', p = u.pathname, isAr = /^\/ar(\/|$)/.test(p); if (ar && !isAr) u.pathname = '/ar' + p; else if (!ar && isAr) u.pathname = p.slice(3) || '/'; to = u; }
    clock = api.t; act = { e: 0, ms: Math.max(500, OUT * (1 - api.out * .6)), step: (e) => { show = cl((e - .68) / .3); return 0; }, done: leave }; run(); return; }
  /* in: the text's dots are drawn into the vortex, and the page sinks into the dark behind them */
  const i = near(), el = i >= 0 ? D.querySelector(WORDS[i]) : null; if (!pts || !pts.length) pts = el ? points(el) : [[px, py]];
  try { sessionStorage.setItem('k-from', JSON.stringify({ u: location.href, i, y: Math.round(scrollY) })); } catch (e) {}
  const w = innerWidth / 2, h = innerHeight / 2, st = pts.length / dots.length; dots.forEach((p, j) => { const q = pts[Math.floor(j * st) % pts.length]; p.x = q[0] - w; p.y = q[1] - h; p.a = st < 1 ? Math.max(.45, st) : .95; });
  const c0 = sandy ? SAND : fgInk(); show = 1; hide(el); act = { e: 0, ms: IN, step: (e) => { bg = ez(cl((e - .08) / .7)); ink = c0.map((v, j) => v + (SAND[j] - v) * cl(bg * 1.6)); return 1 - e; }, done: leave }; run(); }

/* the void is ready: its own sand stands in the same vortex, so these dots only have to fade */
function release() { if (!under || !busy || !VOID) return; const b0 = bg; act = { e: 0, ms: 520, step: (e) => { show = 1 - e; bg = b0 * (1 - e); return 0; }, done: () => { clear(); setTimeout(() => R.classList.remove('k-under'), 1500); } }; }
/* a page of the site: wait until it can be read, go to where the text was, and write it */
function write() { const f = from(), t0 = performance.now(), bare = (u) => u.replace(/[?#].*$/, '').replace(/index\.html$/, '').replace(/\.html$/, ''), back = !!f && bare(f.u) === bare(location.href);
  const begin = () => { let el = back && f.i >= 0 ? D.querySelector(WORDS[f.i]) : null; if (!seen(el)) el = WORDS.map((q) => D.querySelector(q)).find(seen) || null; const P = el ? points(el) : [], w = innerWidth / 2, h = innerHeight / 2, c1 = fgInk();
    if (P.length) { hide(el); const n = Math.max(COUNT(), P.length), st = P.length / n; deal(n); dots.forEach((p, j) => { const q = P[Math.floor(j * st)]; p.x = q[0] - w; p.y = q[1] - h; p.a = st < 1 && Math.floor(j * st) === Math.floor((j - 1) * st) ? 0 : .95; }); }
    else { unhide(); dots.forEach((p) => { vortex(p.s, clock, Q); p.x = Q[0] * w * 2.2; p.y = Q[1] * w * 2.2; p.a = 0; }); }   /* no text here: the vortex opens and is gone */
    cv.style.pointerEvents = 'none';
    act = { e: 0, ms: WRITE, step: (e) => { bg = 1 - ez(cl((e - .06) / .6)); ink = SAND.map((v, j) => v + (c1[j] - v) * cl(1.25 - bg * 1.25)); return e; },
      done: () => { unhide(); R.classList.remove('k-under'); act = { e: 0, ms: 420, step: (e) => { show = 1 - e; return 1; }, done: () => { clear(); dispatchEvent(new CustomEvent('k-fly-off')); } }; } }; };
  const wait = () => { if (!(D.readyState === 'complete' || (D.readyState === 'interactive' && performance.now() - t0 > 1500))) { setTimeout(wait, 50); return; }
    (D.fonts && D.fonts.ready ? D.fonts.ready : Promise.resolve()).then(() => { const far = back && f.y > 8, put = () => { if (far && Math.abs(scrollY - f.y) > 2) scrollTo({ top: f.y, behavior: 'instant' }); }; put(); setTimeout(() => { put(); requestAnimationFrame(begin); }, far ? 650 : 160); }); };
  wait(); }

const api = window.KFly = { go, release, rad, under: false, out: 0, t: 0, get on() { return busy; }, get clock() { return clock; } };
/* ---------- arriving: the vortex is there before the page is */
let held = null; try { held = JSON.parse(sessionStorage.getItem('k-fly') || 'null'); sessionStorage.removeItem('k-fly'); } catch (e) {}
const under = api.under = !CALM && !!held && Date.now() - held[1] < 20000 && make();
if (under) { clock = held[0]; busy = true; show = 1; bg = 1; deal(COUNT()); R.classList.add('k-under'); paint(0); run();
  if (!VOID) { R.classList.add('k-form'); write(); }
  else { const t0 = performance.now(), w = () => { if (!busy || (act && show < 1)) return; if ((D.body && D.body.classList.contains('nogl')) || performance.now() - t0 > 15000) release(); else setTimeout(w, 200); }; w(); } }

/* no other page transition plays on top of it */
const hush = () => {}, plain = (e) => { const v = e.viewTransition; if (!v) return; [v.ready, v.finished, v.updateCallbackDone].forEach((q) => q && q.catch(hush)); if (busy || under) v.skipTransition(); }; addEventListener('pageswap', plain); addEventListener('pagereveal', plain);
/* back with the browser's own button */
addEventListener('pageshow', (e) => { if (!e.persisted) return; clear(); unhide(); R.classList.remove('k-under'); });
addEventListener('pointerdown', (e) => { px = e.clientX; py = e.clientY; }, { capture: true, passive: true });

/* every link into the void, and every link out of it */
addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button || CALM || a.target === '_blank' || a.hasAttribute('download')) return;
  const u = new URL(a.href, location.href); if (u.origin !== location.origin || a.id === 'lang' || /\.pdf$/i.test(u.pathname) || (u.pathname === location.pathname && u.hash)) return;
  if (!VOID && !isVoid(u.pathname)) return; e.preventDefault(); go(u.href); });
})();
