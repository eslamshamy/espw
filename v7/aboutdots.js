/* "About" on the About page is written in dots, and it plays like the name in the hero and the contact heading (dotfly.js): the dots
   gather into the word when the page opens, the pointer parts them, a press swirls them, and a press held on the word for three
   seconds drains them into the pointer and drops the page into the void (home5.js does the fall). Coming back from the void that
   way lands here: the void's dots fly into the word.
   The real heading stays in the page, see-through while the dots draw it, for reading machines and selection.
   The dots' shared settings belong to home5.js (window.__kDOTS: size, fg, acc, veil, toVoid). */
(() => {
const D = document, body = D.body, root = D.documentElement, DOTS = window.__kDOTS, h = D.getElementById('h-about');
if (!DOTS || !h || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
const AR = root.lang === 'ar';

const word = h.textContent.trim() || (AR ? 'نبذة' : 'About'); h.classList.add('ab-hd'); h.innerHTML = ''; const w = D.createElement('span'); w.className = 'abw'; w.textContent = word; h.append(w);

const cv = D.createElement('canvas'), g = cv.getContext('2d'); cv.className = 'dotfly abdots'; cv.setAttribute('aria-hidden', 'true'); body.append(cv);
let W = 0, H = 0, dpr = 1, T = [], raf = 0, born = 0, mx = -1e4, my = -1e4, mg = 0, mgT = 0, hold0 = 0, lastTick = 0, lastCol = -1e4, flying = false, settled = false;
const size = () => { W = innerWidth; H = innerHeight; dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; };
const ez = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, mix = (a, b, k) => a + (b - a) * k, cl = (x) => Math.max(0, Math.min(1, x));

/* the word's letters as points, relative to the word's box, on the hero's own grid so it is filled as densely as the name */
const sample = () => {
  const r = w.getBoundingClientRect(); if (!r.width) return [];
  const pad = 20, ow = Math.ceil(r.width + pad * 2), oh = Math.ceil(r.height + pad * 2), oc = D.createElement('canvas'); oc.width = ow; oc.height = oh;
  const o = oc.getContext('2d'), cs = getComputedStyle(w);
  o.fillStyle = '#000'; o.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; o.direction = AR ? 'rtl' : 'ltr'; o.textAlign = AR ? 'right' : 'left';
  if ('letterSpacing' in o) o.letterSpacing = cs.letterSpacing;
  const m = o.measureText(w.textContent), fa = m.fontBoundingBoxAscent || parseFloat(cs.fontSize) * .8, fd = m.fontBoundingBoxDescent || parseFloat(cs.fontSize) * .2;
  o.fillText(w.textContent, (AR ? r.width : 0) + pad, pad + (r.height - (fa + fd)) / 2 + fa);
  const px = o.getImageData(0, 0, ow, oh).data, st = Math.max(3, DOTS.size()), pts = [];
  for (let y = 0; y < oh; y += st) for (let x = 0; x < ow; x += st) if (px[(y * ow + x) * 4 + 3] > 120) pts.push([x - pad, y - pad]);
  return pts;
};
const build = () => { const pts = sample(); if (!pts.length) return false;
  const x0 = Math.min(...pts.map((p) => p[0])), span = Math.max(1, Math.max(...pts.map((p) => p[0])) - x0);
  T = pts.map((p) => { const u = (p[0] - x0) / span; return { tx: p[0], ty: p[1], dl: (AR ? 1 - u : u) * .4 + Math.random() * .2, a: Math.random() * 6.283, d: .25 + Math.random() * .75, ox: 0, oy: 0, vx: 0, vy: 0 }; });
  return true; };

const frame = (t) => { raf = 0; t = t || performance.now();
  if (flying) { cv.style.opacity = '0'; h.classList.add('dotted'); return; }
  if (body.dataset.v !== 'about') { if (born) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); } cv.style.opacity = '0'; h.classList.remove('dotted'); born = 0; settled = false; return; }
  const r = w.getBoundingClientRect(); if (!r.width) { raf = requestAnimationFrame(frame); return; }
  if (!T.length && !build()) return;
  if (!born) born = t;
  h.classList.add('dotted'); cv.style.opacity = '1';
  if (t - lastCol > 400 && DOTS.colours) { lastCol = t; DOTS.colours(); }   /* the theme may have changed since the hero last read it */
  const s = Math.max(1.6, DOTS.size() * .74), fg = DOTS.fg(), acc = DOTS.acc(), e = (t - born) / 1700;
  mg += (mgT - mg) * .12;
  const hp = hold0 && !DOTS.gone() ? cl((t - hold0 - 250) / (DOTS.holdMs - 250)) : 0;
  if (hold0 || hp) DOTS.veil(hp);
  const Rr = innerWidth < 760 ? 48 : 74, VR = Rr * 2.6 * (1 + hp * 2.2);
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  let busy = e < 1.2 || mg > .02 || mgT > 0, pushed = 0; const pts = [], off = r.bottom < -60 || r.top > H + 60;
  for (let pass = 0; pass < 2; pass++) { g.fillStyle = pass ? acc : fg;
    for (const q of T) {
      if (pass === 0) {
        const k = ez(cl((e - q.dl) / .4)), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        /* they gather from a loose cloud around the word */
        const sx = cx + Math.cos(q.a) * W * .34 * q.d, sy = cy + Math.sin(q.a) * H * .3 * q.d;
        let x = mix(sx, r.left + q.tx, k), y = mix(sy, r.top + q.ty, k);
        if (k > .98) { const dx = x + q.ox - mx, dy = y + q.oy - my, d2 = dx * dx + dy * dy, hv = q.hv || 0;
          if (mg > .02) { if (d2 < VR * VR) { const dd = Math.sqrt(d2) || 1, f = (1 - dd / VR) * 1.2 * mg * (1 + hp * 2.5); q.vx += -dx / dd * f * .6 + dy / dd * f; q.vy += -dy / dd * f * .6 - dx / dd * f; q.hv = 1; pushed++; } }
          else if (d2 < Rr * Rr) { const dd = Math.sqrt(d2) || 1, f = 1 - dd / Rr; q.vx += dx / dd * f * f * 4.2; q.vy += dy / dd * f * f * 4.2; q.hv = 1; pushed++; }
          if (q.hv) q.hv = q.hv > .02 ? q.hv * .972 : 0;
          const kk = (.075 - .045 * hv) * (1 - .85 * mg), dmp = .8 + .08 * hv;
          q.vx = (q.vx - q.ox * kk) * dmp; q.vy = (q.vy - q.oy * kk) * dmp; q.ox += q.vx; q.oy += q.vy;
          if (Math.abs(q.ox) + Math.abs(q.oy) > .1 || q.hv) busy = true; else q.ox = q.oy = 0;
          x += q.ox; y += q.oy; }
        q.x = x; q.y = y; q.al = .2 + .8 * k; q.hot = (q.hv || 0) > .05 && Math.abs(q.ox) + Math.abs(q.oy) > 2.5;
        pts.push([x, y, q.vx, q.vy]); }
      if (off || !!q.hot !== (pass === 1)) continue;
      g.globalAlpha = q.al; g.fillRect(q.x - s / 2, q.y - s / 2, s, s); } }
  if (hp > 0) { g.globalAlpha = .9; g.strokeStyle = acc; g.lineWidth = 2; g.beginPath(); g.arc(mx, my, 20 + 6 * hp, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * hp); g.stroke(); }
  g.globalAlpha = 1; settled = e >= 1;
  if (pushed > 24 && t - lastTick > 110 && window.__kSnd) { lastTick = t; window.__kSnd(2600 + Math.random() * 900, .016, .012); }
  if (hp >= 1) { hold0 = 0; mgT = 0; DOTS.toVoid(pts, 'about'); return; }
  if (busy || hold0) raf = requestAnimationFrame(frame); };
const go = () => { if (!raf) raf = requestAnimationFrame(frame); };

size();
addEventListener('scroll', go, { passive: true });
addEventListener('resize', () => { size(); T = []; born = born ? performance.now() - 1700 : 0; go(); });
addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; if (settled) go(); }, { passive: true });
D.addEventListener('pointerleave', () => { mx = my = -1e4; go(); });
addEventListener('pointerdown', (e) => { if (!settled || body.dataset.v !== 'about' || e.button || e.target.closest('a, button, input, textarea, select, label, form, .sb, .top, .kg, .kg-panel') || (window.KMaze && KMaze.on())) return;
  mx = e.clientX; my = e.clientY; mgT = 1;
  const r = w.getBoundingClientRect(), near = mx > r.left - 60 && mx < r.right + 60 && my > r.top - 50 && my < r.bottom + 50;
  hold0 = near && !(window.KGuide && KGuide.active && KGuide.active()) ? performance.now() : 0; go(); });
const up = () => { if (!mgT && !hold0) return; mgT = 0; if (hold0) DOTS.veil(0); hold0 = 0; go(); };
addEventListener('pointerup', up); addEventListener('pointercancel', up);
if (D.fonts && D.fonts.ready) D.fonts.ready.then(() => { T = []; go(); });
new MutationObserver(go).observe(body, { attributes: true, attributeFilter: ['data-v'] });
/* the word moves when the side menu opens (no scroll) and while the view fades in: follow it */
if (window.ResizeObserver) { let w0 = 0; new ResizeObserver((en) => { const x = Math.round(en[0].contentRect.width); if (x !== w0) { w0 = x; T = []; go(); } }).observe(w); }
let sig0 = '';
(function tick() { if (body.dataset.v === 'about') { const r = w.getBoundingClientRect(), sig = Math.round(r.left) + ',' + Math.round(r.top); if (sig !== sig0 && born) { sig0 = sig; go(); } } requestAnimationFrame(tick); })();

/* back from the void, having left from here: open the About page and let the void's dots fly into the word */
const FV = window.__kFROMV;
if (FV && FV.to === 'about') { flying = true; h.classList.add('dotted');
  const nf = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  (D.fonts && D.fonts.ready ? D.fonts.ready : Promise.resolve()).then(async () => {
    const link = D.querySelector('.top a[href="#about"]'); if (link && body.dataset.v !== 'about') link.click();
    for (let i = 0; i < 90; i++) { await nf(); scrollTo(0, 0); T = []; if (body.dataset.v === 'about' && w.getBoundingClientRect().width && build()) break; }
    const r = w.getBoundingClientRect(); if (!T.length) { flying = false; FV.done && FV.done(); go(); return; }
    FV.fly(T.map((q) => [r.left + q.tx, r.top + q.ty]), DOTS.size() * .74, () => { flying = false; born = performance.now() - 1700; go(); }); }); }
else go();
})();
