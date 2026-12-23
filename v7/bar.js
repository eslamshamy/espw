/* the header's blur (bar.css), on the home, archive and case pages: it grows with the scroll, so it never switches on */
(() => {
  const D = document, top = D.querySelector('.top'); if (!top) return;
  const bd = D.createElement('div'); bd.className = 'top-bd'; bd.setAttribute('aria-hidden', 'true'); bd.innerHTML = '<i></i>'.repeat(5) + '<b></b>'; top.before(bd);
  const sp = () => bd.style.setProperty('--sp', Math.min(1, Math.max(0, scrollY / 120)).toFixed(3)); addEventListener('scroll', sp, { passive: true }); sp();
})();

/* the language toggle slides as it is pressed, before the other language's page arrives; coming back to a kept page puts it right again */
document.addEventListener('click', (e) => { const b = e.target.closest('.tgl-l'); if (b) b.classList.add('go'); });
addEventListener('pageshow', (e) => { if (e.persisted) document.querySelectorAll('.tgl-l.go').forEach((b) => b.classList.remove('go')); });
