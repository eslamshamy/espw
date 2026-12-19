/* Runs first, before anything paints: remembers the sheet colour (no flash), turns on native page transitions where the browser has them,
   and gives photos a graceful fallback without inline handlers (the site's security policy forbids those). */
(() => {
  const r = document.documentElement;
  /* v4: one sheet, the night-blue one (style.css's dark variant, re-pointed by creative.css) */
  r.classList.add('blue');
  /* the loading screen plays once per visit: coming back to the home page from a project or an article skips it */
  /* arriving from the scan (the separate point-cloud version) plays it again: the scan hands its points over to the loader's dots */
  try { const home = /\/(ar\/)?(index\.html)?$/.test(location.pathname);
    if (home && sessionStorage.getItem('fromScan')) { sessionStorage.removeItem('fromScan'); r.classList.add('from-scan'); } else if (sessionStorage.getItem('seen') || localStorage.getItem('seen')) r.classList.add('seen'); } catch (e) {}
  if ('CSSViewTransitionRule' in window) { r.classList.add('vt'); window.NAVDELAY = 0; } else window.NAVDELAY = 900;
  /* a page transition the browser cancels (a fast second click, a hidden tab) is not an error worth reporting */
  const quiet = vt => { if (vt) ['ready', 'finished', 'updateCallbackDone'].forEach(k => { try { vt[k].catch(() => {}); } catch (e) {} }); };
  addEventListener('pagereveal', e => quiet(e.viewTransition)); addEventListener('pageswap', e => quiet(e.viewTransition));
  /* a transition the browser cancels (hidden tab, a second click) rejects a promise nobody awaits: that is not an error worth reporting */
  addEventListener('unhandledrejection', e => { const r = e.reason; if (r && r.name === 'InvalidStateError' && /Transition was aborted|invalid state/i.test(r.message || '')) e.preventDefault(); });
  document.addEventListener('error', e => { const t = e.target; if (!t || t.tagName !== 'IMG') return; const k = t.dataset.onerr;
    if (k === 'remove') t.remove(); else if (k === 'hide') t.style.display = 'none'; else if (k === 'parent') { if (t.parentNode) t.parentNode.remove(); }
    else if (k === 'plain') { if (t.parentNode) t.parentNode.classList.add('plain'); t.remove(); } }, true);
})();
