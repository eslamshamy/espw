/* the pill nav lights up the section you are in */
(() => { const links = [...document.querySelectorAll('#vnav [data-v]')]; let cur = '';
  const tick = () => { let on = ''; links.forEach(a => { const s = document.getElementById(a.dataset.v); if (s && s.getBoundingClientRect().top < innerHeight * .45) on = a.dataset.v; });
    if (on !== cur) { cur = on; links.forEach(a => a.classList.toggle('on', a.dataset.v === on)); } };
  addEventListener('scroll', tick, { passive: true }); addEventListener('load', tick); tick(); })();
