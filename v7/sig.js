/* The closing signature under a post: the same line signature as on the About page (index.html, .sig), written by a pen when it is scrolled into view:
   the scribble first, then the line under it. Any element with data-sig gets one (the blog reader on the home page, blog7.js, and the post pages). */
(() => {
  const PEN = [['M8 34c10-2 18-10 18-17 0-5-6-4-8 2-3 8 1 16 8 16 8 0 13-9 16-15-2 6-3 13 2 13 4 0 7-6 9-11 0 5 1 10 5 10 5 0 8-8 10-14 1 6 1 12 6 12 4 0 8-7 10-12', .15, 1.9], ['M4 42c30-4 70-6 112-4', 2.15, .55]];   /* path, starts at, takes (s) */
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function render(el) {
    if (el.dataset.sigDone) return; el.dataset.sigDone = 1;
    el.innerHTML = `<svg class="sgn" viewBox="0 0 120 50" role="img" aria-label="${el.dataset.sig}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${PEN.map(([d, at, dur]) => `<path class="st" d="${d}" pathLength="1" style="animation-delay:${at}s;animation-duration:${dur}s"/>`).join('')}</svg>`;
    const svg = el.firstChild;
    if (reduce || !('IntersectionObserver' in window)) { svg.classList.add('pen-on'); return; }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { svg.classList.add('pen-on'); io.disconnect(); } }, { threshold: .6 }); io.observe(svg);
  }
  window.sigInit = (root = document) => root.querySelectorAll('[data-sig]').forEach(render);
  sigInit();
})();
