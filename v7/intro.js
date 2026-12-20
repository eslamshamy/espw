/* The opening, after morganweidling.com's: a black screen, a counter from 0 to 100, and a cloud of dust that drifts together into the
   hero's own greeting, "Hi, I'm Eslam", dot for dot (the targets are the hero's real dots, read from the page). When the count reaches
   100 the black lifts and the hero's dots, hidden until then, take over from exactly where these stopped. It plays once a visit;
   "Skip intro" ends it at once. */
(() => {
  const root = document.documentElement, ov = document.getElementById('intro');
  if (!ov || !root.classList.contains('intro')) return;
  const cv = ov.querySelector('canvas'), g = cv.getContext('2d'), num = ov.querySelector('.in-n'), skip = ov.querySelector('.in-skip'), cap = ov.querySelector('.in-cap');
  if (cap) cap.remove();
  try { sessionStorage.setItem('k-intro', '1'); } catch (e) {}
  const W = innerWidth, H = innerHeight, k = Math.min(2, devicePixelRatio || 1); cv.width = W * k; cv.height = H * k; g.scale(k, k);
  const ez = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, cl = (x) => Math.max(0, Math.min(1, x)), AR = root.lang === 'ar';
  const DUR = 3600;
  let F = null, ds = 2.2, fg = '#fff', t0 = performance.now(), tF = 0, done = false, raf = 0, mx = -1e4, my = -1e4;
  addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
  /* the hero's dots, once the page has laid them out: each gets a start in a wide cloud and a moment to leave, left to right */
  const take = () => { const D = window.__kDOTS, T = D && D.points ? D.points() : []; if (!T.length) return false;
    D.hide(true); ds = D.size() * .74; fg = D.fg();
    const xs = T.map((q) => q[0]), x0 = Math.min(...xs), span = Math.max(1, Math.max(...xs) - x0);
    F = T.map((q) => { const a = Math.random() * 6.283, d = 120 + Math.random() * Math.max(W, 700) * .5, u = (q[0] - x0) / span;
      return { tx: q[0], ty: q[1], sx: W / 2 + Math.cos(a) * d, sy: H * .4 + Math.sin(a) * d * .65, dl: 200 + (AR ? 1 - u : u) * 1500 + Math.random() * 500, k: Math.random() }; });
    tF = performance.now(); return true; };
  const frame = (t) => { const e = t - t0;
    g.clearRect(0, 0, W, H);
    if (!F && e > 80) take();
    if (F) { const f = t - tF; g.fillStyle = fg;
      for (const q of F) { const u = ez(cl((f - q.dl) / 1500)); let x = q.sx + (q.tx - q.sx) * u, y = q.sy + (q.ty - q.sy) * u;
        if (u < 1) { x += Math.sin(f / 500 + q.k * 9) * 1.4 * (1 - u); y += Math.cos(f / 600 + q.k * 7) * 1.4 * (1 - u); }
        const ddx = x - mx, ddy = y - my, d2 = ddx * ddx + ddy * ddy; if (d2 < 6400 && u > .6) { const d = Math.sqrt(d2) || 1, s = (1 - d / 80) * 18 * u; x += ddx / d * s; y += ddy / d * s; }
        g.globalAlpha = (.3 + .7 * cl((f - q.dl) / 500)) * (.55 + .45 * u); g.fillRect(x - ds / 2, y - ds / 2, ds, ds); }
      g.globalAlpha = 1; }
    const n = Math.round(100 * ez(cl(e / (DUR - 400)))); num.textContent = String(n).padStart(3, '0'); if (n >= 100) num.classList.add('off');
    if (e > DUR) return finish();
    raf = requestAnimationFrame(frame); };
  /* leaving: the hero's dots, already in the same places, take over; the black and this canvas fade together */
  const finish = () => { if (done) return; done = true; cancelAnimationFrame(raf); scrollTo(0, 0);
    if (window.__kDOTS && F) window.__kDOTS.hide(false);
    root.classList.add('intro-out'); ov.classList.add('out'); cv.style.transition = 'opacity .5s'; cv.style.opacity = '0'; setTimeout(end, 1100); };
  const end = () => { root.classList.remove('intro', 'intro-out'); ov.remove(); };
  skip.tabIndex = 0; skip.addEventListener('click', () => { t0 = performance.now() - DUR - 1; });
  raf = requestAnimationFrame(frame);
})();
