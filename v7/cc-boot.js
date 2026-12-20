/* runs in the head before the page paints: the saved theme, corner style and tint, and skip the opening after the first visit */
try { var d = document.documentElement, l = localStorage;
  if (l.getItem('k-theme') === 'light') d.dataset.theme = 'light';
  var s = l.getItem('k-style'); if (s === 'bubbly') s = 'glass'; if (s === 'square' || s === 'glass') d.dataset.style = s;
  var t = l.getItem('k-tint'); if (t && /^#[0-9a-f]{6}$/i.test(t)) { d.style.setProperty('--tint', t); d.dataset.tint = ''; }
  if (sessionStorage.getItem('k-seen')) d.classList.add('seen'); } catch (e) {}
/* the opening (intro.js) plays once a visit, on the home page, unless motion is reduced or the link points inside the page */
try { if (!sessionStorage.getItem('k-intro') && !matchMedia('(prefers-reduced-motion: reduce)').matches && !location.hash && /\/(ar\/)?(index\.html)?$/.test(location.pathname) && !sessionStorage.getItem('fromScan')) d.classList.add('intro'); } catch (e) {}
