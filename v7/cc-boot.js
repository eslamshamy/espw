/* runs in the head before the page paints: the saved theme, corner style and tint, and skip the opening after the first visit */
try { var d = document.documentElement, l = localStorage;
  var m = l.getItem('k-mode');   /* light or dark when the visitor chose one; otherwise the system's */
  if (m === 'light' || (m !== 'dark' && matchMedia('(prefers-color-scheme: light)').matches)) d.dataset.theme = 'light';
  var s = l.getItem('k-style'); if (s === 'bubbly') s = 'glass'; if (s === 'square' || s === 'glass') d.dataset.style = s;
  var t = l.getItem('k-tint'); if (t === '#2f7cf6') { t = '#1034a6'; l.setItem('k-tint', t); }   /* the old Blue swatch is now Egyptian blue */
  if (t && /^#[0-9a-f]{6}$/i.test(t)) { d.style.setProperty('--tint', t); d.dataset.tint = ''; }
  if (sessionStorage.getItem('k-seen')) d.classList.add('seen'); } catch (e) {}
