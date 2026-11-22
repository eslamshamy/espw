/* The 404 page: a small Bauhaus composition you can rearrange.
   Drag a shape and let go: it is thrown, drifts to a stop and bounces off the edges. Double click (or double tap) rearranges all of them.
   They float a little and lean away from the pointer. Kept in its own file because the site's security headers do not allow inline scripts. */
(() => {
const root = document.documentElement, $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* the visitor's own sheet colour, accent and language (the same choices the rest of the site remembers) */
let ar = /^\/ar(\/|$)/.test(location.pathname);
try { if (localStorage.getItem('sheet') === 'blue') root.classList.add('blue'); if (localStorage.getItem('lang') === 'ar') ar = true;
  const acc = { architecture: '22 132 92', design: '230 59 31', research: '242 185 15' }[localStorage.getItem('for')]; if (acc && !root.classList.contains('blue')) root.style.setProperty('--hot', acc); } catch (e) {}
const base = ar ? '/ar/' : '/', REQ = ar ? 'العنوان المطلوب' : 'Requested';
if (ar) { root.lang = 'ar'; root.dir = 'rtl'; document.title = 'الصفحة غير موجودة — إسلام الشامي';
  $('code').textContent = 'خطأ 404'; $('title').innerHTML = '<span>الصفحة</span> <span>غير</span> <span>موجودة</span>'; $('msg').textContent = 'الصفحة التي تبحث عنها غير موجودة أو ربما نُقلت.';
  $('hint').textContent = 'اسحب الأشكال · انقر مرتين لإعادة ترتيبها'; $('homeBtn').textContent = 'الرئيسية →'; $('links').setAttribute('aria-label', 'جرّب أحد هذه الروابط'); }
const names = ar ? ['الرئيسية', 'كل المشاريع', 'الخبرة', 'الأبحاث', 'المدونة', 'نبذة', 'تواصل'] : null;
[...$('links').children].forEach((a, i) => { a.href = [base, base + 'projects.html', base + '#experience', base + '#research', base + '#blog', base + '#about', base + '#contact'][i]; if (names) a.textContent = names[i]; });
$('homeBtn').href = base; document.querySelector('.mark').href = base;
{ const p = (location.pathname + location.search).slice(0, 90), bdi = document.createElement('bdi'); bdi.dir = 'ltr'; bdi.textContent = p;   /* shown as plain text, never as markup */
  $('path').append(REQ + ': ', bdi); }

/* ---- the shapes ---- */
const board = $('board'), W0 = () => innerWidth, H0 = () => innerHeight;
const S = [...board.children].map((el, i) => ({ el, i, k: el.dataset.k, x: 0, y: 0, vx: 0, vy: 0, r: 0, vr: 0, w: 0, h: 0, drag: null }));
const START = k => { const wide = W0() / H0() > 1.05, m = ar ? v => 1 - v : v => v;
  const A = wide ? { circle: [.74, .36, 0], square: [.60, .70, 12], tri: [.88, .72, -8], half: [.87, .16, 0], bar: [.64, .13, -18], ring: [.55, .32, 0] }
                 : { circle: [.68, .68, 0], square: [.22, .80, 12], tri: [.80, .89, -8], half: [.42, .62, 0], bar: [.52, .775, -14], ring: [.16, .66, 0] };
  return [m(A[k][0]) * W0(), A[k][1] * H0(), A[k][2]]; };
let W = W0(), H = H0(), px = W / 2, py = H / 2, z = 10, easeUntil = 0, ampFrom = 0;
const measure = () => S.forEach(s => { s.w = s.el.offsetWidth; s.h = s.el.offsetHeight; });
const place = () => { measure(); S.forEach(s => { const [x, y, r] = START(s.k); s.x = x; s.y = y; s.r = r; }); };
place();
addEventListener('resize', () => { const ow = W, oh = H; W = W0(); H = H0(); measure(); S.forEach(s => { s.x = clamp(s.x / ow * W, 0, W); s.y = clamp(s.y / oh * H, 0, H); }); });

const paint = t => { const amp = calm || t < easeUntil ? 0 : clamp((t - ampFrom) / 1400, 0, 1);
  for (const s of S) { const still = !s.drag && Math.abs(s.vx) + Math.abs(s.vy) < .3, a = still ? amp : 0;
    const fx = Math.sin(t / 1000 * .7 + s.i * 1.7) * 5 * a + (calm ? 0 : (px - W / 2) / W * -(10 + s.i * 4)), fy = Math.cos(t / 1000 * .6 + s.i * 2.3) * 5 * a + (calm ? 0 : (py - H / 2) / H * -(10 + s.i * 4));
    s.el.style.transform = `translate3d(${(s.x - s.w / 2 + fx).toFixed(1)}px, ${(s.y - s.h / 2 + fy).toFixed(1)}px, 0) rotate(${s.r.toFixed(1)}deg)`; } };
const step = () => { for (const s of S) { if (s.drag) continue;
  s.x += s.vx; s.y += s.vy; s.r += s.vr; s.vx *= .94; s.vy *= .94; s.vr *= .93;
  if (s.x < 0) { s.x = 0; s.vx = Math.abs(s.vx) * .55; } else if (s.x > W) { s.x = W; s.vx = -Math.abs(s.vx) * .55; }
  if (s.y < 0) { s.y = 0; s.vy = Math.abs(s.vy) * .55; } else if (s.y > H) { s.y = H; s.vy = -Math.abs(s.vy) * .55; }
  if (Math.abs(s.vx) < .04) s.vx = 0; if (Math.abs(s.vy) < .04) s.vy = 0; if (Math.abs(s.vr) < .03) s.vr = 0; } };
const frame = now => { requestAnimationFrame(frame); if (now >= easeUntil) { step(); paint(now); } };

/* ---- throwing ---- */
board.addEventListener('pointerdown', e => { const el = e.target.closest('.sh'); if (!el) return; const s = S.find(q => q.el === el); e.preventDefault();
  s.drag = { dx: s.x - e.clientX, dy: s.y - e.clientY }; s.vx = s.vy = s.vr = 0; el.style.zIndex = ++z; el.classList.add('held'); el.setPointerCapture(e.pointerId); });
board.addEventListener('pointermove', e => { const s = S.find(q => q.drag && q.el.hasPointerCapture(e.pointerId)); if (!s) return;
  const nx = clamp(e.clientX + s.drag.dx, 0, W), ny = clamp(e.clientY + s.drag.dy, 0, H); s.vx = s.vx * .5 + (nx - s.x) * .5; s.vy = s.vy * .5 + (ny - s.y) * .5; s.x = nx; s.y = ny; });
const release = e => { const s = S.find(q => q.drag && q.el === e.target.closest('.sh')); if (!s) return; s.drag = null; s.el.classList.remove('held');
  const v = Math.hypot(s.vx, s.vy), cap = v > 46 ? 46 / v : 1; s.vx *= cap; s.vy *= cap; s.vr = s.vx * .12; };
board.addEventListener('pointerup', release); board.addEventListener('pointercancel', release);
addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; });

/* ---- double click / double tap: rearrange everything with a soft ease ---- */
const shuffle = () => { const now = performance.now(); easeUntil = now + (calm ? 30 : 950); ampFrom = easeUntil;
  for (const s of S) { s.x = (.08 + Math.random() * .84) * W; s.y = (.14 + Math.random() * .76) * H; s.r += (Math.random() - .5) * 90; s.vx = s.vy = s.vr = 0; s.el.style.transition = calm ? 'none' : 'transform .9s cubic-bezier(.2, .8, .2, 1)'; }
  paint(now); setTimeout(() => S.forEach(s => { s.el.style.transition = ''; }), 1000); };
let down = null, lastTap = { t: 0, x: -99, y: -99 };
addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; });
addEventListener('pointerup', e => { if (!down || e.target.closest('a')) return; const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y), now = performance.now();
  if (moved < 8) { if (now - lastTap.t < 360 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 40) { shuffle(); lastTap = { t: 0, x: -99, y: -99 }; } else lastTap = { t: now, x: e.clientX, y: e.clientY }; } down = null; });

(document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { measure(); requestAnimationFrame(frame); });
})();
