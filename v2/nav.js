/* The pill nav lights up the section you are in. The highlight is one liquid blob driven by springs, not CSS transitions:
   the edge in the direction of travel is stiff and runs ahead, the edge behind is softer and follows, so the blob stretches,
   thins, and settles like a drop. Because it is physics, it keeps its momentum when the target changes mid-flight.
   Each link's text colour follows how much of it the blob covers, so letters flip exactly as the blob passes under them. */
(() => { const nav = document.getElementById('vnav'); if (!nav) return;
  const links = [...nav.querySelectorAll('[data-v]')], calm = matchMedia('(prefers-reduced-motion: reduce)');
  const blob = nav.insertBefore(Object.assign(document.createElement('span'), { className: 'vnav-blob' }), nav.firstChild); blob.setAttribute('aria-hidden', 'true');
  const E = () => ({ x: 0, v: 0, t: 0, k: 200, z: 1 }), L = E(), R = E();   /* the two edges: position, velocity, target, stiffness, damping ratio */
  let cur = '', pend = '', pendT = 0, raf = 0, last = 0, tw = 60;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const step = (e, dt) => { const a = -e.k * (e.x - e.t) - 2 * e.z * Math.sqrt(e.k) * e.v; e.v += a * dt; e.x += e.v * dt; };
  const paint = () => { const w = Math.max(6, R.x - L.x), stretch = Math.max(0, w / tw - 1);
    blob.style.left = L.x + 'px'; blob.style.width = w + 'px'; blob.style.transform = `scaleY(${1 - Math.min(.2, stretch * .1)})`;   /* thins as it stretches */
    links.forEach(a => { const l = a.offsetLeft, r = l + a.offsetWidth, o = clamp((Math.min(r, L.x + w) - Math.max(l, L.x)) / (r - l), 0, 1);
      a.style.setProperty('--o', (o * o * (3 - 2 * o)).toFixed(3)); }); };
  const frame = now => { const dt = clamp((now - last) / 1000, 0, .033); last = now;
    for (let i = 0; i < 2; i++) { step(L, dt / 2); step(R, dt / 2); }   /* two sub-steps keep the springs stable */
    const done = Math.abs(L.x - L.t) < .12 && Math.abs(R.x - R.t) < .12 && Math.abs(L.v) < .6 && Math.abs(R.v) < .6;
    if (done) { L.x = L.t; R.x = R.t; L.v = R.v = 0; raf = 0; } else raf = requestAnimationFrame(frame);
    paint(); };
  const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const snap = () => { const a = links.find(x => x.dataset.v === cur); if (!a) return; L.x = L.t = a.offsetLeft; R.x = R.t = a.offsetLeft + a.offsetWidth; L.v = R.v = 0; tw = a.offsetWidth; paint(); };
  const go = a => { const l = a.offsetLeft, r = l + a.offsetWidth, right = l > L.t; tw = a.offsetWidth;
    const lead = { k: 170, z: .8 }, trail = { k: 55, z: 1 };   /* a whisper of overshoot ahead, a slow heavy tail behind (tuned at 60 fps: about 1 s to settle) */
    Object.assign(right ? R : L, lead); Object.assign(right ? L : R, trail); L.t = l; R.t = r; run(); };
  const commit = on => { if (on === cur) return; const first = !cur; cur = on; links.forEach(a => a.classList.toggle('on', a.dataset.v === on));
    const a = links.find(x => x.dataset.v === on);
    if (!a) { blob.style.opacity = '0'; links.forEach(x => x.style.setProperty('--o', '0')); return; }
    if (first || calm.matches || blob.style.opacity !== '1') { snap(); } else go(a);
    blob.style.opacity = '1'; };
  const tick = () => { let on = ''; links.forEach(a => { const s = document.getElementById(a.dataset.v); if (s && s.getBoundingClientRect().top < innerHeight * .45) on = a.dataset.v; });
    if (on === pend) return; pend = on; clearTimeout(pendT);
    pendT = setTimeout(() => commit(on), !on || !cur ? 0 : 110);   /* sections you only pass through (a link click scrolling past several) don't get a visit */ };
  addEventListener('scroll', tick, { passive: true }); addEventListener('load', () => { tick(); snap(); });
  addEventListener('resize', () => requestAnimationFrame(snap)); document.addEventListener('langchange', () => requestAnimationFrame(snap));
  new MutationObserver(() => requestAnimationFrame(snap)).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(snap);
  tick(); })();
