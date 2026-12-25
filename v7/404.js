/* The 404 page: a field of dots that spells "404", drawn and moved exactly like the name on the home page (letters.js).
   Move the pointer and the dots part around it; press and hold and they are drawn into a slow swirl; let go and they are thrown, then find their way back.
   Kept in its own file because the site's security headers do not allow inline scripts. */
(() => {
const root = document.documentElement, $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* the visitor's own sheet colour, accent and language (the same choices the rest of the site remembers) */
let ar = /^\/ar(\/|$)/.test(location.pathname);
try { const lg = localStorage.getItem('lang'); if (lg === 'ar') ar = true; else if (lg === 'en') ar = false; } catch (e) {}
/* theme and tint come from cc-boot.js, as on every page; the tint is lifted on the dark page so that it can be read */
const light = () => root.dataset.theme === 'light', tinted = () => { const h = (getComputedStyle(root).getPropertyValue('--tint').trim().match(/^#([0-9a-f]{6})$/i) || [])[1]; if (!h) { root.style.removeProperty('--hot'); return; }
  root.style.setProperty('--hot', [0, 2, 4].map((i) => { const v = parseInt(h.slice(i, i + 2), 16); return Math.round(light() ? v : v + (255 - v) * .45); }).join(' ')); }; tinted();
const base = ar ? '/ar/' : '/';
if (ar) { root.lang = 'ar'; root.dir = 'rtl'; document.title = 'الصفحة غير موجودة - إسلام الشامي - مصمم متعدد التخصصات';
  $('code').textContent = 'خطأ 404'; $('title').innerHTML = '<span>الصفحة</span> <span>غير</span> <span>موجودة</span>'; $('msg').textContent = 'الصفحة التي تبحث عنها غير موجودة أو ربما نُقلت.';
  $('hint').textContent = 'حرّك المؤشر لتبعثر النقاط · اضغط مع الاستمرار لتجمعها'; $('links').setAttribute('aria-label', 'إلى أين بعد ذلك'); }
/* header: the same sections as the home page, the language switch and the sheet colour */
const nav = [...$('vnav').children], navAr = ['الأعمال', 'نبذة', 'المدونة', 'تواصل'];
nav.forEach((a, i) => { a.href = base + ['#work', '#about', '#blog', '#contact'][i]; if (ar) a.textContent = navAr[i]; });
$('lang').addEventListener('click', () => { try { localStorage.setItem('lang', ar ? 'en' : 'ar'); } catch (e) {} location.reload(); });
const sheet = () => { $('themeT').textContent = ar ? (light() ? 'فاتح' : 'داكن') : (light() ? 'Light' : 'Dark'); };
$('theme').addEventListener('click', () => { const l = !light(); if (l) root.dataset.theme = 'light'; else delete root.dataset.theme; try { localStorage.setItem('k-mode', l ? 'light' : 'dark'); } catch (e) {} tinted(); sheet(); colours(); if (calm) draw(performance.now()); });
if (ar) $('who').textContent = 'إسلام الشامي'; sheet();
const names = ar ? ['الرئيسية', 'أرسل لي رسالة'] : null;
[...$('links').children].forEach((a, i) => { a.href = [base, base + '#contact'][i]; if (names) a.textContent = names[i]; });
document.querySelector('.mark').href = base;

/* ---- the cloud ---- */
const cv = $('cloud'), c = cv.getContext('2d');
let W = 0, H = 0, dpr = 1, dots = [], ink = '17,17,17', hot = '16,52,166';
const rgb = name => { const v = getComputedStyle(root).getPropertyValue(name).trim().split(/\s+/).join(','); return v || null; };
const colours = () => { ink = rgb('--ink') || ink; hot = rgb('--hot') || hot; };
const px = { x: -9999, y: -9999, down: false, on: false };

/* where the digits sit: to the right of the words on a wide window (to the left in Arabic), under them on a narrow one */
const region = () => ({ x: .06 * W, y: Math.max(74, .13 * H), w: .88 * W, h: Math.min(.42 * H, W < 768 ? .3 * H : 1e9) });

const LT = window.KLT; let grain = 1.5, mg = 0;
const sample = () => { const r = region(), o = document.createElement('canvas').getContext('2d'); let size = r.h * 1.3; const font = () => `400 ${size}px "Milan Display", sans-serif`;
  o.font = font(); size = Math.min(size, size * r.w / o.measureText('404').width * .98); o.font = font(); const w = o.measureText('404').width, h = size * .8;
  /* the hero's fine grid, a little wider only where the digits are so large that it would take too many dots */
  grain = Math.max(LT.grid(), Math.sqrt(w * h * .5 / 26000)); const x0 = r.x + (r.w - w) / 2, y0 = r.y + (r.h - h) / 2;
  return LT.sample(w + 8, h + 8, grain, (g) => { g.font = font(); g.textBaseline = 'alphabetic'; g.fillText('404', 4, 4 + h * .93); }, 4, h).map((p) => [p[0] + x0 - 4, p[1] + y0 - 4, p[2]]); };

const build = first => { const pts = sample(), old = dots, now = performance.now(), x0 = Math.min(...pts.map(p => p[0]).slice(0, 1), W * .1), span = W * .8;
  dots = pts.map((p, i) => { const o = !first && old.length ? old[i % old.length] : null, c0 = o || calm ? null : LT.cloud(W / 2, H * .3, W);
    return { hx: p[0], hy: p[1], al: p[2], x: o ? o.x : c0 ? c0[0] : p[0], y: o ? o.y : c0 ? c0[1] : p[1], vx: 0, vy: 0, hv: 0, k: Math.random(), dl: c0 ? now + 150 + Math.min(1, Math.max(0, (p[0] - x0) / span)) * 700 + Math.random() * 250 : 0 }; }); };

const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); c.setTransform(dpr, 0, 0, dpr, 0, 0); };

const step = t => { const R = LT.radius(); mg += ((px.down && !calm ? 1 : 0) - mg) * .12;
  for (const d of dots) {
    if (t < d.dl) { d.vx *= .9; d.vy *= .9; d.x += d.vx + Math.sin(t / 500 + d.k * 9) * .12; d.y += d.vy; d.hot = false; continue; }
    if (px.on && !calm) LT.push(d, d.x - px.x, d.y - px.y, R, mg); const hv = LT.cool(d);
    LT.pull(d, d.hx - d.x, d.hy - d.y, .075 - .02 * hv, mg); d.x += d.vx; d.y += d.vy;
    d.hot = d.hv > .05 && Math.abs(d.hx - d.x) + Math.abs(d.hy - d.y) > 2.5; } };

const draw = t => { c.clearRect(0, 0, W, H); const s = grain * LT.DOT;
  for (let pass = 0; pass < 2; pass++) { c.fillStyle = `rgb(${pass ? hot : ink})`;
    for (const d of dots) { if (!!d.hot !== (pass === 1)) continue; c.globalAlpha = t < d.dl ? d.al * (.35 + .65 * Math.min(1, Math.max(0, 1 - (d.dl - t) / 900))) : d.al; c.fillRect(d.x - s / 2, d.y - s / 2, s, s); } } c.globalAlpha = 1; };

/* ---- the pointer ---- */
const at = e => { px.x = e.clientX; px.y = e.clientY; px.on = true; };
cv.addEventListener('pointermove', at); cv.addEventListener('pointerdown', e => { at(e); px.down = true; cv.setPointerCapture(e.pointerId); });
const up = e => { px.down = false; if (e.pointerType !== 'mouse') px.on = false; };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', e => { if (!px.down) px.on = false; });
addEventListener('blur', () => { px.on = px.down = false; });

let raf = 0;
const frame = t => { raf = requestAnimationFrame(frame); step(t); draw(t); };
addEventListener('resize', () => { size(); build(false); });
document.addEventListener('visibilitychange', () => { if (document.hidden) cancelAnimationFrame(raf); else raf = requestAnimationFrame(frame); });

size(); colours();
(document.fonts && document.fonts.load ? document.fonts.load('400 100px "Milan Display"', '404').catch(() => {}) : Promise.resolve()).then(() => { build(true); raf = requestAnimationFrame(frame); });
})();

/* header turns into a rounded pill after a little scrolling */
(() => { const n = document.getElementById('nav'); if (!n) return; const f = () => n.classList.toggle('scrolled', (window.scrollY || document.documentElement.scrollTop || 0) > 24);
  addEventListener('scroll', f, { passive: true }); document.addEventListener('scroll', f, { passive: true, capture: true }); f(); })();
