/* Kind words: each testimonial is a note taped to the sheet. The notes drop in when the section comes into view and settle with a little bounce;
   pick one up and it follows the pointer, tilting with the speed you move it, then slides on, bounces off the sheet's edges and settles at its own tilt.
   On phones the notes simply stack, so the page still scrolls. Strings: I18N.en/ar.voices in i18n.js. */
(() => { const sheet = document.getElementById('vsheet'); if (!sheet) return;
  /* until real quotes arrive, the whole section stays out of the page (placeholder quotes on a live site cost more than they give) */
  if ((I18N.en.voices || []).every(v => /placeholder/i.test(JSON.stringify(v)))) { const sec = document.getElementById('voices'); sec.hidden = true; sec.style.display = 'none';
    if (typeof SECS !== 'undefined' && SECS.includes(sec)) SECS.splice(SECS.indexOf(sec), 1); return; }
  const L = () => document.documentElement.lang === 'ar' ? 'ar' : 'en', calm = matchMedia('(prefers-reduced-motion: reduce)'), phone = matchMedia('(max-width: 767px), (hover: none)');
  /* where the notes rest, by how many there are: share of the free width and height, tilt */
  const LAYOUTS = { 1: [[.5, .3, -2]], 2: [[.18, .15, -3], [.78, .45, 2.5]], 3: [[.04, .1, -3.5], [.5, .55, 2.5], [.94, .05, -2]],
    4: [[.04, .06, -4], [.4, .0, 2.5], [.2, .9, 3], [.92, .55, -3]], 5: [[.02, .05, -4], [.36, .0, 3], [.72, .12, -2.5], [.18, .92, 2.5], [.6, .85, -3.5]],
    6: [[.02, .05, -4], [.36, .0, 3], [.72, .1, -2.5], [.1, .92, 2.5], [.46, .8, -3.5], [.9, .95, 4]] };
  let SPOTS = LAYOUTS[6];
  const TINTS = ['note-a', 'note-b', 'note-c', 'note-d'];
  let notes = [], W = 0, H = 0, top = 10, raf = 0, shown = false, held = null;
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  function render() { const v = (I18N[L()].voices || []).slice(0, 6); SPOTS = LAYOUTS[v.length] || LAYOUTS[6];
    sheet.innerHTML = v.map((q, i) => `<figure class="vnote ${TINTS[i % TINTS.length]}" data-i="${i}"><span class="mono vn" dir="ltr">N°${String(i + 1).padStart(2, '0')}</span>
      <blockquote>${esc(q[0])}</blockquote><figcaption><b>${esc(q[1])}</b><span class="mono">${esc(q[2])}</span></figcaption></figure>`).join('');
    notes = [...sheet.children].map((el, i) => ({ el, i, x: 0, y: 0, vx: 0, vy: 0, r: SPOTS[i][2], vr: 0, r0: SPOTS[i][2], tx: 0, ty: 0, home: true, s: 1 }));
    notes.forEach(n => n.el.addEventListener('pointerdown', e => grab(n, e)));
    measure(true); if (shown) place(true); }
  function measure(reset) { W = sheet.clientWidth; H = sheet.clientHeight; if (phone.matches) return;
    notes.forEach(n => { const w = n.el.offsetWidth, h = n.el.offsetHeight, [fx, fy] = SPOTS[n.i], rx = L() === 'ar' ? 1 - fx : fx;
      n.w = w; n.h = h; n.tx = rx * (W - w); n.ty = fy * (H - h); if (reset || n.home) { n.x = n.tx; n.y = n.ty; } else { n.x = Math.min(n.x, W - w); n.y = Math.min(n.y, H - h); } }); }
  /* the drop: each note starts above the sheet and springs into its spot, one after another */
  function place(now) { notes.forEach((n, k) => { if (now || calm.matches) { n.x = n.tx; n.y = n.ty; n.r = n.r0; n.drop = 0; return; }
      n.y = n.ty - H * .7 - 120; n.x = n.tx + (k % 2 ? 40 : -40); n.r = n.r0 + (k % 2 ? 14 : -14); n.vy = 0; n.vx = 0; n.drop = performance.now() + k * 140; n.el.style.opacity = 0; });
    go(); }
  function grab(n, e) { if (phone.matches || e.button) return; e.preventDefault(); n.el.setPointerCapture(e.pointerId);
    const b = sheet.getBoundingClientRect(); held = { n, dx: e.clientX - b.left - n.x, dy: e.clientY - b.top - n.y, lx: e.clientX, ly: e.clientY, t: performance.now() };
    n.home = false; n.drop = 0; n.el.classList.add('held'); n.el.style.zIndex = ++top; n.vx = n.vy = 0; go(); }
  addEventListener('pointermove', e => { if (!held) return; const n = held.n, b = sheet.getBoundingClientRect(), now = performance.now(), dt = Math.max(now - held.t, 1) / 1000;
    const nx = e.clientX - b.left - held.dx, ny = e.clientY - b.top - held.dy;
    n.vx = n.vx * .4 + .6 * (nx - n.x) / dt / 60; n.vy = n.vy * .4 + .6 * (ny - n.y) / dt / 60; n.x = nx; n.y = ny; held.t = now; go(); });
  const drop = () => { if (!held) return; held.n.el.classList.remove('held'); held = null; go(); };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  function go() { if (!raf) raf = requestAnimationFrame(tick); }
  function tick(now) { raf = 0; let moving = false;
    for (const n of notes) {
      if (n.drop && now < n.drop) { moving = true; continue; } if (n.drop) n.el.style.opacity = '';
      const isHeld = held && held.n === n;
      if (n.drop || (n.home && !isHeld)) {   /* spring to its spot, a slightly loose one so it lands with a bounce */
        n.vx += (n.tx - n.x) * .06; n.vy += (n.ty - n.y) * .06; n.vx *= .8; n.vy *= .8; n.x += n.vx; n.y += n.vy;
        if (Math.abs(n.tx - n.x) + Math.abs(n.ty - n.y) + Math.abs(n.vx) + Math.abs(n.vy) < .3) { n.x = n.tx; n.y = n.ty; n.vx = n.vy = 0; n.drop = 0; } }
      else if (!isHeld) {   /* thrown: slides on, loses speed, bounces off the edges of the sheet */
        n.x += n.vx; n.y += n.vy; n.vx *= .9; n.vy *= .9;
        if (n.x < 0) { n.x = 0; n.vx *= -.5; } if (n.x > W - n.w) { n.x = W - n.w; n.vx *= -.5; }
        if (n.y < 0) { n.y = 0; n.vy *= -.5; } if (n.y > H - n.h) { n.y = H - n.h; n.vy *= -.5; }
        if (Math.abs(n.vx) + Math.abs(n.vy) < .05) n.vx = n.vy = 0; }
      /* tilt: leans into the motion, springs back to its own angle */
      const lean = isHeld ? Math.max(-14, Math.min(14, n.vx * 1.2)) : 0, rt = n.r0 + lean;
      n.vr += (rt - n.r) * .12; n.vr *= .72; n.r += n.vr; const st = isHeld ? 1.05 : 1; n.s += (st - n.s) * .25;
      if (isHeld || Math.abs(n.vx) + Math.abs(n.vy) + Math.abs(n.vr) + Math.abs(rt - n.r) + Math.abs(st - n.s) > .02 || n.drop) moving = true;
      n.el.style.transform = `translate3d(${n.x.toFixed(1)}px,${n.y.toFixed(1)}px,0) rotate(${n.r.toFixed(2)}deg) scale(${n.s.toFixed(3)})`; }
    if (moving) go(); }
  new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting || shown) return; shown = true; measure(true); place(false); }), { threshold: .25 }).observe(sheet);
  addEventListener('resize', () => { measure(false); notes.forEach(n => { if (phone.matches) n.el.style.transform = ''; }); go(); });
  document.addEventListener('langchange', render);
  render(); notes.forEach(n => { if (!phone.matches) n.el.style.opacity = 0; });
})();
