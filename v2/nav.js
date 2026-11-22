/* the pill nav lights up the section you are in. The highlight is one liquid blob: moving to another section,
   its leading edge runs ahead and the trailing edge follows, so it stretches across and settles like a drop. */
(() => { const nav = document.getElementById('vnav'); if (!nav) return;
  const links = [...nav.querySelectorAll('[data-v]')]; let cur = '', shown = false;
  const blob = nav.insertBefore(Object.assign(document.createElement('span'), { className: 'vnav-blob' }), nav.firstChild); blob.setAttribute('aria-hidden', 'true');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const edges = a => { const w = nav.clientWidth; return { l: a.offsetLeft, r: w - a.offsetLeft - a.offsetWidth }; };
  const place = (a, animate) => { const e = edges(a), was = { l: parseFloat(blob.style.left) || 0, r: parseFloat(blob.style.right) || 0 };
    if (!animate || calm.matches) blob.style.transition = animate ? 'left .2s, right .2s, opacity .25s' : 'opacity .25s';
    else { const right = e.l > was.l, fast = '.26s cubic-bezier(.3, .7, .2, 1)', slow = '.52s cubic-bezier(.6, 0, .2, 1) .06s';   /* the edge in front leads, the one behind follows */
      blob.style.transition = `left ${right ? slow : fast}, right ${right ? fast : slow}, opacity .25s`;
      blob.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(.82)' }, { transform: 'scaleY(1)' }], { duration: 520, easing: 'ease-in-out' }); }   /* it thins as it stretches */
    blob.style.left = e.l + 'px'; blob.style.right = e.r + 'px'; };
  const tick = () => { let on = ''; links.forEach(a => { const s = document.getElementById(a.dataset.v); if (s && s.getBoundingClientRect().top < innerHeight * .45) on = a.dataset.v; });
    if (on === cur) return; cur = on; links.forEach(a => a.classList.toggle('on', a.dataset.v === on));
    const a = links.find(x => x.dataset.v === on);
    if (!a) { blob.style.opacity = '0'; shown = false; return; }
    place(a, shown); blob.style.opacity = '1'; shown = true; };
  const snap = () => { const a = links.find(x => x.dataset.v === cur); if (a) place(a, false); };
  addEventListener('scroll', tick, { passive: true }); addEventListener('load', () => { tick(); snap(); }); addEventListener('resize', snap);
  document.addEventListener('langchange', () => requestAnimationFrame(snap)); new MutationObserver(() => requestAnimationFrame(snap)).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
  tick(); })();
