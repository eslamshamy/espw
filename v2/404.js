/* The 404 page: a field of dots that spells "404", the same kind of point cloud as the home page.
   Move the pointer and the dots part around it; press and hold and they are drawn into a slow swirl; let go and they are thrown, then find their way back.
   Kept in its own file because the site's security headers do not allow inline scripts. */
(() => {
const root = document.documentElement, $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* the visitor's own sheet colour, accent and language (the same choices the rest of the site remembers) */
let ar = /^\/ar(\/|$)/.test(location.pathname), acc0 = '';
try { if (localStorage.getItem('sheet') === 'blue') root.classList.add('blue'); { const lg = localStorage.getItem('lang'); if (lg === 'ar') ar = true; else if (lg === 'en') ar = false; }
  const acc = { architecture: '22 132 92', design: '230 59 31', research: '242 185 15' }[localStorage.getItem('for')]; acc0 = acc || ''; if (acc && !root.classList.contains('blue')) root.style.setProperty('--hot', acc); } catch (e) {}
const base = ar ? '/ar/' : '/';
if (ar) { root.lang = 'ar'; root.dir = 'rtl'; document.title = 'الصفحة غير موجودة - إسلام الشامي - معماري ومصمم';
  $('code').textContent = 'خطأ 404'; $('title').innerHTML = '<span>الصفحة</span> <span>غير</span> <span>موجودة</span>'; $('msg').textContent = 'الصفحة التي تبحث عنها غير موجودة أو ربما نُقلت.';
  $('hint').textContent = 'حرّك المؤشر لتبعثر النقاط · اضغط مع الاستمرار لتجمعها'; $('links').setAttribute('aria-label', 'إلى أين بعد ذلك'); }
/* header: the same sections as the home page, the language switch and the sheet colour */
const nav = [...$('vnav').children], navAr = ['المشاريع', 'نبذة', 'المدونة', 'تواصل'];
nav.forEach((a, i) => { a.href = base + ['#work', '#about', '#blog', '#contact'][i]; if (ar) a.textContent = navAr[i]; });
$('lang').addEventListener('click', () => { try { localStorage.setItem('lang', ar ? 'en' : 'ar'); } catch (e) {} location.reload(); });
const sheet = () => { const b = root.classList.contains('blue'); $('themeT').textContent = ar ? (b ? 'أزرق' : 'ورقي') : (b ? 'Blue' : 'Paper'); };
$('theme').addEventListener('click', () => { const b = root.classList.toggle('blue'); try { localStorage.setItem('sheet', b ? 'blue' : 'paper'); } catch (e) {} if (b) root.style.removeProperty('--hot'); else if (acc0) root.style.setProperty('--hot', acc0); sheet(); colours(); });
sheet();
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

const sample = () => { const r = region(), step = clamp(Math.round(Math.min(r.w, r.h * 1.8) / 84), 3, 8), o = document.createElement('canvas'), q = o.getContext('2d');
  o.width = Math.ceil(r.w); o.height = Math.ceil(r.h); q.fillStyle = '#000'; q.textAlign = 'center'; q.textBaseline = 'alphabetic';
  let size = r.h; q.font = `400 ${size}px "Milan Display", sans-serif`; const tw = q.measureText('404').width; size = Math.min(size, size * r.w / tw * .98); q.font = `400 ${size}px "Milan Display", sans-serif`;
  q.fillText('404', r.w / 2, r.h / 2 + size * .36);
  const d = q.getImageData(0, 0, o.width, o.height).data, pts = [];
  for (let y = step / 2; y < o.height; y += step) for (let x = step / 2; x < o.width; x += step) { const i = ((y | 0) * o.width + (x | 0)) * 4 + 3; if (d[i] > 128) pts.push([r.x + x + (Math.random() - .5) * step * .3, r.y + y + (Math.random() - .5) * step * .3]); }
  return { pts, step }; };

const build = first => { const { pts, step } = sample(), old = dots; dots = pts.map((p, i) => { const o = old[i % (old.length || 1)];
    return { hx: p[0], hy: p[1], x: first || !o ? Math.random() * W : o.x, y: first || !o ? (Math.random() * 1.4 - .2) * H : o.y, vx: 0, vy: 0, r: step * (.2 + Math.random() * .16), a: Math.random() < .1, ph: Math.random() * 6.283 }; }); };

const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); c.setTransform(dpr, 0, 0, dpr, 0, 0); };

const step = t => { const R = Math.max(70, Math.min(W, H) * .13), R2 = R * R, G = R * 2.6, G2 = G * G, k = .016, damp = .86;
  for (const d of dots) { let ax = (d.hx - d.x) * k, ay = (d.hy - d.y) * k;
    if (!calm) { ax += Math.sin(t / 900 + d.ph) * .012; ay += Math.cos(t / 1100 + d.ph * 1.3) * .012; }
    if (px.on) { const dx = d.x - px.x, dy = d.y - px.y, q = dx * dx + dy * dy;
      if (px.down) { if (q < G2) { const m = Math.sqrt(q) + 1, f = (1 - m / G) * .9; ax += -dx / m * f * 2.4 - dy / m * f * 1.4; ay += -dy / m * f * 2.4 + dx / m * f * 1.4; ax -= (d.hx - d.x) * k; ay -= (d.hy - d.y) * k; } }
      else if (q < R2) { const m = Math.sqrt(q) + 1, f = (1 - m / R) * 5; ax += dx / m * f; ay += dy / m * f; } }
    d.vx = (d.vx + ax) * damp; d.vy = (d.vy + ay) * damp; d.x += d.vx; d.y += d.vy; } };

const draw = () => { c.clearRect(0, 0, W, H);
  c.fillStyle = `rgb(${ink})`; for (const d of dots) if (!d.a) c.fillRect(d.x - d.r, d.y - d.r, d.r * 2, d.r * 2);
  c.fillStyle = `rgb(${hot})`; for (const d of dots) if (d.a) c.fillRect(d.x - d.r * 1.15, d.y - d.r * 1.15, d.r * 2.3, d.r * 2.3); };

/* ---- the pointer ---- */
const at = e => { px.x = e.clientX; px.y = e.clientY; px.on = true; };
cv.addEventListener('pointermove', at); cv.addEventListener('pointerdown', e => { at(e); px.down = true; cv.setPointerCapture(e.pointerId); });
const up = e => { px.down = false; if (e.pointerType !== 'mouse') px.on = false; };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', e => { if (!px.down) px.on = false; });
addEventListener('blur', () => { px.on = px.down = false; });

let raf = 0;
const frame = t => { raf = requestAnimationFrame(frame); step(t); draw(); };
addEventListener('resize', () => { size(); build(false); });
document.addEventListener('visibilitychange', () => { if (document.hidden) cancelAnimationFrame(raf); else raf = requestAnimationFrame(frame); });

size(); colours();
(document.fonts && document.fonts.load ? document.fonts.load('400 100px "Milan Display"', '404').catch(() => {}) : Promise.resolve()).then(() => { build(true); raf = requestAnimationFrame(frame); });
})();

/* header turns into a rounded pill after a little scrolling */
(() => { const n = document.getElementById('nav'); if (!n) return; const f = () => n.classList.toggle('scrolled', (window.scrollY || document.documentElement.scrollTop || 0) > 24);
  addEventListener('scroll', f, { passive: true }); document.addEventListener('scroll', f, { passive: true, capture: true }); f(); })();
