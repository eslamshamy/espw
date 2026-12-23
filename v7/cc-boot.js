/* the universe the visitor looks through (all, architecture, design, research): picked on the home page, in the settings or as a planet in the void,
   or handed over by a link (?for=architect). Each one brings its own colour; the visitor's colour from before is kept and comes back with "All",
   and a colour picked inside a universe stays. The order of the work and the opening line are in projects-data.js (UNIVERSE). */
window.KU = (function () { var W = ['all', 'architecture', 'design', 'research'], C = { architecture: '#16845c', design: '#d93a1b', research: '#b97a00' }, l = null, mem = 'all';
  try { l = localStorage; l.getItem('for'); } catch (e) { l = null; }
  var get = function () { var w = l ? l.getItem('for') : mem; return W.indexOf(w) < 0 ? 'all' : w; };
  /* brings the saved colour in line with the saved universe */
  var sync = function () { if (!l) return; try { var w = get(), was = l.getItem('k-uni') || 'all', t = l.getItem('k-tint') || ''; if (w === was) return;
    if (was === 'all' || t.toLowerCase() !== C[was]) l.setItem('k-tint0', t);
    if (w !== 'all') l.setItem('k-tint', C[w]); else { var o = l.getItem('k-tint0'); if (o) l.setItem('k-tint', o); else l.removeItem('k-tint'); }
    l.setItem('k-uni', w); } catch (e) {} };
  try { var u = new URL(location.href), q = (u.searchParams.get('for') || '').toLowerCase(), n = { architect: 'architecture', designer: 'design', product: 'design', researcher: 'research', everything: 'all' }[q] || q;
    if (W.indexOf(n) >= 0) { if (l) l.setItem('for', n); mem = n; u.searchParams.delete('for'); history.replaceState(history.state, '', u.pathname + u.search + u.hash); } } catch (e) {}
  sync();
  return { all: W, col: C, get: get, sync: sync, tint: function () { var t = l ? l.getItem('k-tint') : C[mem]; return !t ? '#1034a6' : t === 'none' ? '' : t; },
    set: function (w) { if (W.indexOf(w) < 0 || w === get()) return; mem = w; try { if (l) l.setItem('for', w); } catch (e) {} sync(); document.dispatchEvent(new CustomEvent('kuni', { detail: w })); } }; })();
/* runs in the head before the page paints: the saved theme, corner style and tint, and skip the opening after the first visit */
try { var d = document.documentElement, l = localStorage;
  var m = l.getItem('k-mode');   /* light or dark when the visitor chose one; otherwise the system's */
  if (m === 'light' || (m !== 'dark' && matchMedia('(prefers-color-scheme: light)').matches)) d.dataset.theme = 'light';
  var s = l.getItem('k-style'); if (s === 'bubbly') s = 'glass'; if (s === 'square' || s === 'glass') d.dataset.style = s;
  var t = l.getItem('k-tint'); if (!t || t === '#2f7cf6') t = '#1034a6';   /* Egyptian blue until the visitor picks another tint, or none (saved as 'none') */
  if (t && /^#[0-9a-f]{6}$/i.test(t)) { d.style.setProperty('--tint', t); d.dataset.tint = t === '#1034a6' ? 'base' : ''; }
  if (!l.getItem('k-snd-v')) { l.setItem('k-snd-v', '2'); l.removeItem('k-sound'); }   /* sound starts off for everyone, also for those who had it on when its button was in the header */
  if (sessionStorage.getItem('k-seen')) d.classList.add('seen'); } catch (e) { d.style.setProperty('--tint', '#1034a6'); d.dataset.tint = 'base'; }
/* coming from another page of the site: hold the first paint until the scripts at the end of this one have run, so the flow between pages (motion.js) always finds its pieces. A first visit is not held. */
(function () { try { var f = JSON.parse(sessionStorage.getItem('k-spot')); if (!f || Date.now() - f[2] > 8000) return;
  var l = document.createElement('link'); l.rel = 'expect'; l.href = location.pathname + location.search + '#kend'; l.setAttribute('blocking', 'render'); document.head.append(l); } catch (e) {} })();
