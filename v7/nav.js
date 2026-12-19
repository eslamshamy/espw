/* The pill nav lights up the section you are in. The highlight is one pill that glides to the new link in a single smooth,
   eased slide (no spring, no overshoot): the further it has to go, the longer it takes, and going from the first section to
   the last is one long slide, not a hop through every link in between. Each link's text colour follows how much of it the
   pill covers, so letters flip as the pill passes under them. Double click on "Work" opens the page with all projects, on "About" the about page. */
(() => { const nav = document.getElementById('vnav'); if (!nav) return;
  const links = [...nav.querySelectorAll('[data-v]')], calm = matchMedia('(prefers-reduced-motion: reduce)');
  const blob = nav.insertBefore(Object.assign(document.createElement('span'), { className: 'vnav-blob' }), nav.firstChild); blob.setAttribute('aria-hidden', 'true');
  let cur = '', pend = '', pendT = 0, raf = 0, X = 0, W = 0, from = null, to = null, t0 = 0, dur = 0;   /* X, W: where the pill is now (left edge, width) */
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;   /* ease in and out, like a slow breath */
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  let NW = 0;   /* the pill is a full-width layer clipped to the active link, so moving it never triggers layout */
  const paint = () => { const w = nav.clientWidth; if (w !== NW) { NW = w; blob.style.width = w + 'px'; } blob.style.clipPath = `inset(0 ${Math.max(0, NW - X - W)}px 0 ${Math.max(0, X)}px round 12px)`;
    links.forEach(a => { const l = a.offsetLeft, r = l + a.offsetWidth, o = clamp((Math.min(r, X + W) - Math.max(l, X)) / (r - l), 0, 1);
      a.style.setProperty('--o', (o * o * (3 - 2 * o)).toFixed(3)); }); };
  const frame = now => { const p = clamp((now - t0) / dur, 0, 1), e = ease(p);
    X = from.x + (to.x - from.x) * e; W = from.w + (to.w - from.w) * e; paint(); raf = p < 1 ? requestAnimationFrame(frame) : 0; };
  const glide = a => { from = { x: X, w: W }; to = { x: a.offsetLeft, w: a.offsetWidth };
    const d = Math.abs(to.x - from.x); dur = clamp(380 + d * .85, 380, 1100); t0 = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); };   /* a retarget starts from wherever the pill is now */
  const snap = () => { const a = links.find(x => x.dataset.v === cur); if (!a) return; cancelAnimationFrame(raf); raf = 0; X = a.offsetLeft; W = a.offsetWidth; paint(); };
  const commit = on => { if (on === cur) return; const first = !cur || blob.style.opacity !== '1'; cur = on; links.forEach(a => a.classList.toggle('on', a.dataset.v === on));
    const a = links.find(x => x.dataset.v === on);
    if (!a) { blob.style.opacity = '0'; links.forEach(x => x.style.setProperty('--o', '0')); return; }
    if (first || calm.matches) snap(); else glide(a);
    blob.style.opacity = '1'; };
  const tick = () => { let on = ''; links.forEach(a => { const s = document.getElementById(a.dataset.v); if (a.offsetWidth && s && s.getBoundingClientRect().top < innerHeight * .45) on = a.dataset.v; });
    if (on === pend) return; pend = on; clearTimeout(pendT);
    pendT = setTimeout(() => commit(on), !on || !cur ? 0 : 150);   /* sections you only pass through (a link click scrolling past several) don't get a visit */ };
  addEventListener('scroll', tick, { passive: true }); addEventListener('load', () => { tick(); snap(); });
  addEventListener('resize', () => requestAnimationFrame(snap)); document.addEventListener('langchange', () => requestAnimationFrame(snap));
  new MutationObserver(() => requestAnimationFrame(snap)).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(snap);
  if (window.ResizeObserver) { const ro = new ResizeObserver(() => requestAnimationFrame(snap)); ro.observe(nav); links.forEach(a => ro.observe(a)); }   /* a late font (Arabic) or a zoom changes the link widths: the pill follows */
  if (document.fonts) document.fonts.addEventListener('loadingdone', () => requestAnimationFrame(snap));
  /* double click on "Projects": the whole projects page, with the same leaving transition as the project cards */
  [['work', 'work.html'], ['about', 'about.html']].forEach(([v, page]) => { const a = links.find(x => x.dataset.v === v);
    if (a) a.addEventListener('dblclick', e => { e.preventDefault(); const url = (document.documentElement.lang === 'ar' ? 'ar/' : '') + page;
      document.body.classList.add('leaving'); setTimeout(() => { location.href = new URL(url, document.baseURI).href; }, window.NAVDELAY ?? 900); }); });
  tick(); })();
