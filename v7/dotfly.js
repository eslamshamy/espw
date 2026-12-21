/* From the halo to "Let's work on something!": as the page scrolls from the ring of work down to the contact section, the name's
   dots leave their places on the halo and travel with the scroll into the letters of the contact heading. The trip is tied to the
   scroll (back up, and they fly back). Once there they hold the heading's shape, and the pointer can scatter them a little.
   With the testimonials in between it is two legs: the dots first draw the "Kind words" heading (which stays beside its notes while
   they are read), then leave it for the contact heading. Without the testimonials it is the one trip, as before.
   The real heading stays in the page, see-through while the dots draw it, for reading machines and selection.
   The dots belong to home5.js (window.__kDOTS: halo, hide, size, fg); this is a fixed layer over the page. */
(() => {
const D = document, body = D.body, root = D.documentElement, DOTS = window.__kDOTS;
const head = D.querySelector('.contact .c-head'), hero = D.getElementById('hero'), kw = D.querySelector('.voices .vo-h');
if (!DOTS || !head || !hero || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
const AR = root.lang === 'ar';

const cv = D.createElement('canvas'), g = cv.getContext('2d'); cv.className = 'dotfly'; cv.setAttribute('aria-hidden', 'true'); body.append(cv);
let W = 0, H = 0, dpr = 1, T = [], N = 0, raf = 0, last = -1, fin = 0, two = false, mx = -1e4, my = -1e4, ink = null;
const size = () => { W = innerWidth; H = innerHeight; dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; };

/* the heading's letters as points, relative to the heading's box (each word measured where it rests, its entrance undone) */
const sample = (head) => {
  const ws = [...head.querySelectorAll('.w')], hr = head.getBoundingClientRect(); if (!ws.length || !hr.width) return [];
  const saved = ws.map((w) => [w.style.transform, w.style.opacity]); ws.forEach((w) => { w.style.transition = 'none'; w.style.transform = 'none'; });
  const hr2 = head.getBoundingClientRect(), pad = 20, ow = Math.ceil(hr2.width + pad * 2), oh = Math.ceil(hr2.height + pad * 2);
  const oc = D.createElement('canvas'); oc.width = ow; oc.height = oh; const o = oc.getContext('2d'), cs = getComputedStyle(head);
  o.fillStyle = '#000'; o.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; o.direction = AR ? 'rtl' : 'ltr'; o.textAlign = AR ? 'right' : 'left';
  if ('letterSpacing' in o) o.letterSpacing = cs.letterSpacing;
  ws.forEach((w) => { const r = w.getBoundingClientRect(), m = o.measureText(w.textContent), fa = m.fontBoundingBoxAscent || parseFloat(cs.fontSize) * .8, fd = m.fontBoundingBoxDescent || parseFloat(cs.fontSize) * .2;
    o.fillText(w.textContent, (AR ? r.right : r.left) - hr2.left + pad, r.top - hr2.top + pad + (r.height - (fa + fd)) / 2 + fa); });
  ws.forEach((w, i) => { w.style.transform = saved[i][0]; w.style.opacity = saved[i][1]; }); requestAnimationFrame(() => ws.forEach((w) => (w.style.transition = '')));
  const px = o.getImageData(0, 0, ow, oh).data;
  /* the hero's own grid, so the heading is filled as densely as the name */
  const st = DOTS.size(), pts = [];
  for (let y = 0; y < oh; y += st) for (let x = 0; x < ow; x += st) if (px[(y * ow + x) * 4 + 3] > 120) pts.push([x - pad, y - pad]);
  return pts;
};

/* pair each dot of the halo with a point of the heading: both sorted left to right, so every dot takes a short way down.
   With the testimonials on the page each dot also gets a point of the "Kind words" heading, its stop on the way. */
const pair = () => {
  const H0 = DOTS.halo(); N = H0.length; if (!N) return false;
  const pts = sample(head); if (!pts.length) return false;
  const pk = kw ? sample(kw) : []; two = pk.length > 0;
  /* the headings need more points than the name had dots, so a dot may split on the way: every point takes the halo dot that lies
     the same share of the way across, sorted left to right, so each one still takes a short way down */
  const P = two ? Math.max(pts.length, pk.length) : pts.length;
  const hi = H0.map((h, i) => [h[0], i]).sort((a, b) => a[0] - b[0]), srt = (a) => a.map((p, i) => [p[0] + p[1] * .15, i]).sort((x, y) => x[0] - y[0]);
  const ci = srt(pts), ki = two ? srt(pk) : [];
  T = []; for (let k = 0; k < P; k++) { const p = pts[ci[Math.floor(k * pts.length / P)][1]], r = two ? pk[ki[Math.floor(k * pk.length / P)][1]] : [0, 0];
    T.push({ src: hi[Math.floor(k / P * N)][1], tx: p[0], ty: p[1], tx1: r[0], ty1: r[1], dl: Math.random() * .3, ox: 0, oy: 0, vx: 0, vy: 0 }); }
  return true;
};

/* how far each leg has gone: 0 while the halo still fills the screen, 1 once the heading sits near the top. A leg's end is also capped
   by how far the page can scroll, so the last heading always gets there. */
const leg = (from, el) => { const hr = el.getBoundingClientRect(), toStart = from - H, toEnd = Math.min(hr.top - H * .24, root.scrollHeight - H - scrollY);   /* in pixels of scroll still to go */
  if (toStart >= 0) return 0; return Math.min(1, Math.max(0, -toStart / Math.max(1, toEnd - toStart))); };
const prog = () => { if (!two) return [leg(hero.getBoundingClientRect().bottom, head), 0];
  const a = leg(hero.getBoundingClientRect().bottom, kw), b = leg(head.getBoundingClientRect().top, head);   /* the second leg starts as the contact heading comes into view */
  return [a, b]; };
const ez = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, mix = (a, b, k) => a + (b - a) * k;

/* once the heading is drawn it plays like the name in the hero: the pointer parts the dots, a press swirls them, and a press held
   on the heading for three seconds drains them into the pointer and drops the page into the void (home5.js does the fall) */
let mg = 0, mgT = 0, hold0 = 0, lastTick = 0;
let flying = false;   /* back from the void into this heading: the void's sheet draws the flight (home5.js FROMV), this layer waits */
const frame = (t) => { raf = 0; t = t || performance.now();
  if (flying) { cv.style.opacity = '0'; DOTS.hide(true); head.classList.add('dotted'); return; }
  if (body.dataset.v !== 'work') { cv.style.opacity = '0'; DOTS.hide(false); head.classList.remove('dotted'); return; }
  if (!T.length) two = !!kw && kw.getClientRects().length > 0;
  const [uA, uB] = prog(); fin = two ? uB : uA;
  if (uA <= 0) { if (last !== 0) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); cv.style.opacity = '0'; DOTS.hide(false); head.classList.remove('dotted'); if (kw) kw.classList.remove('dotted'); } last = 0; return; }
  if (!T.length && !pair()) return;
  cv.style.opacity = '1'; DOTS.hide(true); head.classList.toggle('dotted', two ? uB > 0 : true);
  if (kw) kw.classList.toggle('dotted', two);   /* the notes' heading is drawn by the dots, and goes with them when they leave: no solid word is left behind */
  const H0 = DOTS.halo(), hr = head.getBoundingClientRect(), kr = two ? kw.getBoundingClientRect() : null, s = mix(DOTS.dot(), DOTS.size() * .46, ez(uA)), fg = DOTS.fg(), acc = DOTS.acc();
  mg += (mgT - mg) * .12;
  const hp = hold0 && !DOTS.gone() ? Math.min(1, Math.max(0, (t - hold0 - 250) / (DOTS.holdMs - 250))) : 0;
  if (hold0 || hp) DOTS.veil(hp);
  const Rr = innerWidth < 760 ? 48 : 74, VR = Rr * 2.6 * (1 + hp * 2.2);
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  let busy = mg > .02 || mgT > 0, pushed = 0;
  const pts = [];
  for (let pass = 0; pass < 2; pass++) { g.fillStyle = pass ? acc : fg;
    for (const q of T) { const h = H0[q.src]; if (!h) continue;
      if (pass === 0) {
        const kA = ez(Math.min(1, Math.max(0, (uA - q.dl) / (1 - q.dl)))), kB = two ? ez(Math.min(1, Math.max(0, (uB - q.dl) / (1 - q.dl)))) : kA, k = kB;
        let x, y;
        if (!two) { x = mix(h[0], hr.left + q.tx, kA); y = mix(h[1], hr.top + q.ty, kA); }
        else { const ax = mix(h[0], kr.left + q.tx1, kA), ay = mix(h[1], kr.top + q.ty1, kA); x = mix(ax, hr.left + q.tx, kB); y = mix(ay, hr.top + q.ty, kB); }
        if (k > .98) { const dx = x + q.ox - mx, dy = y + q.oy - my, d2 = dx * dx + dy * dy, hv = q.hv || 0;
          if (mg > .02) { if (d2 < VR * VR) { const dd = Math.sqrt(d2) || 1, f = (1 - dd / VR) * 1.2 * mg * (1 + hp * 2.5); q.vx += -dx / dd * f * .6 + dy / dd * f; q.vy += -dy / dd * f * .6 - dx / dd * f; q.hv = 1; pushed++; } }
          else if (d2 < Rr * Rr) { const dd = Math.sqrt(d2) || 1, f = 1 - dd / Rr; q.vx += dx / dd * f * f * 4.2; q.vy += dy / dd * f * f * 4.2; q.hv = 1; pushed++; }
          if (q.hv) q.hv = q.hv > .02 ? q.hv * .972 : 0;
          const kk = (.075 - .045 * hv) * (1 - .85 * mg), dmp = .8 + .08 * hv;
          q.vx = (q.vx - q.ox * kk) * dmp; q.vy = (q.vy - q.oy * kk) * dmp; q.ox += q.vx; q.oy += q.vy;
          if (Math.abs(q.ox) + Math.abs(q.oy) > .1 || q.hv) busy = true; else q.ox = q.oy = 0;
          x += q.ox; y += q.oy; }
        q.x = x; q.y = y; q.a = mix(h[2], 1, kA); q.hot = (q.hv || 0) > .05 && Math.abs(q.ox) + Math.abs(q.oy) > 2.5;
        pts.push([x, y, q.vx, q.vy]); }
      if (!!q.hot !== (pass === 1)) continue;
      g.globalAlpha = q.a; g.fillRect(q.x - s / 2, q.y - s / 2, s, s); } }
  if (hp > 0) { g.globalAlpha = .9; g.strokeStyle = acc; g.lineWidth = 2; g.beginPath(); g.arc(mx, my, 20 + 6 * hp, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * hp); g.stroke(); }
  g.globalAlpha = 1; last = two ? uA + uB : uA;
  if (pushed > 24 && t - lastTick > 110 && window.__kSnd) { lastTick = t; window.__kSnd(2600 + Math.random() * 900, .016, .012); }
  if (hp >= 1) { hold0 = 0; mgT = 0; DOTS.toVoid(pts); return; }
  if (busy || hold0) raf = requestAnimationFrame(frame); };
const go = () => { if (!raf) raf = requestAnimationFrame(frame); };

size();
addEventListener('scroll', go, { passive: true });
addEventListener('resize', () => { size(); T = []; go(); });
addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; if (fin > .98) go(); }, { passive: true });
D.addEventListener('pointerleave', () => { mx = my = -1e4; go(); });
addEventListener('pointerdown', (e) => { if (fin < .98 || e.button || e.target.closest('a, button, input, textarea, select, label, form, .sb, .top, .kg, .kg-panel') || (window.KMaze && KMaze.on())) return;
  mx = e.clientX; my = e.clientY; mgT = 1;
  const r = head.getBoundingClientRect(), near = mx > r.left - 60 && mx < r.right + 60 && my > r.top - 50 && my < r.bottom + 50;
  hold0 = near && !(window.KGuide && KGuide.active && KGuide.active()) ? performance.now() : 0; go(); });
const up = () => { if (!mgT && !hold0) return; mgT = 0; if (hold0) DOTS.veil(0); hold0 = 0; go(); };
addEventListener('pointerup', up); addEventListener('pointercancel', up);
if (D.fonts && D.fonts.ready) D.fonts.ready.then(() => { T = []; go(); });
new MutationObserver(go).observe(body, { attributes: true, attributeFilter: ['data-v'] });
new MutationObserver(go).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-tint', 'data-style'] });
/* the heading reflows when the side menu opens or the window changes: take new places for the dots */
if (window.ResizeObserver) { let w0 = 0, k0 = 0; new ResizeObserver((en) => { const w = Math.round(en[0].contentRect.width); if (w !== w0) { w0 = w; T = []; go(); } }).observe(head);
  if (kw) new ResizeObserver((en) => { const w = Math.round(en[0].contentRect.width); if (w !== k0) { k0 = w; T = []; go(); } }).observe(kw); }
/* the halo keeps turning while it is on screen; follow it during the trip */
/* and while the heading itself slides (the side menu opening pushes the page over without any scroll), follow it */
let sig0 = '';
(function tick() { if (last > 0 && body.dataset.v === 'work' && !D.hidden) { const r = head.getBoundingClientRect(), r2 = two && kw ? kw.getBoundingClientRect() : r, sig = r.left + ',' + r.top + ',' + r2.left + ',' + r2.top; if (fin < 1 || sig !== sig0) { sig0 = sig; go(); } } requestAnimationFrame(tick); })();

/* back from the void, having left from here: glide straight to the contact section and let the void's dots fly into the heading */
const FV = window.__kFROMV;
if (FV && FV.to === 'contact') { flying = true;
  const sec = head.closest('.contact') || head, nf = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  (D.fonts && D.fonts.ready ? D.fonts.ready : Promise.resolve()).then(async () => {
    for (let i = 0; i < 60; i++) { scrollTo(0, sec.getBoundingClientRect().top + scrollY - 40); await nf(); T = []; if (pair()) break; }
    const hr = head.getBoundingClientRect(); last = 1; fin = 1;
    FV.fly(T.map((q) => [hr.left + q.tx, hr.top + q.ty]), DOTS.size() * .46, () => { flying = false; last = -1; go(); }); }); }
})();
