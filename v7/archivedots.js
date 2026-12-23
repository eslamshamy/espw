/* The archive's title as particles, drawn and moved exactly like the name in the hero (letters.js): dust drifts in from a wide cloud and finds
   its letter, the pointer parts the dots, a press swirls them, and a press held on the title for three seconds opens the void.
   The real heading stays in the page, see-through, for reading machines and selection. Reduced motion: the plain heading stays. */
(() => {
const D = document, body = D.body, root = D.documentElement, LT = window.KLT, h = D.querySelector('.arc-hd h1');
if (!h || !LT || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
const cv = D.createElement('canvas'), g = cv.getContext('2d'); cv.className = 'arc-dots'; cv.setAttribute('aria-hidden', 'true'); body.append(cv);
let W = 0, H = 0, dpr = 1, s = 1.5, P = [], raf = 0, on = true, first = true, mx = -1e4, my = -1e4, mg = 0, mgT = 0, hold0 = 0, gone = false, fg = '#fff', acc = '#6a6a6e', box = null;
const go = () => { if (!raf && on && !D.hidden && P.length) raf = requestAnimationFrame(draw); };

const build = () => { const r = h.getBoundingClientRect(); if (!r.width) return;
  const cs = getComputedStyle(h), fs = parseFloat(cs.fontSize), rtl = cs.direction === 'rtl', pad = 20, ow = Math.ceil(r.width + pad * 2), oh = Math.ceil(r.height + pad * 2), txt = h.textContent.trim();
  s = LT.grid(); W = root.clientWidth; H = Math.ceil(r.bottom + scrollY + Math.min(420, innerHeight * .5)); dpr = Math.min(2, devicePixelRatio || 1);   /* the sheet is the top of the page: the dust and the swirl have room */
  cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; let tw = r.width;
  const pts = LT.sample(ow, oh, s, (o) => { o.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; o.direction = rtl ? 'rtl' : 'ltr'; o.textAlign = rtl ? 'right' : 'left'; if ('letterSpacing' in o) o.letterSpacing = cs.letterSpacing;
    const m = o.measureText(txt), fa = m.fontBoundingBoxAscent || fs * .8, fd = m.fontBoundingBoxDescent || fs * .2; tw = m.width; o.fillText(txt, rtl ? ow - pad : pad, pad + (r.height - (fa + fd)) / 2 + fa); }, pad, oh - pad);
  box = rtl ? [r.right - tw, r.right] : [r.left, r.left + tw];
  const old = P, now = performance.now(), ox = r.left - pad + scrollX, oy = r.top - pad + scrollY, xs = pts.map((p) => p[0]), x0 = Math.min(...xs.length < 6e4 ? xs : [0]), span = Math.max(1, tw);
  P = pts.map((p, i) => { const hx = p[0] + ox, hy = p[1] + oy, q = { hx, hy, a: p[2], x: hx, y: hy, vx: 0, vy: 0, hv: 0, dl: 0, k: Math.random() };
    if (first) { [q.x, q.y] = LT.cloud(W / 2, H * .4, W); const u = (p[0] - x0) / span; q.dl = now + 150 + (rtl ? 1 - u : u) * 700 + Math.random() * 250; }
    else if (old.length) { const o = old[i % old.length]; q.x = o.x; q.y = o.y; q.vx = o.vx; q.vy = o.vy; q.dl = o.dl; }
    return q; });
  first = false; h.classList.add('dotted'); [fg, acc] = LT.inks(); go(); };

const draw = (t) => { raf = 0; const kc = window.KCUR, fl = kc && kc.fly && !mgT, lx = (fl ? kc.x : mx) + scrollX, ly = (fl ? kc.y : my) + scrollY, R = LT.radius(), ds = s * LT.DOT;
  mg += (mgT - mg) * .12; const hp = hold0 && !gone ? Math.min(1, Math.max(0, (t - hold0 - 250) / (LT.HOLD - 250))) : 0; if (hold0) LT.veil(hp, mx, my);
  let busy = mg > .02 || mgT > 0 || fl, pushed = 0;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  for (let pass = 0; pass < 2; pass++) { g.fillStyle = pass ? acc : fg;
    for (const p of P) {
      if (!pass) { p.hot = false;
        if (t < p.dl) { p.vx *= .9; p.vy *= .9; p.x += p.vx + Math.sin(t / 500 + p.k * 9) * .12; p.y += p.vy; busy = true; }
        else { pushed += LT.push(p, p.x - lx, p.y - ly, R, mg, hp); const hv = LT.cool(p); LT.pull(p, p.hx - p.x, p.hy - p.y, .075 - .02 * hv, mg); p.x += p.vx; p.y += p.vy;
          const off = Math.abs(p.hx - p.x) + Math.abs(p.hy - p.y); p.hot = p.hv > .05 && off > 2.5; if (off > .05 || p.hv) busy = true; } }
      if (p.hot !== (pass === 1)) continue;
      g.globalAlpha = t < p.dl ? p.a * (.35 + .65 * Math.min(1, Math.max(0, 1 - (p.dl - t) / 900))) : p.a; g.fillRect(p.x - ds / 2, p.y - ds / 2, ds, ds); } }
  if (hp > 0) LT.dial(g, lx, ly, hp, acc);
  g.globalAlpha = 1;
  if (hp >= 1) { gone = true; hold0 = 0; mgT = 0; if (window.KS) KS.tone(70, .9, .09, 'sine'); LT.fall(P.map((p) => [p.x - scrollX, p.y - scrollY, p.vx, p.vy]), 'hero'); return; }
  if (busy) go(); };   /* once the letters are still, nothing runs until something moves them */

new IntersectionObserver((en) => { on = en[0].isIntersecting; go(); }).observe(h);
addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; go(); }, { passive: true });
D.addEventListener('pointerleave', () => { mx = my = -1e4; go(); });
addEventListener('pointerdown', (e) => { if (!on || e.button || e.target.closest('a, button, input, label, .wall, .pref, .sb, .top, .ctl, .kg, .kg-panel, .qs')) return;
  mx = e.clientX; my = e.clientY; mgT = 1; const r = h.getBoundingClientRect(); hold0 = box && mx > box[0] - 60 && mx < box[1] + 60 && my > r.top - 50 && my < r.bottom + 50 ? performance.now() : 0; go(); });
const up = () => { if (!mgT && !hold0) return; mgT = 0; if (hold0) LT.veil(0, mx, my); hold0 = 0; go(); }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
D.addEventListener('visibilitychange', go); setInterval(() => { if (window.KCUR && KCUR.fly) go(); }, 500);   /* the cursor wandering on its own wakes the title */
addEventListener('pageshow', (e) => { if (e.persisted) { gone = false; go(); } });
const colour = () => { [fg, acc] = LT.inks(); go(); };
new MutationObserver(colour).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-tint', 'style', 'data-style'] }); matchMedia('(prefers-color-scheme: light)').addEventListener('change', colour);
(D.fonts && D.fonts.ready ? D.fonts.ready : Promise.resolve()).then(() => requestAnimationFrame(() => { build();
  let k = ''; new ResizeObserver(() => { const r = h.getBoundingClientRect(), n = [innerWidth, r.width, r.height, r.left].map(Math.round).join(); if (n !== k) { if (k) build(); k = n; } }).observe(h); addEventListener('resize', () => requestAnimationFrame(build)); }));
})();
